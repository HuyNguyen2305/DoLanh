package notify

import (
	"context"
	"log/slog"
	"time"
)

// CodeSender delivers a sign-in code to a phone.
type CodeSender interface {
	SendCode(ctx context.Context, phone, code string) error
}

// Fake is a channel that writes codes to the log instead of sending them. For development and tests only.
type Fake string

// SendCode logs the code.
func (channel Fake) SendCode(ctx context.Context, phone, code string) error {
	slog.InfoContext(ctx, "fake sign-in code", "channel", string(channel), "phone", phone, "code", code)
	return nil
}

const channelTimeout = 5 * time.Second

type withBackup struct{ first, backup CodeSender }

// WithBackup sends through first, and through backup if that fails.
func WithBackup(first, backup CodeSender) CodeSender { return withBackup{first, backup} }

func (s withBackup) SendCode(ctx context.Context, phone, code string) error {
	err := sendWithin(ctx, s.first, phone, code)
	if err == nil {
		return nil
	}
	slog.WarnContext(ctx, "first channel failed, using the backup", "error", err)
	return sendWithin(ctx, s.backup, phone, code)
}

// sendWithin gives each channel its own time, so a stuck first channel leaves time for the backup.
func sendWithin(ctx context.Context, s CodeSender, phone, code string) error {
	ctx, cancel := context.WithTimeout(ctx, channelTimeout)
	defer cancel()
	return s.SendCode(ctx, phone, code)
}
