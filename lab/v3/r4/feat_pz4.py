import sys; sys.path.insert(0,'/tmp/claude-0/-home-user/267031a5-7110-5417-9be4-16a0631cff09/scratchpad/r4')
import os; os.environ['GRID']='100,-11,5,5.8'
from sil import *
def runs(col):
    r=[];s=None
    for i,v in enumerate(col):
        if v and s is None: s=i
        if not v and s is not None: r.append((s,i-1)); s=None
    if s is not None: r.append((s,len(col)-1))
    return r
def feats(m,valid):
    # m[y,x]; h decreasing with y
    er=m.copy(); er[:,1:-1]=m[:,1:-1]&m[:,:-2]&m[:,2:]; er[:,1:-1]&=m[:,2:]  # buang antena
    ucol=lambda u:int(round(20+(U1-u)*SC)); hrow=lambda y:(H-20-y)/SC
    top={}
    for x in range(W):
        ys=np.where(er[:,x])[0]
        if len(ys) and valid[:,x].any(): top[U1-(x-20)/SC]=hrow(ys[0])
    us=np.array(sorted(top)); hs=np.array([top[u] for u in us])
    f={}
    c=us[hs>4.85]; f['cupola_u']=(round(c.max(),2),round(c.min(),2)) if len(c) else None; f['cupola_top']=round(hs.max(),2)
    t=us[hs>4.3]; f['turret_u_front']=round(t.max(),2); f['turret_u_rear']=round(t.min(),2); f['turret_len']=round(t.max()-t.min(),2)
    sel=(hs>4.3)&(hs<4.85); f['turret_roof']=round(float(np.median(hs[sel])),2)
    def hulltop(u):
        x=ucol(u); col=m[:,x]; y2=int(round(H-20-2.5*SC))
        for a,b in runs(col):
            if a<=y2<=b: return round(hrow(a),2)
    for u in [1.0,0.0,-1.0,-1.5,-6.0,-7.5,-8.5]: f[f'hull_top@{u}']=hulltop(u)
    def barrel(u):
        x=ucol(u); rr=runs(m[:,x]); 
        if not rr: return None
        a,b=rr[0]; return (round(hrow(b),2),round(hrow(a),2))
    f['barrel@1.0']=barrel(1.0)
    def nose(h):
        y=int(round(H-20-h*SC)); xs=np.where(m[y,:]&valid[y,:])[0]
        return round(U1-(xs.min()-20)/SC,2) if len(xs) else None
    f['nose@2.0']=nose(2.0); f['nose@2.8']=nose(2.8); f['nose@1.4']=nose(1.4)
    return f
out={}
for k in ['P3','P1']:
    RF[k]['tank']='panzer4'; rm,valid,p=ref_mask(k); out[k]=feats(rm,valid)
am,pc=asset_mask('panzer4','R3Hp_B'); out['aset R3Hp (p=50.2)']=feats(am,np.ones_like(am))
am,pc=asset_mask('panzer4','B'); out['aset B (p=52)']=feats(am,np.ones_like(am))
keys=list(out['P3'].keys())
print('| besaran (p) | '+' | '.join(out)+' |')
for k in keys: print(f'| {k} | '+' | '.join(str(out[c][k]) for c in out)+' |')
json.dump(out,open(f'{S}/r4/feat_pz4.json','w'),indent=1)
