# Odoo project screenshots

Wired in `js/projects-catalog.js` (`odoo-food-wms`, `odoo-kds`).

## Food Distribution WMS → `food-wms/`

| File | Role |
|------|------|
| `cover.png` | Locations / warehouse structure (main card) |
| `1.png` … `5.png` | Gallery (purchase, stock, etc.) |

## KDS & POS → `kds/`

| File | Role |
|------|------|
| `cover.png` | Kitchen Display live board (main card) |
| `1.png` … `4.png` | Gallery (POS floor plan, related screens) |

Missing files fall back to the card icon. Blur client data before publishing if needed.

Each PNG keeps a matching `.webp` sibling for gallery delivery. The live renderer prefers WebP and falls back to the original PNG.
