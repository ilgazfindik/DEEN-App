#!/usr/bin/env python3
"""Builds assets/learn/intro-cards.js: up to three short facts shown before the first lesson of a stage.

Every card is the explanation of a question that is already in the bank, in the five languages: units 1-15 from
intro_texts.json (exported from the running app; a few were reworded so that they stand alone, and verse numbers were
added), units 16-30 from units/*.py.
Which ones are used is chosen by hand in intro_picks.json."""
import importlib.util
import json
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE / 'units'))
LANGS = ['tr', 'en', 'de', 'fr', 'ar']


def load(path):
    spec = importlib.util.spec_from_file_location(path.stem, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


picks = json.loads((HERE / 'intro_picks.json').read_text(encoding='utf-8'))
texts = json.loads((HERE / 'intro_texts.json').read_text(encoding='utf-8'))
out = {}
for stage, ids in picks.items():
    unit = int(stage[1:3])
    cards = []
    if unit >= 16:
        base = load(HERE / 'units' / f'u{unit:02d}.py')
        i18n = load(HERE / 'units' / f'u{unit:02d}_i18n.py')
        rows = {q[2]: q for q in base.Q}
        for cid in ids:
            card = {'tr': rows[cid][-1]}
            for lang in LANGS[1:]:
                card[lang] = getattr(i18n, lang.upper())[cid][-2]
            cards.append(card)
    else:
        cards = [texts['DEEN-' + i] for i in ids]
    for c in cards:
        for lang in LANGS:
            assert isinstance(c[lang], str) and len(c[lang]) > 15, (stage, lang, c)
    out[stage] = [[c[lang] for lang in LANGS] for c in cards]

body = ',\n'.join(' ' + json.dumps(k) + ':' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for k, v in out.items())
js = (HERE / 'intro_runtime.js').read_text(encoding='utf-8').replace('/*CARDS*/', '{\n' + body + '\n}')
(HERE.parents[1] / 'assets/learn/intro-cards.js').write_text(js, encoding='utf-8')
print('intro cards:', len(out), 'stages,', sum(len(v) for v in out.values()), 'cards')
