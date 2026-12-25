"""Reading of an ayah in Latin letters, worked out from the fully vowelled Uthmani text by rule (no outside text is used).

read(ar, 'tr') gives the spelling Turkish readers know, read(ar, 'la') a spelling for English, German and French.
The ayah is read as it sounds when one stops at its end."""
import re
import unicodedata

SH, SUK, FA, KA, DA, DAG = '\u0651', '\u0652', '\u064e', '\u0650', '\u064f', '\u0670'
TAN = {'\u064b': FA, '\u064d': KA, '\u064c': DA}
SMALL_WAW, SMALL_YEH, SILENT, IQLAB = '\u06e5', '\u06e6', '\u06df', '\u06e2'
WASL = '\u0671'
TR = {'ب': 'b', 'ت': 't', 'ث': 's', 'ج': 'c', 'ح': 'h', 'خ': 'h', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'ş',
      'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': "'", 'غ': 'ğ', 'ف': 'f', 'ق': 'k', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n',
      'ه': 'h', 'و': 'v', 'ي': 'y', 'ى': 'y', 'ة': 't'}
LA = dict(TR, **{'ث': 'th', 'ج': 'j', 'ح': 'ḥ', 'خ': 'kh', 'ذ': 'dh', 'ش': 'sh', 'ص': 'ṣ', 'ض': 'ḍ', 'ط': 'ṭ', 'ظ': 'ẓ',
                 'ع': '‘', 'غ': 'gh', 'ق': 'q', 'و': 'w'})
HAMZA = 'ءأإؤئ'
HEAVY = set('خصضطظغق')
BACK = HEAVY | set('حع')


def units(word):
    out = []
    # the madd sign only lengthens a letter that is long anyway
    for ch in unicodedata.normalize('NFC', unicodedata.normalize('NFD', word).replace('\u0653', '')):
        if unicodedata.combining(ch) or ch in (SMALL_WAW, SMALL_YEH):
            if out:
                out[-1][1].add(ch)
        elif ch in ('ـ',):
            out.append([ch, set()])
        elif '\u0600' <= ch <= '\u06ff' and unicodedata.category(ch) == 'Lo':
            out.append([ch, set()])
    # a tatweel only carries a mark (dagger alif, hamza)
    res = []
    for c, m in out:
        if c == 'ـ':
            if '\u0654' in m:
                res.append(['ء', m - {'\u0654'}])
            elif res:
                res[-1][1].update(m)
        else:
            if '\u0654' in m:
                c = 'ء'
                m = m - {'\u0654'}
            res.append([c, m])
    return res


def sounds(word):
    """[(kind, value, marks)]: C consonant, V short vowel, L long vowel, W joining alif, N the n of a tanwin."""
    u, out = units(word), []
    i = 0
    while i < len(u):
        c, m = u[i]
        prev = out[-1] if out else None
        vowel = next((v for v in (FA, KA, DA) if v in m), None)
        tan = next((t for t in TAN if t in m), None)
        if SILENT in m:
            i += 1
            continue
        if c == WASL:
            out.append(('W', None, m))
            i += 1
            continue
        if c == 'آ':
            out += [('C', 'ء', m), ('L', FA, m)]
            i += 1
            continue
        plain = not vowel and not tan and SUK not in m and SH not in m
        if c in 'اىوي' and plain and prev and prev[0] == 'V':
            if DAG in m or c == 'ا' or (c == 'ى' and prev[1] == FA):
                if prev[1] == FA:
                    out[-1] = ('L', FA, m)
                    i += 1
                    continue
            if (c in 'ىي' and prev[1] == KA) or (c == 'و' and prev[1] == DA):
                out[-1] = ('L', prev[1], m)
                i += 1
                continue
        if c in 'اى' and plain:
            i += 1                      # carrier of a tanwin, or an alif that is not read
            continue
        # the l of the article before a "sun" letter is not read
        if c == 'ل' and plain and prev and prev[0] == 'W' and i + 1 < len(u) and SH in u[i + 1][1]:
            out[-1] = ('W', 'sun', m)
            if u[i + 1][0] != 'ل':
                i += 1
                continue
            i += 1
            c, m = u[i]
            vowel = next((v for v in (FA, KA, DA) if v in m), None)
            tan = None
        base = 'ء' if c in HAMZA else c
        if SH in m:
            if out and out[-1][0] == 'C' and SUK not in out[-1][2] and 'half' not in out[-1][2]:
                out.pop()               # ‘abadtum is said ‘abattum
            out.append(('C', base, {'half'}))
        out.append(('C', base, m))
        if vowel:
            long = DAG in m or (SMALL_WAW in m and vowel == DA) or (SMALL_YEH in m and vowel == KA)
            out.append(('L' if long else 'V', vowel, m))
        elif DAG in m:
            out.append(('L', FA, m))
        elif tan:
            out += [('V', TAN[tan], m), ('N', 'ن', m)]
        i += 1
    skel = ''.join(c for c, _ in u)
    if re.search('(ٱل|ل)له$', skel):    # the name Allah: its long a is not written
        for k in range(len(out) - 1, 0, -1):
            if out[k][0] == 'V' and out[k - 1][1] == 'ل':
                out[k] = ('L', FA, out[k][2])
                break
    # n that sounds like m
    out = [('C', 'م', s[2]) if s[0] == 'C' and s[1] == 'ن' and IQLAB in s[2] else s for s in out]
    return out, skel


