from baum import *
import glob
rng=np.random.default_rng(4);aus='aus/'
def g(n): return dict(lade(glob.glob(f'/home/claude/quellen/z/*/{n}/1k/*.gltf')[0]))
def streu(quellen,n,r,s0,s1,yskal=1,dicht=.6,far=None):
    out=[]
    for i in range(n):
        q=quellen[rng.integers(len(quellen))];w=rng.uniform(0,6.283);d=r*rng.uniform(0,1)**dicht;s=rng.uniform(s0,s1);a=rng.uniform(0,6.283);c,si=np.cos(a),np.sin(a);M=np.array([[c,0,si],[0,1,0],[-si,0,c]],np.float32)
        for p in q:
            P=p['P']-np.array([(p['P'][:,0].min()+p['P'][:,0].max())/2,p['P'][:,1].min(),(p['P'][:,2].min()+p['P'][:,2].max())/2],np.float32)
            e=dict(p);e['P']=np.ascontiguousarray((P*np.array([s,s*yskal,s],np.float32))@M.T+np.array([np.cos(w)*d,0,np.sin(w)*d],np.float32)).astype(np.float32);e['N']=np.ascontiguousarray(p['N']@M.T).astype(np.float32);out.append(e)
    return out
def farbe(Pr,f):
    ids={}
    for p in Pr:
        k=id(p['tex'])
        if k not in ids:
            t=p['tex'].astype(np.float32);m=t[...,:3].sum(2)<60;L=t[...,:3].mean(2,keepdims=True);t[...,:3]=np.clip((t[...,:3]*(1-f[3])+L*f[3])*np.array(f[:3]),0,255);t[m]=0;t[(~m)&(t[...,:3].sum(2)<62)]=(22,22,18,255);ids[k]=np.ascontiguousarray(t.astype(np.uint8))
        p['tex']=ids[k]
    return Pr
se=g('searsia_lucida');fa=g('fern_02');g1=g('grass_medium_01');g2=g('grass_medium_02');he=g('flower_heliophila');lo=g('dandelion_01');we=g('weed_plant_02');ne=g('nettle_plant')
G1=[v for k,v in g1.items() if 'tiny' not in k];G2=list(g2.values())
S=[se['searsia_lucida_a_LOD0'],se['searsia_lucida_b_LOD0'],se['searsia_lucida_c_LOD0'],streu([fa['fern_02_b'],fa['fern_02_c']],3,.45,1,1.5),
 streu(G1,75,.62,1.3,2.3,1.25),streu(G2,60,.62,1.2,1.9,1.1),streu(G1,50,.6,1.2,2,1.2)+streu([he['flower_heliophila_small'],he['flower_heliophila_medium']],3,.4,.8,1.1)+streu([lo['dandelion_01_a_LOD0'],lo['dandelion_01_b_LOD0']],5,.5,1.3,1.8),
 farbe(streu([g2['grass_medium_02_e'],g2['grass_medium_02_d']],90,.6,1.4,2.0,2.1),(1.3,1.06,.66,.6)),streu(list(we.values()),12,.5,1.6,2.6,2.2),streu([v for k,v in ne.items() if 'small' not in k],22,.42,2.6,3.6)]
info=[]
for n,Pr in enumerate(S):
    c,no,d=backe(Pr,160,160,kraut=n>2);info.append(d);cv2.imwrite(aus+f'k{n}_f.png',cv2.cvtColor(c,cv2.COLOR_RGBA2BGRA));cv2.imwrite(aus+f'k{n}_n.png',cv2.cvtColor(no,cv2.COLOR_RGB2BGR))
json.dump(info,open(aus+'kraut.json','w'));print(info)
o=Image.new('RGB',(10*150,300),(110,115,90))
for n in range(10):
    a=Image.open(aus+f'k{n}_f.png')
    for j in range(2): t=a.crop((320,j*160,480,j*160+160)).resize((150,150));o.paste(t,(n*150,j*150),t)
o.save('/tmp/k.png')
