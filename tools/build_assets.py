"""Builds the catalogue JSON, image sheets and bottle cutouts from the raw Odoo export.
usage: python3 tools/build_assets.py <raw_dir> (keep_all.json, cat/<id>, cutout/<id>.png, logo_hi.png, ref/i7149.png)
The sheets are written on white to <raw_dir>/sheets; then run tools/cutouts.py <model> <raw_dir>/sheets public/img/p to make them transparent."""
import json,re,sys,os
import numpy as np
from PIL import Image,ImageFilter
R=sys.argv[1]; P=json.load(open(f'{R}/keep_all.json')); OUT='public'; os.makedirs(f'{R}/sheets',exist_ok=True)
AISLE=[('accesorios-fumar','tabaco'),('ofertas','combos'),('licores-singani','singani'),('whisky','whisky'),('tequilas','tequila'),('licores-gin','gin'),('licores-rones','ron'),('licores-vodka','vodka'),
 ('vinos-espumosos','espumantes'),('vinos-champana','espumantes'),('sidra','espumantes'),('vinos','vinos'),('cervezas','cervezas'),('cocteleria','cocteleria'),('bebidas','bebidas'),('licores','licores'),('otros','otros'),('para-regalar','otros'),('premium','licores'),('miniaturas','licores')]
ORDER=['combos','whisky','ron','gin','vodka','singani','tequila','vinos','espumantes','cervezas','licores','cocteleria','bebidas','otros','tabaco']
SUB={'vinos-vinos-tintos-60':'Tintos','vinos-vinos-blancos-61':'Blancos','vinos-vinos-rosados-62':'Rosados','cervezas-cervezas-nacionales-66':'Nacionales','cervezas-cervezas-importadas-67':'Importadas','cervezas-cervezas-artesanales-69':'Artesanales','cervezas-cervezas-0-alcohol-68':'Sin alcohol',
'tequilas-anejo-86':'Añejo','tequilas-blanco-87':'Blanco','tequilas-cristalino-88':'Cristalino','tequilas-reposado-89':'Reposado','whisky-premium-130':'Premium','licores-rones-premium-134':'Premium','cocteleria-hard-seltzer-107':'Hard seltzer','cocteleria-aperitivos-y-vermouth-101':'Aperitivos','cocteleria-cocteles-listos-para-tomar-105':'Listos para tomar','cocteleria-triplesec-104':'Triple sec','bebidas-y-alimentos-chocolates-110':'Chocolates','bebidas-y-alimentos-energizantes-113':'Energizantes','bebidas-y-alimentos-sodas-y-jugos-121':'Sodas y jugos','bebidas-y-alimentos-bebidas-deportivas-129':'Deportivas','bebidas-y-alimentos-agua-114':'Agua','cocteleria-complementos-hielo-140':'Hielo','licores-aguardiente-95':'Aguardiente','licores-brandy-y-cognac-96':'Brandy y cognac','licores-cremas-97':'Cremas','otros-cristaleria-123':'Cristalería','otros-juegos-de-mesa-124':'Juegos','otros-coca-137':'Coca','otros-choperos-135':'Choperos','vinos-champana-78':'Champaña','vinos-espumosos-77':'Espumosos','sidra-148':'Sidra','accesorios-fumar-cigarrillos-131':'Cigarrillos','accesorios-fumar-vapes-116':'Vapes','accesorios-fumar-papelillos-filtros-117':'Papelillos y filtros','accesorios-fumar-deschavadoras-120':'Deschavadoras','accesorios-fumar-pipas-bongs-118':'Pipas'}
KEEPUP={'XO','VSOP','XV','XII','IPA','II','III','LSN','C4','W1','X.O'}
def clean(n):
    n=re.sub(r'\bCIG\. DES\.|\bCIG\. DESCARTABLE\b','VAPE',n); n=re.sub(r'\bVAPER\b','VAPE',n); n=re.sub(r'\bLM ROJO CAJ SUAVE\b','L&M ROJO',n); n=re.sub(r'\bMETALICAS?\b','METÁLICA',n); n=re.sub(r'\bMETALICO\b','METÁLICO',n); n=n.replace('STAWBERRY','STRAWBERRY').replace('RASPEBERRY','RASPBERRY').replace('MOUNSTRO','MONSTRUO').replace('FROSTED BERRIES','FROSTED BERRIES')
    n=n.replace('´',"'").replace('`',"'").replace(' ODOO','').replace('GOLG','GOLD')
    n=re.sub(r'\bJ\.?W\.?\b\.?','JOHNNIE WALKER',n); n=re.sub(r'\bRVA\b\.?','RESERVA',n); n=re.sub(r'\bED\. ?LTDA\b','EDICIÓN LIMITADA',n); n=re.sub(r'\bCAB\. ?SAUV\w*\.?','CABERNET SAUVIGNON',n)
    n=re.sub(r'\bCAMPOS DE SOL\.','CAMPOS DE SOLANA',n); n=re.sub(r'\bNAV CORREA\b','NAVARRO CORREAS',n); n=re.sub(r'\bEXT\.? ?BRUT','EXTRA BRUT',n); n=n.replace('PREMIUN','PREMIUM').replace('SELSECT','SELECT').replace('SPSRKLNG','SPARKLING').replace('RASPBERRI','RASPBERRY').replace('JORNEY','JOURNEY').replace('BUCHANANS',"BUCHANAN'S").replace("DANIEL''S","DANIEL'S").replace('DRINKINNG','DRINKING')
    n=re.sub(r'\bBOT(ELLA)?\.? ?X?(?= ?\d)','',n); n=re.sub(r'\bLAT(A)?\.? ?X?(?= ?\d)','LATA ',n)
    n=re.sub(r'\bCERVEZA (?=\w+ \w+)','',n); n=re.sub(r'\bIMPE\.','IMPÉRIAL',n); n=re.sub(r'\bNVO\b','',n)
    vol=None
    m=re.findall(r'(\d+(?:[.,]\d+)?) ?(ML|CC|LTS?|LITROS?|L|KG|K|GR?)\b\.?',n)
    if '+' not in n:
        if m:
            q,u=m[-1]; q=q.replace(',','.'); u={'CC':'ml','ML':'ml','K':'kg','KG':'kg','G':'g','GR':'g'}.get(u,'L')
            if q in('1.750',): q='1.75'
            if u=='ml' and '.' in q: q=str(int(float(q)*1000)) if float(q)<5 else q.replace('.','')
            vol=f'{q} {u}'
        n=re.sub(r'\(?\b\d* ?X? ?\d+(?:[.,]\d+)? ?(ML|CC|LTS?|LITROS?|L|KG|K|GR?)\b\.?( ?X ?\d+)?\)?',' ',n)
        n=re.sub(r'\((\d+|M|R|E|DM|X ?\d+)\)',' ',n); n=re.sub(r'\b\d* ?X ?\d*(?= |$)',' ',n); n=re.sub(r'\b1X\d+|\b\d+X\b',' ',n)
    else:
        n=re.sub(r'\bHIELO( ORIENTAL)?\b.*','HIELO',n); n=re.sub(r'(\d+(?:\.\d+)?) ?(ML|LT|L|K|KG)\b\.?','',n)
        n=re.sub(r'\s*\+\s*',' + ',n)
    n=re.sub(r'[(]\s*[)]','',n); n=re.sub(r'\s+',' ',n).strip(' .-+/"').replace(' .',' ')
    low={'de','del','la','el','y','con','sin','los','las','on','a'}
    w=[]
    for k,x in enumerate(n.split(' ')):
        if x.strip('."') in KEEPUP: w.append(x)
        elif k and x.lower() in low: w.append(x.lower())
        else: w.append(re.sub(r"(^|[\"(/&.-])(\w)",lambda m:m[1]+m[2].upper(),x.lower()))
    return ' '.join(w),vol