def read(text, scheme='tr'):
    words = [w for w in (sounds(w) for w in text.split()) if w[0]]
    n = len(words)
    seqs = [list(s) for s, _ in words]
    # the end of the ayah: one stops
    last = seqs[-1]
    if last[-1][0] == 'N':
        last.pop()
        v = last.pop()
        if v[1] == FA and last[-1][1] != 'ة':
            last.append(('L', FA, set()))
    elif last[-1][0] == 'V':
        last.pop()
    elif last[-1][0] == 'L' and last[-1][2] & {SMALL_WAW, SMALL_YEH}:
        last.pop()
    if last[-1][1] == 'ة':
        last[-1] = ('C', 'ه', set())
    chunks = []
    for i, s in enumerate(seqs):
        if i and chunks and chunks[-1][-1][0] == 'N' and s[0][1] == 'ب':
            chunks[-1][-1] = ('N', 'م', set())
        k = next((j for j, x in enumerate(s) if x[0] == 'W'), None)
        if k is None:
            if i and len(s) > 1 and s[0][0] == 'C' and s[0][2] == {'half'} and chunks:   # assimilation from the word before
                p = chunks[-1]
                if p[-1][0] in 'CN':
                    p[-1] = s[0]
                s = s[1:]
            chunks.append(s)
            continue
        head, tail = s[:k], s[k + 1:]
        article = s[k][1] == 'sun' or (len(tail) > 1 and tail[0][1] == 'ل' and bool({SUK, 'half'} & tail[0][2]))
        if head:                                        # wa-l-..., fa-stam...
            if head[-1][0] == 'L':
                head[-1] = ('V',) + head[-1][1:]
            if article and not (tail[0][1] == 'ل' and 'half' in tail[0][2]):        # velleyli stays one word
                chunks += [head + tail[:1], tail[1:]]
            else:
                chunks.append(head + tail)
        elif i == 0:
            if words[i][1] in ('ٱلله',):
                chunks.append([('C', 'ء', set()), ('A', 'a', set())] + tail)
            elif article:
                start = [('C', 'ء', set()), ('V', FA, set())]
                chunks += [start + tail] if tail[0][1] == 'ل' and 'half' in tail[0][2] else [start + tail[:1], tail[1:]]
            else:
                third = [x for x in tail if x[0] in 'VL']
                chunks.append([('C', 'ء', set()), ('V', DA if third and third[0][1] == DA else KA, set())] + tail)
        else:
            p = chunks[-1]
            if p[-1][0] == 'L':
                p[-1] = ('V',) + p[-1][1:]
            elif p[-1][0] == 'N' or (p[-1][0] == 'C'):
                p.append(('V', KA, set()))
            if article:
                p.append(tail[0])
                chunks.append(tail[1:])
            else:
                p += tail
    out = ' '.join(x for x in (spell(c, scheme) for c in chunks) if x)
    return ({'i': 'İ', 'ı': 'I'}.get(out[0], out[0].upper()) if scheme == 'tr' else out[0].upper() if out[0].isalpha() and out[0] not in '‘’' else out[0]) + out[1:]


def spell(s, scheme):
    out = ''
    for i, (kind, val, _) in enumerate(s):
        if kind == 'A':
            out += 'a'
        elif kind in 'CN':
            if val == 'ء':
                out += '' if not out else ("'" if scheme == 'tr' else '’')
            elif val == 'ع' and scheme == 'tr':
                out += '' if not out else "'"
            else:
                out += (TR if scheme == 'tr' else LA)[val]
        else:
            if scheme != 'tr':
                out += {FA: 'aā', KA: 'iī', DA: 'uū'}[val][kind == 'L']
                continue
            if kind == 'L':
                out += {FA: 'â', KA: 'î', DA: 'û'}[val]
                continue
            own = s[i - 1][1] if i else ''
            nxt = s[i + 1] if i + 1 < len(s) else None
            closed = nxt and nxt[0] == 'C' and (i + 2 >= len(s) or s[i + 2][0] == 'C')
            coda = nxt[1] if closed and 'half' not in nxt[2] else ''
            if val == FA:
                out += 'a' if own in BACK | {'ر'} or coda in BACK else 'e'
            elif val == KA:
                out += 'ı' if own in HEAVY or (own == 'ر' and coda in HEAVY) else 'i'
            else:
                out += 'u' if own in BACK | {'ر'} or coda in BACK else 'ü'
    return out


if __name__ == '__main__':
    # scripts/quran_reading.py <surahs.json>: {surah id: [ayah, ...]} as the app shows them, written into quran-path.js
    import json
    import pathlib
    import sys
    data = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding='utf-8'))
    rows = {k: [[read(t, 'tr'), read(t, 'la')] for t in v] for k, v in data.items()}
    path = pathlib.Path(__file__).resolve().parents[1] / 'assets/design/quran-path.js'
    src = path.read_text(encoding='utf-8')
    head, rest = src.split('/* READING_START */')
    tail = rest.split('/* READING_END */')[1]
    path.write_text(head + '/* READING_START */' + json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + '/* READING_END */' + tail, encoding='utf-8')
    print('readings:', sum(len(v) for v in rows.values()))
