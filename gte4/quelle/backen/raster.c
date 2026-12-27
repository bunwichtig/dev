// Orthografischer Rasterer für Baum-Ansichten: Farbe, Normale, Blattmaske, Tiefe
#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef unsigned char u8;
// buf: W*H*8 floats: r,g,b,nx,ny,nz,mask,depth(z, groesser = naeher)
void zeichne(const float*P,const float*Nn,const float*UV,const unsigned*I,long nt,const u8*tex,int tw,int th,int schwarz,const float*M,const float*T,float mask,float cx,float cy,float sx,float sy,float*B,int W,int H,const float*ut,const float*mitte,float rad){
 for(long t=0;t<nt;t++){float X[3],Y[3],Z[3];const unsigned*i=I+3*t;float w[3][3];
  for(int k=0;k<3;k++){const float*p=P+3*i[k];float a=p[0]+T[0],b=p[1]+T[1],c=p[2]+T[2];w[k][0]=a;w[k][1]=b;w[k][2]=c;
   X[k]=(M[0]*a+M[1]*b+M[2]*c-cx)*sx+W*.5f;Y[k]=H*.5f-(M[3]*a+M[4]*b+M[5]*c-cy)*sy;Z[k]=M[6]*a+M[7]*b+M[8]*c;}
  float x0=fminf(X[0],fminf(X[1],X[2])),x1=fmaxf(X[0],fmaxf(X[1],X[2])),y0=fminf(Y[0],fminf(Y[1],Y[2])),y1=fmaxf(Y[0],fmaxf(Y[1],Y[2]));
  int ax=(int)ceilf(x0-.5f),bx=(int)floorf(x1-.5f),ay=(int)ceilf(y0-.5f),by=(int)floorf(y1-.5f);if(ax<0)ax=0;if(ay<0)ay=0;if(bx>=W)bx=W-1;if(by>=H)by=H-1;if(ax>bx||ay>by)continue;
  float d=(X[1]-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(Y[1]-Y[0]);if(fabsf(d)<1e-9f)continue;float q=1/d;
  for(int y=ay;y<=by;y++)for(int x=ax;x<=bx;x++){float px=x+.5f,py=y+.5f;float b1=((px-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(py-Y[0]))*q,b2=((X[1]-X[0])*(py-Y[0])-(px-X[0])*(Y[1]-Y[0]))*q,b0=1-b1-b2;if(b0<0||b1<0||b2<0)continue;
   float z=b0*Z[0]+b1*Z[1]+b2*Z[2];float*o=B+8*((long)y*W+x);if(z<=o[7])continue;
   float u=0,v=0;const float bb[3]={b0,b1,b2};for(int k=0;k<3;k++){u+=bb[k]*UV[2*i[k]];v+=bb[k]*UV[2*i[k]+1];}u=u*ut[2]+ut[0];v=v*ut[3]+ut[1];u-=floorf(u);v-=floorf(v);
   const u8*c=tex+4*((int)(v*(th-1))*(long)tw+(int)(u*(tw-1)));if(schwarz&&c[0]+c[1]+c[2]<60)continue;
   float n[3]={0,0,0};for(int k=0;k<3;k++)for(int j=0;j<3;j++)n[j]+=bb[k]*Nn[3*i[k]+j];
   float wx=0,wy=0,wz=0;for(int k=0;k<3;k++){wx+=bb[k]*w[k][0];wy+=bb[k]*w[k][1];wz+=bb[k]*w[k][2];}
   float ao=1;if(rad>0){float dx=(wx-mitte[0]),dy=(wy-mitte[1]),dz=(wz-mitte[2]);float r=sqrtf(dx*dx/(rad*rad)+dy*dy/(mitte[3]*mitte[3])+dz*dz/(rad*rad));ao=.38f+.62f*fminf(1,fmaxf(0,(r-.15f)/.75f));
     if(mask>0){float l=sqrtf(dx*dx+dy*dy+dz*dz)+1e-5f;for(int j=0;j<3;j++)n[j]*=.45f;n[0]+=dx/l;n[1]+=dy/l+.15f;n[2]+=dz/l;}}
   float a=M[0]*n[0]+M[1]*n[1]+M[2]*n[2],b=M[3]*n[0]+M[4]*n[1]+M[5]*n[2],e=M[6]*n[0]+M[7]*n[1]+M[8]*n[2];if(e<0&&mask>0){a=a;e=-e*.3f;}else if(e<0){a=-a;b=-b;e=-e;}float l=sqrtf(a*a+b*b+e*e)+1e-6f;
   if(rad<0){ao=.5f+.5f*fminf(1,fmaxf(0,wy/-rad*1.6f));for(int j=0;j<3;j++)n[j]*=.4f;n[1]+=1.1f;}
   o[0]=c[0]*ao;o[1]=c[1]*ao;o[2]=c[2]*ao;o[3]=a/l;o[4]=b/l;o[5]=e/l;o[6]=mask;o[7]=z;}}
}
