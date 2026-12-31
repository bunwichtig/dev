# Baumansichten senkrecht von oben, aus den vorhandenen Ansichten bei 62 Grad Neigung.
# Laubbäume sind bei 62 Grad schon fast eine Draufsicht. Nadelbäume werden rundum zusammengesetzt:
# jede Himmelsrichtung kommt aus der Ansicht, die genau diese Seite des Baums zeigt.
# Aufruf: python3 oben.py ../../daten  ->  o0f.webp … o8n.webp, Halbbreiten stehen auf der Konsole
import sys,numpy as np
from PIL import Image
D=sys.argv[1]; Z=384
MB=[(3.609,10.117),(3.295,7.746),(3.632,8.131),(13.181,16.276),(2.897,3.762),(3.286,3.717),(13.181,16.276),(2.897,3.762),(3.286,3.717)]
def hole(b,x,y):
    x=np.clip(x,0,b.shape[1]-1.001);y=np.clip(y,0,b.shape[0]-1.001);i=x.astype(int);j=y.astype(int);u=(x-i)[...,None];v=(y-j)[...,None]
    return (b[j,i]*(1-u)+b[j,i+1]*u)*(1-v)+(b[j+1,i]*(1-u)+b[j+1,i+1]*u)*v
aus=[]
for l,(b,h) in enumerate(MB):
    if l==2: # die dritte Tanne ist zu licht zum Zusammensetzen, sie nimmt die zweite gespiegelt
        a=Image.open(f'{D}/o1f.webp').transpose(Image.FLIP_LEFT_RIGHT);a.save(f'{D}/o2f.webp',quality=86,method=6,exact=True);q=np.asarray(Image.open(f'{D}/o1n.webp').transpose(Image.FLIP_LEFT_RIGHT)).copy();q[...,0]=255-q[...,0];Image.fromarray(q).save(f'{D}/o2n.webp',quality=84,method=6);aus.append(3.1);continue
    f=Image.open(f'{D}/b{l}f.webp').convert('RGBA');n=Image.open(f'{D}/b{l}n.webp').convert('RGB').resize(f.size,Image.BICUBIC);f=np.asarray(f).astype(np.float32);n=np.asarray(n).astype(np.float32);w,t=384,480
    F=[f[2*t:,i*w:(i+1)*w] for i in range(8)];N=[n[2*t:,i*w:(i+1)*w] for i in range(8)];px,py=w/2/b,t/2/h  # Pixel je Meter
    k=np.mean([np.where(q[...,2]>90,1.,0.)*(p[...,3]>110) for p,q in zip(F,N)],0) if l<6 else np.mean([p[...,3]>110 for p in F],0)
    g=(np.arange(Z)+.5)/Z*2-1;X,Y=np.meshgrid(g,g) # Y zeigt im Bild nach unten
    if l<3:
        spitze=t/2-[9.447,7.009,7.238][l]*np.cos(np.radians(62))*py;R=b*.97;A=np.arctan2(X,Y);r=np.hypot(X,Y);C=np.zeros((Z,Z,4));M=np.zeros((Z,Z,3));S=np.zeros((Z,Z,1))
        for i in range(8):
            wi=2*np.pi*i/8;d=(A-wi+np.pi)%(2*np.pi)-np.pi;g8=np.clip(1.25-np.abs(d)/(np.pi/8),0,1)[...,None]**1.5
            q=r*np.cos(d);x=w/2+r*np.sin(d)*R*px;y=spitze+q*R*py*(np.sin(np.radians(62))+[.28,.3,.3][l])
            c=hole(F[i],x,y);m=hole(N[i],x,y);a=c[...,3:]/255*np.clip((m[...,2:]-60)/80+np.clip(1-q[...,None]*7,0,1),0,1)*(1-np.clip((r[...,None]-.93)/.07,0,1));c[...,:3]*=a;c[...,3:]=a*255;C+=c*g8;S+=g8
            # Normale der Ansicht in die Draufsicht drehen: rechts bleibt, "zu uns" und "hoch" werden außen und oben
            nx,ny=m[...,0]/127.5-1,m[...,1]/127.5-1;nz=np.sqrt(np.clip(1-nx*nx-ny*ny,0,1));e=np.radians(62);auf=ny*np.cos(e)+nz*np.sin(e);vor=nz*np.cos(e)-ny*np.sin(e);c0,s0=np.cos(wi),np.sin(wi);tx=nx*c0+vor*s0;ty=-nx*s0+vor*c0
            M+=np.dstack([tx*127.5+127.5,-ty*127.5+127.5,m[...,2]])*g8
        C/=S+1e-6;M/=S+1e-6;deck=C[...,3:]/255;C[...,:3]/=np.maximum(deck,.02)*1.;C[...,3:]=np.clip(deck*1.5,0,1)*255
        # Rand aus einzelnen Astspitzen statt eines Kreises
        z=np.random.RandomState(l+4);rand=np.zeros_like(A)
        for _ in range(26): rand=np.maximum(rand,(.8+.2*z.rand())*np.clip(1-np.abs((A-z.rand()*6.2832+np.pi)%(2*np.pi)-np.pi)/(.13+.1*z.rand()),0,1)**.45)
        C[...,3]*=np.clip((np.maximum(rand,.62)-r)/.05,0,1);halb=R
    else:
        a=F[0][...,3]>110;m=k>.35;ys,xs=np.where(a&(m|(l>5)));cy,cx=ys.mean(),xs.mean();halb=max(np.percentile(np.abs(xs-cx),99.7)/px,np.percentile(np.abs(ys-cy),99.7)/py)*1.03;x=cx+X*halb*px;y=cy+Y*halb*py
        C=hole(F[0],x,y);M=hole(N[0],x,y);aussen=(x<0)|(x>w-1)|(y<0)|(y>t-1);C[aussen,3]=0
    Image.fromarray(np.clip(C,0,255).astype(np.uint8),'RGBA').save(f'{D}/o{l}f.webp',quality=86,method=6,exact=True);Image.fromarray(np.clip(M,0,255).astype(np.uint8)).resize((256,256),Image.LANCZOS).save(f'{D}/o{l}n.webp',quality=84,method=6);aus.append(round(float(halb),3))
print(aus)
