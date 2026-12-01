import os
from PIL import Image

SHEETS_DIR = os.path.join("assets", "sheets")
OUT_DIR = os.path.join("assets", "cards")
os.makedirs(OUT_DIR, exist_ok=True)

GUTTER_RATIO = 0.03
INNER_TRIM = 0.012

card_index = 1

for sheet_num in range(1, 6):
    path = None
    for ext in (".jpg", ".jpeg", ".png", ".webp"):
        candidate = os.path.join(SHEETS_DIR, f"sheet{sheet_num}{ext}")
        if os.path.exists(candidate):
            path = candidate
            break

    if not path:
        print(f"[!] Fichier introuvable pour sheet{sheet_num}, ignoré.")
        continue

    img = Image.open(path).convert("RGB")
    w, h = img.size

    gutter_x = w * GUTTER_RATIO
    gutter_y = h * GUTTER_RATIO
    cell_w = (w - 2 * gutter_x) / 3.0
    cell_h = (h - 2 * gutter_y) / 3.0

    for row in range(3):
        for col in range(3):
            left = col * (cell_w + gutter_x) + cell_w * INNER_TRIM
            top = row * (cell_h + gutter_y) + cell_h * INNER_TRIM
            right = left + cell_w * (1 - 2 * INNER_TRIM)
            bottom = top + cell_h * (1 - 2 * INNER_TRIM)

            cropped = img.crop((int(left), int(top), int(right), int(bottom)))
            out_path = os.path.join(OUT_DIR, f"card_{card_index:02d}.png")
            cropped.save(out_path, "PNG")
            print(f"[OK] {out_path}")
            card_index += 1

print(f"\nTerminé ! {card_index - 1} cartes découpées dans {OUT_DIR}/")
