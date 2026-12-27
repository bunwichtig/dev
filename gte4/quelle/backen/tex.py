import glob,cv2,numpy as np,os
Z='/home/claude/quellen/z/';A='/home/claude/dev/gte4/daten/';os.makedirs(A,exist_ok=True)
def les(n,a):
    r=cv2.imread(glob.glob(f'{Z}*/{n}/1k/{n}_{a}_1k.jpg')[0])
    if n=='reed_roof_04':
        r=r[120:].astype(np.float32);k=200;w=np.linspace(0,1,k)[:,None,None];o=r[k:].copy();o[-k:]=o[-k:]*(1-w)+r[:k]*w;r=np.clip(o,0,255).astype(np.uint8)
    return r if r.shape[:2]==(1024,1024) else cv2.resize(r,(1024,1024),interpolation=cv2.INTER_AREA)
# Name: (Quelle, Zielfarbe sRGB oder None, Sättigung, Kontrast)
bau=[('putz','beige_wall_002',(206,194,168),.8,1.5),('lehm','clay_plaster',(158,128,92),.9,1.2),('balken','dark_wooden_planks',(84,64,47),.9,1.1),('planken','old_planks_02',(128,108,86),.9,1.15),('block','beam_wall_01',(122,98,70),.9,1.1),('reet','reed_roof_04',(146,124,84),.9,1.25),('reetalt','riet_01',(112,102,84),.8,1.2),('ziegel','roof_tiles_14',(104,72,54),.9,1.1),('schindel','grey_roof_01',(104,98,92),.8,1.1),('bruch','castle_wall_varriation',(140,131,114),.7,1.05),('feld','broken_wall',(134,126,112),.7,1.0),('pflaster','cobblestone_05',(140,134,122),.7,1.05),('stoff','hessian_230',(168,150,118),.8,1),('rinde','bark_brown_02',(98,82,62),.9,1.1),('schnitt','brown_planks_09',(186,150,104),.95,1)]
boden=[('gras','leafy_grass',(92,98,48),.85,1.0),('wiese','forrest_ground_01',(98,98,56),.85,1.0),('wald','forest_leaves_03',(78,68,48),.8,1.0),('erde','brown_mud_dry',(118,96,70),.85,1.05),('matsch','brown_mud_02',(84,68,52),.85,1.1),('acker','farm_soil',(88,66,48),.85,1.1),('fels','aerial_rocks_02',(124,120,110),.22,1.0),('kies','ganges_river_pebbles',(136,130,120),.7,1.0),('laub','leaves_forest_ground',(120,84,48),.9,1.0)]
def mach(L,pf,q):
    for i,(n,src,z,s,k) in enumerate(L):
        d=les(src,'diff').astype(np.float32);
        try: ao=les(src,'ao')[...,:1].astype(np.float32)/255
        except Exception: ao=1
        g=d.mean(2,keepdims=True);d=g+(d-g)*s;m=d.reshape(-1,3).mean(0);ziel=np.array(z[::-1],np.float32)
        # großflächige Helligkeitsflecken dämpfen, sonst sieht man die Kachelung
        gr=cv2.resize(cv2.GaussianBlur(np.tile(cv2.resize(d,(128,128),interpolation=cv2.INTER_AREA),(3,3,1)),(0,0),16)[128:256,128:256],(1024,1024),interpolation=cv2.INTER_CUBIC);d=d*(m/np.maximum(gr,8))**.75
        d=((d/d.reshape(-1,3).mean(0)-1)*k+1)*ziel;d=d*(.45+.55*ao)
        nr=les(src,'nor_gl');ro=les(src,'rough')[...,0];out=np.dstack([ro,nr[...,1],nr[...,2]])
        cv2.imwrite(f'{A}{pf}{i}f.webp',np.clip(d,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q]);cv2.imwrite(f'{A}{pf}{i}n.webp',out,[cv2.IMWRITE_WEBP_QUALITY,58])
mach(bau,'h',80);mach(boden,'g',80)
from PIL import Image
for p,n in (('b',9),('k',10)):
    for i in range(n): Image.open(f'aus/{p}{i}_f.png').save(f'{A}{p}{i}f.webp',quality=82,alpha_quality=88,exact=True,method=5);Image.open(f'aus/{p}{i}_n.png').save(f'{A}{p}{i}n.webp',quality=66,method=5)
