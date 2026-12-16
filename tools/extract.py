import asyncio, re, os, hashlib, shutil, json, sys
from urllib.parse import unquote
from playwright.async_api import async_playwright
from PIL import Image
SPEC='/home/claude/spec'; OUT='/home/claude/site/build/concepts'
DIRS = "fmtc/v2 hrf swl mnh hbf tns/v2 sht/v1 clt/v3 tct/v4 ths/v1 ews/v1 mbc/v1 whb/v1 blh/v1 p2p/v1 wbk/v1 shs/v1 oja/v2 llt/v3 urs/v1 bnb/v1 wgr/v1 src/v1 brt/v1 msd/v1 cps/v1 fbj/v1 dsp/v1 grz/v1 gha/v3 fsh/v1 rgo/v1 sfg/v1 bsr/v1 bkd/v1 jsc/v2 dna/v1 ncs/v1 snz/v1 hdy/v1 mtk/v1".split()
JS = r"""() => {
  const m = document.getElementById('mail');
  document.querySelectorAll('script').forEach(s=>s.remove());
  document.body.innerHTML=''; document.body.appendChild(m);
  document.body.removeAttribute('style'); document.body.className='';
  const st=document.createElement('style');
  st.textContent='html,body{margin:0!important;padding:0!important;background:#ecebe7!important}body{min-width:600px}#mail{margin:0 auto!important}';
  document.head.appendChild(st);
  return '<!DOCTYPE html>\n'+document.documentElement.outerHTML;
}"""
REF = re.compile(r'''(?P<pre>(?:src|href)\s*=\s*["']|url\(\s*["']?)(?P<u>[^"')\s]+)''')
def optimise(src, dst_dir, cache):
    if src in cache: return cache[src]
    ext=os.path.splitext(src)[1].lower(); data=open(src,'rb').read(); h=hashlib.sha1(data).hexdigest()[:10]
    base=re.sub(r'[^a-zA-Z0-9_-]','-',os.path.splitext(os.path.basename(src))[0])[:40]
    name=f'{base}-{h}{ext}'
    if ext in ('.png','.jpg','.jpeg','.webp'):
        im=Image.open(src); w,hh=im.size
        big = w>1400
        if big: im=im.resize((1400,round(hh*1400/w)),Image.LANCZOS)
        if ext=='.png' and len(data)>500_000:
            has_a = im.mode in ('RGBA','LA','P') and (im.convert('RGBA').getextrema()[3][0]<255)
            if has_a: name=f'{base}-{h}.webp'; im.convert('RGBA').save(os.path.join(dst_dir,name),'WEBP',quality=90,method=5)
            else: name=f'{base}-{h}.jpg'; im.convert('RGB').save(os.path.join(dst_dir,name),'JPEG',quality=90,progressive=True)
        elif big:
            if ext in ('.jpg','.jpeg'): im.convert('RGB').save(os.path.join(dst_dir,name),'JPEG',quality=88,progressive=True)
            elif ext=='.webp': im.save(os.path.join(dst_dir,name),'WEBP',quality=88)
            else: im.save(os.path.join(dst_dir,name))
        else: shutil.copyfile(src,os.path.join(dst_dir,name))
    else: shutil.copyfile(src,os.path.join(dst_dir,name))
    cache[src]=name; return name
async def main():
    report={}
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox","--allow-file-access-from-files"])
        for d in DIRS:
            slug=d.split('/')[0]; base=os.path.realpath(f'{SPEC}/{d}')
            pg = await br.new_page(viewport={"width":680,"height":1000})
            await pg.goto(f"file://{base}/comp.html", wait_until="networkidle")
            html = await pg.evaluate(JS); await pg.close()
            od=f'{OUT}/{slug}'; os.makedirs(f'{od}/r',exist_ok=True); cache={}; ext_refs=set(); missing=[]
            def rep(mo):
                u=mo.group('u')
                if u.startswith(('data:','#','mailto:','javascript:')): return mo.group(0)
                if u.startswith('file://'): path=unquote(u[7:])
                elif re.match(r'^https?://',u): ext_refs.add(u.split('/')[2]); return mo.group(0)
                else: path=os.path.realpath(os.path.join(base,unquote(u.split('?')[0].split('#')[0])))
                if not os.path.isfile(path): missing.append(u); return mo.group(0)
                return mo.group('pre')+'r/'+optimise(path,f'{od}/r',cache)
            html=REF.sub(rep,html)
            html=html.replace('<head>','<head><meta name="robots" content="noindex"><meta name="viewport" content="width=600">',1)
            open(f'{od}/index.html','w').write(html)
            sz=sum(os.path.getsize(os.path.join(f'{od}/r',f)) for f in os.listdir(f'{od}/r'))
            report[slug]={'kb':sz//1024,'files':len(os.listdir(f'{od}/r')),'ext':sorted(ext_refs),'missing':missing[:5]}
            print(slug, report[slug], flush=True)
        await br.close()
    json.dump(report,open('/home/claude/site/extract_report.json','w'),indent=1)
asyncio.run(main())
