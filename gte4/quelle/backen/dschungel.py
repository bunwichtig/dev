# Pflanzen der Dschungelwelt: Geometrie und Blattbilder entstehen hier, gerastert wird mit raster.c wie bei den Bäumen des Tals.
# gcc -O3 -march=native -ffast-math -shared -fPIC raster.c -o raster.so -lm && python3 dschungel.py AUSGABEORDNER [Nummern b0 b3 k2 …]
# Leuchtende Teile tragen reines Türkis oder Violett. Der Shader (natur.js) erkennt sie an der Farbe.
import sys,os,json,numpy as np,cv2
from multiprocessing import Pool
from PIL import Image
from baum import backe
TAU=2*np.pi
def norm(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def rausch(r,h,w,z):
    a=np.zeros((h,w),np.float32);f=1.
    for o in range(5): a+=f*cv2.resize(r.random((max(2,z*2**o),max(2,z*2**o))).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);f*=.55
    return (a-a.min())/(a.max()-a.min())
def blattbild(r,farben,rippe=1.25,seiten=9,fleck=.25,rand=None,streif=0): # nebeneinander je Farbe ein Blatt, v läuft vom Stiel zur Spitze
    S=[]
    for f in farben:
        h,w=256,96;v,u=np.mgrid[0:h,0:w].astype(np.float32);v/=h;u=np.abs(u/w*2-1);n=rausch(r,h,w,4)
        k=.78+.3*(1-u)*.5+fleck*(n-.5);s=np.abs(((v-u*.16)*seiten)%1-.5)*2;k*=1+.13*np.clip((s-.8)*5,0,1)*(u<.93);k*=1-.14*np.clip(.35-s,0,1);b=np.array(f,np.float32)*k[...,None]
        if streif: b=b*(1+streif*(np.sin((v-u*.16)*seiten*TAU)>.35)[...,None]*np.array([.9,1.,.7]))
        m=np.clip(1-u/.07,0,1)[...,None];b=b*(1-m)+b*rippe*m+m*np.array([10,14,2])
        if rand is not None: q=np.clip((u-.72)*3.6,0,1)[...,None];b=b*(1-q)+np.array(rand,np.float32)*k[...,None]*q
        S.append(b)
    t=np.concatenate(S,1);t=np.clip(t,22,255);return np.ascontiguousarray(np.dstack([t,np.full(t.shape[:2],255)]).astype(np.uint8))
def rinde(r,f,moos=.4,ringe=0):
    h,w=512,256;n=rausch(r,h,w,5);l=rausch(r,h,w,12);l=cv2.blur(l,(1,41));l=(l-l.min())/(l.max()-l.min());v=np.mgrid[0:h,0:w][0]/h;k=.45+.75*l+.25*(n-.5)
    if ringe: k*=.72+.4*np.abs(((v*ringe)%1)-.5)*2
    b=np.array(f,np.float32)*k[...,None];m=np.clip((n-.62+moos*.35)*5,0,1)[...,None]*moos;b=b*(1-m)+np.array([62,84,34])*(.6+.6*l[...,None])*m
    return np.ascontiguousarray(np.dstack([np.clip(b,22,255),np.full((h,w),255)]).astype(np.uint8))
def glatt(f,r=None,fl=.2):
    n=rausch(r or np.random.default_rng(1),64,64,6)[...,None];return np.ascontiguousarray(np.dstack([np.clip(np.array(f)*(1-fl/2+fl*n),22,255),np.full((64,64),255)]).astype(np.uint8))
TUERKIS,VIOLETT=(40,250,215),(225,70,250)
class Pfl:
    def __init__(s,nr): s.r=np.random.default_rng(nr);s.T=[]
    def z(s,a=0.,b=1.): return s.r.uniform(a,b)
    def teil(s,P,N,U,I,tex,blatt): s.T.append(dict(P=np.ascontiguousarray(P,np.float32),N=np.ascontiguousarray(norm(np.asarray(N,np.float32)),np.float32),U=np.ascontiguousarray(U,np.float32),I=np.ascontiguousarray(I,np.uint32).ravel(),tex=tex,ut=np.array([0,0,1,1],np.float32),name='',blatt=blatt))
    def rohr(s,Q,R,tex,seg=9,brett=0,vl=3.,blatt=False): # brett: Brettwurzeln am Fuß
        Q=np.asarray(Q,np.float32);n=len(Q);R=np.broadcast_to(np.asarray(R,np.float32),(n,));t=norm(np.gradient(Q,axis=0));a=norm(np.cross(t,[.13,.02,1.]));b=np.cross(t,a);w=np.linspace(0,TAU,seg+1);c,d=np.cos(w),np.sin(w)
        rr=R[:,None]*np.ones(seg+1)
        if brett: y=Q[:,1:2]-Q[0,1];rr=rr*(1+brett*np.exp(-y/1.5)*np.clip(np.cos(w*5)[None],-.25,1)**1)
        o=a[:,None]*c[None,:,None]+b[:,None]*d[None,:,None];P=Q[:,None]+o*rr[...,None];l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))];U=np.stack(np.broadcast_arrays(w[None]/TAU,l[:,None]/vl),-1);I=[]
        for j in range(n-1):
            k=j*(seg+1)+np.arange(seg);I.append(np.stack([k,k+1,k+seg+1,k+1,k+seg+2,k+seg+1],-1))
        s.teil(P.reshape(-1,3),o.reshape(-1,3),U.reshape(-1,2),np.concatenate(I),tex,blatt)
    def blaetter(s,O,D,L,B,tex,nv=1,form='oval',haeng=.3,falt=.25,auf=None,m=4,q=2,wahl=None): # viele Blätter: Ursprung, Richtung, Länge, Breite
        O=np.asarray(O,np.float32).reshape(-1,3);n=len(O);D=norm(np.asarray(D,np.float32).reshape(-1,3));L=np.broadcast_to(L,(n,)).astype(np.float32);B=np.broadcast_to(B,(n,)).astype(np.float32);A=np.array([0,1,0],np.float32) if auf is None else np.asarray(auf,np.float32)
        X=np.cross(D,A);sch=np.linalg.norm(X,axis=1)<.05;X[sch]=[1,0,0];X=norm(X);Y=np.cross(X,D);v=np.linspace(0,1,m+1);u=np.linspace(-1,1,q+1)
        f={'oval':np.sin(np.pi*np.clip(v*.93+.05,0,1))**.75,'lanze':np.sin(np.pi*np.clip(v**.6*.97+.02,0,1))**.9,'herz':np.clip(1.25*np.sqrt(np.clip(v+.05,0,1))*(1-v**2.2),0,1),'halm':np.clip(1-v**1.6,0,1),'band':np.clip(np.minimum(v*12+.3,(1-v)*7),0,1)}[form]
        V,W=np.meshgrid(v,u,indexing='ij');b=(W*f[:,None])
        P=O[:,None,None]+D[:,None,None]*(L[:,None,None]*V)[...,None]+X[:,None,None]*(B[:,None,None]*.5*b)[...,None]+Y[:,None,None]*(B[:,None,None]*.5*falt*np.abs(b))[...,None];P[...,1]-=haeng*L[:,None,None]*V**2
        N=np.broadcast_to(Y[:,None,None],P.shape).copy()+X[:,None,None]*(-np.sign(W)*np.abs(b)*falt*.8)[...,None]+D[:,None,None]*(haeng*V)[...,None]
        k=(s.r.integers(0,nv,n) if wahl is None else wahl)[:,None,None];U=np.stack(np.broadcast_arrays((k+.5+W*.46)/nv,V[None]*.98+.01),-1);g=(np.arange(m)[:,None]*(q+1)+np.arange(q)).ravel();I=np.stack([g,g+1,g+q+1,g+1,g+q+2,g+q+1],-1).ravel();w=(m+1)*(q+1)
        s.teil(P.reshape(-1,3),N.reshape(-1,3),U.reshape(-1,2),(np.arange(n)[:,None]*w+I),tex,True)
    def kugel(s,O,R,tex,yk=1.,blatt=True,h=6,g=5):
        O=np.asarray(O,np.float32).reshape(-1,3);n=len(O);R=np.broadcast_to(R,(n,)).astype(np.float32);a,b=np.meshgrid(np.linspace(0,np.pi,g),np.linspace(0,TAU,h+1),indexing='ij');K=np.stack([np.sin(a)*np.cos(b),np.cos(a),np.sin(a)*np.sin(b)],-1).reshape(-1,3);P=O[:,None]+K[None]*R[:,None,None]*[1,yk,1];I=[]
        for j in range(g-1): k=j*(h+1)+np.arange(h);I.append(np.stack([k,k+1,k+h+1,k+1,k+h+2,k+h+1],-1))
        U=np.broadcast_to(np.stack([b.ravel()/TAU,a.ravel()/np.pi],-1),(n,len(K),2));s.teil(P.reshape(-1,3),np.broadcast_to(K,(n,)+K.shape).reshape(-1,3),U.reshape(-1,2),np.arange(n)[:,None]*len(K)+np.concatenate(I).ravel(),tex,blatt)
    def dreh(s,O,prof,tex,seg=22,wel=0,neig=(0,0),blatt=False): # Drehkörper für Pilzhüte und Kelche
        p=np.asarray(prof,np.float32);w=np.linspace(0,TAU,seg+1);r=p[:,:1]*(1+wel*np.sin(w*5+1)[None]*.5+wel*np.sin(w*3)[None]*.5);P=np.stack([r*np.cos(w),np.broadcast_to(p[:,1:],r.shape)+r*(neig[0]*np.cos(w)+neig[1]*np.sin(w)),r*np.sin(w)],-1)+np.asarray(O);t=np.gradient(p,axis=0);N=np.stack([np.broadcast_to(t[:,1:2],r.shape)*np.cos(w),np.broadcast_to(-t[:,:1],r.shape),np.broadcast_to(t[:,1:2],r.shape)*np.sin(w)],-1);I=[]
        for j in range(len(p)-1): k=j*(seg+1)+np.arange(seg);I.append(np.stack([k,k+1,k+seg+1,k+1,k+seg+2,k+seg+1],-1))
        U=np.stack(np.broadcast_arrays(w[None]/TAU*3,np.linspace(0,.99,len(p))[:,None]),-1);s.teil(P.reshape(-1,3),N.reshape(-1,3),U.reshape(-1,2),np.concatenate(I),tex,blatt)
    def ast(s,a,b,r0,r1,tex,wackel=.12,n=7,seg=7): # gebogener Ast, gibt die Mittellinie zurück
        a,b=np.asarray(a,float),np.asarray(b,float);t=np.linspace(0,1,n)[:,None];l=np.linalg.norm(b-a);Q=a+(b-a)*t+np.sin(t*np.pi)*s.r.normal(0,wackel*l,3)*[1,.4,1]+np.sin(t*np.pi)*[0,wackel*l*.6,0];s.rohr(Q,np.linspace(r0,r1,n),tex,seg);return Q
    def liane(s,a,lang,tex,laub=None,nv=1,r=.035):
        a=np.asarray(a,float);t=np.linspace(0,1,9)[:,None];d=s.r.normal(0,.05*lang,3);Q=a+[0,-lang,0]*t+np.sin(t*5)*d*[1,0,1];s.rohr(Q,r,tex,4)
        if laub is not None: n=int(lang*7);k=s.r.uniform(0,8,n);i=k.astype(int);O=Q[i]+(Q[i+1]-Q[i])*(k-i)[:,None];s.blaetter(O,s.r.normal(0,1,(n,3))-[0,.6,0],s.r.uniform(.16,.34,n),.15,laub,nv,'herz',.3,m=2)
    def wedel(s,a,rich,lang,tex,nv,stiel,n=34,fl=.8,bogen=.75,breit=.09,dicht=1.,spitz=.35,wahl=None): # Palm- oder Farnwedel
        a=np.asarray(a,float);rich=norm(np.asarray(rich,float));t=np.linspace(0,1,12)[:,None];Q=a+rich*lang*t;Q[:,1]-=bogen*lang*(t[:,0]**2.1);s.rohr(Q,np.linspace(.045,.012,12)*lang/3.5,stiel,4,blatt=True);k=np.linspace(.08,.995,n)*11;i=np.minimum(k.astype(int),10);O=Q[i]+(Q[i+1]-Q[i])*(k-i)[:,None];g=norm(Q[i+1]-Q[i]);X=norm(np.cross(g,[0,1,0]));v=k/11;L=fl*np.sin(np.pi*np.clip(v*.86+.12,0,1))**.7
        for q in(-1,1): s.blaetter(O,X*q+g*(spitz+.5*v[:,None])+[0,.12,0]+s.r.normal(0,.05,(n,3)),L*s.r.uniform(.88,1.08,n),breit*dicht,tex,nv,'lanze',.32,.3,m=3,wahl=None if wahl is None else np.full(n,wahl))
    def krone(s,Z,R,n,L,B,tex,nv,form='oval',yk=.6,haeng=.35): # Laubballen um Punkte Z
        Z=np.asarray(Z);i=s.r.integers(0,len(Z),n);d=norm(s.r.normal(0,1,(n,3)));d[:,1]=np.abs(d[:,1])*.9-.25;d=norm(d);k=s.r.uniform(.25,1,n)[:,None]**.5;R=np.broadcast_to(R,(len(Z),))[i][:,None];O=Z[i]+d*k*R*[1,yk,1];s.blaetter(O,d*[1,.5,1]+s.r.normal(0,.45,(n,3)),s.r.uniform(.7,1.2,n)*L,s.r.uniform(.8,1.15,n)*B,tex,nv,form,haeng,m=3)

