import json,sys,math
from PIL import Image,ImageDraw
S=sys.argv[1]; G=json.load(open(S+"/G_new.json"))
# name: ref, nose(x,y), rear x (rearmost of whole outline), rot deg (+ = tail down in ref), crop box, flip(our nose right->ref nose left)
CFG=json.load(open(S+"/ovcfg.json"))
outs=[]
for g,c in CFG.items():
    im=Image.open(S+"/ref3v/"+c["ref"]).convert("RGB")
    d=ImageDraw.Draw(im,"RGBA"); s=G[c.get("geo",g)]
    nx,ny=c["nose"]; k=(c["rear"]-nx)/s["len"]; r=math.radians(c.get("rot",0))
    def m(p):
        a,z=p; x=nx+a*k; y=ny-(z+c.get("dz",0))*k
        dx,dy=x-nx,y-ny; return (nx+dx*math.cos(r)-dy*math.sin(r), ny+dx*math.sin(r)+dy*math.cos(r))
    for poly in [s["body"]]:
        pts=[m(p) for p in poly]; d.polygon(pts,fill=(220,40,40,70),outline=(220,0,0,255))
    im=im.crop(c["crop"]); im.save(f"{S}/ov2_{g}.png"); print(g, "k px/m", round(k,2))
