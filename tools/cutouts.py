"""Turns product images on white into transparent cutouts, so they show their true colours on the coloured cards.
usage: python3 tools/cutouts.py <model.onnx> <in_dir> <out_dir> [cells per side, 4 for the 1280px sheets, 1 for single images]
The model is the ISNet from the npm package @imgly/background-removal-node (join the chunks listed in dist/resources.json).
needs: numpy pillow scipy onnxruntime"""
import glob,json,os,sys
import numpy as np
from PIL import Image
from scipy import ndimage as N
def cut(rgb,m,keep=False,sym=False):
    """rgb uint8 HxWx3 on white, m float model mask -> RGBA"""
    f=rgb.astype('f4'); lo=f.min(2); near=lo>=(245 if keep else 243)
    if keep:                                                             # ice bags: seal thin highlight leaks in the plastic
        r=max(3,round(rgb.shape[0]/90)); yy,xx=np.ogrid[-r:r+1,-r:r+1]; disk=xx*xx+yy*yy<=r*r
        near=~N.binary_closing(np.pad(N.binary_opening(~near,iterations=max(1,r//4)),r),disk)[r:-r,r:-r]
    pad=np.pad(near&(m<.6),1,constant_values=True); lab,_=N.label(pad); bg=(lab==lab[0,0])[1:-1,1:-1]
    # everything the outside white cannot reach belongs to the product, unless it is a real gap between products
    inner=~bg; gl,n=N.label(near&inner)
    if n and not keep:
        mean=N.mean(m,gl,range(1,n+1)); size=N.sum(near,gl,range(1,n+1))
        for i in np.where((np.asarray(mean)<.12)&(np.asarray(size)>25))[0]: bg|=gl==i+1
    if sym: xs=np.where((~bg).any(0))[0]; c=xs[0]+xs[-1]; ix=np.clip(c-np.arange(bg.shape[1]),0,bg.shape[1]-1); bg&=bg[:,ix]   # one side burnt out: borrow the outline of the other
    # a clear glass neck on white can vanish and leave the cap floating: bridge it
    neck=np.zeros_like(bg)
    if not keep:
        fg=N.binary_opening(~bg,iterations=1); r=fg.sum(1)>4; ys=np.where(r)[0]
        for y0,y1 in zip(ys[:-1],ys[1:]):
            if y1-y0<4: continue
            u,v=np.where(fg[max(0,y0-3):y0+1].any(0))[0],np.where(fg[y1:y1+4].any(0))[0]; l,rr=max(u[0],v[0]),min(u[-1],v[-1])
            if y1-y0<rgb.shape[0]*.2 and rr-l>6 and u[-1]-u[0]<rgb.shape[1]*.35: neck[y0:y1+1,l:rr+1]=True
        bg&=~neck
    # soft grey floor shadows stay translucent; anything with texture or colour is product
    sat=f.max(2)-lo; mu=N.uniform_filter(lo,5); sd=np.sqrt(np.maximum(N.uniform_filter(lo*lo,5)-mu*mu,0))
    shadow=(~bg)&(m<.3)&(sat<16)&(lo>110)&(sd<9)&(not keep)&(not sym)
    if shadow.any():
        sl,n=N.label(shadow|bg); shadow&=np.isin(sl,np.unique(sl[bg]))   # must touch the background
    solid=~bg&(~shadow|neck)
    ll,n=N.label(solid)                                                  # drop specks
    if n: solid&=(np.r_[0,N.sum(solid,ll,range(1,n+1))]>30)[ll]
    # colour just inside the edge, used to separate product from white on the edge pixels
    d=N.distance_transform_edt(solid); core=d>2.5
    if not core.any(): core=solid
    if not core.any(): return np.dstack([rgb,np.where(bg,0,255).astype('u1')])
    ix=N.distance_transform_edt(~core,return_distances=False,return_indices=True); F=f[ix[0],ix[1]]
    k=255-F; den=(k*k).sum(2); a=np.where(den>900,((255-f)*k).sum(2)/np.maximum(den,1),1.).clip(0,1)
    free=1-lo/255                      # soft shadows and glows: grey ink over anything
    A=np.where(core,1.,np.where(solid,np.maximum(a,free),free)); A=np.where(solid&(den<=900)&(d>1),1.,A)
    A=np.where(bg,np.where(free<.05,0,free),A); A[A<.03]=0
    C=np.where(A[...,None]>0,(f-(1-A[...,None])*255)/np.maximum(A[...,None],.03),F).clip(0,255)
    C=np.where((A<.03)[...,None],F,C)
    return np.dstack([C,A*255]).round().astype('u1')
if __name__=='__main__':
    import onnxruntime as ort
    s=ort.InferenceSession(sys.argv[1]); src,out=sys.argv[2:4]; G=int(sys.argv[4]) if len(sys.argv)>4 else 4; os.makedirs(out,exist_ok=True)
    ice={p['i'] for p in json.load(open('public/data/catalogo.json')) if 'hielo' in p['n'].lower()}|{192,194}  # and gift boxes with a white window
    for p in sorted(glob.glob(f'{src}/*.webp')):
        im=Image.open(p).convert('RGB'); W,H=im.width//G,im.height//G; o=Image.new('RGBA',im.size); name=os.path.basename(p)
        for q in range(G*G):
            b=(q%G*W,q//G*H); c=np.asarray(im.crop((*b,b[0]+W,b[1]+H)))
            if c.min()>240: continue
            x=((np.asarray(Image.fromarray(c).resize((1024,1024),3)).astype('f4')-128)/256).transpose(2,0,1)[None]
            m=np.asarray(Image.fromarray(s.run([s.get_outputs()[0].name],{'input':x})[0][0,0]).resize((W,H),1))
            o.paste(Image.fromarray(cut(c,m,G==1 or int(name[:-5])*16+q in ice,G>1 and int(name[:-5])*16+q==161)),b)
        o.save(f'{out}/{name}',quality=82,method=6,alpha_quality=90); print(name,flush=True)
