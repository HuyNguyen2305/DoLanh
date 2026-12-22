package config

import (
	"strings"
	"testing"
)

func TestLoad(t *testing.T) {
	tests := []struct {
		name, url, port, provider string
		wantErrs                  []string
	}{
		{"valid", "postgres://x", "8081", "fake", nil},
		{"highest port", "postgres://x", "65535", "fake", nil},
		{"missing everything", "", "", "", []string{"DATABASE_URL", "STORAGE_DIR", "API_PORT", "NOTIFY_PROVIDER", "IDENTITY_PROVIDER"}},
		{"port is not a number", "postgres://x", "abc", "fake", []string{"API_PORT"}},
		{"port is zero", "postgres://x", "0", "fake", []string{"API_PORT"}},
		{"port is too high", "postgres://x", "65536", "fake", []string{"API_PORT"}},
		{"unknown providers", "postgres://x", "8081", "other", []string{"NOTIFY_PROVIDER", "IDENTITY_PROVIDER"}},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Setenv("DATABASE_URL", tt.url)
			t.Setenv("STORAGE_DIR", tt.url) // Missing together with the database.
			t.Setenv("API_PORT", tt.port)
			t.Setenv("NOTIFY_PROVIDER", tt.provider)
			t.Setenv("IDENTITY_PROVIDER", tt.provider)
			c, err := Load()
			if len(tt.wantErrs) == 0 {
				if err != nil {
					t.Fatal(err)
				}
				if c.DatabaseURL != tt.url || c.StorageDir != tt.url || c.Port == 0 {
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
