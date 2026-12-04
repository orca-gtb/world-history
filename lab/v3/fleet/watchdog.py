# lab/v3 fleet — watchdog: cek otomatis tiap kali pipeline jalan. Tidak mengubah geometri; hanya menilai dan mencatat.
# python3 lab/v3/fleet/watchdog.py [--baseline]
# Keluaran: lab/v3/validation/fleet/STATUS.md, status.json, watchdog_log.md (ditambah tiap run, berisi perubahan vs run sebelumnya).
# --baseline : simpan hash SVG out/tracks* sekarang sebagai acuan no-regression (sekali, sebelum fleet dikerjakan).
import glob, hashlib, json, os, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(f'{HERE}/../../..'); VAL = f'{ROOT}/lab/v3/validation/fleet'
os.makedirs(VAL, exist_ok=True)
DIMS = json.load(open(f'{HERE}/dims.json')); REFS = json.load(open(f'{HERE}/refs.json'))['vehicles']
VEH = sorted(k for k in DIMS if not k.startswith('_'))
# ambang (alasan di REVIEW_FLEET.md)
T = {'iou_pass': 0.85, 'iou_warn': 0.80, 'loo_warn': 0.80, 'H_pass': 7.0, 'H_fail': 15.0, 'L_pass': 5.0, 'L_fail': 10.0,
     'w32_min': 28, 'h32_min': 8, 'pair_warn': 0.90, 'spread_warn': 0.15}
ALLOWED_PREFIX = ('lab/v3/fleet/', 'lab/v3/validation/fleet/', 'lab/v3/README')
ALLOWED_IMG = {'lab/v3/validation/fleet/fleet_sheet.png', 'lab/v3/validation/fleet/fleet_readability.png'}


def val(v):
    return (v[0] + v[1]) / 2 if isinstance(v, list) else v


def tracks_hash():
    h = hashlib.sha256()
    for p in sorted(glob.glob(f'{ROOT}/lab/v3/out/tracks*/**/*.svg', recursive=True)):
        h.update(p.replace(ROOT, '').encode()); h.update(open(p, 'rb').read())
    return h.hexdigest()


def git(*a):
    return subprocess.run(['git', '-C', ROOT, *a], capture_output=True, text=True).stdout


if '--baseline' in sys.argv:
    open(f'{VAL}/tracks_baseline.sha256', 'w').write(tracks_hash() + '\n'); print('baseline disimpan'); sys.exit(0)

checks, rows = [], []
def add(scope, name, level, detail):
    checks.append({'scope': scope, 'check': name, 'level': level, 'detail': detail})

# 1) batas kerja (R3): hanya file lab fleet yang berubah; tidak ada gambar ref/mask/overlay yang ikut
changed = [l[3:] for l in git('status', '--porcelain', '--untracked-files=all').splitlines()]
bad = [p for p in changed if not p.startswith(ALLOWED_PREFIX)]
add('repo', 'hanya file lab fleet yang berubah', 'FAIL' if bad else 'PASS', ', '.join(bad[:8]) or 'ok')
img = [p for p in changed + git('ls-files', 'lab/v3/fleet', 'lab/v3/validation/fleet').splitlines()
       if p.lower().endswith(('.jpg', '.jpeg', '.png', '.npy', '.npz', '.webp')) and p not in ALLOWED_IMG]
add('repo', 'tidak ada gambar ref/mask/overlay di repo', 'FAIL' if img else 'PASS', ', '.join(sorted(set(img))[:8]) or 'ok (hanya lembar render)')
# 2) no-regression r1-r6
bp = f'{VAL}/tracks_baseline.sha256'
if os.path.exists(bp):
    same = open(bp).read().strip() == tracks_hash()
    add('repo', 'hash SVG out/tracks* sama dengan baseline', 'PASS' if same else 'FAIL', 'identik' if same else 'BERUBAH')
else:
    add('repo', 'hash SVG out/tracks* sama dengan baseline', 'WARN', 'baseline belum ada')

