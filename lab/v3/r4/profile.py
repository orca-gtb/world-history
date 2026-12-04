import json, sys
import numpy as np
from PIL import Image, ImageDraw
S='/tmp/claude-0/-home-user/267031a5-7110-5417-9be4-16a0631cff09/scratchpad'
R='/home/user/ww-template'
refs=json.load(open(R+'/lab/v3/r3/specs/refs_r3.json'))['refs']
def ref_profile(k, thr=40):
    r=[x for x in refs if x['id']==k][0] if isinstance(refs,list) else refs[k]
    px=r['px']; im=np.asarray(Image.open(f'{S}/refs2/{k}.jpg').convert('L')).astype(float)
    fg=(px['band']['bg']-im)>thr
    er=fg.copy(); er[:,1:-1]=fg[:,1:-1]&fg[:,:-2]&fg[:,2:]   # buang garis vertikal tipis (antena)
    hx=px['hub_x']; p=(hx[-1]-hx[0])/7; g=px['ground_y']
    out=[]
    for x in range(im.shape[1]):
        ys=np.where(er[:,x])[0]
        if len(ys): out.append(((hx[0]-x)/p,(g-ys[0])/p))
    return out,p
def asset_profile(var):
    m=json.load(open(R+'/lab/v3/out/tracks_r3/meta_r3.json'))['tanks']['panzer4']
    v=m['vars'][var]; f=v['files']['L']; k=f['px_per_cm']; vx=m['vb'][0]
    wx=(v['mech'] or m['vars']['B']['mech'])['wheels_x']; pc=abs(wx[0]-wx[-1])/7
    a=np.asarray(Image.open(f'{R}/lab/v3/out/tracks_r3/panzer4_{var}_L.png'))[:,:,3]>40
    out=[]
    for x in range(a.shape[1]):
        ys=np.where(a[:,x])[0]
        if len(ys): out.append(((x/k+vx-wx[0])/pc,(f['ground_y_px']-ys[0])/k/pc))
    return out,pc
if __name__=='__main__':
    for k in ['P3','P1']:
        pr,p=ref_profile(k); print(k,'p_px',round(p,2))
    a,pc=asset_profile('B'); print('B pc',pc)
