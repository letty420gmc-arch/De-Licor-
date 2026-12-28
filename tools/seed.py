"""Writes the first database load from public/data/catalogo.json. Prices are edited in /admin after that.
usage: python3 tools/seed.py > migrations/0002_seed.sql"""
import json
q=lambda s:"'"+str(s).replace("'","''")+"'"
P=json.load(open('public/data/catalogo.json'))
for c in range(0,len(P),100):
    print('INSERT INTO products(id,n,v,p,a,s,pr,i,off,k) VALUES')
    print(',\n'.join('('+','.join([str(x['id']),q(x['n']),q(x.get('v','')),str(x['p']),q(x['a']),q(json.dumps(x.get('s',[]),ensure_ascii=False)),str(x.get('pr',0)),str(x['i']),str(x.get('off',0)),str(c+j+1)])+')' for j,x in enumerate(P[c:c+100]))+';')
