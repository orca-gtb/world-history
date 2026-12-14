import json,sys,math
S=sys.argv[1]; old=json.load(open(S+"/G.json")); new={}
def norm(b,L):
    a0=min(p[0] for p in b); a1=max(p[0] for p in b); s=L/(a1-a0)
    return [[round((a-a0)*s,3),round(z*s,3)] for a,z in b]
def canopy(b,a0,a1,zb):
    # rantai titik atas di [a0,a1] dengan z>=zb, urut sesuai poligon, ditutup garis dasar
    n=len(b); idx=[i for i,(a,z) in enumerate(b) if a0<=a<=a1 and z>=zb]
    # ambil run terpanjang (urutan siklik)
    runs=[];cur=[]
    for i in range(2*n):
        j=i%n
        if j in idx: cur.append(j)
        else:
            if cur: runs.append(cur); cur=[]
    run=max(runs,key=len)[:n]; pts=[b[j] for j in run]
    pts=sorted(pts,key=lambda p:p[0]) if pts[0][0]>pts[-1][0] else pts
    return [[pts[0][0],zb]]+pts+[[pts[-1][0],zb]]
for g,L in [("me262",10.6),("b17",22.66),("mosquito",13.57),("typhoon",9.73)]:
    new[g]={"len":L,"body":norm(json.load(open(f"{S}/tr_{g}.json"))["body"],L)}
# P-51D: fit tangan dari 3-view NAA (zoom 1.5x, origin crop 200,20), hidung 213.3, ekor 1025 px
Z=[(20,232),(30,212),(55,196),(95,186),(140,180),(220,170),(320,160),(410,154),(438,152),(458,138),(485,126),(530,119),(600,117),(645,124),(700,140),(730,152),(790,160),(870,160),(960,156),(1040,144),(1070,110),(1085,72),(1095,40),(1110,22),(1150,18),(1185,22),(1192,50),(1205,120),(1220,190),(1232,226),(1200,242),(1120,262),(1000,288),(880,308),(800,322),(760,340),(700,358),(620,368),(540,365),(515,350),(512,333),(470,330),(400,328),(330,325),(250,312),(160,302),(110,295),(85,280),(50,262),(28,248)]
k=(1025-213.3)/9.83
new["p51"]={"len":9.83,"body":norm([[ (200+x/1.5-213.3)/k, -((20+y/1.5)-173)/k] for x,y in Z],9.83)}
# Tempest V: turunan Typhoon. Sumbat badan ±0,53 m di depan kokpit (tangki bahan bakar), sirip lebih besar + dorsal fillet.
ty=new["typhoon"]["body"]; tp=[]
for a,z in ty: tp.append([a+0.53 if a>2.9 else a, z])
out=[]
for a,z in tp:
    if a>8.4 and z>0.45: z=0.45+(z-0.45)*1.1
    out.append([round(a,3),round(z,3)])
new["tempest"]={"len":10.26,"body":norm(out,10.26)}
json.dump(new,open(S+"/G_new.json","w"))
for g,v in new.items():
    b=v["body"]; print(g,len(b),"z",min(p[1] for p in b),max(p[1] for p in b))
