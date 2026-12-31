import json,os,sys,ctypes as C,numpy as np,cv2
from PIL import Image
L=C.CDLL('./raster.so'); F=C.POINTER(C.c_float)
fp=lambda a:a.ctypes.data_as(F)
def lade(p):
    g=json.load(open(p));d=os.path.dirname(p);B=[np.memmap(d+'/'+b['uri'],np.uint8,'r') for b in g['buffers']];A=g['accessors'];V=g['bufferViews']
    def acc(i):
        a=A[i];v=V[a['bufferView']];t={5126:np.float32,5125:np.uint32,5123:np.uint16}[a['componentType']];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride')
        if s and s!=n*t().nbytes: r=np.lib.stride_tricks.as_strided(np.frombuffer(B[v['buffer']],t,offset=o),(a['count'],n),(s,t().nbytes)).copy()
        else: r=np.frombuffer(B[v['buffer']],t,a['count']*n,o).reshape(-1,n)
        return r
    def uv(p,bt):
        A2=p['attributes']
        for k in ('TEXCOORD_%d'%bt.get('texCoord',0),'TEXCOORD_0','TEXCOORD_1'):
            if k in A2: return np.ascontiguousarray(acc(A2[k]).astype(np.float32))
        return np.zeros((A[A2['POSITION']]['count'],2),np.float32)+.5
    T={}
    def tex(i):
        if i not in T: T[i]=np.ascontiguousarray(np.array(Image.open(d+'/'+g['images'][g['textures'][i]['source']]['uri']).convert('RGBA')))
        return T[i]
    K=[]
    for n in g['nodes']:
        if 'mesh' not in n: continue
        Pr=[]
        for p in g['meshes'][n['mesh']]['primitives']:
            m=g['materials'][p['material']];bt=m['pbrMetallicRoughness']['baseColorTexture'];x=bt.get('extensions',{}).get('KHR_texture_transform',{})
            Pr.append(dict(P=np.ascontiguousarray(acc(p['attributes']['POSITION'])),N=np.ascontiguousarray(acc(p['attributes']['NORMAL'])),U=uv(p,bt),I=np.ascontiguousarray(acc(p['indices']).astype(np.uint32)).ravel(),tex=tex(bt['index']),ut=np.array(x.get('offset',[0,0])+x.get('scale',[1,1]),np.float32),name=m['name'],blatt=m.get('alphaMode') in('BLEND','MASK')))
        K.append((n['name'],Pr))
    return K
NY,PI=8,[10,35,62]
def backe(Pr,tw,th,kahl=False,ss=3,yaws=NY,pit=PI,kraut=False,fugen=0):
    lo=np.min([p['P'].min(0) for p in Pr],0);hi=np.max([p['P'].max(0) for p in Pr],0);tx=0. if lo[0]<0<hi[0] else -(lo[0]+hi[0])/2
    st=[p for p in Pr if not p['blatt']];T=np.array([tx,-max(lo[1],-.05),0],np.float32)
    lb=[p['P'] for p in Pr if p['blatt']] or [p['P'] for p in Pr];l0=np.min([a.min(0) for a in lb],0);l1=np.max([a.max(0) for a in lb],0);mi=np.array([*((l0+l1)/2+T),(l1[1]-l0[1])/2],np.float32);rad=float(max(l1[0]-l0[0],l1[2]-l0[2])/2)
    h=float(hi[1]+T[1]);R=0
    for p in Pr:
        q=p['P'][::7];R=max(R,float(np.sqrt((q[:,0]+T[0])**2+q[:,2]**2).max()))
    H=max(h/2*np.cos(np.radians(a))+R*np.sin(np.radians(a)) for a in pit)*1.02;W=R*1.02;cw=np.array([0,h/2,0])
    col=np.zeros((th*len(pit),tw*yaws,4),np.float32);nor=np.zeros_like(col)
    for j,a in enumerate(pit):
        for i in range(yaws):
            y=2*np.pi*i/yaws;e=np.radians(a);f=np.array([np.sin(y)*np.cos(e),np.sin(e),np.cos(y)*np.cos(e)]);r=np.array([np.cos(y),0,-np.sin(y)]);u=np.cross(f,r);M=np.array([r,u,f],np.float32);c=M@cw
            B=np.zeros((th*ss,tw*ss,8),np.float32);B[...,7]=-1e9
            for p in Pr:
                if kahl and p['blatt']: continue
                L.zeichne(fp(p['P']),fp(p['N']),fp(p['U']),p['I'].ctypes.data_as(C.POINTER(C.c_uint)),C.c_long(len(p['I'])//3),p['tex'].ctypes.data_as(C.c_char_p),p['tex'].shape[1],p['tex'].shape[0],int(p['blatt']),fp(M),fp(T),C.c_float(float(p['blatt'])),C.c_float(c[0]),C.c_float(c[1]),C.c_float(tw*ss/2/W),C.c_float(th*ss/2/H),fp(B),tw*ss,th*ss,fp(p['ut']),fp(mi),C.c_float((0 if kahl else rad) if not kraut else -h))
            m=(B[...,7]>-1e8).astype(np.float32)
            if fugen: # Schatten zwischen den Laubballen aus der Tiefe, zwei Größen
                z=np.where(m>0,B[...,7],0)
                for s,g in((.03,.7),(.08,1.3)): k0=int(tw*ss*s)*2+1;zb=cv2.blur(cv2.blur(z,(k0,k0)),(k0,k0))/np.maximum(cv2.blur(cv2.blur(m,(k0,k0)),(k0,k0)),1e-3);B[...,:3]*=np.clip(1+(z-zb)/(fugen*g*h),.6,1.14)[...,None]
            al=cv2.resize(m,(tw,th),interpolation=cv2.INTER_AREA);
            pre=cv2.resize(B[...,:4]*m[...,None],(tw,th),interpolation=cv2.INTER_AREA);pre2=cv2.resize(B[...,3:7]*m[...,None],(tw,th),interpolation=cv2.INTER_AREA);k=np.maximum(al,1e-4)[...,None]
            S=np.s_[j*th:(j+1)*th,i*tw:(i+1)*tw];cc=pre[...,:3]/k;nn=pre2/k
            # Farbe in die durchsichtigen Ränder ziehen, sonst helle Säume in den Mips
            w=(al>.02).astype(np.float32);acc=cc*w[...,None];ac2=nn*w[...,None];ww=w.copy()
            for s in(3,7,15,31,63):
                bw=cv2.blur(ww,(s,s));b1=cv2.blur(acc,(s,s))/np.maximum(bw,1e-5)[...,None];b2=cv2.blur(ac2,(s,s))/np.maximum(bw,1e-5)[...,None];n=(ww<=0)&(bw>1e-4);acc[n]=b1[n];ac2[n]=b2[n];ww[n]=1
            col[S][...,:3]=acc;col[S][...,3]=np.clip(al*1.25,0,1)*255;nor[S][...,0]=ac2[...,0]*127.5+127.5;nor[S][...,1]=ac2[...,1]*127.5+127.5;nor[S][...,2]=ac2[...,3]*255
    return np.clip(col,0,255).astype(np.uint8),np.clip(nor[...,:3],0,255).astype(np.uint8),dict(b=round(W,3),h=round(float(H),3),m=round(h/2,3))
