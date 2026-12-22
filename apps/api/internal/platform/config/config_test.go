package config

import (
	"strings"
	"testing"
)

func TestLoad(t *testing.T) {
	tests := []struct {
		name, url, port string
		wantErrs        []string
	}{
		{"valid", "postgres://x", "8081", nil},
		{"highest port", "postgres://x", "65535", nil},
		{"missing everything", "", "", []string{"DATABASE_URL", "API_PORT"}},
		{"port is not a number", "postgres://x", "abc", []string{"API_PORT"}},
		{"port is zero", "postgres://x", "0", []string{"API_PORT"}},
		{"port is too high", "postgres://x", "65536", []string{"API_PORT"}},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Setenv("DATABASE_URL", tt.url)
			t.Setenv("API_PORT", tt.port)
			c, err := Load()
			if len(tt.wantErrs) == 0 {
				if err != nil {
					t.Fatal(err)
				}
				if c.DatabaseURL != tt.url || c.Port == 0 {
					t.Fatalf("unexpected config: %+v", c)
				}
				return
			}
			if err == nil {
				t.Fatal("expected an error")
			}
			for _, want := range tt.wantErrs {
				if !strings.Contains(err.Error(), want) {
					t.Errorf("error %q does not mention %s", err, want)
				}
			}
		})
	}
}
