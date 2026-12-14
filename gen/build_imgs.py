import cv2, numpy as np, os, sys
OUT='../assets/media/build'; os.makedirs(OUT,exist_ok=True)
COMBO={'gwg':0,'ggg':1,'gww':2,'ggw':3,'www':4,'wwg':5,'wgg':6,'wgw':7}
W,H=2400,1340
# target backdrop: warm light grey, slightly darker at the top
top=np.array([223,228,230],np.float32); bot=np.array([234,238,239],np.float32)  # BGR
tgt=np.stack([np.linspace(0,1,H)]*1,1)[:,0][:,None]*(bot-top)+top
sift=cv2.SIFT_create(4000)
# scale so Premium and Signature are the same length (260 cm) and Exclusive is 320 cm; bases on one line
FIT={'premium':(1.056,1203,1134),'signature':(0.873,1176,1197),'exclusive':(1.0,1205,1149)}
def align(img,base):
    g1=cv2.cvtColor(img,cv2.COLOR_BGR2GRAY);g2=cv2.cvtColor(base,cv2.COLOR_BGR2GRAY)
    k1,d1=sift.detectAndCompute(g1,None);k2,d2=sift.detectAndCompute(g2,None)
    m=cv2.BFMatcher().knnMatch(d1,d2,k=2)
    good=[a for a,b in m if a.distance<.7*b.distance]
    if len(good)<30: return img
    p1=np.float32([k1[a.queryIdx].pt for a in good]);p2=np.float32([k2[a.trainIdx].pt for a in good])
    M,_=cv2.estimateAffinePartial2D(p1,p2,method=cv2.RANSAC,ransacReprojThreshold=2)
    if M is None: return img
    return cv2.warpAffine(img,M,(base.shape[1],base.shape[0]),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
def normalise(im):
    im=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)
    edge=np.concatenate([im[:,:200],im[:,-200:]],1)
    col=np.median(edge,1)
    k=np.ones(81)/81
    col=np.stack([np.convolve(np.pad(col[:,c],40,mode='edge'),k,'valid') for c in range(3)],1)
    ratio=(tgt/np.maximum(col,1))[:,None,:]
    out=im*ratio
    return np.clip(out,0,255).astype(np.uint8)
def src(pod,c):
    if pod=='premium': return f'neutral/pod-colour-{COMBO[c]}.jpg'
    p={'signature':'sig','exclusive':'exc'}[pod]
    return f'{p}-base.png' if c=='gwg' else f'{p}-{c}.png'
for pod in ['premium','signature','exclusive']:
    base=cv2.imread(src(pod,'gwg'))
    for c in COMBO:
        f=src(pod,c)
        o=f'{OUT}/{pod}-{c}.webp'
        if not os.path.exists(f): print('missing',f); continue
        if os.path.exists(o) and os.path.getmtime(o)>max(os.path.getmtime(f),os.path.getmtime(__file__)): continue
        im=cv2.imread(f)
        if im is None: print('unreadable',f); continue
        if c!='gwg' and pod!='premium': im=align(im,base)
        out=normalise(im)
        sc,cx,b=FIT[pod]
        M=np.float32([[sc,0,1200-sc*cx],[0,sc,1150-sc*b]])
        out=cv2.warpAffine(out,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
        cv2.imwrite(o,out,[cv2.IMWRITE_WEBP_QUALITY,84]); print('ok',o)