def tobacco(r):
    """Shelf names for the smoking aisle: pack size goes to v, wholesale codes go away."""
    R=r['raw']; n=r['n']; m=re.search(r'X ?(10|20)\b',R); r['v']=None
    if 'Cigarrillos' in r['s'] and m and not re.search('BANDEJA|CENICERO',R): r['v']=m[1]+' unidades'
    m=re.search(r'\b(\d{3,5}) ?C(AL)?\b|\b(50000)$|\b(25|15)K\b|(16000) PUFF',R)
    if m and 'Vapes' in r['s']: r['v']=f"{int(m[1] or m[3] or m[5] or int(m[4])*1000):,} caladas".replace(',','.')
    n=re.sub(r' ?\b\d{3,5} ?(C|Cal|Puff)\b| 50000c?$| \(\.\)| \([GgWw]\)| \(50 ?[Hh]j\.?s?\)(x\d+)?| \((Wp|Phx|Go|Pxh)-\d+\)| \(15\) X 4| \((40|50)h\)x\d+| Cig$| Und$| Unid\.$| Hj$',' ',n)
    for a,b in (('Nic.','nicotina '),('% Nic','% nicotina'),(' %','%'),('Cbd','CBD'),('Ocb','OCB'),('Ka25','KA25'),('Sfv Og','SFV OG'),('Peq','pequeño'),('Gde','grande'),('Pza','piezas'),('3pzas','3 piezas'),('C/Percolador','con percolador'),('Carton','Cartón'),('Limon ','Limón '),('Acrilica','Acrílica'),('Hermetico','Hermético'),('Plastico','Plástico'),('Clasico','Clásico'),('Deposito','Depósito'),('Pr- Enrolados','Preenrolados'),('Strawberry /Water.','Strawberry Watermelon'),('Carbon ','Carbón '),('Hd 346',''),('Tx 118',''),(' 3d',' 3D'),('1 1/4 ','1 1/4 '),('piezass','piezas'),('Cones Organic Hemp 1 1','Cones Organic Hemp'),('Unbleached 1 1','Unbleached'),(' X25 ',' ')): n=n.replace(a,b)
    r['n']=re.sub(r'\s+',' ',n).strip()
    if re.match('Deschavadora|Pipa',r['n']): r['n']=re.sub(r'pequeño\.?','pequeña',r['n'])
    m=re.search(r'X ?([234])$',R)
    if r['n'].startswith('Blunt') and m: r['v']=m[1]+' unidades'
    if re.search('BANDEJA|CENICERO|FRASCO|DEPOSITO',R): r['s']=['Accesorios']
