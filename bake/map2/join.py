import numpy as np; from PIL import Image
b=np.load('img.npy'); H,W=b.shape[:2]; i=np.asarray(Image.open('ink.png').convert('RGBA')).astype(float)[:H]; a=i[...,3:]/255*.95; nz=np.asarray(Image.open('noise.png'))/255.
yy,xx=np.mgrid[0:H,0:W]
def n(s,c): k=int(512*s); return np.asarray(Image.fromarray((nz[...,c]*255).astype('u1')).resize((k,k),Image.BICUBIC))[yy%k,xx%k]/255.
# worn print: the ink is thin in places, more so along the folds
fold=np.zeros((H,W)); lite=np.zeros((H,W)); w=n(3,1)
for k in range(1,4): x=W*k/4+7*(w-.5); fold=np.maximum(fold,np.exp(-np.abs(xx-x)/7)); lite+=np.sign(xx-x)*np.exp(-np.abs(xx-x)/26)*(-1)**k
y=H/2+7*(n(3,2)-.5); fold=np.maximum(fold,np.exp(-np.abs(yy-y)/7)); lite+=np.sign(yy-y)*np.exp(-np.abs(yy-y)/26)
wear=np.clip(fold*1.15-.55+.9*(n(.7,1)-.5),0,1); a=a*(1-.75*wear[...,None])*(.86+.28*np.clip(n(1.6,2)-.2,0,.6)[...,None])
c=b*(1-a)+i[...,:3]*a; c=c+(np.array([240,226,192.])-c)*(wear*.8)[...,None]; c*=(1+.05*lite)[...,None]
d=np.hypot(xx-2150,yy-1080); c*=(1-.15*np.exp(-((d-105)/5)**2)*(.5+n(1.1,0))-.035*(d<105))[...,None]     # where a mug stood
e=np.minimum(np.minimum(xx,W-xx),np.minimum(yy,H-yy)); c*=(1-.22*np.exp(-e/(28+30*n(1.7,1))))[...,None]
im=Image.fromarray(np.clip(c,0,255).astype('u1')); im.save('map.png'); im.resize((2048,1152),Image.LANCZOS).save('vanmap2.webp',quality=92)
