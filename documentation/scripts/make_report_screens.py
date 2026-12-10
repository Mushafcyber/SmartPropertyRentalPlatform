from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[2]
out = root / "report-assets" / "screens"
out.mkdir(parents=True, exist_ok=True)
names = [
    "01-login",
    "02-properties",
    "03-property-details",
    "05-tenant-recommendations",
    "06-tenant-enquiries",
    "07-owner-dashboard",
    "08-owner-enquiries",
    "09-admin-dashboard",
    "10-community",
    "13-mobile-properties",
    "14-register-name-validation",
]
for name in names:
    image = Image.open(root / "screenshots" / f"{name}.png")
    limit = 900 if name == "13-mobile-properties" else 1100
    crop = image.crop((0, 0, image.width, min(image.height, limit)))
    width = 500 if name == "13-mobile-properties" else 1200
    height = int(crop.height * width / crop.width)
    crop.resize((width, height), Image.LANCZOS).save(out / f"{name}.png", optimize=True)
    print(name, crop.size, "->", (width, height))
