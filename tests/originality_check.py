"""K-04 bekçisi: yeni metinlerin eski Excel metinlerine benzerliğini ölçer.
Kullanım: python tests/originality_check.py <eski1.xlsx> [<eski2.xlsm> ...]
Yeni metinler node ile src/*.js dosyalarından çıkarılır. Eşik: SequenceMatcher oranı >= 0.6 ise uyarı.
"""
import difflib, json, subprocess, sys, re
import openpyxl

ESIK = 0.6

def eski_metinler(yollar):
    out = []
    for y in yollar:
        wb = openpyxl.load_workbook(y, data_only=True)
        for ws in wb.worksheets:
            for row in ws.iter_rows():
                for c in row:
                    if isinstance(c.value, str) and len(c.value) >= 25 and not c.value.startswith('='):
                        out.append(c.value.strip())
    return out

def yeni_metinler():
    js = r"""
    require('./src/items.js'); require('./src/content.js');
    const I = globalThis.ENNEA_ITEMS, C = globalThis.ENNEA_CONTENT, out = [];
    const walk = v => { if (typeof v === 'string') { if (v.length >= 25) out.push(v); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
    walk(I); walk(C);
    process.stdout.write(JSON.stringify(out));
    """
    r = subprocess.run(['node', '-e', js], capture_output=True, text=True, encoding='utf-8', check=True)
    return json.loads(r.stdout)

def norm(s):
    return re.sub(r'\s+', ' ', re.sub(r'[^\wçğıöşüÇĞİÖŞÜ ]', ' ', s.lower())).strip()

def main():
    eski = [norm(s) for s in eski_metinler(sys.argv[1:])]
    yeni = yeni_metinler()
    uyarilar = []
    for y in yeni:
        ny = norm(y)
        best, bs = 0.0, ''
        for e in eski:
            sm = difflib.SequenceMatcher(None, ny, e, autojunk=False)
            if sm.real_quick_ratio() < ESIK or sm.quick_ratio() < ESIK:
                continue
            r = sm.ratio()
            if r > best:
                best, bs = r, e
        if best >= ESIK:
            uyarilar.append((round(best, 2), y, bs))
    print(f'yeni metin: {len(yeni)}  eski metin: {len(eski)}  eşik: {ESIK}')
    for r, y, e in sorted(uyarilar, reverse=True):
        print(f'[{r}] YENİ: {y[:110]}\n       ESKİ: {e[:110]}')
    print('SONUÇ:', 'GEÇTİ' if not uyarilar else f'{len(uyarilar)} metin revize edilmeli')
    sys.exit(1 if uyarilar else 0)

if __name__ == '__main__':
    main()
