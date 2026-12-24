"""src/near.json – words of the dictionary that are close in meaning in English (WordNet 3.0, Princeton), so they never stand
together as answer options: {"s": {word: [synonyms / more general / more specific]}, "w": {word: [same family]}}.
Needs nltk + the wordnet corpus (NLTK_DATA=/tmp/nltk; the zip comes from github.com/nltk/nltk_data)."""
import json
from pathlib import Path
from collections import defaultdict
from nltk.corpus import wordnet as wn
R = Path(__file__).parent.parent / "src"
W = sorted({w[0].lower().strip() for w in json.loads((R / "words.json").read_text(encoding="utf-8"))})
TOP = 3  # the common senses of each part of speech
syn, own = {}, defaultdict(set)
for w in W:
    s = set()
    for pos in "nvar":
        s |= set(wn.synsets(w.replace(" ", "_"), pos=pos)[:TOP])
    syn[w] = s
    for x in s: own[x].add(w)
S, F = defaultdict(set), defaultdict(set)
for w in W:
    for x in syn[w]:
        for y in [x, *x.hypernyms(), *x.hyponyms(), *x.similar_tos(), *x.verb_groups()]: S[w] |= own.get(y, set())
        for h in x.hypernyms():
            if (h.pos() == "n" and h.min_depth() >= 5 or h.pos() == "v" and h.min_depth() >= 1) and len(h.hyponyms()) <= 40:
                for y in h.hyponyms(): F[w] |= own.get(y, set())
for w in W:
    for b in list(S[w]): S[b].add(w)
o = {"s": {w: sorted(S[w] - {w}) for w in W if S[w] - {w}}, "w": {w: sorted(F[w] - S[w] - {w}) for w in W if F[w] - S[w] - {w}}}
(R / "near.json").write_text(json.dumps(o, separators=(",", ":")), encoding="utf-8")
print(len(W), len(o["s"]), len(o["w"]), sum(map(len, o["s"].values())), sum(map(len, o["w"].values())))
for w in "rat illness perform preserve accept reduce teacher increase happy".split(): print(w, o["s"].get(w), "|", o["w"].get(w, [])[:15])
