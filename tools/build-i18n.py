#!/usr/bin/env python3
"""Writes the wording in tools/strings.py into index.html, between the I18N markers."""
import json, os, re, sys
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)
from strings import S, NAMES
ref = set(S['en'])
for l, d in S.items():
    miss, extra = ref - set(d), set(d) - ref
    if miss or extra: sys.exit(f"{l}: missing {sorted(miss)} extra {sorted(extra)}")
    for k, v in d.items():
        if sorted(re.findall(r"\{\d\}", v)) != sorted(re.findall(r"\{\d\}", S['en'][k])): sys.exit(f"{l}.{k}: placeholders differ")
block = "/*I18N-START*/\nconst LANGS=" + json.dumps(NAMES, ensure_ascii=False) + ";\nconst I18N={\n" + ",\n".join(
    l + ":" + json.dumps(d, ensure_ascii=False, separators=(",", ":")) for l, d in S.items()) + "\n};\n/*I18N-END*/"
p = os.path.join(here, "..", "index.html"); s = open(p, encoding="utf-8").read()
a, b = s.index("/*I18N-START*/"), s.index("/*I18N-END*/") + len("/*I18N-END*/")
open(p, "w", encoding="utf-8").write(s[:a] + block + s[b:])
print("wrote", len(S), "languages,", len(ref), "strings each")
