"""Rebuilds index.html from src/: template + word data + page head."""
from pathlib import Path
src = Path(__file__).parent / "src"
page = (src / "template.html").read_text(encoding="utf-8").replace("__DATA__", (src / "words.json").read_text(encoding="utf-8")).replace("__PRIVATE__", (src / "private.json").read_text(encoding="utf-8"))
extra = {}
for f in sorted((src / "extra").glob("*.json")) if (src / "extra").exists() else []:
    [extra.setdefault(k, {}).update(v) for k, v in __import__("json").loads(f.read_text(encoding="utf-8")).items()]
page = page.replace("/*__AMIRAM_JS__*/", (src / "amiram.js").read_text(encoding="utf-8") + "\n" + (src / "parts.js").read_text(encoding="utf-8") + "\n" + (src / "widget.js").read_text(encoding="utf-8") + "\n(function(){const st=document.createElement('style');st.id='ds-css';st.textContent=" + __import__("json").dumps((src / "design.css").read_text(encoding="utf-8"), ensure_ascii=False) + ";document.head.appendChild(st)})();\n" + (src / "design.js").read_text(encoding="utf-8"))  # the look (src/design.*)
_am = __import__("json").loads((src / "amiram.json").read_text(encoding="utf-8"))
_am["xp"] = {}
for f in sorted((src / "amxpl").glob("*.json")) if (src / "amxpl").exists() else []:
    _am["xp"].update(__import__("json").loads(f.read_text(encoding="utf-8")))
_am["sb"] = {}
for f in sorted((src / "sbank").glob("*.json")) if (src / "sbank").exists() else []:
    _am["sb"].update(__import__("json").loads(f.read_text(encoding="utf-8")))
_am["nr"] = __import__("json").loads((src / "near.json").read_text(encoding="utf-8")) if (src / "near.json").exists() else {}
_am["bs"] = __import__("json").loads((src / "badsense.json").read_text(encoding="utf-8")) if (src / "badsense.json").exists() else {}
_am["mf"] = __import__("json").loads((src / "mfreq.json").read_text(encoding="utf-8")) if (src / "mfreq.json").exists() else {}
import sys as _s0; _s0.path.insert(0, str(Path(__file__).parent / "tools")); from audio_util import fnv as _f0
_bt = {x[0] for v in _am["sb"].values() for x in v.get("e", [])} | {x[1] for v in _am["sb"].values() for x in v.get("h", [])}
_am["sbm"] = sorted(t for t in _bt if not (Path(__file__).parent / "audio" / "s" / (_f0(t) + ".mp3")).exists())  # bank sentences without a recording
(Path(__file__).parent / "amiram.json").write_text(__import__("json").dumps(_am, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
import sys as _s; _s.path.insert(0, str(Path(__file__).parent / "tools")); from audio_util import fnv as _fnv
_ax = __import__("json").loads((src / "audx.json").read_text(encoding="utf-8")) if (src / "audx.json").exists() else []
_ax = [w for w in _ax if (Path(__file__).parent / "audio" / "w" / (_fnv(w) + ".mp3")).exists()]  # only forms whose recording exists
_as = __import__("json").loads((src / "auds_all.json").read_text(encoding="utf-8")) if (src / "auds_all.json").exists() else []
_as = [t for t in _as if (Path(__file__).parent / "audio" / "s" / (_fnv(t) + ".mp3")).exists()]  # exam sentences whose recording exists
page = page.replace("__AUDS__", __import__("json").dumps(_as, ensure_ascii=False, separators=(",", ":")))
page = page.replace("__AUDX__", __import__("json").dumps(_ax, separators=(",", ":")))
page = page.replace("__EXTRA__", __import__("json").dumps(extra, ensure_ascii=False, separators=(",", ":")))
i = page.index('<div class="app"')
out = (src / "head.html").read_text(encoding="utf-8") + page[:i] + "</head>\n<body>\n" + page[i:] + "\n</body>\n</html>\n"
(Path(__file__).parent / "index.html").write_text(out, encoding="utf-8")
print("index.html rebuilt")
