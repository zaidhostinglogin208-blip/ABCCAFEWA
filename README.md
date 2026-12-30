# RAHAT CAFÉ — 3D Interactive Menu Book

A premium, realistic 3D restaurant menu book in warm mitti tones
(terracotta, mitti brown, cream, warm beige, natural paper, dark coffee type).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000  (menu book)
                   # http://localhost:3000/admin  (owner panel)
npm run build
npm run start
```

Default owner password for this first run: `rahatcafe123`.
**Set your own before going live** in the server environment:

```
ADMIN_PASSWORD=your-strong-password
```

## How guests use it

- The book starts **closed**. Scrolling brings it to the centre, opens the
  cover, and then turns each leaf — one page-turn per screen of scroll.
  Prev/Next buttons, page corners and ←/→ arrow keys do the same.
- The **host** stands beside the book and gestures as the reading progresses
  (wave → welcome → presenting each chapter → pointing when you tap a dish).
- **Tap any dish** for a smooth camera zoom-in with dish details.
- **Category chips** (top bar) jump straight to a chapter.
- **List view** (top toggle) is the accessible alternative — the same menu
  as calm, readable paper cards. Recommended on small phones.
- Blank prices are hidden from guests. When the owner adds a price in the
  admin panel, it appears automatically.

## Owner panel (`/admin`)

Login with `ADMIN_PASSWORD`, then:

- Add / rename / reorder / delete **categories**
- Add / rename dishes, edit **pieces** and **prices**
- Mark dishes **available / unavailable**, **hide / restore** them
- **Reorder** dishes with ↑ ↓
- **Upload or replace a food photo** (only use real, approved photos of the dish)
- Press **Save changes** — the customer book re-paginates itself instantly.

Saves are written to `data/menu-store.json` (created on first save).
The seed menu lives in `data/menu.json`. No source-code edits are ever
needed for menu changes.

## Adding future menu chapters

Everything is data-driven: `lib/paginate.ts` turns the structured menu into
book pages (first page of a chapter holds 6 dishes, continuation pages 8).
Add a category in `/admin`, or append to `data/menu.json`, and the book
grows new pages by itself. Nothing about individual dishes is hardcoded in
the 3D components.

## Current menu (67 dishes)

| Chapter | Dishes |
|---|---|
| MITTI KE RANG MEIN TANDOORI | 18 |
| TANDOOR KA TOHFA — NAAN / ROTI | 8 |
| KHAZANA CHICKEN GRAVY | 33 |
| KHAZANA MUTTON GRAVY | 8 |

Names, spellings and piece counts are exactly as supplied by the café.
No prices, ingredients or descriptions were invented; no stock food photos
are used (photo slots stay empty until the owner uploads real photos).

## Optional: Supabase backend

`supabase/setup.sql` contains the production schema (categories, items,
admins, RLS policies, `dish-photos` storage bucket) seeded with the same
67 dishes, so the store can be migrated from the local JSON file to
Supabase without changing the menu shape (`lib/menu.ts` types).