# ---------- Bäume, Maße in Metern ----------
GRUEN=[(58,92,30),(74,112,38),(46,80,36),(88,118,40)];BLAU=[(36,82,58),(48,98,66),(30,68,58),(64,106,62)];ROT=[(104,46,52),(128,60,58),(86,40,60),(92,74,44)]
def riese(p,h=24.,R=6.4,laub=GRUEN,rf=(112,98,78),n=21000,aeste=9):
    r=p.r;ri=rinde(r,rf,.55);bl=blattbild(r,laub);t=np.linspace(0,1,14)[:,None];S=np.array([0,0,0])+np.array([p.z(-1,1),h*.72,p.z(-1,1)])*t+np.sin(t*4)*[.25,0,.2];p.rohr(S,.62*(1-.5*t[:,0]),ri,40,brett=1.5);Z=[]
    for i in range(aeste):
        w=i*2.4+p.z(0,.5);o=.5+.5*i/aeste;a=S[int(o*13)];l=R*p.z(.6,.92)*(1.1-.35*(i/aeste));b=a+[np.cos(w)*l,h*p.z(.1,.19)+(1-o)*h*.08,np.sin(w)*l];Q=p.ast(a,b,.26,.09,ri);Z.append(b)
        for k in range(3): c=Q[4]+[np.cos(w+k-1)*l*.42,p.z(1.,2.6),np.sin(w+k-1)*l*.42];p.ast(Q[3],c,.11,.04,ri);Z.append(c)
        for k in range(3): q=Q[p.r.integers(3,7)];p.liane(q+r.normal(0,.3,3),p.z(3,9),ri,bl if k else None,len(laub))
    Z.append(S[-1]+[0,h*.18,0]);p.krone(Z,[p.z(1.7,2.7) for _ in Z],n,.62,.3,bl,len(laub),yk=.55)
    k=r.uniform(1.5,h*.6,90);w=r.uniform(0,TAU,90);j=(k/(h*.72)*13);O=np.stack([np.interp(k,S[:,1],S[:,0]),k,np.interp(k,S[:,1],S[:,2])],-1)+np.stack([np.cos(w),0*w,np.sin(w)],-1)*(.55-.012*k)[:,None];p.blaetter(O,np.stack([np.cos(w),.5+0*w,np.sin(w)],-1),r.uniform(.5,1.1,90),.32,bl,len(laub),'herz',.6)
