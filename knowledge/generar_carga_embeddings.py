#!/usr/bin/env python3
"""Genera SQL de carga a partir de un endpoint autorizado. No ejecuta SQL."""
import os, json, urllib.request, math, hashlib
from pathlib import Path
base=Path(__file__).resolve().parent
url=os.environ['CALBUCO_EMBED_URL']
key=os.environ['CALBUCO_EMBED_KEY']
docs=json.loads((base/'politicas_casob.json').read_text(encoding='utf-8'))
def q(s): return "'"+str(s).replace("'","''")+"'"
lines=['BEGIN;']; hashes=set()
for d in docs:
    body=json.dumps({'content':{'parts':[{'text':d['texto']}]},'outputDimensionality':3072}).encode()
    req=urllib.request.Request(url,data=body,headers={'Content-Type':'application/json','x-goog-api-key':key},method='POST')
    with urllib.request.urlopen(req,timeout=15) as res:
        if res.status!=200: raise ValueError('HTTP no exitoso')
        v=json.load(res)['embedding']['values']
    if len(v)!=3072 or any(type(x) not in (int,float) or not math.isfinite(x) for x in v): raise ValueError('Vector invalido')
    h=hashlib.sha256(json.dumps(v,separators=(',',':')).encode()).hexdigest()
    if h in hashes: raise ValueError('Vector duplicado')
    hashes.add(h)
    print(d['codigo_politica'],h)
    values=[str(d['id']),q(d['codigo_politica']),q(d['titulo']),q(d['texto']),q('['+','.join(map(str,v))+']')+'::vector']
    lines.append('INSERT INTO politicas_aprobacion_casob(id,codigo_politica,titulo,texto,embedding) VALUES ('+','.join(values)+') ON CONFLICT (id) DO NOTHING;')
lines.extend(['COMMIT;','SELECT codigo_politica, vector_dims(embedding) FROM politicas_aprobacion_casob ORDER BY id;'])
(base/'carga_generada.sql').write_text('\n'.join(lines)+'\n',encoding='utf-8')
