// Command server serves the HTTP API used by the website and mobile app.
package main

import (
	"context"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/app"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/config"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/database"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/identity"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/notify"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/storage"
)

func main() {
	if err := run(); err != nil {
		slog.Error("server stopped", "error", err)
		os.Exit(1)
	}
}

func run() error {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	cfg, err := config.Load()
	if err != nil {
		return err
	}
	pool, err := database.Open(ctx, cfg.DatabaseURL)
	if err != nil {
		return err
	}
	defer pool.Close()

	files, err := storage.OpenLocal(cfg.StorageDir)
	if err != nil {
		return fmt.Errorf("open file storage: %w", err)
	}
	defer func() { _ = files.Close() }()

	// Zalo first, SMS if that fails. Both are fakes until the real accounts exist.
	sender := notify.WithBackup(notify.Fake("zalo"), notify.Fake("sms"))
	srv := &http.Server{
		Addr:              fmt.Sprintf(":%d", cfg.Port),
		Handler:           app.New(pool, sender, identity.Fake{}, files),
		ReadHeaderTimeout: 5 * time.Second,
	}
	failed := make(chan error, 1)
	go func() { failed <- srv.ListenAndServe() }()
	slog.Info("server starting", "addr", srv.Addr)

	select {
	case err := <-failed:
		return err
	case <-ctx.Done():
	}
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		return fmt.Errorf("shut down: %w", err)
	}
	return nil
}