rows=[]
for k,p in enumerate(P):
    a=next((v for key,v in AISLE for c in p['cats'] if c.startswith(key)),'otros')
    n,v=clean(p['name']); rows.append(dict(id=int(p['id']),n=n,v=v,p=p['price'],a=a,s=sorted({SUB[c] for c in p['cats'] if c in SUB}),pr=int(any('premium' in c for c in p['cats'])),raw=p['name'],k=k))
[tobacco(r) for r in rows if r['a']=='tabaco']
rows.sort(key=lambda r:(ORDER.index(r['a']),r['k']))
ph=np.asarray(Image.open(f'{R}/img/61865').convert('L').resize((32,32))).astype(int)
C,N=320,4; sheet=None; noimg=0; idx=0
for r in rows:
    im=Image.open(f"{R}/cat/{r['id']}").convert('RGBA'); w=Image.new('RGBA',im.size,'white'); w.alpha_composite(im); im=w.convert('RGB')
    g=np.asarray(im.convert('L').resize((32,32))).astype(int)
    if np.abs(g-ph).mean()<3: r['i']=-1; noimg+=1; continue
    # trim white, recentre so every bottle has the same optical size
    arr=np.asarray(im); mk=Image.fromarray(((arr.min(2)<244)*255).astype('u1')).filter(ImageFilter.MedianFilter(5)); bb=mk.getbbox()
    if bb:
        im=im.crop(bb); s=min((C-28)/im.width,(C-20)/im.height); im=im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.LANCZOS)
    t=np.asarray(im).astype('f4'); t=np.clip((t-0)/(250)*255,0,255).astype('u1'); im=Image.fromarray(t)
    if idx%(N*N)==0:
        if sheet: sheet.save(f'{R}/sheets/{idx//(N*N)-1}.webp',quality=80,method=6)
        sheet=Image.new('RGB',(C*N,C*N),'white')
    q=idx%(N*N); sheet.paste(im,(q%N*C+(C-im.width)//2,q//N*C+(C-im.height)//2)); r['i']=idx; idx+=1
sheet.save(f'{R}/sheets/{(idx-1)//(N*N)}.webp',quality=80,method=6)
out=[{k:v for k,v in r.items() if k in('id','n','v','p','a','s','pr','i') and v not in(None,[],0) or k=='i'} for r in rows]
open(f'{OUT}/data/catalogo.json','w').write('[\n'+',\n'.join(json.dumps({k:v for k,v in o.items() if k not in('k','raw')},ensure_ascii=False,separators=(',',':')) for o in out)+'\n]')
print(len(out),'products',noimg,'without photo',idx//16+1,'sheets')
HERO=[59395,57653,66248,73222,57614,57785]
for i in HERO:
    im=Image.open(f'{R}/cutout/{i}.png'); im.thumbnail((700,1080),Image.LANCZOS); im.save(f'{OUT}/img/hero/{i}.webp',quality=90,method=6)
CUT=[73227,61598,63216,62444,62828,57777,70720,75374,75377,75392,57603,57653,57655,72919,66325,66326,69992,59467,62591,73221,73179,77449,62483,70397,61861,57711,58137,57785,59395,73222,57614,59211,57774]
for i in CUT:
    im=Image.open(f'{R}/cutout/{i}.png'); im.thumbnail((900,760),Image.LANCZOS); im.save(f'{OUT}/img/cut/{i}.webp',quality=86,method=6)
im=Image.open(f'{R}/logo_hi.png'); im.save(f'{OUT}/img/logo.webp',quality=92,method=6)
f=Image.new('RGBA',(180,180),(0,0,0,0)); l=im.copy(); l.thumbnail((180,180),Image.LANCZOS); f.paste(l,(0,(180-l.height)//2)); f.save(f'{OUT}/img/favicon.png')
Image.open(f'{R}/ref/i7149.png').convert('RGB').save(f'{OUT}/img/letrero.webp',quality=82,method=6)
Image.open(f'{R}/ref/i7137.jpg').convert('RGB').resize((1600,1067)).save(f'{OUT}/img/cava.webp',quality=76,method=6)
Image.open(f'{R}/ref/i6318.jpg').convert('RGB').save(f'{OUT}/img/lasalle.webp',quality=86,method=6)
