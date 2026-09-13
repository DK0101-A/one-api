package model

import (
	"github.com/songquanpeng/one-api/common/config"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
	"path/filepath"
	"sync"
	"testing"
)

func ledgerTestDB(t *testing.T) {
	t.Helper()
	oldDB, oldLogDB, oldBatch := DB, LOG_DB, config.BatchUpdateEnabled
	db, err := gorm.Open(sqlite.Open(filepath.Join(t.TempDir(), "test.db")), &gorm.Config{})
	if err != nil {
		t.Fatal(err)
	}
	DB, LOG_DB, config.BatchUpdateEnabled = db, db, false
	if err := db.AutoMigrate(&User{}, &Token{}, &Log{}); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		DB, LOG_DB, config.BatchUpdateEnabled = oldDB, oldLogDB, oldBatch
		sqlDB, _ := db.DB()
		sqlDB.Close()
	})
}
func seedSettlement(t *testing.T, unlimited bool) {
	t.Helper()
	if err := DB.Create(&User{Id: 1, Username: "settlement", Quota: 1000}).Error; err != nil {
		t.Fatal(err)
	}
	if err := DB.Create(&Token{Id: 1, UserId: 1, Key: "test", RemainQuota: 1000, UnlimitedQuota: unlimited}).Error; err != nil {
		t.Fatal(err)
	}
}
func checkSettlement(t *testing.T, userQuota, tokenQuota, used int64) {
	t.Helper()
	var user User
	var token Token
	if err := DB.First(&user, 1).Error; err != nil {
		t.Fatal(err)
	}
	if err := DB.First(&token, 1).Error; err != nil {
		t.Fatal(err)
	}
	if user.Quota != userQuota || token.RemainQuota != tokenQuota || token.UsedQuota != used {
		t.Fatalf("got user=%d token=%d used=%d", user.Quota, token.RemainQuota, token.UsedQuota)
	}
}
func TestSettlementChargeAndRefund(t *testing.T) {
	ledgerTestDB(t)
	seedSettlement(t, false)
	if err := PostConsumeTokenQuota(1, 120); err != nil {
		t.Fatal(err)
	}
	checkSettlement(t, 880, 880, 120)
	if err := PostConsumeTokenQuota(1, -20); err != nil {
		t.Fatal(err)
	}
	checkSettlement(t, 900, 900, 100)
}
func TestSettlementRollback(t *testing.T) {
	for _, table := range []string{"users", "tokens"} {
		t.Run(table, func(t *testing.T) {
			ledgerTestDB(t)
			seedSettlement(t, false)
			if err := DB.Exec("CREATE TRIGGER fail_update BEFORE UPDATE ON " + table + " BEGIN SELECT RAISE(FAIL, 'forced failure'); END;").Error; err != nil {
				t.Fatal(err)
			}
			if err := PostConsumeTokenQuota(1, 120); err == nil {
				t.Fatal("expected persistence error")
			}
			checkSettlement(t, 1000, 1000, 0)
		})
	}
}
func TestSettlementUnlimitedToken(t *testing.T) {
	ledgerTestDB(t)
	seedSettlement(t, true)
	if err := PostConsumeTokenQuota(1, 100); err != nil {
		t.Fatal(err)
	}
	checkSettlement(t, 900, 1000, 0)
}
func TestSettlementBatchDoesNotDoubleCharge(t *testing.T) {
	ledgerTestDB(t)
	seedSettlement(t, false)
	config.BatchUpdateEnabled = true
	oldStores := batchUpdateStores
	batchUpdateStores = make([]map[int]int64, BatchUpdateTypeCount)
	for i := range batchUpdateStores {
		batchUpdateStores[i] = make(map[int]int64)
	}
	t.Cleanup(func() { batchUpdateStores = oldStores })
	if err := PreConsumeTokenQuota(1, 100); err != nil {
		t.Fatal(err)
	}
	if err := PostConsumeTokenQuota(1, 20); err != nil {
		t.Fatal(err)
	}
	checkSettlement(t, 980, 980, 20)
	batchUpdate()
	checkSettlement(t, 880, 880, 120)
	batchUpdate()
	checkSettlement(t, 880, 880, 120)
}
func TestBusinessLedgerUnknownCostsAndFilters(t *testing.T) {
	ledgerTestDB(t)
	logs := []Log{
		{Type: LogTypeConsume, CreatedAt: 100, ChannelId: 1, ModelName: "m", Quota: 20},
		{Type: LogTypeConsume, CreatedAt: 200, ChannelId: 1, ModelName: "m", Quota: 30},
		{Type: LogTypeConsume, CreatedAt: 200, ChannelId: 2, ModelName: "other", Quota: 500},
		{Type: LogTypeTopup, CreatedAt: 200, ChannelId: 1, ModelName: "m", Quota: 1000},
	}
	if err := DB.Create(&logs).Error; err != nil {
		t.Fatal(err)
	}
	f := BusinessLedgerFilter{Start: 100, End: 200, Channel: 1, Model: "m"}
	summary, err := GetBusinessLedgerSummary(f)
	if err != nil {
		t.Fatal(err)
	}
	if summary.RequestCount != 2 || summary.ConsumptionQuota != 50 || summary.UnknownCostCount != 2 {
		t.Fatalf("bad summary: %+v", summary)
	}
	if summary.CostStatus != "unknown" || summary.ProcurementCost != nil || summary.GrossProfit != nil || summary.CashRevenue != nil {
		t.Fatal("invented money")
	}
	entries, err := GetBusinessLedgerEntries(f, 1, 1)
	if err != nil || len(entries) != 1 || entries[0].ConsumptionQuota != 20 {
		t.Fatalf("bad entries: %+v, %v", entries, err)
	}
	if entries[0].SettlementStatus != "unverified" || entries[0].CostStatus != "unknown" {
		t.Fatal("invented status")
	}
	empty, err := GetBusinessLedgerSummary(BusinessLedgerFilter{Start: 300})
	if err != nil || empty.RequestCount != 0 || empty.ConsumptionQuota != 0 {
		t.Fatalf("bad empty summary: %+v %v", empty, err)
	}
}

func TestSettlementMissingUserLeavesTokenUntouched(t *testing.T) {
	ledgerTestDB(t)
	if err := DB.Create(&Token{Id: 1, UserId: 99, Key: "orphan", RemainQuota: 1000}).Error; err != nil {
		t.Fatal(err)
	}
	if err := PostConsumeTokenQuota(1, 100); err == nil {
		t.Fatal("expected missing user error")
	}
	var token Token
	if err := DB.First(&token, 1).Error; err != nil {
		t.Fatal(err)
	}
	if token.RemainQuota != 1000 || token.UsedQuota != 0 {
		t.Fatalf("token changed: %+v", token)
	}
}

func TestSettlementConcurrentSQLite(t *testing.T) {
	ledgerTestDB(t)
	seedSettlement(t, false)
	const workers = 12
	var wg sync.WaitGroup
	failures := make(chan error, workers)
	start := make(chan struct{})
	for i := 0; i < workers; i++ {
		wg.Add(1)
		go func() { defer wg.Done(); <-start; failures <- PostConsumeTokenQuota(1, 10) }()
	}
	close(start)
	wg.Wait()
	close(failures)
	for err := range failures {
		if err != nil {
			t.Errorf("concurrent settlement failed: %v", err)
		}
	}
	checkSettlement(t, 1000-workers*10, 1000-workers*10, workers*10)
}
