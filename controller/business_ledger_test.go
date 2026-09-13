package controller

import (
	"github.com/gin-gonic/gin"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestBusinessLedgerRejectsInvalidFilters(t *testing.T) {
	gin.SetMode(gin.TestMode)
	for _, query := range []string{"start_timestamp=bad", "start_timestamp=-1", "start_timestamp=20&end_timestamp=10", "channel=-2", "limit=0", "limit=101", "offset=1000001", "offset=bad"} {
		t.Run(query, func(t *testing.T) {
			r := gin.New()
			r.GET("/entries", GetBusinessLedgerEntries)
			w := httptest.NewRecorder()
			r.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/entries?"+query, nil))
			if w.Code != http.StatusBadRequest {
				t.Fatalf("got %d: %s", w.Code, w.Body.String())
			}
		})
	}
}
