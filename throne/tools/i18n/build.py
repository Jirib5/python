#!/usr/bin/env python3
"""en_*.json parçalarını www/js/i18n/en.js kataloğunda birleştirir."""
import json, glob, os
here = os.path.dirname(os.path.abspath(__file__))
out = {}
for f in sorted(glob.glob(os.path.join(here, "en_*.json"))):
    out.update(json.load(open(f, encoding="utf-8")))
dst = os.path.join(here, "..", "..", "www", "js", "i18n", "en.js")
with open(dst, "w", encoding="utf-8") as fh:
    fh.write("// Otomatik üretildi: tools/i18n/build.py. Elle değiştirmeyin; tools/i18n/en_*.json dosyalarını düzenleyin.\n")
    fh.write("export default " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("entries:", len(out))