def b0(p): riese(p)
def palme(p,x=0,z=0,h=14.,nw=24,lang=4.7,neig=.12):
    r=p.r;ri=rinde(r,(120,104,84),.3,ringe=9);bl=blattbild(r,[(66,100,34),(82,118,42),(52,88,40),(122,112,52)],seiten=2,fleck=.15);t=np.linspace(0,1,12)[:,None];d=p.z(0,TAU);S=np.array([x,0,z])+[0,h,0]*t+np.array([np.cos(d),0,np.sin(d)])*h*neig*t**2;p.rohr(S,.17+.16*np.exp(-t[:,0]*9)+.05*t[:,0]**6,ri,10)
    for i in range(nw): w=i*2.39996;e=np.interp(i/nw,[0,1],[1.25,-.18]);p.wedel(S[-1],[np.cos(w)*np.cos(e),np.sin(e),np.sin(w)*np.cos(e)],lang*p.z(.86,1.08),bl,4,ri,46,1.05,.62-.25*np.sin(e),.085,wahl=3 if i>nw-3 else i%3)
    w=r.uniform(0,TAU,26);p.kugel(S[-1]+np.stack([np.cos(w)*.32,-r.uniform(.15,.8,26),np.sin(w)*.32],-1),.13,glatt((176,92,38)),1.2)
