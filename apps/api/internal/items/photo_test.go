package items

import (
	"bytes"
	"errors"
	"image"
	"image/color"
	"image/jpeg"
	"image/png"
	"testing"
)

// phonePhoto is a JPEG, red on the left and blue on the right, with EXIF as a phone writes it.
func phonePhoto(t *testing.T, w, h int, orientation byte) []byte {
	t.Helper()
	img := image.NewRGBA(image.Rect(0, 0, w, h))
	for y := range h {
		for x := range w {
			c := color.RGBA{R: 255, A: 255}
			if x >= w/2 {
				c = color.RGBA{B: 255, A: 255}
			}
			img.SetRGBA(x, y, c)
		}
	}
	var buf bytes.Buffer
	if err := jpeg.Encode(&buf, img, nil); err != nil {
		t.Fatal(err)
	}
	exif := append([]byte("Exif\x00\x00MM\x00\x2A\x00\x00\x00\x08\x00\x01\x01\x12\x00\x03\x00\x00\x00\x01\x00"), orientation, 0, 0, 0, 0, 0, 0)
	exif = append(exif, "GPS 10.7769 106.7009"...)
	segment := append([]byte{0xFF, 0xE1, 0, byte(len(exif) + 2)}, exif...) //nolint:gosec // Far below 255.
	return append(append([]byte{0xFF, 0xD8}, segment...), buf.Bytes()[2:]...)
}

func TestCleanPhotoRemovesPlaceAndTurnsUpright(t *testing.T) {
	// The corner where the red half must end up: top left, or the opposite one.
	for orientation, redFirst := range map[byte]bool{1: true, 3: false, 6: true, 8: false} {
		out, err := cleanPhoto(phonePhoto(t, 80, 40, orientation))
		if err != nil {
			t.Fatal(err)
		}
		if bytes.Contains(out, []byte("Exif")) || bytes.Contains(out, []byte("GPS")) {
			t.Fatal("hidden details are still there")
		}
		img, err := jpeg.Decode(bytes.NewReader(out))
		if err != nil {
			t.Fatal(err)
		}
		size := img.Bounds()
		if portrait := size.Dy() > size.Dx(); portrait != (orientation >= 5) {
			t.Errorf("orientation %d: size %v", orientation, size)
		}
		r, _, b, _ := img.At(4, 4).RGBA()
		if (r > b) != redFirst {
			t.Errorf("orientation %d: wrong way round", orientation)
		}
	}
}

func TestCleanPhotoShrinksAndFillsTransparency(t *testing.T) {
	var buf bytes.Buffer
	if err := png.Encode(&buf, image.NewRGBA(image.Rect(0, 0, 3200, 800))); err != nil {
		t.Fatal(err)
	}
	out, err := cleanPhoto(buf.Bytes())
	if err != nil {
		t.Fatal(err)
	}
	img, err := jpeg.Decode(bytes.NewReader(out))
	if err != nil {
		t.Fatal(err)
	}
	if img.Bounds().Dx() != 1600 || img.Bounds().Dy() != 400 {
		t.Fatalf("got %v", img.Bounds())
	}
	if r, _, _, _ := img.At(5, 5).RGBA(); r < 0xF000 {
		t.Fatal("transparent became dark")
	}
}

func TestCleanPhotoRefusesBadFiles(t *testing.T) {
	var huge bytes.Buffer
	if err := png.Encode(&huge, image.NewGray(image.Rect(0, 0, 1, 1))); err != nil {
		t.Fatal(err)
	}
	claim := huge.Bytes()
	copy(claim[16:], []byte{0, 1, 0, 0, 0, 1, 0, 0}) // Claims 65536 x 65536. The checksum is then wrong too.
	good := phonePhoto(t, 80, 40, 1)
	for name, data := range map[string][]byte{"text": []byte("hello"), "empty": nil, "huge": claim, "cut off": good[:len(good)/3]} {
		if _, err := cleanPhoto(data); !errors.Is(err, ErrUnsupported) {
			t.Errorf("%s: got %v", name, err)
		}
	}
}

func FuzzOrientation(f *testing.F) {
	f.Add([]byte("\xFF\xD8\xFF\xE1\x00\x10Exif\x00\x00II*\x00\xFF\xFF\xFF\xFF"))
	f.Add([]byte("\xFF\xD8\xFF\xE1\x00\x00"))
	f.Fuzz(func(_ *testing.T, data []byte) { orientation(data) }) // Must not crash.
}

func TestCleanFileName(t *testing.T) {
	for in, want := range map[string]string{
		"hóa đơn.pdf": "hóa đơn.pdf", `C:\Users\hoa\a.jpg`: "a.jpg", "../../etc/x": "x", "a\r\nb.pdf": "ab.pdf", " ": "file", "x/": "file",
	} {
		if got := cleanFileName(in); got != want {
			t.Errorf("%q: got %q", in, got)
		}
	}
}
