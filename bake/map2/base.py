# the printed part of Sheen's map (second story): one pink globe, same paper as travel/src/map/base.py
import numpy as np; from PIL import Image; from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf
S=2; W,H=1240*S,int(697.5*S); nz=np.asarray(Image.open('noise.png')).astype(float)/255
yy,xx=np.mgrid[0:H,0:W].astype(float)
def N(s,c=0,ox=0,oy=0):
    im=Image.fromarray((nz[...,c]*255).astype('u1')); k=int(512*s); t=np.asarray(im.resize((k,k),Image.BICUBIC))/255.; return t[((yy+oy)%k).astype(int),((xx+ox)%k).astype(int)]
fine=N(1)*.5+N(.5,1)*.5; big=N(5,2)*.6+N(2.3,0,99)*.4
P=np.array([232,212,168.]); img=np.ones((H,W,3))*P*(1+(.10*(big-.5)+.07*(fine-.5)))[...,None]
cx,cy,r=640*S,345*S,290*S; d=np.hypot(xx-cx,yy-cy); inn=np.clip(r-d+.5,0,1); u=(xx-cx)/r; v=-(yy-cy)/r
wob=gf(N(2.2,1),9)*.30-.15+gf(N(.9,2,50),4)*.10-.05
blob=lambda x,y,a,b,k=1.: 1-np.hypot((u-x)/a,(v-y)/b)+wob*k
f=np.maximum.reduce([blob(-.42,.12,.50,.52),blob(.05,.44,.62,.40),blob(.46,.14,.44,.44),blob(.42,-.30,.36,.36),blob(-.05,.05,.5,.35)])
sea=blob(-.10,-.46,.62,.30,.8)   # the dry red sea
f=np.where(sea>.0,-np.abs(sea),f); f=np.minimum(f,(0.93-d/r)*2.2); L=gf(f,2.0)>0
ld=edt(~L)/S; li=edt(L)/S
water=np.array([218,158,150.])*(1+.09*(N(2,1)-.5)-.10*np.clip(d/r,0,1)**4)[...,None]
rust=np.array([190,104,64.])*(1+.22*(N(1.6,0,7)-.5))[...,None]; inner=np.clip((sea+.02)/.05,0,1); c=water+(rust-water)*inner[...,None]
c=c*(1-.10*np.clip(np.sin((yy/S+6*np.sin(xx/S/23)+3*N(2,0))*.42)*4-3,0,1)*inner)[...,None]
for q,s in ((4,.55),(9,.40),(15.5,.26),(23,.15)): c=c*(1-(s*.5*np.exp(-((ld-q)/.75)**2)*~L)[...,None])
land=np.array([238,218,196.])*np.ones((H,W,1))
g=np.clip((.50-np.hypot(u+.45,v-.14)+wob)/.06,0,1); land=land+(np.array([168,160,112.])-land)*(g*.9)[...,None]     # the Heap: grown over
g=np.clip((.33-np.hypot(u-.46,v+.30)+wob)/.06,0,1); land=land+(np.array([170,140,124.])-land)*(g*.9)[...,None]    # soot round the works
g=np.clip((.34-np.hypot(u-.42,v-.24)+wob)/.10,0,1); land=land+(np.array([250,242,232.])-land)*(g*.95)[...,None]   # polished
land=land*(1+.12*(N(1.1,0,40)-.5))[...,None]*(1-.20*np.exp(-li/3.0))[...,None]
c=np.where(L[...,None],land,c); c=c*(1-np.exp(-((ld+li-.5)/.85)**2)*.72)[...,None]
z=np.sqrt(np.clip(1-u*u-v*v,1e-4,1)); lo=np.degrees(np.arctan2(u,z))
for t in (-60,-30,0,30,60):
    e=np.abs(v-np.sin(np.radians(t)))*r/S; c=c*(1-.13*np.exp(-(e/.5)**2))[...,None]; e=np.abs(lo-t)*np.pi/180*z*r/S; c=c*(1-.13*np.exp(-(e/.5)**2))[...,None]
img=img+(c-img)*inn[...,None]
for q,s in ((0,1.5),(5,.7)): img*=(1-.78*np.exp(-((d-r-q*S)/(s*S))**2))[...,None]
img*=(1-.10*np.exp(-np.clip(d-r,0,None)/(9*S))*(d>r))[...,None]
np.save('img.npy',img.astype('f4')); Image.fromarray(np.clip(img,0,255).astype('u1')).save('base.png')
