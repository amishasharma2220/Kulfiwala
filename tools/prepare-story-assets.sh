#!/usr/bin/env bash
# Rebuilds the homepage "kulfi story" assets in Frontend/public/story from the
# original AI-generated files. Needs ffmpeg and python3 with pillow, numpy, opencv.
#
#   tools/prepare-story-assets.sh signature-kulfi.png floating-pistachios.png \
#     floating-saffron.png floating-cardamom.png Commercial_for_Kulfiwala_kulfi_8ee044b5.mp4
#
# Ingredient sheets already carry real alpha, so each ingredient is cut out by
# its own connected alpha region (original soft edges kept, neighbours masked
# out, dust specks and the generator's faint sparkle mark skipped) and saved
# as lossy WebP with lossless alpha. The component only uses some of the pieces.
set -euo pipefail
KULFI=$1 PISTA=$2 KESAR=$3 ELAICHI=$4 VIDEO=$5
OUT="$(dirname "$0")/../Frontend/public/story"
mkdir -p "$OUT/ingredients" "$OUT/frames/desktop" "$OUT/frames/mobile"

python3 - "$OUT" "$KULFI" "$PISTA" "$KESAR" "$ELAICHI" <<'PY'
import sys, numpy as np, cv2
from PIL import Image
out, kulfi, *sheets = sys.argv[1:]
def pieces(path, min_area=60):
    im = np.array(Image.open(path).convert("RGBA")); a = im[..., 3]
    m = cv2.morphologyEx((a > 6).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    res = []
    for i in range(1, n):
        x, y, w, h, area = st[i]
        own = cv2.dilate((lab == i).astype(np.uint8), np.ones((5, 5), np.uint8))
        x0, y0 = max(x - 6, 0), max(y - 6, 0); x1, y1 = x + w + 6, y + h + 6
        c = im[y0:y1, x0:x1].copy(); c[..., 3] = c[..., 3] * own[y0:y1, x0:x1]
        if area >= min_area and c[..., 3].max() >= 200: res.append((area, c))  # faint = sparkle mark
    return [c for _, c in sorted(res, key=lambda r: -r[0])]
save = lambda c, p, q=88: Image.fromarray(c).save(p, "WEBP", quality=q, method=6, alpha_quality=100, exact=True)
save(pieces(kulfi)[0], f"{out}/signature-kulfi.webp", 90)
for name, path in zip(["pista", "kesar", "elaichi"], sheets):
    for k, c in enumerate(pieces(path), 1): save(c, f"{out}/ingredients/{name}-{k:02d}.webp")
PY

# Scroll-scrubbed commercial → frame sequences (canvas). Landscape: every 2nd
# frame at 1280×720. Portrait: every 3rd frame, centre 4:5 crop at 576×720.
ffmpeg -v error -y -i "$VIDEO" -an -vf "select='not(mod(n\,2))',scale=1280:720:flags=lanczos" -vsync vfr \
  -c:v libwebp -quality 72 -compression_level 6 "$OUT/frames/desktop/%03d.webp"
ffmpeg -v error -y -i "$VIDEO" -an -vf "select='not(mod(n\,3))',crop=576:720:352:0" -vsync vfr \
  -c:v libwebp -quality 68 -compression_level 6 "$OUT/frames/mobile/%03d.webp"
echo "done → $OUT"
