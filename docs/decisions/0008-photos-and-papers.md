# 0008: Photos and papers

**Date:** 2026-12-22. **Status:** accepted. Files stay on the developer's computer until a hosting service in Vietnam is chosen.

**Decision:** photos and papers belong to the item and pass through the API. This replaces the first plan, in which the browser would upload straight to storage and photos would belong to a listing.

- **Why through the API:** phone photos often hide the place where they were taken, which would reveal a landlord's address. The API draws every photo again, at most 1600 pixels wide or high, so only the picture is left.
- **While adding an item,** photos can be chosen in the form. The browser sends them once the item is saved, because a photo belongs to an item (added 2026-12-23).
- **Papers** are kept exactly as they arrive, including anything hidden in them. Only the owner can open them, and they must never be published.
- **Accepted:** JPG, PNG and WebP, and PDF for papers. The API looks at the content, not the file name. At most 10 MB for each file, with 12 photos and 12 papers for each item.
- **PDFs are downloaded,** not opened inside our site, because they can hold scripts.
- **Deleting** a file or an item also deletes it from storage. If that fails, it is only logged for now.

**Library:** `golang.org/x/image`, from the Go team, to shrink pictures and read WebP. The standard library does neither.

**Later:** the hosting service becomes a second implementation of `storage.Files`. iPhones turn their HEIC photos into JPG when uploading from the photo library, but a HEIC file from a computer is refused.