def b1(p): palme(p);palme(p,1.7,-.9,9.5,20,3.9,.2)
def farnbaum(p,x,z,h,lang,nw=17):
    r=p.r;ri=rinde(r,(74,58,44),.5,ringe=14);bl=blattbild(r,[(64,108,38),(80,126,44),(50,92,42)],seiten=14,fleck=.2);t=np.linspace(0,1,10)[:,None];S=np.array([x,0,z])+[p.z(-.7,.7),h,p.z(-.7,.7)]*t**np.array([2,1,2]);p.rohr(S,.2+.12*np.exp(-t[:,0]*6),ri,10)
    for i in range(nw): w=i*2.39996+x;e=np.interp(i/nw,[0,1],[.95,.05]);p.wedel(S[-1],[np.cos(w)*np.cos(e),np.sin(e),np.sin(w)*np.cos(e)],lang*p.z(.88,1.08),bl,3,ri,50,1.25,.5,.17,spitz=.12)
    for i in range(5): # junge, eingerollte Wedel
        w=i*1.257;q=np.linspace(0,1,16)[:,None];ro=.32*(1-q)*np.c_[np.cos(q*11),np.sin(q*11)];Q=S[-1]+np.array([np.cos(w)*.28,0,np.sin(w)*.28])*q+np.c_[np.cos(w)*ro[:,:1],1.1*np.minimum(1,q*2)+ro[:,1:],np.sin(w)*ro[:,:1]];p.rohr(Q,np.linspace(.055,.03,16),glatt((112,128,50)),5,blatt=True)
def b2(p): farnbaum(p,0,0,7.2,3.7);farnbaum(p,2.1,.7,4.6,3.);farnbaum(p,-1.4,1.6,3.,2.7,14)
def b3(p): riese(p,17.5,7.2,BLAU,(96,88,84),19000,10)
def staude(p,x,z,h,n,L,B,laub,streif=0,rand=None,ro=None):
    r=p.r;bl=blattbild(r,laub,1.7,26,.15,rand,streif);st=glatt((104,122,54));p.rohr([[x,0,z],[x+.05,h*.5,z],[x,h,z+.05]],[.2,.16,.1],rinde(r,(112,110,60),.2,6),9)
    for i in range(n): w=i*2.2+p.z(0,.4);e=np.interp(i/n,[0,1],[1.3,.5]);d=np.array([np.cos(w)*np.cos(e),np.sin(e),np.sin(w)*np.cos(e)]);a=np.array([x,h*np.interp(i/n,[0,1],[1,.72]),z]);k=L*.32;p.rohr([a,a+d*k*.5,a+d*k],[.07,.055,.045],st,5,blatt=True);p.blaetter([a+d*k],[d],[L*p.z(.85,1.1)],B,bl,len(laub),'oval',.42,.35,m=12,q=6)
def b4(p):
    for x,z,h in[(0,0,4.6),(1.7,.8,3.4),(-1.3,1.4,2.8),(-.6,-1.6,3.6),(1.,-1.7,2.2)]: staude(p,x,z,h,9,3.5,1.05,[(76,122,40),(94,138,48),(62,104,44)])
    for x in(-.2,.35): p.kugel([[x,3.9-abs(x),.6]],.2,glatt((168,58,48)),2.4)
