# lab/v3 fleet — tahap C: konsensus (scratch) -> geometri lab yang disederhanakan (angka saja) di specs/<veh>.json.
# python3 lab/v3/fleet/geom.py SCR [vehicle ...]
# - Badan: kontur konsensus badan, disederhanakan (approxPolyDP, eps = EPS x panjang), dipotong di tinggi hub roda.
#   Hasilnya poligon kasar ±20-60 titik dalam cm (ukuran, bukan jiplakan gambar).
# - Gear: x roda/sproket/idler diukur dari pita bawah konsensus + parameter gear.json (jumlah roda, jari-jari, sisi penggerak).
# - Laras: median ukuran laras antar ref (measure.json).
import json, os, sys
import numpy as np, cv2

HERE = os.path.dirname(os.path.abspath(__file__)); SCR = sys.argv[1]; ONLY = sys.argv[2:]
GEAR = json.load(open(f'{HERE}/gear.json')); DIMS = json.load(open(f'{HERE}/dims.json'))
EPS = 0.006


def runs(c, h, X0, HM, minw=4):
    row = c[HM - 1 - h]; xs = np.where(row)[0]
    if not len(xs):
        return []
    br = np.where(np.diff(xs) > 1)[0]; st = [xs[0]] + list(xs[br + 1]); en = list(xs[br]) + [xs[-1]]
    return [(int(a + X0), int(b + X0)) for a, b in zip(st, en) if b - a >= minw]


def main_run(c, h, X0, HM):
    r = runs(c, h, X0, HM)
    return max(r, key=lambda t: t[1] - t[0]) if r else None


def gear_for(v, c, X0, HM):
    P = GEAR[v]; out = {'kind': P['kind']}
    T = P.get('T', 8); r = P['r']
    if P['kind'] == 'wheels':
        rs = sorted(runs(c, 12, X0, HM, 10), key=lambda t: t[0])
        out['wheels'] = [{'x': round((a + b) / 2, 1), 'h': r, 'r': r} for a, b in rs][:P['n']]
        out['measured'] = {'runs_h12': rs}
        return out
    hc = 15
    rs = sorted(runs(c, hc, X0, HM, 10), key=lambda t: t[0])
    fw = None
    if P['kind'] == 'halftrack':
        fr = rs[-1]; rs = rs[:-1]; R = P['front_wheel_r']
        fw = {'x': round((fr[0] + fr[1]) / 2, 1), 'h': R, 'r': R}
    a, b = rs[0][0], rs[-1][1]                                   # bentang kontak track (gabungan run)
    rr = P.get('r_ends', r)
    x0, x1 = a + rr * 0.95, b - rr * 0.95
    xs = np.linspace(x0, x1, P['n'])
    wheels = [{'x': round(float(x), 1), 'h': r + T, 'r': r} for x in xs]
    if 'r_ends' in P:
        for w in (wheels[0], wheels[-1]):
            w['r'] = P['r_ends']; w['h'] = P['r_ends'] + T
    # ujung track pada tinggi sproket/idler: tepi run utama pada tinggi itu (dibatasi supaya tidak ikut hull yang menjorok)
    def end_x(hh, front, rad):
        m = main_run(c, hh, X0, HM)
        if P['kind'] == 'halftrack':                              # di half-track, ujung depan track dibatasi celah ke roda depan
            m = (m[0], min(m[1], fw['x'] - fw['r'] - 8)) if m else m
        e = (m[1] if front else m[0]) if m else (x1 if front else x0)
        lim = (wheels[-1]['x'] + wheels[-1]['r'] + rad + 40) if front else (wheels[0]['x'] - wheels[0]['r'] - rad - 40)
        e = min(e, lim) if front else max(e, lim)
        cx = e - rad - T * 0.6 if front else e + rad + T * 0.6
        lo = wheels[-1]['x'] + wheels[-1]['r'] * 0.6 if front else None
        hi_ = wheels[0]['x'] - wheels[0]['r'] * 0.6 if not front else None
        if front: cx = max(cx, lo)
        else: cx = min(cx, hi_)
        return round(float(cx), 1), e
    fd = P['drive'] == 'front'
    dx, de = end_x(P['hd'], fd, P['rd']); ix, ie = end_x(P['hi'], not fd, P['ri'])
    drive = {'x': dx, 'h': P['hd'], 'r': P['rd'], 'end': P['drive']}; idler = {'x': ix, 'h': P['hi'], 'r': P['ri']}
    rollers = []
    if P.get('rollers'):
        top = max(w['h'] + w['r'] for w in wheels) + 6 + 7
        rx = np.linspace(wheels[0]['x'] + 0.3 * (wheels[1]['x'] - wheels[0]['x']), wheels[-1]['x'] - 0.3 * (wheels[-1]['x'] - wheels[-2]['x']), P['rollers'])
        rollers = [{'x': round(float(x), 1), 'h': top, 'r': 7} for x in rx]
    out.update(g={'wheels': wheels, 'drive': drive, 'idler': idler, 'rollers': rollers, 'T': T, 'pitch': 15, 'sagPerSpan': 0.03, 'sagMax': 4},
               st={'wheel': P['wheel'], 'drive': 'teeth', 'idlerSpokes': 6, 'idlerKind': P.get('idler', 'disc'), 'bogies': [], 'grousers': 'plain'},
               front_wheel=fw, measured={'contact_h15': [a, b], 'edge_drive': de, 'edge_idler': ie})
    if P.get('bogies') == 'pz4_leaf':
        bg = []
        for i in range(0, P['n'] - 1, 2):
            w0, w1 = wheels[i], wheels[i + 1]; bg.append({'kind': 'pz4_leaf', 'x0': round(w0['x'] - 4, 1), 'x1': round(w1['x'] + 4, 1), 'top': round(w0['h'] + w0['r'] * 0.9, 1)})
        out['st']['bogies'] = bg
    return out


