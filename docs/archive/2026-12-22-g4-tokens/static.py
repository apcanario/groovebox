# Every CSS rule, old against new with the values put in. Usage: python3 static.py <old style.css> <old look6.css> (run from the repo)
import re, sys, json
def strip(s): return re.sub(r'/\*.*?\*/', '', s, flags=re.S)
def parse(s, at=()):
    """[(at-context, selector, declarations)] in order"""
    out, i, n = [], 0, len(s)
    while i < n:
        j = s.find('{', i)
        if j < 0: assert not s[i:].strip(), s[i:]; break
        head = ' '.join(s[i:j].split()); depth, k = 1, j + 1
        while depth:
            depth += {'{': 1, '}': -1}.get(s[k], 0); k += 1
        body = s[j+1:k-1]
        if '{' in body: out += parse(body, at + (head,))
        else: out.append((at, head, [tuple(' '.join(x.split()) for x in d.split(':', 1)) for d in re.split(r';(?![^()]*\))', body) if d.strip()]))
        i = k
    return out
def split(rules):
    plain, custom = [], {}
    for at, sel, ds in rules:
        for p, v in ds:
            if p.startswith('--'): custom.setdefault((at, sel), {})[p] = v   # the last one wins
        rest = [(p, v) for p, v in ds if not p.startswith('--')]
        if rest: plain.append((at, sel, rest))
    return plain, custom
bad = 0
for old, new, tok in ((sys.argv[1], 'src/style.css', 'src/tokens.css'), (sys.argv[2], 'src/look6.css', 'src/look6.tokens.css')):
    a, ac = split(parse(strip(open(old).read())))
    t, tc = split(parse(strip(open(tok).read()))); b, bc = split(parse(strip(open(new).read())))
    assert not t, f'{tok} holds more than tokens'
    assert not bc, f'{new} still defines {list(bc)[:3]}'
    # the names that are new: their values, from the built :root of src/tokens.css
    root = split(parse(strip(open('src/tokens.css').read())))[1][((), ':root')]
    oldnames = set(re.findall(r'(--[\w-]+)\s*:', open(sys.argv[1]).read() + open(sys.argv[2]).read()))
    fresh = {k: v for k, v in root.items() if k not in oldnames}
    put = lambda v: re.sub(r'var\((--[\w-]+)\)', lambda m: fresh.get(m[1], m[0]), v)
    b = [(at, sel, [(p, put(v)) for p, v in ds]) for at, sel, ds in b]
    diff = [(x, y) for x, y in zip(a, b) if x != y]
    # custom properties: the same names, selectors and values; new names only in the base :root
    tcold = {k: {p: v for p, v in d.items() if p not in fresh} for k, d in tc.items()}
    cd = [(k, ac.get(k), tcold.get(k)) for k in set(ac) | set(tcold) if ac.get(k, {}) != tcold.get(k, {})]
    order = [k for k in ac] == [k for k in tc]
    print(f'{old.split("/")[-1]}: {len(a)} rules before, {len(b)} after, {len(diff)} differ; '
          f'{sum(map(len, ac.values()))} custom properties in {len(ac)} blocks before, {len(cd)} blocks differ, block order {"same" if order else "DIFFERS"}; new names in this file: {len(fresh) if "look6" not in new else 0}')
    for x, y in diff[:8]: print(' -', x, '\n +', y)
    for k in cd[:8]: print(' custom', k)
    bad += len(diff) + len(cd) + abs(len(a) - len(b)) + (not order)
sys.exit(1 if bad else 0)