def b5(p): # Laternenbaum mit hängenden, nachts leuchtenden Schoten
    r=p.r;ri=rinde(r,(92,84,88),.35);bl=blattbild(r,[(40,78,60),(52,94,68),(34,66,62)]);t=np.linspace(0,1,9)[:,None];S=[0,8.2,0]*t+np.sin(t*5)*[.5,0,.35];p.rohr(S,.42*(1-.55*t[:,0]),ri,16,brett=.9);E=[];gl=glatt(TUERKIS,fl=.05)
    for i in range(12):
        w=i*2.4;a=S[4+i%5];l=p.z(3.2,5.4);b=a+[np.cos(w)*l,p.z(1.5,3.6),np.sin(w)*l];Q=p.ast(a,b,.17,.05,ri,.16);E+=[b,Q[4]+[0,.5,0]]
        for k in range(11):
            q=Q[r.integers(2,7)]+r.normal(0,.55,3)*[1,.3,1];g=p.z(1.6,4.6);u=np.linspace(0,1,7)[:,None];K=q+[0,-g,0]*u+np.sin(u*4+i)*[.1,0,.1];p.rohr(K,.018,ri,3,blatt=True);n=int(g*9);y=r.uniform(0,1,n);O=q+np.c_[np.sin(y*4+i)*.1,-g*y,np.sin(y*4+i)*.1];p.blaetter(O,r.normal(0,1,(n,3))-[0,1.3,0],r.uniform(.22,.42,n),.12,bl,3,'lanze',.2,m=2)
            if k%2==0: p.kugel([K[-1]-[0,.12,0]],.13,gl,1.9)
    p.krone(E,1.7,8000,.42,.2,bl,3,yk=.5)
def pilz(p,x,z,h,R,neig,hut=((104,82,68),.35),gl=TUERKIS):
    r=p.r;f=hut[0];n=rausch(r,128,256,9);fa=cv2.resize(r.random((1,256)).astype(np.float32),(256,128));v=np.linspace(0,1,128)[:,None,None];T=np.array(f,np.float32)*(.5+.55*n[...,None]+.3*fa[...,None])*(.72+.5*v);fl=cv2.GaussianBlur((rausch(r,128,256,34)>.74).astype(np.float32),(0,0),1)[...,None]*.55;T=T*(1-fl)+np.array([168,150,122])*fl;T=T*(1-np.clip((v-.86)*6,0,1)*.5)+np.array([120,96,104])*np.clip((v-.86)*6,0,1)*.5;T=np.ascontiguousarray(np.dstack([np.clip(T,22,255),np.full((128,256),255)]).astype(np.uint8))
    La=np.zeros((128,512,3),np.float32)+np.array([150,128,112]);u=np.arange(512);La*=(.55+.45*np.abs(np.sin(u*TAU/512*40)))[None,:,None];v=np.linspace(0,1,128)[:,None,None];m=np.clip((v-.62)*4,0,1)*np.clip((np.abs(np.sin(u*TAU/512*40))-.55)*4,0,1)[None,:,None];La=La*(1-m)+np.array(gl)*m;La=np.ascontiguousarray(np.dstack([np.clip(La,22,255),np.full((128,512),255)]).astype(np.uint8))
    t=np.linspace(0,1,9)[:,None];S=np.array([x,0,z])+[neig[0]*h*.25,h,neig[1]*h*.25]*t**np.array([1.7,1,1.7]);p.rohr(S,R*.13*(1+.9*np.exp(-t[:,0]*7)-.25*t[:,0]),rinde(r,(136,122,100),.35),14);k=np.linspace(0,1,12);H=np.c_[R*np.sin(k*np.pi/2)**.85,R*.42*np.cos(k*np.pi/2)**1.1-.12*R*k**6];p.dreh(S[-1]+[0,-.05*R,0],H,T,34,.06,neig);k=np.linspace(0,1,8);p.dreh(S[-1]+[0,-.05*R,0],np.c_[R*(1-.86*k),R*(-.12+.15*k-.12*k**3)],La,60,.06,neig)
def b6(p):
    for x,z,h,R,n in[(0,0,10.5,3.4,(.05,.03)),(2.3,1.2,6.6,2.2,(.14,.1)),(-1.9,1.7,4.8,1.8,(-.14,.12)),(-.8,-2.2,7.6,2.3,(-.06,-.13)),(1.5,-1.8,2.6,1.1,(.1,-.15)),(-2.9,-.6,2.2,.9,(-.18,0))]: pilz(p,x,z,h,R,n)
    bl=blattbild(p.r,BLAU);w=p.r.uniform(0,TAU,120);q=p.r.uniform(.4,3.4,120);p.blaetter(np.c_[np.cos(w)*q,0*w,np.sin(w)*q],np.c_[np.cos(w)*.5,1+0*w,np.sin(w)*.5],p.r.uniform(.6,1.3,120),.3,bl,4,'lanze',.5)
