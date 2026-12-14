import cv2,numpy as np,json,sys
S=sys.argv[1]; C=json.load(open(S+"/trcfg.json")); only=sys.argv[2:] 
for g,c in C.items():
    if only and g not in only: continue
    im=cv2.imread(S+"/ref3v/"+c["ref"],0); x0,y0,x1,y1=c["crop"]; im=im[y0:y1,x0:x1]
    ln=(im<c.get("thr",200)).astype(np.uint8)
    for x,y,w,h in c.get("wipe",[]): ln[y-y0:y-y0+h, x-x0:x-x0+w]=0    # hapus garis non-pesawat (dimensi dsb) sebelum isi
    d=c.get("dil",2); k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*d+1,2*d+1))
    ld=cv2.dilate(ln,k); pad=cv2.copyMakeBorder(ld,2,2,2,2,cv2.BORDER_CONSTANT,0)
    ff=pad.copy()*255; mask=np.zeros((ff.shape[0]+2,ff.shape[1]+2),np.uint8); cv2.floodFill(ff,mask,(0,0),128)
    sil=(ff[2:-2,2:-2]!=128).astype(np.uint8); sil=cv2.erode(sil,k)
    for poly in c.get("erase",[]):
        cv2.fillPoly(sil,[np.array([[px-x0,py-y0] for px,py in poly],np.int32)],0)
    o=c.get("open",3); ko=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*o+1,2*o+1)); sil=cv2.morphologyEx(sil,cv2.MORPH_OPEN,ko)
    n,lab,st,_=cv2.connectedComponentsWithStats(sil); big=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); sil=(lab==big).astype(np.uint8)
    cs,_=cv2.findContours(sil,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cnt=max(cs,key=cv2.contourArea)
    ap=cv2.approxPolyDP(cnt,c.get("eps",1.0),True)[:,0,:]
    nx,ny=c["nose"]; ys,xs=np.nonzero(sil); rear=xs.max()+x0; front=xs.min()+x0
    k_=(rear-front)/c["len"]; r=np.radians(c.get("rot",0))
    pts=[]
    for x,y in ap:
        X,Y=x+x0-nx,y+y0-ny; X,Y=X*np.cos(-r)-Y*np.sin(-r), X*np.sin(-r)+Y*np.cos(-r)
        pts.append([round(float(X/k_),3), round(float(-Y/k_),3)])
    json.dump({"len":c["len"],"body":pts,"kpx":k_},open(f"{S}/tr_{g}.json","w"))
    vis=cv2.cvtColor(im,cv2.COLOR_GRAY2BGR); ov=vis.copy(); ov[sil>0]=(60,60,230); vis=cv2.addWeighted(vis,0.55,ov,0.45,0)
    cv2.polylines(vis,[ap.reshape(-1,1,2)],True,(0,0,255),1); cv2.imwrite(f"{S}/tr_{g}.png",vis)
    print(g,"pts",len(pts),"px/m",round(k_,2),"front",front,"rear",rear)
