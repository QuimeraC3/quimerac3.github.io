"""Descarga el pronóstico del SMN-Conagua y deja clima.json para el municipio de Puebla (ides 21, idmun 114).
Prueba primero el pronóstico por hora (method=3) y luego el diario (method=1). Si el SMN no responde, no cambia nada."""
import datetime as dt, gzip, json, ssl, sys, urllib.request
URL = 'https://smn.conagua.gob.mx/tools/GUI/webservices/?method={}'
IDES, IDMUN = '21', '114'

def bajar(m):
    req = urllib.request.Request(URL.format(m), headers={'User-Agent': 'Mozilla/5.0 (clima Instituto Quimera)'})
    for ctx in (None, ssl._create_unverified_context()):          # el certificado del SMN a veces viene incompleto
        try:
            raw = urllib.request.urlopen(req, timeout=90, context=ctx).read()
            if raw[:2] == b'\x1f\x8b': raw = gzip.decompress(raw)
            return json.loads(raw.decode('utf-8', 'replace'))
        except Exception as e:
            print('SMN method', m, '->', e, file=sys.stderr)
    return None

def es_puebla(r):
    return (str(r.get('ides')) == IDES and str(r.get('idmun')) == IDMUN) or (
        'puebla' in str(r.get('nes', '')).lower() and str(r.get('nmun', '')).strip().lower() == 'puebla')

def num(v):
    try: return float(v)
    except Exception: return None

ahora = dt.datetime.now(dt.timezone(dt.timedelta(hours=-6)))
datos = None
for metodo in (3, 1):
    lista = bajar(metodo)
    if not isinstance(lista, list): continue
    pue = [r for r in lista if es_puebla(r)]
    if not pue: continue
    if metodo == 3:   # por hora: el registro más cercano a la hora local
        def dist(r):
            h = str(r.get('hloc', ''))
            try: t = dt.datetime.strptime(h[:11], '%Y%m%dT%H').replace(tzinfo=ahora.tzinfo); return abs((t - ahora).total_seconds())
            except Exception: return 9e9
        r = min(pue, key=dist)
        temp = num(r.get('temp'))
    else:             # diario: el de hoy
        r = next((x for x in pue if str(x.get('ndia')) == '0'), pue[0])
        tmax, tmin = num(r.get('tmax')), num(r.get('tmin'))
        temp = (tmax + tmin) / 2 if tmax is not None and tmin is not None else None
    datos = {'fuente': 'SMN-Conagua', 'metodo': metodo, 'municipio': r.get('nmun'), 'estado': r.get('nes'),
             'actualizado': dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds').replace('+00:00', 'Z'),
             'desciel': r.get('desciel'), 'cc': num(r.get('cc')), 'prec': num(r.get('prec')), 'probprec': num(r.get('probprec')), 'temp': temp}
    break

if datos:
    json.dump(datos, open('clima.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(json.dumps(datos, ensure_ascii=False))
else:
    print('Sin datos del SMN: clima.json se queda como estaba.')
