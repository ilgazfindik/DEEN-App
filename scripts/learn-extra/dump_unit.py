#!/usr/bin/env python3
"""Prints every Turkish question already in a unit (core bank + extra file) so new ones do not repeat them:
python3 scripts/learn-extra/dump_unit.py u05"""
import importlib.util, json, pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
name = sys.argv[1]
spec = importlib.util.spec_from_file_location(name, HERE / 'units' / (name + '.py'))
mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
core = json.load(open(HERE.parents[1] / 'src' / 'data' / 'questions.json', encoding='utf-8'))
core = [q for q in core if q.get('unit') == mod.SLUG]
print('#', mod.UNIT, mod.SLUG, 'core', len(core), 'extra', len(mod.Q))
for q in core:
    print('C', q['stage_id'], '|', q.get('question_tr'), '=>', q.get('correct_answer') or q.get('pairs') or q.get('correct_order'))
for r in mod.Q:
    print('X S%d' % r[1], r[0], r[2], '|', r[5], '=>', r[6])