R = json.load(open(f'{VAL}/review_fleet.json'))
for v in VEH:
    M = json.load(open(f'{HERE}/specs/{v}.measure.json')); S = json.load(open(f'{HERE}/specs/{v}.json')); r = R['vehicles'][v]
    st = {}
    # urutan tahap: spec harus lebih baru dari measure, render lebih baru dari spec
    ok_order = os.path.getmtime(f'{HERE}/specs/{v}.json') >= os.path.getmtime(f'{HERE}/specs/{v}.measure.json') - 1 and \
        os.path.getmtime(f'{ROOT}/lab/v3/out/fleet/{v}_L.svg') >= os.path.getmtime(f'{HERE}/specs/{v}.json') - 1
    add(v, 'urutan tahap (measure -> spec -> render)', 'PASS' if ok_order else 'FAIL', 'ok' if ok_order else 'ada tahap basi, jalankan run_all.sh')
    i = r['iou_vs_majority']; st['iou'] = i
    add(v, 'IoU render vs mayoritas ref', 'PASS' if i >= T['iou_pass'] else 'WARN' if i >= T['iou_warn'] else 'FAIL', f'{i:.3f}')
    n = M['n_refs']; loo = M['iou_loo_mean']; st['n'] = n; st['loo'] = loo
    if n < 2:
        add(v, 'cek silang antar ref (LOO)', 'WARN', 'hanya 1 ref: tidak ada cek independen')
    else:
        add(v, 'cek silang antar ref (LOO)', 'PASS' if loo >= T['loo_warn'] else 'WARN', f'{loo:.3f} (n={n})')
    sp = M.get('L_anchor_spread')
    if sp is not None and sp > T['spread_warn']:
        add(v, 'konsistensi skala antar ref', 'WARN', f'spread {sp:.2f} > {T["spread_warn"]}')
    if r['H_err_pct'] is not None:
        e = abs(r['H_err_pct']); st['H'] = r['H_err_pct']
        add(v, 'tinggi vs sumber', 'PASS' if e <= T['H_pass'] else 'WARN' if e <= T['H_fail'] else 'FAIL', f"{r['H_render_cm']} vs {r['H_src_cm']} cm ({r['H_err_pct']:+.1f}%)")
    Lk = 'L_over' if 'L_over' in DIMS[v] else ('L_any' if 'L_any' in DIMS[v] else None)
    if Lk and S['gun']:
        Ls = val(DIMS[v][Lk]); e = 100 * (r['L_over_render_cm'] - Ls) / Ls; st['L'] = round(e, 1)
        add(v, 'panjang total (dgn laras) vs sumber', 'PASS' if abs(e) <= T['L_pass'] else 'WARN' if abs(e) <= T['L_fail'] else 'FAIL', f"{r['L_over_render_cm']} vs {Ls} cm ({e:+.1f}%)")
    if 'L_hull' in DIMS[v] and DIMS[v]['anchor'] != 'L_hull':
        Ls = val(DIMS[v]['L_hull']); e = 100 * (S['L_body_cm'] - Ls) / Ls
        add(v, 'panjang badan vs sumber', 'PASS' if abs(e) <= T['L_pass'] else 'WARN' if abs(e) <= T['L_fail'] else 'FAIL', f"{S['L_body_cm']} vs {Ls} cm ({e:+.1f}%)")
    w, h = r['bbox_32']; st['b32'] = r['bbox_32']
    add(v, 'terbaca di 32 px', 'PASS' if w >= T['w32_min'] and h >= T['h32_min'] else 'WARN', f'{w}x{h} px')
    if DIMS[v].get('anchor') == 'H' and 'H' in DIMS[v]:
        pass
    rows.append((v, st))
for s, a, b in R['most_similar_pairs_48px']:
    if s >= T['pair_warn']:
        add(f'{a}/{b}', 'beda siluet di 48 px', 'WARN', f'IoU {s:.3f} >= {T["pair_warn"]}: perlu ciri pembeda')

lv = {c['level'] for c in checks}; overall = 'FAIL' if 'FAIL' in lv else 'WARN' if 'WARN' in lv else 'PASS'
now = time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime())
prev = json.load(open(f'{VAL}/status.json')) if os.path.exists(f'{VAL}/status.json') else None
json.dump({'time': now, 'overall': overall, 'thresholds': T, 'checks': checks}, open(f'{VAL}/status.json', 'w'), indent=1)
cnt = {k: sum(c['level'] == k for c in checks) for k in ('PASS', 'WARN', 'FAIL')}
md = [f'# STATUS fleet lab (watchdog)', '', f'Run: {now}. Hasil: **{overall}** (PASS {cnt["PASS"]}, WARN {cnt["WARN"]}, FAIL {cnt["FAIL"]}).', '',
      'Dibuat otomatis oleh `lab/v3/fleet/watchdog.py`. Jangan diedit tangan.', '', '| Lingkup | Cek | Hasil | Detail |', '|---|---|---|---|']
md += [f"| {c['scope']} | {c['check']} | {c['level']} | {c['detail']} |" for c in checks if c['level'] != 'PASS']
md += ['', f'Cek PASS ({cnt["PASS"]}) disembunyikan; lihat `status.json`.']
open(f'{VAL}/STATUS.md', 'w').write('\n'.join(md) + '\n')
# log koreksi: apa yang berubah sejak run sebelumnya
diff = []
if prev:
    old = {(c['scope'], c['check']): c for c in prev['checks']}
    for c in checks:
        o = old.get((c['scope'], c['check']))
        if not o:
            diff.append(f"baru: {c['scope']} / {c['check']} = {c['level']} ({c['detail']})")
        elif o['level'] != c['level'] or o['detail'] != c['detail']:
            diff.append(f"{c['scope']} / {c['check']}: {o['level']} {o['detail']} -> {c['level']} {c['detail']}")
with open(f'{VAL}/watchdog_log.md', 'a') as f:
    f.write(f"\n## {now}: {overall} (PASS {cnt['PASS']}, WARN {cnt['WARN']}, FAIL {cnt['FAIL']})\n")
    for d in (diff or ['tidak ada perubahan' if prev else 'run pertama'])[:60]:
        f.write(f'- {d}\n')
print(overall, cnt); [print(' ', c['level'], c['scope'], '|', c['check'], '|', c['detail']) for c in checks if c['level'] != 'PASS']
sys.exit(1 if overall == 'FAIL' else 0)