def b7(p): # Riesenschachtelhalm: gegliederte Stämme mit Quirlen
    r=p.r;ri=rinde(r,(88,104,62),.15,ringe=5);bl=blattbild(r,[(70,112,46),(88,130,54),(56,96,50)],seiten=2)
    for x,z,h in[(0,0,14.5),(1.5,1.,10.5),(-1.3,.9,12.),(.2,-1.6,8.)]:
        d=r.normal(0,.35,2);p.rohr([[x+d[0]*(q**2),q*h,z+d[1]*q**2] for q in np.linspace(0,1,10)],np.linspace(.24,.05,10),ri,10,vl=2.)
        for y in np.arange(1.6,h-.2,.62):
            q=y/h;n=26;w=np.arange(n)/n*TAU+y;l=(2.1*(1-q)**.75*min(1,q*4)+.3);e=.5+.5*q;p.blaetter(np.c_[x+d[0]*q*q+np.cos(w)*.12,y+0*w,z+d[1]*q*q+np.sin(w)*.12],np.c_[np.cos(w),e+0*w,np.sin(w)],l*r.uniform(.85,1.1,n),.075,bl,3,'halm',.5,.2,m=6)
        p.kugel([[x+d[0],h+.25,z+d[1]]],.13,glatt((112,92,58),fl=.6),2.6)
def b8(p): # Moosriese: alter Stamm mit Bartflechten, Leuchtpilze in Stufen
    r=p.r;ri=rinde(r,(116,106,92),.75);bl=blattbild(r,[(110,122,72),(92,112,62),(126,130,84)],seiten=1,fleck=.3);lb=blattbild(r,ROT);t=np.linspace(0,1,12)[:,None];S=[1.3,13.,-.6]*t**np.array([1.8,1,1.5])+np.sin(t*6)*[.3,0,.3];p.rohr(S,.72*(1-.68*t[:,0]),ri,30,brett=1.2);E=[]
    for i in range(10):
        w=i*2.4;a=S[4+i%8];l=p.z(2.4,4.6);Q=p.ast(a,a+[np.cos(w)*l,p.z(.6,2.6),np.sin(w)*l],.2,.05,ri,.2);E.append(Q[-1])
        for q in Q[2:]:
            for k in range(6): n=16;g=p.z(.8,2.4);O=q+r.normal(0,.25,3)+np.c_[r.normal(0,.05,n),-np.linspace(0,g,n),r.normal(0,.05,n)];p.blaetter(O,r.normal(0,.35,(n,3))-[0,1,0],.42,.1,bl,3,'lanze',.1,m=2)
    p.krone(E,1.25,4200,.44,.24,lb,4,yk=.6)
    for i in range(26):
        y=p.z(.6,8.5);w=p.z(0,TAU);c=np.array([np.interp(y,S[:,1],S[:,0]),y,np.interp(y,S[:,1],S[:,2])])+np.array([np.cos(w),0,np.sin(w)])*(.66-.045*y);R=p.z(.2,.5);p.dreh(c,[[.01,.12*R],[R*.7,.1*R],[R,0]],glatt((150,96,60)),10);p.dreh(c-[0,.02,0],[[R,0],[R*.5,-.12*R],[.01,-.1*R]],glatt(TUERKIS,fl=.05),10)

# ---------- Kraut ----------
def horst(p,n,R): w=p.r.uniform(0,TAU,n);q=R*p.r.uniform(0,1,n)**.6;return np.c_[np.cos(w)*q,0*w,np.sin(w)*q],w,q
def busch(p,laub,L,B,n,form,H,R,rand=None,streif=0,beere=None):
    r=p.r;bl=blattbild(r,laub,1.4,12,.2,rand,streif);d=norm(r.normal(0,1,(n,3)));d[:,1]=np.abs(d[:,1]);k=r.uniform(.35,1,n)[:,None]**.6;O=d*k*[R,H*.86,R]*.8+[0,.08,0];p.blaetter(O,d*[1,.45,1]+r.normal(0,.35,(n,3))+[0,.25,0],r.uniform(.7,1.2,n)*L,B,bl,len(laub),form,.45,.3,m=4)
    for i in range(12): w=i*.52;p.rohr([[0,0,0],[np.cos(w)*R*.3,H*.4,np.sin(w)*R*.3],[np.cos(w)*R*.6,H*.75,np.sin(w)*R*.6]],.018,rinde(r,(96,84,62),.2),4)
    if beere: m=34;d=norm(r.normal(0,1,(m,3)));d[:,1]=np.abs(d[:,1]);p.kugel(d*[R*.82,H*.9,R*.82]+[0,.05,0],r.uniform(.03,.05,m),glatt(beere,fl=.05))
def k0(p): busch(p,GRUEN,.34,.2,1100,'herz',1.3,1.05,beere=VIOLETT)
def k1(p): busch(p,[(60,100,46),(72,116,52),(50,86,48)],.62,.28,240,'oval',1.05,.85,streif=.45,beere=VIOLETT)
def k2(p):
    r=p.r;bl=blattbild(r,ROT[:3]+[(120,70,66)],1.3,2,.2)
    for x,z,h in[(0,0,.75),(.35,.25,.4),(-.32,.2,.5)]: n=70;w=np.arange(n)*2.4;e=np.interp(np.arange(n)/n,[0,1],[1.35,-.1]);p.rohr([[x,0,z],[x,h,z]],.035,rinde(r,(90,76,62),.1),5);p.blaetter(np.c_[x+0*w,h*np.interp(np.arange(n)/n,[0,1],[1,.45]),z+0*w],np.c_[np.cos(w)*np.cos(e),np.sin(e),np.sin(w)*np.cos(e)],r.uniform(.45,.7,n),.075,bl,4,'halm',.5,.35,m=5)
    O,w,q=horst(p,9,.5);p.kugel(O*[1,0,1]+[0,.62,0]+r.normal(0,.12,(9,3)),.035,glatt(VIOLETT,fl=.05))
