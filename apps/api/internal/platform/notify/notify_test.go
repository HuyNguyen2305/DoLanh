package notify

import (
	"context"
	"errors"
	"testing"
	"testing/synctest"
)

type stub func(context.Context) error

func (s stub) SendCode(ctx context.Context, _, _ string) error { return s(ctx) }

func TestWithBackup(t *testing.T) {
	ok := func(context.Context) error { return nil }
	fail := func(context.Context) error { return errors.New("down") }
	stuck := func(ctx context.Context) error { <-ctx.Done(); return ctx.Err() }
	tests := []struct {
		name          string
		first, backup stub
		wantBackup    bool
		wantErr       bool
	}{
		{"first works", ok, ok, false, false},
		{"first fails", fail, ok, true, false},
		{"first is stuck", stuck, ok, true, false},
		{"both fail", fail, fail, true, true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			synctest.Test(t, func(t *testing.T) {
				usedBackup := false
				backup := stub(func(ctx context.Context) error {
					usedBackup = true
					if ctx.Err() != nil {
						t.Error("backup started with no time left")
					}
					return tt.backup(ctx)
				})
				err := WithBackup(tt.first, backup).SendCode(t.Context(), "+84900000000", "123456")
				if (err != nil) != tt.wantErr || usedBackup != tt.wantBackup {
					t.Fatalf("err=%v usedBackup=%v", err, usedBackup)
				}
			})
		})
	}
}
