# Anime Collection

## Current State
New project with no existing application logic.

## Requested Changes (Diff)

### Add
- Public anime collection page showing all anime in a grid (cover image, title, genre, rating, short description)
- Anime detail view (full description, metadata)
- Admin-only management: add, edit, delete anime entries
- Image upload per anime entry (stored via blob-storage)
- Authorization so only the owner/admin can manage content
- Fields per anime: title, description, genre, rating (1-10), status (Watching/Completed/Plan to Watch/Dropped), episode count

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
1. Backend: stable store of Anime records (id, title, description, genre, rating, status, episodeCount, imageId, createdAt)
2. Backend CRUD: addAnime, updateAnime, deleteAnime (admin only), listAnime, getAnime (public)
3. Frontend: public grid view with cards, detail modal/page
4. Frontend: admin panel (protected) to add/edit/delete entries and upload cover images via blob-storage
5. Authorization: principal-based admin check