def k3(p):
    bl=blattbild(p.r,[(66,112,40),(82,130,46),(54,94,44)],seiten=8);st=glatt((96,88,46))
    for i in range(17): w=i*2.4;e=np.interp(i/17,[0,1],[1.2,.35]);p.wedel([0,.02,0],[np.cos(w)*np.cos(e),np.sin(e),np.sin(w)*np.cos(e)],1.15*p.z(.8,1.1),bl,3,st,30,.27,.5,.05,spitz=.15)
def halme(p,n,R,h,b,laub,haeng=.5,neig=.35):
    bl=blattbild(p.r,laub,1.2,1,.2);O,w,q=horst(p,n,R);a=p.r.uniform(0,TAU,n);p.blaetter(O,np.c_[np.cos(a)*neig,1+0*a,np.sin(a)*neig],p.r.uniform(.55,1.15,n)*h,b,bl,len(laub),'halm',haeng,.3,m=5)
def k4(p): halme(p,430,.8,.62,.045,[(64,104,38),(78,120,44),(54,92,42),(88,122,50)])
def k5(p): halme(p,260,.75,1.05,.05,[(76,116,48),(92,124,54),(70,100,58)],.4,.25);O,w,q=horst(p,26,.6);p.kugel(O+np.c_[0*w,p.r.uniform(.7,1.05,26),0*w],.028,glatt((168,128,72)),3.2)
def k6(p):
    halme(p,220,.65,.45,.05,[(64,104,38),(78,120,44)]);r=p.r;bl=blattbild(r,[(128,84,142),(148,98,150)],seiten=1,fleck=.1)
    for i in range(9): w=i*2.4;q=.14+.05*i;h=p.z(.45,.8);c=np.array([np.cos(w)*q,h,np.sin(w)*q]);p.rohr([[c[0]*.7,0,c[2]*.7],c],.012,glatt((90,120,56)),4,blatt=True);a=np.arange(7)/7*TAU;p.blaetter(np.tile(c,(7,1)),np.c_[np.cos(a),.75+0*a,np.sin(a)],.17,.09,bl,2,'oval',.35,m=3);p.kugel([c+[0,.05,0]],.035,glatt(TUERKIS,fl=.05),1.5)
def k7(p): # Feldfrucht 1: Rispenkorn, reif kupferrot
    halme(p,360,.82,.95,.05,[(118,108,52),(134,116,56),(102,100,54)],.28,.16);r=p.r;O,w,q=horst(p,95,.8);h=r.uniform(.82,1.15,95);n=9
    for k in range(n): p.kugel(O+np.c_[np.cos(k*2.4+w)*.028+.05*(k/n)**2,h+k*.034,np.sin(k*2.4+w)*.028],.026,glatt((150,88,58) if k%3 else (172,120,78)),1.4,h=4,g=4)
def k8(p): # Feldfrucht 2: Knollen mit breiten Blättern
    bl=blattbild(p.r,[(58,104,58),(72,120,66),(48,88,60)],1.7,7,.2,rand=(128,70,110));n=30;w=np.arange(n)*2.4;e=np.interp(np.arange(n)/n,[0,1],[1.25,.2]);p.blaetter(np.zeros((n,3))+[0,.06,0],np.c_[np.cos(w)*np.cos(e),np.sin(e),np.sin(w)*np.cos(e)],p.r.uniform(.42,.68,n),.27,bl,3,'oval',.45,.3,m=6,q=4);p.kugel([[0,.1,0]],.17,glatt((150,84,132)),.8)
def k9(p): # Heilkraut: Leuchtpilze im Moos
    halme(p,170,.45,.24,.04,[(62,100,44),(76,114,50)]);r=p.r
    for i in range(16):
        w=i*2.4;q=.05+.025*i;h=p.z(.16,.46);R=p.z(.05,.12);c=np.array([np.cos(w)*q,h,np.sin(w)*q]);p.rohr([[c[0]*.85,0,c[2]*.85],c],[.02,.014],glatt((198,190,168)),5);k=np.linspace(0,1,6);p.dreh(c-[0,.2*R,0],np.c_[R*np.sin(k*np.pi/2),R*.9*np.cos(k*np.pi/2)],glatt((132,104,84),fl=.5),10);p.dreh(c-[0,.2*R,0],[[R,0],[R*.5,.05*R],[.01,.1*R]],glatt(TUERKIS,fl=.05),10);p.kugel([c+[0,R*.7,0]],R*.22,glatt(TUERKIS,fl=.05))

