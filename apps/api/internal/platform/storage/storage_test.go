package storage

import (
	"testing"
)

func TestLocal(t *testing.T) {
	files, err := OpenLocal(t.TempDir() + "/new/folder")
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = files.Close() }()
	ctx := t.Context()

	if err := files.Put(ctx, "items/a/b", []byte("hello")); err != nil {
		t.Fatal(err)
	}
	if got, err := files.Get(ctx, "items/a/b"); err != nil || string(got) != "hello" {
		t.Fatalf("got %q, %v", got, err)
	}
	for range 2 {
		if err := files.Delete(ctx, "items/a/b"); err != nil {
			t.Fatal(err)
		}
	}
	if _, err := files.Get(ctx, "items/a/b"); err == nil {
		t.Fatal("still there")
	}
	for _, key := range []string{"../outside", "/etc/passwd", "a/../../outside"} {
		if err := files.Put(ctx, key, []byte("x")); err == nil {
			t.Errorf("%s: wrote outside the folder", key)
		}
	}
}
