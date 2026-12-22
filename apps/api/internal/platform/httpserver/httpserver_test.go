package httpserver

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func get(t *testing.T, ping func(context.Context) error, path string) *httptest.ResponseRecorder {
	t.Helper()
	rec := httptest.NewRecorder()
	New(ping).ServeHTTP(rec, httptest.NewRequest(http.MethodGet, path, nil))
	return rec
}

func TestHealthOK(t *testing.T) {
	rec := get(t, func(context.Context) error { return nil }, "/health")
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"status":"ok"`) {
		t.Fatalf("got %d %s", rec.Code, rec.Body)
	}
}

func TestHealthHidesDatabaseError(t *testing.T) {
	rec := get(t, func(context.Context) error { return errors.New("secret-host refused") }, "/health")
	if rec.Code != http.StatusServiceUnavailable {
		t.Fatalf("got %d", rec.Code)
	}
	if strings.Contains(rec.Body.String(), "secret-host") {
		t.Fatalf("response leaks the cause: %s", rec.Body)
	}
}

func TestOpenAPIListsHealth(t *testing.T) {
	rec := get(t, func(context.Context) error { return nil }, "/openapi.json")
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"/health"`) {
		t.Fatalf("got %d %s", rec.Code, rec.Body)
	}
}
