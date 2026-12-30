"""Cuts the 4x4 sheets into one trimmed picture per product, so bottles can stand on the shelf.
usage: python3 tools/recortes.py   (reads public/img/p, writes public/img/b/<index>.webp)"""
import glob,os
from multiprocessing import Pool
from PIL import Image
def sheet(f):
    s=int(os.path.basename(f)[:-5]); im=Image.open(f).convert('RGBA')
    for k in range(16):
        x,y=k%4*320,(k>>2)*320; c=im.crop((x,y,x+320,y+320)); bb=c.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox()
        if bb: c.crop(bb).save(f'public/img/b/{s*16+k}.webp',quality=84,method=4)
if __name__=='__main__':
    os.makedirs('public/img/b',exist_ok=True)
    with Pool() as p: p.map(sheet,glob.glob('public/img/p/*.webp'))
