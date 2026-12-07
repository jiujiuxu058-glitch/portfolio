from __future__ import annotations

import json
import shutil
from pathlib import Path

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "tmp" / "extracted"
PUBLIC = ROOT / "public" / "assets"
PORTFOLIO = SOURCE / "徐尧-作品集"
PORTRAITS = SOURCE / "人像照"
ROOMS = SOURCE / "房间图片"


def clean_dir(path: Path) -> None:
    if path.exists():
        shutil.rmtree(path)
    path.mkdir(parents=True, exist_ok=True)


def save_webp(source: Path, target: Path, max_side: int = 1800, quality: int = 88) -> dict:
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened)
        if image.mode not in ("RGB", "RGBA"):
            image = image.convert("RGBA" if "A" in image.getbands() else "RGB")
        original_size = image.size
        if max(image.size) > max_side:
            image.thumbnail((max_side, max_side), Image.Resampling.LANCZOS)
        target.parent.mkdir(parents=True, exist_ok=True)
        image.save(target, "WEBP", quality=quality, method=6)
        return {
            "source": str(source.relative_to(ROOT)),
            "file": str(target.relative_to(ROOT / "public")),
            "width": image.width,
            "height": image.height,
            "sourceWidth": original_size[0],
            "sourceHeight": original_size[1],
        }


clean_dir(PUBLIC / "portfolio")
clean_dir(PUBLIC / "rooms")
clean_dir(PUBLIC / "portraits")

manifest: dict[str, list[dict]] = {
    "portfolio": [],
    "rooms": [],
    "portraits": [],
}

for source in sorted(PORTFOLIO.glob("*")):
    if source.suffix.lower() not in {".jpg", ".jpeg", ".png", ".jp2"}:
        continue
    target = PUBLIC / "portfolio" / f"{source.stem.split('-')[0]}-{source.stem.split('-')[1]}.webp"
    item = save_webp(source, target)
    item["page"] = int(source.stem[1:3])
    manifest["portfolio"].append(item)

room_sequence = sorted(
    ROOMS.glob("image*"),
    key=lambda path: int("".join(char for char in path.stem if char.isdigit())),
)
for index, source in enumerate(room_sequence, 1):
    target = PUBLIC / "rooms" / f"room-image-{index:02d}.webp"
    item = save_webp(source, target, max_side=2000, quality=90)
    item["index"] = index
    manifest["rooms"].append(item)

for source in sorted(PORTRAITS.glob("*")):
    if source.suffix.lower() not in {".jpg", ".jpeg", ".png", ".jp2"}:
        continue
    target = PUBLIC / "portraits" / f"portrait-{source.stem[1:3]}.webp"
    item = save_webp(source, target, max_side=2200, quality=90)
    item["page"] = int(source.stem[1:3])
    manifest["portraits"].append(item)

(PUBLIC / "manifest.json").write_text(
    json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
)

print(
    f"Prepared {len(manifest['portfolio'])} portfolio assets, "
    f"{len(manifest['rooms'])} room assets, "
    f"{len(manifest['portraits'])} portrait images."
)