def main():
    for f in sorted(os.listdir(f'{HERE}/specs')):
        if not f.endswith('.measure.json'):
            continue
        M = json.load(open(f'{HERE}/specs/{f}')); v = M['veh']
        if ONLY and v not in ONLY:
            continue
        X0, HM = M['grid']['X0'], M['grid']['HMAX']
        c = np.load(f'{SCR}/fleet/norm/{v}.npz')['cons']
        G = gear_for(v, c, X0, HM)
        if G['kind'] == 'wheels':
            clip = G['wheels'][0]['h']
        else:
            clip = min(w['h'] for w in G['g']['wheels'])
        cc = c.copy(); cc[HM - int(round(clip)):] = False                         # buang di bawah tinggi hub
        cs, _ = cv2.findContours(cc.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        cs = max(cs, key=cv2.contourArea)
        L = M['L_body_cm']; ap = cv2.approxPolyDP(cs, EPS * L, True)[:, 0]
        body = [[int(x + X0), int(HM - y)] for x, y in ap]
        gun = None
        if M.get('gun'):
            g = M['gun']; ah = g['axis_h']
            m = main_run(c, int(round(ah)), X0, HM)
            front = m[1] if m else M['consensus']['x_front']
            gun = {'x0': round(front - 25, 1), 'x1': g['muzzle_x'], 'h': ah, 'd': max(6.0, g['d']), 'd_end': g['d_end'], 'brake_len': g['brake_len'], 'n_refs': g['n']}
            if gun['x1'] <= gun['x0'] + 10:
                gun = None
        D = DIMS[v]
        spec = {'veh': v, 'status': 'lab', 'name': D.get('name', v), 'source_measure': f'specs/{v}.measure.json', 'eps_frac_L': EPS,
                'L_body_cm': L, 'H_cm': M['consensus']['H_cm'], 'clip_h': clip, 'n_body_pts': len(body), 'body': body, 'gun': gun, 'gear': G}
        json.dump(spec, open(f'{HERE}/specs/{v}.json', 'w'), indent=1)
        print(v, 'pts', len(body), 'clip', clip, 'gun', gun and (gun['x0'], gun['x1']), 'wheels', [w['x'] for w in (G.get('g', {}).get('wheels') or G.get('wheels'))][:3], '...')


main()
