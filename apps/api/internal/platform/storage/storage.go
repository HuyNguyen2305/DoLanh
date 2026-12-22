package storage

import (
	"context"
	"errors"
	"io/fs"
	"os"
	"path"
)

// Files is a place to keep files, each under a key such as "items/ab/cd".
type Files interface {
	Put(ctx context.Context, key string, data []byte) error
	Get(ctx context.Context, key string) ([]byte, error)
	// Delete succeeds if the file is already gone.
	Delete(ctx context.Context, key string) error
}

// Local keeps files in a folder on this computer. For development, until a hosting service is chosen.
type Local struct{ root *os.Root }

// OpenLocal uses the folder dir and creates it if needed.
func OpenLocal(dir string) (*Local, error) {
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return nil, err
	}
	root, err := os.OpenRoot(dir)
	if err != nil {
		return nil, err
	}
	// Uploads must never be committed, wherever the folder is.
	if err := root.WriteFile(".gitignore", []byte("*\n"), 0o600); err != nil {
		return nil, errors.Join(err, root.Close())
	}
	return &Local{root}, nil
}

// Close lets go of the folder.
func (l *Local) Close() error { return l.root.Close() }

// Put saves a file.
func (l *Local) Put(_ context.Context, key string, data []byte) error {
	if err := l.root.MkdirAll(path.Dir(key), 0o700); err != nil {
		return err
	}
	return l.root.WriteFile(key, data, 0o600)
}

// Get reads a file.
func (l *Local) Get(_ context.Context, key string) ([]byte, error) { return l.root.ReadFile(key) }

// Delete removes a file.
func (l *Local) Delete(_ context.Context, key string) error {
	if err := l.root.Remove(key); !errors.Is(err, fs.ErrNotExist) {
		return err
	}
	return nil
}
