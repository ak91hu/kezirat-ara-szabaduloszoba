# Közkincs festmények letöltése a Wikimedia Commonsról a falakra. Használat: python tools/assets/festmenyek.py   (Pillow kell hozzá)
import csv, datetime, io, json, os, time, urllib.parse, urllib.request
from PIL import Image
L = {'poros_ut': 'Munkácsy, Mihály - Dusty Road II - Google Art Project.jpg', 'pipacsos_ret': 'Szinyei Merse, Pál - Meadow with Poppies - Google Art Project.jpg', 'lila_ruhas_no': 'Szinyei Merse, Pál - Lady in Violet - Google Art Project.jpg', 'majalis': 'Szinyei Merse, Pál - Picnic in May - Google Art Project.jpg', 'leghajo': 'Szinyei Merse, Pál - The Balloon - Google Art Project.jpg', 'holdkelte': 'Paál László - Holdkelte.jpg', 'erdo_melye': 'Paál László-Erdő mélye sziklákkal.jpg', 'viharos_taj': 'Paál László - 1875 - Viharos táj.jpg', 'ferfi_1849': 'Barabás Portrait of a Man 1849.jpg', 'liszt': 'Barabás Portrait of Franz Liszt.jpg', 'menes': 'Lotz, Károly - Horses in a Rainstorm - Google Art Project.jpg', 'alkony': 'Ladislav Mednyánszky - Podvečer - M 140 - Ernest Zmeták Art Gallery.jpg', 'esti_taj': 'Ladislav Mednyánszky - Večerná krajina - O 632 - East Slovak Gallery.jpg', 'klastromret': 'Ferenczy Klastromrét at Nagybánya.jpg', 'fiuk': 'Ferenczy, Károly - Fiúk a parton.jpg', 'siralomhaz': 'Munkácsy, Mihály - Condemned Cell I - Google Art Project.jpg', 'udvarlas': 'Munkácsy Mihály - 1880 - Udvarlás.jpg', 'fasor': 'Munkácsy Mihály - 1886 - Fasor.jpg', 'okt_szel': 'Paál László - 1876 - Októberi szél.jpg', 'semmelweis': 'Than Mór Semmelweis Ignác.png', 'folyonal': 'Ladislav Mednyánszky - Pri rieke - O 863 - East Slovak Gallery.jpg'}
KI, CR, UA = 'public/assets/festmeny', 'assets/models/CREDITS.csv', {'User-Agent': 'jatek-asset-letolto/1.0'}
os.makedirs(KI, exist_ok=True); regi = open(CR, encoding='utf8').read(); meret = {}
le = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40).read()
for k, f in L.items():
    c = f'{KI}/{k}.webp'
    if not os.path.exists(c):
        time.sleep(2)
        try:
            q = json.loads(le('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(dict(action='query', format='json', titles='File:' + f, prop='imageinfo', iiprop='url|extmetadata', iiurlwidth=960))))
            i = next(iter(q['query']['pages'].values()))['imageinfo'][0]; m = i['extmetadata']; lic = m.get('LicenseShortName', {}).get('value', '')
            if lic not in ('Public domain', 'CC0'): print('kihagyva', k, lic); continue
            im = Image.open(io.BytesIO(le(i.get('thumburl') or i['url']))).convert('RGB'); im.thumbnail((768, 768), 3); im.save(c, quality=84)
        except Exception as e: print('HIBA', k, e); continue
        if f'{k}.webp' not in regi:
            with open(CR, 'a', encoding='utf8', newline='') as g: csv.writer(g, lineterminator='\n').writerow([k + '.webp', f.rsplit('.', 1)[0], 'Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:' + urllib.parse.quote(f.replace(' ', '_')), 'közkincs', datetime.date.today().isoformat()])
    meret[k] = round((lambda s: s[0] / s[1])(Image.open(c).size), 3)
print(json.dumps(meret))
