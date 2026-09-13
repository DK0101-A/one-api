package model

import "gorm.io/gorm"

// BusinessLedger is a view of recorded consumption, not an accounting ledger.
// Logs can be disabled/deleted and historical settlement cannot be verified.
// Money values stay null until versioned prices and payment evidence exist.
type BusinessLedgerAmounts struct {
	ConsumptionQuota int64  `json:"consumption_quota"`
	CostStatus       string `json:"cost_status"`
	ProcurementCost  *int64 `json:"procurement_cost"`
	GrossProfit      *int64 `json:"gross_profit"`
	CashRevenue      *int64 `json:"cash_revenue"`
}

type BusinessLedgerEntry struct {
	ID               int    `json:"id"`
	UserID           int    `json:"user_id"`
	ChannelID        int    `json:"channel_id"`
	ModelName        string `json:"model_name"`
	CreatedAt        int64  `json:"created_at"`
	SettlementStatus string `json:"settlement_status"`
	BusinessLedgerAmounts
}

type BusinessLedgerSummary struct {
	RequestCount     int64 `json:"request_count"`
	UnknownCostCount int64 `json:"unknown_cost_count"`
	BusinessLedgerAmounts
}

type BusinessLedgerFilter struct {
	Start   int64
	End     int64
	Channel int
	Model   string
}

func businessLedgerQuery(f BusinessLedgerFilter) *gorm.DB {
	tx := LOG_DB.Model(&Log{}).Where("type = ?", LogTypeConsume)
	if f.Start > 0 {
		tx = tx.Where("created_at >= ?", f.Start)
	}
	if f.End > 0 {
		tx = tx.Where("created_at <= ?", f.End)
	}
	if f.Channel > 0 {
		tx = tx.Where("channel_id = ?", f.Channel)
	}
	if f.Model != "" {
		tx = tx.Where("model_name = ?", f.Model)
	}
	return tx
}

func GetBusinessLedgerEntries(f BusinessLedgerFilter, offset, limit int) ([]BusinessLedgerEntry, error) {
	entries := make([]BusinessLedgerEntry, 0)
	err := businessLedgerQuery(f).Select("id, user_id, channel_id, model_name, created_at, quota AS consumption_quota").Order("id DESC").Offset(offset).Limit(limit).Scan(&entries).Error
	for i := range entries {
		entries[i].CostStatus = "unknown"
		entries[i].SettlementStatus = "unverified"
	}
	return entries, err
}

func GetBusinessLedgerSummary(f BusinessLedgerFilter) (BusinessLedgerSummary, error) {
	var summary BusinessLedgerSummary
	err := businessLedgerQuery(f).Select("COUNT(*) AS request_count, COALESCE(SUM(quota), 0) AS consumption_quota").Scan(&summary).Error
	summary.CostStatus = "unknown"
	summary.UnknownCostCount = summary.RequestCount
	return summary, err
}
