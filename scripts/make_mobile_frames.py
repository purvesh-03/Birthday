"""Optional: make lighter phone versions of the camera frames (centre crop, smaller).
Run from the project root: npm run mobile-frames   (needs: pip install pillow)"""
from pathlib import Path
from PIL import Image
root = Path("public/assets/camera")
for f in sorted((root / "frames").glob("frame_*.webp")):
    im = Image.open(f).convert("RGB")
    w, h = im.size
    cw = round(h * 816 / 1080)  # the sharp portrait area in the middle
    im = im.crop(((w - cw) // 2, 0, (w + cw) // 2, h)).resize((648, 858), Image.LANCZOS)
    im.save(root / "frames-mobile" / f.name, "WEBP", quality=76)
