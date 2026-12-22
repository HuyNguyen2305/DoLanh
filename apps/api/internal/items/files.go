package items

import (
	"context"
	"crypto/rand"
	"errors"
	"log/slog"
	"net/http"
	"slices"
	"strings"
	"time"
)

// Problems with a file that a caller can explain.
var (
	ErrUnsupported  = errors.New("this kind of file is not accepted")
	ErrTooManyFiles = errors.New("too many files for this item")
)

const (
	maxFileBytes = 10 << 20
	maxPhotos    = 12
	maxPapers    = 12
	kindPhoto    = "photo"
)

// File is a photo or a paper that belongs to an item.
type File struct {
	ID          string `json:"id" format:"uuid"`
	Kind        string `json:"kind" enum:"photo,receipt,warranty,insurance,manual,other"`
	Name        string `json:"name" doc:"What the owner's file was called"`
	ContentType string `json:"contentType"`
	Size        int32  `json:"size" doc:"In bytes"`
	Locked      bool   `json:"locked" doc:"A paper from before the last handover, so it cannot be deleted"`

	key string
}

// AddFile saves a file with an item. Photos are drawn again without hidden details, papers stay as they are.
func (s *Service) AddFile(ctx context.Context, ownerID, itemID, kind, name string, data []byte) (File, error) {
	// Checked before the expensive part. The store checks again when it saves.
	if _, err := s.Get(ctx, ownerID, itemID); err != nil {
		return File{}, err
	}
	f := File{Kind: kind, Name: cleanFileName(name), ContentType: http.DetectContentType(data)}
	accepted := []string{"image/jpeg", "image/png", "image/webp"}
	if kind != kindPhoto {
		accepted = append(accepted, "application/pdf")
	}
	if !slices.Contains(accepted, f.ContentType) {
		return File{}, ErrUnsupported
	}
	if kind == kindPhoto {
		// A large photo needs a few hundred megabytes for a moment, so few at a time.
		select {
		case s.drawing <- struct{}{}:
		case <-ctx.Done():
			return File{}, ctx.Err()
		}
		var err error
		data, err = cleanPhoto(data)
		<-s.drawing
		if err != nil {
			return File{}, err
		}
		f.ContentType = "image/jpeg"
	}
	f.Size = int32(len(data)) //nolint:gosec // At most maxFileBytes, or one photo of photoSide.
	f.key = "items/" + itemID + "/" + rand.Text()

	if err := s.files.Put(ctx, f.key, data); err != nil {
		s.removeFiles(ctx, f.key)
		return File{}, err
	}
	id, err := s.store.addFile(ctx, ownerID, itemID, f)
	if err != nil {
		s.removeFiles(ctx, f.key)
		return File{}, err
	}
	f.ID = id
	return f, nil
}

// ReadFile returns a file of the owner's item and what is in it.
func (s *Service) ReadFile(ctx context.Context, ownerID, itemID, fileID string) (File, []byte, error) {
	f, err := s.store.file(ctx, ownerID, itemID, fileID)
	if err != nil {
		return File{}, nil, err
	}
	data, err := s.files.Get(ctx, f.key)
	return f, data, err
}

// DeleteFile removes a file from an item and from storage.
func (s *Service) DeleteFile(ctx context.Context, ownerID, itemID, fileID string) error {
	key, err := s.store.deleteFile(ctx, ownerID, itemID, fileID)
	if err == nil {
		s.removeFiles(ctx, key)
	}
	return err
}

// removeFiles deletes files that no item points to any more, even if the visitor has left.
//
// shortcut: a file that cannot be deleted is only logged, let the worker try again once it exists.
func (s *Service) removeFiles(ctx context.Context, keys ...string) {
	ctx, cancel := context.WithTimeout(context.WithoutCancel(ctx), 30*time.Second)
	defer cancel()
	for _, key := range keys {
		if err := s.files.Delete(ctx, key); err != nil {
			slog.ErrorContext(ctx, "file left behind in storage", "key", key, "error", err)
		}
	}
}

// cleanFileName keeps the last part of a path and at most 100 characters that can be shown.
func cleanFileName(name string) string {
	name = name[strings.LastIndexAny(name, `/\`)+1:]
	name = strings.Map(func(r rune) rune {
		if r < ' ' || r == 0x7F || r == '\uFFFD' {
			return -1
		}
		return r
	}, name)
	runes := []rune(strings.TrimSpace(name))
	if len(runes) > 100 {
		runes = runes[len(runes)-100:] // The end has the file type.
	}
	if len(runes) == 0 {
		return "file"
	}
	return string(runes)
}
