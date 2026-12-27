from baum import *
Q='/home/claude/quellen/z/';aus='/home/claude/backen/aus/';os.makedirs(aus,exist_ok=True);info=[]
fir=lade(Q+'polyhaven-models-nature-2/fir_tree_01/1k/fir_tree_01_1k.gltf');jac=lade(Q+'polyhaven-models-nature-3/jacaranda_tree/1k/jacaranda_tree_1k.gltf');i1=lade(Q+'polyhaven-models-nature-2/island_tree_01/1k/island_tree_01_1k.gltf');i2=lade(Q+'polyhaven-models-nature-2/island_tree_02/1k/island_tree_02_1k.gltf')
T=[p for p in fir[0][1] if p['blatt']][0]['tex'];g=cv2.cvtColor(T[...,:3].copy(),cv2.COLOR_RGB2GRAY).astype(np.float32)
hp=np.abs(g-cv2.GaussianBlur(g,(0,0),4));det=cv2.GaussianBlur(hp,(0,0),2.2);nadel=(det>4.2)&((g<cv2.GaussianBlur(g,(0,0),7)+3))
for q in fir:
    for p in q[1]:
        if p['blatt']:
            t=p['tex'].copy();t[~nadel]=0;m=nadel&(t[...,:3].sum(2)<60);t[m]=(40,44,24,255);p['tex']=np.ascontiguousarray(t)
cv2.imwrite('/tmp/nadel.png',cv2.cvtColor(fir[0][1][2]['tex'][...,:3],cv2.COLOR_RGB2BGR))
for n,(b,k) in enumerate([(fir[0],0),(fir[1],0),(fir[2],0),(jac[0],0),(i1[0],0),(i2[0],0),(jac[0],1),(i1[0],1),(i2[0],1)]):
    c,no,d=backe(b[1],384,480,bool(k),ss=2);no=cv2.resize(no,(2048,960),interpolation=cv2.INTER_AREA);d['n']=b[0]+('_kahl' if k else '');info.append(d);cv2.imwrite(aus+f'b{n}_f.png',cv2.cvtColor(c,cv2.COLOR_RGBA2BGRA));cv2.imwrite(aus+f'b{n}_n.png',cv2.cvtColor(no,cv2.COLOR_RGB2BGR));print(d,flush=True)
json.dump(info,open(aus+'baum.json','w'))
