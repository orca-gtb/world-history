# Siluet penuh: referensi vs aset, satuan jarak roda (gambar yang sama), origin hub roda depan + tanah.
import json, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
S='/tmp/claude-0/-home-user/267031a5-7110-5417-9be4-16a0631cff09/scratchpad'; R='/home/user/ww-template'
RF=json.load(open(R+'/lab/v3/r3/specs/refs_r3.json'))['refs']; RF=RF if isinstance(RF,dict) else {x['id']:x for x in RF}
def unit(t,hx):
    hx=list(hx)
    if t=='panzer4': return abs(hx[-1]-hx[0])/7
    if t=='sherman': return abs((hx[0]+hx[1])/2-(hx[4]+hx[5])/2)/2
    return abs(hx[4]-hx[0])/4
ASSET={'panzer4':('tracks_r3','panzer4_{v}_L.png','meta_r3.json'),'sherman':('tracks_r3','sherman_{v}_L.png','meta_r3.json'),'t34':('tracks','t34_{v}_L.png','meta.json')}
T34W=[170,78,-21,-108,-195]
import os
SC,U0,U1,H1=[float(x) for x in os.environ.get('GRID','70,-12,7.5,5.8').split(',')]
W=int((U1-U0)*SC)+40; H=int(H1*SC)+40
yy,xx=np.mgrid[0:H,0:W]; UU=U1-(xx-20)/SC; HH=(H-20-yy)/SC
def ref_mask(k,thr=40):
    px=RF[k]['px']; t=RF[k]['tank'] if 'tank' in RF[k] else None
    im=np.asarray(Image.open(f'{S}/refs2/{k}.jpg').convert('L')).astype(float)
    fg=np.abs(px['band']['bg']-im)>thr
    fg=ndimage.binary_fill_holes(ndimage.binary_closing(fg,iterations=2))
    hx=px['hub_x']; sgn=-1 if px['facing']=='kiri' else 1; p=unit(t,hx); g=px['ground_y']
    sx=np.round(hx[0]+sgn*UU*p).astype(int); sy=np.round(g-HH*p).astype(int)
    ok=(sx>=0)&(sx<im.shape[1])&(sy>=0)&(sy<im.shape[0])
    out=np.zeros((H,W),bool); out[ok]=fg[sy[ok],sx[ok]]; return out,ok,p
def asset_mask(t,v):
    d,fn,mf=ASSET[t]; m=json.load(open(f'{R}/lab/v3/out/{d}/{mf}'))['tanks'][t]
    f=m['vars'][v]['files']['L']; k=f['px_per_cm']; vx=m['vb'][0]
    if t=='t34': wx=T34W
    else:
        mech=m['vars'][v].get('mech') or m['vars'][{'panzer4':'B','sherman':'G2B'}[t]]['mech']; wx=mech['wheels_x']
    pc=unit(t,wx)
    a=np.asarray(Image.open(f'{R}/lab/v3/out/{d}/'+fn.format(v=v)))[:,:,3]>40
    sx=np.round((wx[0]+UU*pc-vx)*k).astype(int); sy=np.round(f['ground_y_px']-HH*pc*k).astype(int)
    ok=(sx>=0)&(sx<a.shape[1])&(sy>=0)&(sy<a.shape[0])
    out=np.zeros((H,W),bool); out[ok]=a[sy[ok],sx[ok]]; return out,pc
def sheet(k,t,v,fn,label):
    rm,valid,p=ref_mask(k); am,pc=asset_mask(t,v)
    img=np.full((H,W,3),255,np.uint8)
    img[rm&~am]=(240,120,120); img[am&~rm]=(120,150,240); img[rm&am]=(150,110,170); img[~valid]=(235,235,235)
    img[am^ndimage.binary_erosion(am)]=(20,40,160)
    pil=Image.fromarray(img); d=ImageDraw.Draw(pil)
    X=lambda u:20+(U1-u)*SC; Y=lambda h:H-20-h*SC
    for u in [x/2 for x in range(int(U0*2),int(U1*2)+1)]: d.text((X(u)-4,Y(0)+3),str(u),fill=(90,90,90)); d.line([X(u),Y(0),X(u),Y(0)+3],fill=0)
    for hh in [x/2 for x in range(0,int(H1*2)+1)]: d.text((4,Y(hh)-5),str(hh),fill=(90,90,90)); d.line([16,Y(hh),20,Y(hh)],fill=0)
    d.text((30,6),f'{k} (merah) vs aset {label} (biru). Ungu = tumpang tindih. Abu = di luar gambar ref. Satuan = jarak roda; 0 = hub roda depan; depan di kiri',fill=0)
    pil.save(fn)
    v_=valid; return rm,am,v_,p,pc,float((rm&am&v_).sum()/((rm|am)&v_).sum())
