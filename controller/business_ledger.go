package controller

import (
	"fmt"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/songquanpeng/one-api/model"
)

func ledgerInteger(c *gin.Context, name string, defaultValue int64) (int64, error) {
	raw, exists := c.GetQuery(name)
	if !exists {
		return defaultValue, nil
	}
	value, err := strconv.ParseInt(raw, 10, 64)
	if err != nil || value < 0 {
		return 0, fmt.Errorf("invalid %s", name)
	}
	return value, nil
}

func ledgerFilter(c *gin.Context) (model.BusinessLedgerFilter, error) {
	var f model.BusinessLedgerFilter
	var err error
	if f.Start, err = ledgerInteger(c, "start_timestamp", 0); err != nil {
		return f, err
	}
	if f.End, err = ledgerInteger(c, "end_timestamp", 0); err != nil {
		return f, err
	}
	channel, err := ledgerInteger(c, "channel", 0)
	if err != nil {
		return f, err
	}
	if f.End > 0 && f.Start > f.End {
		return f, fmt.Errorf("start_timestamp exceeds end_timestamp")
	}
	f.Channel = int(channel)
	f.Model = c.Query("model_name")
	return f, nil
}

func ledgerResponse(c *gin.Context, data interface{}, err error) {
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"success": false, "message": "failed to read consumption logs"})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"success": true, "data": data, "source": "consumption_logs", "unit": "quota",
		"coverage": "recorded_logs_only", "accounting_status": "not_reconciled",
	})
}

func GetBusinessLedgerEntries(c *gin.Context) {
	f, err := ledgerFilter(c)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": err.Error()})
		return
	}
	offset, err := ledgerInteger(c, "offset", 0)
	if err != nil || offset > 1000000 {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "invalid offset"})
		return
	}
	limit, err := ledgerInteger(c, "limit", 50)
	if err != nil || limit < 1 || limit > 100 {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": "limit must be between 1 and 100"})
		return
	}
	entries, err := model.GetBusinessLedgerEntries(f, int(offset), int(limit))
	ledgerResponse(c, entries, err)
}

func GetBusinessLedgerSummary(c *gin.Context) {
	f, err := ledgerFilter(c)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": err.Error()})
		return
	}
	summary, err := model.GetBusinessLedgerSummary(f)
	ledgerResponse(c, summary, err)
}
