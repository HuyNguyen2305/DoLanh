// Command openapi prints the API description that packages/api turns into TypeScript types.
package main

import (
	"log"
	"net/http"
	"net/http/httptest"
	"os"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/app"
)

func main() {
	rec := httptest.NewRecorder()
	// Reading the description runs no handler, so no database or outside service is needed.
	app.New(nil, nil, nil, nil).ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/openapi.json", nil))
	if rec.Code != http.StatusOK {
		log.Fatalf("openapi: status %d", rec.Code)
	}
	if _, err := rec.Body.WriteTo(os.Stdout); err != nil {
		log.Fatal(err)
	}
}
