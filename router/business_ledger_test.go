package router

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-contrib/sessions"
	"github.com/gin-contrib/sessions/cookie"
	"github.com/gin-gonic/gin"
	"github.com/songquanpeng/one-api/common"
	"github.com/songquanpeng/one-api/model"
)

func TestBusinessLedgerRequiresAdmin(t *testing.T) {
	gin.SetMode(gin.TestMode)
	oldRedis := common.RedisEnabled
	common.RedisEnabled = false
	t.Cleanup(func() { common.RedisEnabled = oldRedis })
	for _, loggedIn := range []bool{false, true} {
		r := gin.New()
		r.Use(sessions.Sessions("test", cookie.NewStore([]byte("test-ledger-session-secret"))))
		if loggedIn {
			r.Use(func(c *gin.Context) {
				session := sessions.Default(c)
				session.Set("username", "ordinary-user")
				session.Set("id", 123)
				session.Set("role", model.RoleCommonUser)
				session.Set("status", model.UserStatusEnabled)
				c.Next()
			})
		}
		SetApiRouter(r)
		for _, endpoint := range []string{"entries", "summary"} {
			w := httptest.NewRecorder()
			r.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/api/business-ledger/"+endpoint, nil))
			var result map[string]interface{}
			if err := json.Unmarshal(w.Body.Bytes(), &result); err != nil {
				t.Fatal(err)
			}
			if result["success"] != false || result["data"] != nil {
				t.Fatalf("unauthorized access: %s", w.Body.String())
			}
			if !loggedIn && w.Code != http.StatusUnauthorized {
				t.Fatalf("got %d", w.Code)
			}
		}
	}
}