def dachblatt(aus): # Oberfläche der Dachblätter: ein ganzes Riesenblatt, Farbe und Normale (b = Rauheit)
    r=np.random.default_rng(77);h=1024;v,x=np.mgrid[0:h,0:h].astype(np.float32)/h;v=1-v;u=np.abs(x*2-1);g=rausch(r,h,h,3);n=rausch(r,h,h,16);f=rausch(r,h,h,70);wo=(rausch(r,h,h,4)-.5)*.05
    s=((v+wo-u*.3)*13)%1;d=np.minimum(s,1-s);ader=np.exp(-(d/.055)**2)*np.clip(1.15-u,0,1);q=(((u*9+wo*20)%1)-.5);fein=np.exp(-((np.abs(q)-.5)/.07)**2)*.35+np.exp(-((((v*70+f*2)%1)-.5)/.16)**2)*.12;rip=np.exp(-(u/.028)**2)
    hoehe=np.sin(np.pi*np.clip(s,0,1))*.5*(1-u*.4)-ader*.25+rip*.9-fein*.12+f*.16+n*.1
    b=np.array([92,112,50],np.float32)*(.5+.45*g+.3*n)[...,None]*(.92+.12*np.sin(np.pi*s))[...,None];b=b*(1-ader[...,None]*.2)+np.array([130,132,78])*ader[...,None]*.2;b=b*(1-fein[...,None]*.3)
    k=np.clip((n+.45*u+.35*v+.35*(g-.5)-1.02)*5,0,1)[...,None];b=b*(1-k)+np.array([112,82,46])*(.45+.7*f[...,None])*k;l=np.clip((f*.6+n*.5-.77)*9,0,1)[...,None]*.6;b=b*(1-l)+np.array([58,46,30])*l;b=b*(1-rip[...,None]*.7)+np.array([140,124,72])*rip[...,None]*.7
    ho=cv2.GaussianBlur(hoehe,(0,0),1.2);gx=-np.gradient(ho,axis=1)*20;gy=np.gradient(ho,axis=0)*20;l=np.sqrt(gx*gx+gy*gy+1);N=np.dstack([gx/l*127+128,gy/l*127+128,np.clip(60+150*k[...,0]+60*f,0,255)])
    Image.fromarray(np.clip(b,0,255).astype(np.uint8)).save(aus+'/dachf.webp',quality=84,method=6);Image.fromarray(np.clip(N,0,255).astype(np.uint8)).save(aus+'/dachn.webp',quality=84,method=6)
def mache(a):
    n,aus=a[:2];p=Pfl(ord(n[0])*100+int(n[1]));globals()[n](p);g=n[0]=='k'
    o=len(a)>2 # Kronenbild senkrecht von oben für die Draufsicht
    if o: c,no,d=backe(p.T,384,384,ss=3,yaws=1,pit=[90],fugen=.12)
    else: c,no,d=backe(p.T,*((160,160) if g else (384,480)),ss=3 if g else 2,kraut=g and n[1] not in '012',fugen=.3 if g else {'0':.075,'3':.085,'5':.1,'8':.12,'2':.16,'4':.16}.get(n[1],.2))
    f=c[...,:3].astype(np.float32);mx=f.max(2)+1;l=np.maximum((np.minimum(f[...,1],f[...,2])-f[...,0])/mx,(np.minimum(f[...,0],f[...,2])-f[...,1])/mx);w=(1-np.clip((l-.45)*5,0,1))[...,None]*.24;gr=(f@np.array([.3,.55,.15],np.float32))[...,None];c[...,:3]=np.clip(f*(1-w)+gr*np.array([1.06,1.,.84])*w,0,255).astype(np.uint8)
    if o: Image.fromarray(c).save(f'{aus}/do{n[1]}f.webp',quality=86,method=6,exact=True);Image.fromarray(cv2.resize(no,(256,256),interpolation=cv2.INTER_AREA)).save(f'{aus}/do{n[1]}n.webp',quality=84,method=6);print('oben',n,d['b'],flush=True);return n,d
    if not g: no=cv2.resize(no,(2048,960),interpolation=cv2.INTER_AREA)
    os.makedirs(aus,exist_ok=True);Image.fromarray(c).save(f'{aus}/{"d" if not g else "e"}{n[1]}f.webp',quality=82,alpha_quality=85,method=6,exact=True);Image.fromarray(no).save(f'{aus}/{"d" if not g else "e"}{n[1]}n.webp',quality=78,method=6);print(n,d,flush=True);return n,d
if __name__=='__main__':
    if sys.argv[2:]==['oben']: # nur die Kronenbilder do0–do8, Halbbreiten für welten.js stehen auf der Konsole
        with Pool(4) as P: P.map(mache,[(f'b{i}',sys.argv[1],1) for i in range(9)],1)
        sys.exit()
    aus=sys.argv[1];L=sys.argv[2:] or [f'b{i}' for i in range(9)]+[f'k{i}' for i in range(10)]
    os.makedirs(aus,exist_ok=True)
    if len(sys.argv)<3 or 'dach' in L: dachblatt(aus);L=[n for n in L if n!='dach']
    with Pool(4) as P: E=dict(P.map(mache,[(n,aus) for n in L],1))
    f=aus+'/dschungel.json';A=json.load(open(f)) if os.path.exists(f) else {};A.update(E);json.dump(A,open(f,'w'))
