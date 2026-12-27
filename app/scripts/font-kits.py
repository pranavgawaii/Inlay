"""Rebuild the local webfont kits from the licensed source files."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo
import json

root = Path(__file__).resolve().parents[1]
fonts = root / "assets/fonts"
for face in json.loads((root / "scripts/fonts.json").read_text()):
    if "file" not in face:
        continue
    file = fonts / face["file"]
    license_file = root / "licenses" / (face["license"] + "-OFL.txt")
    family = face["name"]
    css = f"""@font-face {{
  font-family: "{family}";
  src: url("./{file.name}") format("{'woff2' if file.suffix == '.woff2' else 'truetype'}");
  font-weight: {face['weights']};
  font-style: normal;
  font-display: swap;
}}

.{file.stem} {{
  font-family: "{family}", {face['fallback']};
  font-weight: 400;
}}
"""
    with ZipFile(fonts / (file.stem + ".zip"), "w") as kit:
        for name, data in [(file.name, file.read_bytes()), ("OFL.txt", license_file.read_bytes()), ("font.css", css)]:
            kit.writestr(ZipInfo(name), data)
