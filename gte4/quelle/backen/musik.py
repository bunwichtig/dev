# Eigene Stücke, als MIDI geschrieben und mit FluidR3 GM (MIT-Lizenz) gespielt. python3 musik.py AUS [nr]
import sys, random, struct, subprocess, os
T=480
def vlq(n):
    b=[n&127]; n>>=7
    while n: b.insert(0,(n&127)|128); n>>=7
    return bytes(b)
class Stueck:
    def __init__(s,bpm,seed): s.ev=[]; s.bpm=bpm; s.r=random.Random(seed); s.inst={}; s.ende=0
    def instr(s,ch,prog,vol=90,pan=64,hall=70): s.inst[ch]=(prog,vol,pan,hall)
    def ton(s,ch,t,d,n,v=70,schwank=8):
        t=t+s.r.gauss(0,.008); t=max(0,t); v=max(18,min(115,int(v+s.r.gauss(0,schwank/2))))
        s.ev.append((t,1,ch,n,v)); s.ev.append((t+d*.97,0,ch,n,0)); s.ende=max(s.ende,t+d)
    def schreib(s,f):
        o=b''; l=0; out=[]
        for ch,(p,v,pan,h) in s.inst.items(): out.append((0,-1,bytes([0xC0|ch,p])+b'')); out+= [(0,-1,bytes([0xB0|ch,c,w])) for c,w in ((7,v),(10,pan),(91,h))]
        for t,an,ch,n,v in s.ev: out.append((int(t*T),an,bytes([(0x90 if an else 0x80)|ch,n,v])))
        out.sort(key=lambda e:(e[0],e[1]))
        tr=vlq(0)+b'\xff\x51\x03'+struct.pack('>I',int(6e7/s.bpm))[1:]
        for t,_,b in out: tr+=vlq(t-l)+b; l=t
        tr+=vlq(T*4)+b'\xff\x2f\x00'
        open(f,'wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,T)+b'MTrk'+struct.pack('>I',len(tr))+tr)
# Tonleiterstufe -> MIDI
def leiter(grund,modus): 
    M={'dor':[0,2,3,5,7,9,10],'aeo':[0,2,3,5,7,8,10],'mix':[0,2,4,5,7,9,10],'ion':[0,2,4,5,7,9,11],'lyd':[0,2,4,6,7,9,11],'pent':[0,3,5,7,10]}[modus]; n=len(M)
    return lambda d: grund+12*(d//n)+M[d%n]
# Melodie als Text: Stufe:Dauer, r = Pause
def lies(z): 
    o=[]
    for w in z.split():
        if w=='|': continue
        a,d=w.split(':'); o.append((None if a=='r' else int(a),float(d)))
    return o
def sing(S,ch,L,z,t,okt=0,v=74,zier=0.0,zweit=None):
    for a,d in lies(z):
        if a is not None:
            n=L(a)+12*okt; be=8 if abs(t%3)<.01 else 0
            if zier and d>=1 and S.r.random()<zier: S.ton(ch,t,.12,L(a+1)+12*okt,v-12); S.ton(ch,t+.12,d-.12,n,v+be)
            else: S.ton(ch,t,d,n,v+be)
            if zweit: S.ton(zweit[0],t,d,L(a+zweit[1])+12*okt,v-14)
        t+=d
    return t
def zupf(S,ch,L,ak,t,takte,schlag=3,v=54,muster=(0,2,4,7,4,2)):
    for i in range(takte):
        g=ak[i%len(ak)]
        S.ton(ch,t,schlag,L(g)-12,v+8)
        for k,m in enumerate(muster):
            d=schlag/len(muster)
            if k: S.ton(ch,t+k*d,schlag-k*d+.3,L(g+m),v-4+(4 if k==len(muster)//2 else 0))
        t+=schlag
    return t
def bordun(S,ch,n,t,dauer,v=46,stueck=12):
    e=t+dauer
    while t<e-.1: d=min(stueck,e-t); S.ton(ch,t,d+.4,n,v); S.ton(ch,t,d+.4,n+7,v-8); t+=d
def s3(): # Morgen am Fluss: Harfe, Blockflöte, Dorisch, 3/4
    S=Stueck(92,3); L=leiter(62,'dor'); S.instr(0,46,96,50); S.instr(1,74,84,78,85); S.instr(2,42,62,40,80); S.instr(3,24,74,92)
    A="0:2 1:1 | 2:1.5 3:.5 4:1 | 4:2 3:1 | 2:3 | 3:2 2:1 | 1:1.5 2:.5 3:1 | 2:1 1:1 -1:1 | 0:3"
    B="4:2 5:1 | 6:1.5 5:.5 4:1 | 5:2 4:1 | 3:3 | 4:1 3:1 2:1 | 3:1.5 2:.5 1:1 | 2:1 1:1 -1:1 | 0:3"
    C="7:2 6:1 | 5:1 6:1 4:1 | 5:1.5 4:.5 3:1 | 4:3 | 3:1 4:1 5:1 | 4:1.5 3:.5 2:1 | 1:1 2:1 -1:1 | 0:3"
    Ha=[0,0,3,0,3,1,4,0]; Hb=[0,2,3,1,0,3,4,0]; Hc=[0,3,1,4,3,0,4,0]; t=zupf(S,0,L,[0,0,3,4],0,4)
    for k,(m,h) in enumerate([(A,Ha),(A,Ha),(B,Hb),(A,Ha),(None,Hb),(C,Hc),(B,Hb),(C,Hc),(A,Ha)]):
        e=zupf(S,0,L,h,t,8,v=50+min(k,5)*2)
        if k>3: zupf(S,3,L,h,t,8,v=42,muster=(0,4,7))
        if m: sing(S,1,L,m,t,1 if k<5 or k==8 else 1,70,.25)
        else: sing(S,0,L,A,t,1,72,.3)
        if k>1:
            for i,g in enumerate(h): S.ton(2,t+i*3,3.1,L(g)-12,44)
        t=e
    zupf(S,0,L,[3,4,0,0],t,4,v=46); S.ton(1,t+6,5,L(0)+12,58); return S
def s4(): # Tanz auf dem Dorfplatz: Laute, Flöte, Trommel, Mixolydisch, 6/8 (Viertel = punktiert gerechnet in Achteln)
    S=Stueck(196,4); L=leiter(67,'mix'); S.instr(0,24,92,48,55); S.instr(1,74,80,80,65); S.instr(2,15,74,64,60); S.instr(3,110,54,70,70); S.instr(9,0,66,64,55); S.instr(4,42,60,44,60)
    A="4:2 3:1 2:2 1:1 | 2:1 3:1 4:1 2:3 | 3:2 2:1 1:2 0:1 | 1:1 2:1 3:1 1:3 | 4:2 3:1 2:2 1:1 | 2:1 3:1 4:1 5:2 4:1 | 3:1 2:1 1:1 2:1 1:1 -1:1 | 0:6"
    B="7:2 6:1 5:2 4:1 | 5:1 6:1 7:1 4:3 | 5:2 4:1 3:2 2:1 | 3:1 4:1 5:1 2:3 | 7:2 6:1 5:2 4:1 | 5:1 6:1 7:1 8:2 7:1 | 6:1 5:1 4:1 3:1 2:1 1:1 | 0:6"
    Ha=[0,0,-1,-1,0,0,4,0]; Hb=[0,0,3,-1,0,3,4,0]
    def takt(t,h,laut,tr):
        for i,g in enumerate(h):
            q=t+i*6
            for k,m in ((0,0),(2,4),(3,2),(5,4)): S.ton(0,q+k,1.6,L(g+m)-(12 if k in(0,) else 0),laut+(10 if k==0 else 0))
            if tr:
                for k,n,v in ((0,41,58),(3,45,44),(5,45,34)): S.ton(9,q+k,.5,n,v)
                if tr>1: S.ton(9,q,.4,54,30); S.ton(9,q+3,.4,54,26)
    t=0; takt(t,[0,-1,0,4],54,1); t=24
    for k,(m,h,i) in enumerate([(A,Ha,1),(A,Ha,1),(B,Hb,1),(A,Ha,3),(B,Hb,3),(A,Ha,2),(B,Hb,2),(A,Ha,1),(B,Hb,1),(A,Ha,1)]):
        takt(t,h,56,0 if k==5 else 1 if k<3 else 2); sing(S,i,L,m,t,0 if i==3 else 0 if i==2 else 0,72 if i!=3 else 62,.12,(2,2) if k>6 and i==1 else None)
        if k>2: bordun(S,4,L(0)-24,t,48,44)
        t+=48
    S.ton(0,t,6,L(0)-12,64); S.ton(0,t+.1,6,L(4)-12,58); S.ton(0,t+.2,6,L(7),58); return S
def s5(): # Wintergeschichte: leise Harfe, Cello, Äolisch, langsam
    S=Stueck(66,5); L=leiter(57,'aeo'); S.instr(0,46,98,54,95); S.instr(1,42,84,76,90); S.instr(2,48,44,64,100); S.instr(3,24,78,40,80)
    A="0:3 2:1 | 4:3 3:1 | 2:2 1:1 2:1 | 0:4 | 3:3 4:1 | 5:2 4:2 | 3:1 2:1 1:2 | 0:4"
    B="7:3 6:1 | 5:2 4:2 | 5:3 4:1 | 2:4 | 3:2 5:2 | 4:3 2:1 | 1:2 -1:2 | 0:4"
    Ha=[0,0,5,0,3,5,4,0]; Hb=[0,3,5,2,3,0,4,0]; t=zupf(S,0,L,[0,5,3,4],0,4,4,48,(0,2,4,7,9,7,4,2))
    for k,(m,h) in enumerate([(A,Ha),(B,Hb),(A,Ha),(None,Ha),(B,Hb),(A,Ha)]):
        e=zupf(S,0,L,h,t,8,4,46,(0,2,4,7,9,7,4,2) if k%2==0 else (0,4,7,4)); 
        if m: sing(S,1,L,m,t,0 if k<4 else 0,62)
        else: sing(S,3,L,B,t,1,66,.2)
        if k>1:
            for i,g in enumerate(h): 
                for q in (0,2,4): S.ton(2,t+i*4,4.2,L(g+q),36)
        t=e
    zupf(S,0,L,[3,0],t,2,4,42); return S
def s6(): # Ernte: zwei Gitarren und Geige, Ionisch, 4/4, warm
    S=Stueck(104,6); L=leiter(60,'ion'); S.instr(0,24,94,44,60); S.instr(1,40,62,80,85); S.instr(2,25,70,88,60); S.instr(3,74,74,70,80); S.instr(4,43,70,58,50)
    A="2:1 4:1 5:1 4:1 | 2:2 1:1 0:1 | 1:1 2:1 3:1 2:1 | 1:4 | 2:1 4:1 5:1 7:1 | 6:2 5:1 4:1 | 5:1 4:1 2:1 1:1 | 0:4"
    B="5:2 4:1 2:1 | 4:3 2:1 | 3:1 2:1 1:1 2:1 | 4:4 | 5:2 6:1 7:1 | 6:1 5:1 4:2 | 3:1 2:1 1:1 -1:1 | 0:4"
    Ha=[0,5,3,4,0,4,3,0]; Hb=[5,0,3,4,3,0,4,0]; mu=(0,4,7,4,9,7,4,2); t=zupf(S,0,L,[0,3],0,4,4,52,mu)
    for k,(m,h,i) in enumerate([(A,Ha,0),(A,Ha,3),(B,Hb,3),(A,Ha,1),(B,Hb,1),(None,Hb,0),(A,Ha,3),(B,Hb,1),(A,Ha,3)]):
        e=zupf(S,0,L,h,t,8,4,50,mu)
        if k>0:
            for q,g in enumerate(h): S.ton(4,t+q*4,2,L(g)-24,58); S.ton(4,t+q*4+2,1.8,L(g+4)-24,48)
        if k>2:
            for q,g in enumerate(h):
                for w in (1,3): 
                    for x in (2,4,7): S.ton(2,t+q*4+w+x*.01,.8,L(g+x),40)
        if m: sing(S,2 if i==0 else i,L,m,t,1 if i!=1 else 0,70 if i!=1 else 58,.15)
        else: sing(S,0,L,A,t,1,68)
        t=e
    S.ton(0,t,6,L(0)-12,60); S.ton(0,t+.15,6,L(2),54); S.ton(0,t+.3,6,L(4),54); S.ton(0,t+.45,6,L(7),54); return S
def s7(): # Dschungelmond: Kalimba, Flächen, Panflöte, Pentatonik
    S=Stueck(76,7); L=leiter(57,'pent'); S.instr(0,108,92,50,90); S.instr(1,95,58,64,110); S.instr(2,75,70,80,110); S.instr(3,12,74,84,90); S.instr(4,117,56,60,80); S.instr(5,89,50,64,110)
    mu=[(0,0),(.75,2),(1.5,4),(2,3),(2.75,5),(3.5,2)]; t=0; H=[0,0,-2,-1,0,1,-2,0]
    M=["5:3 4:1 | 3:2 2:2 | 4:4 | r:4 | 7:3 6:1 | 5:2 4:2 | 3:1 2:1 0:2 | r:4","r:2 7:1 8:1 | 9:3 7:1 | 5:4 | r:4 | r:1 6:1 5:1 4:1 | 5:3 3:1 | 2:4 | r:4"]
    for k in range(7):
        for i,g in enumerate(H):
            q=t+i*4
            if k!=3:
                for d,m in mu: S.ton(0,q+d,1.5,L(g+m+5),58 if d==0 else 48)
            if k>0: S.ton(1 if k%2 else 5,q,4.3,L(g)-12,48); S.ton(1 if k%2 else 5,q,4.3,L(g+3),40)
            if k in(2,4,5): 
                for d in (0,2.5): S.ton(4,q+d,.6,45 if d else 41,48)
            if k in(3,5,6): S.ton(3,q+1,2,L(g+7),44); S.ton(3,q+3,1,L(g+9),38)
        if k in(1,2,4,5): sing(S,2,L,M[k%2],t,1,60)
        t+=32
    return S
if __name__=='__main__':
    aus=sys.argv[1]; os.makedirs(aus,exist_ok=True)
    for n,f in ((3,s3),(4,s4),(5,s5),(6,s6),(7,s7)):
        if len(sys.argv)>2 and int(sys.argv[2])!=n: continue
        S=f(); m=f'{aus}/musik{n}.mid'; w=f'{aus}/musik{n}.wav'; S.schreib(m)
        subprocess.run(['fluidsynth','-ni','-g','.7','-o','synth.reverb.room-size=0.75','-o','synth.reverb.level=0.55','-o','synth.reverb.damp=0.3','-r','44100','-F',w,'/usr/share/sounds/sf2/FluidR3_GM.sf2',m],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-af','highpass=f=40,loudnorm=I=-19:TP=-2:LRA=9,afade=t=in:d=0.6','-ar','44100','-c:a','aac','-b:a','96k','-movflags','+faststart',f'{aus}/musik{n}.m4a'],check=True)
        print(n,round(S.ende*60/S.bpm),'s',os.path.getsize(f'{aus}/musik{n}.m4a')>>10,'KB')
