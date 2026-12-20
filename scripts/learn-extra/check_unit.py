#!/usr/bin/env python3
"""Checks one or more units without writing anything: python3 scripts/learn-extra/check_unit.py u16 u01
Runs the same build and translation checks as build.py for those units only, and reports the count per stage."""
import importlib.util, pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('learn_extra_build', HERE / 'build.py')
B = importlib.util.module_from_spec(spec); spec.loader.exec_module(B)
ok = True
for name in sys.argv[1:] or [p.stem for p in sorted((HERE / 'units').glob('u??.py'))]:
    try:
        mod = B.load(HERE / 'units' / (name + '.py'))
        qs = B.build(mod)
        i18n = HERE / 'units' / (name + '_i18n.py')
        data = B.load(i18n).I18N
        for lang in B.LANGS:
            assert lang in data, (name, 'no', lang)
            assert len(data[lang]) == len(mod.Q), (name, lang, 'rows', len(data[lang]), 'expected', len(mod.Q))
            for q, row, src in zip(qs, data[lang], mod.Q):
                assert len(row) == B.__dict__.get('SHAPE', {}).get(src[0], len(row)), (name, lang, src[2])
            B.translate_unit(mod, qs, lang, data[lang])
        print(name, len(qs), 'ok; by stage', {s: sum(1 for q in qs if q['stage_id'].endswith('S%02d' % s)) for s in range(1, 8)})
    except Exception as e:
        ok = False
        print(name, 'FAIL', repr(e)[:400])
sys.exit(0 if ok else 1)
