import json,os,re,collections,hashlib,html.parser,urllib.parse,glob
from PIL import Image,ImageDraw,ImageFont
ROOT=os.path.expanduser('~/workspace/easychickenrecipes-us')
os.chdir(ROOT)
recipes=json.load(open('src/data/recipes.json'))
out={}
# contact sheets card crops 100, 5 cols x 10 rows per sheet x2, labeled index+slug short
try: font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
except: font=ImageFont.load_default()
def sheet(items,path,cols=5,thumb=(320,240),labelh=44):
    rows=(len(items)+cols-1)//cols
    W=cols*thumb[0]; H=rows*(thumb[1]+labelh)
    canvas=Image.new('RGB',(W,H),'white'); d=ImageDraw.Draw(canvas)
    for i,(label,p) in enumerate(items):
        x=(i%cols)*thumb[0]; y=(i//cols)*(thumb[1]+labelh)
        try:
            im=Image.open(p).convert('RGB'); im.thumbnail(thumb)
            # center crop fill
            im2=Image.open(p).convert('RGB')
            scale=max(thumb[0]/im2.width,thumb[1]/im2.height)
            im2=im2.resize((int(im2.width*scale),int(im2.height*scale)))
            l=(im2.width-thumb[0])//2; t=(im2.height-thumb[1])//2
            canvas.paste(im2.crop((l,t,l+thumb[0],t+thumb[1])),(x,y))
        except Exception as e:
            d.rectangle([x,y,x+thumb[0],y+thumb[1]],fill='red')
        d.rectangle([x,y+thumb[1],x+thumb[0],y+thumb[1]+labelh],fill=(20,20,20))
        # wrap label 2 lines
        words=label.split(); lines=[]; cur=''
        for w in words:
            if len(cur+' '+w)>38: lines.append(cur); cur=w
            else: cur=(cur+' '+w).strip()
        lines.append(cur)
        for j,ln in enumerate(lines[:2]): d.text((x+6,y+thumb[1]+4+j*20),ln,fill='white',font=font)
    canvas.save(path,quality=82)
    return path
items=[(f"{i+1}. {r['title']}",f"public/images/recipes/{r['slug']}-card.webp") for i,r in enumerate(recipes)]
sheet(items[:50],'qa-audit/contact-cards-1-50.jpg')
sheet(items[50:],'qa-audit/contact-cards-51-100.jpg')
# homepage images from dist/index.html
home=open('dist/index.html').read()
himgs=re.findall(r'<img[^>]+src="([^"]+)"',home)
# unique in order, resolve
seen=[]; 
for s in himgs:
    if s not in seen: seen.append(s)
hitems=[]
for s in seen:
    p='public'+s if s.startswith('/') else s
    hitems.append((s.split('/')[-1][:60],p))
sheet(hitems,'qa-audit/contact-homepage.jpg',cols=4,thumb=(360,270))
out['homepage_img_tags']=len(himgs); out['homepage_unique_imgs']=len(seen); out['homepage_imgs']=seen
# image inventory
allimgs=glob.glob('public/images/**/*.webp',recursive=True)+glob.glob('public/images/*.webp')
allimgs=sorted(set(allimgs))
sizes=[]; dims=collections.Counter(); hashes={}
for p in allimgs:
    sz=os.path.getsize(p); sizes.append((sz,p))
    try:
        with Image.open(p) as im: dims[im.size]+=1
    except Exception as e: dims[str(e)]+=1
    h=hashlib.md5(open(p,'rb').read()).hexdigest(); hashes.setdefault(h,[]).append(p)
out['image_files']=len(allimgs); out['image_total_mb']=round(sum(s for s,_ in sizes)/1e6,2)
out['largest_images']=[(p,round(s/1024)) for s,p in sorted(sizes,reverse=True)[:15]]
out['dims']={str(k):v for k,v in dims.most_common()}
out['exact_duplicate_files']=[v for v in hashes.values() if len(v)>1]
# per recipe crops existence/dims
crops=['hero','card','top','pin','tile']; missing=[]; wrongdim=[]
expected={'hero':(1280,720),'card':(800,600),'top':(1200,800),'pin':(1000,1500),'tile':(600,600)}
for r in recipes:
    for c in crops:
        p=f"public/images/recipes/{r['slug']}-{c}.webp"
        if not os.path.exists(p): missing.append(p)
        else:
            with Image.open(p) as im:
                if im.size!=expected[c]: wrongdim.append((p,im.size))
out['missing_crops']=missing; out['wrong_dims']=wrongdim
# perceptual-ish duplicate across recipes: compare card average hash
def ahash(p):
    im=Image.open(p).convert('L').resize((16,16)); px=list(im.getdata()); avg=sum(px)/len(px)
    return ''.join('1' if x>avg else '0' for x in px)
ah={}
for r in recipes:
    p=f"public/images/recipes/{r['slug']}-card.webp"
    if os.path.exists(p): ah[r['slug']]=ahash(p)
pairs=[]
slugs=list(ah)
for i in range(len(slugs)):
    for j in range(i+1,len(slugs)):
        dist=sum(a!=b for a,b in zip(ah[slugs[i]],ah[slugs[j]]))
        if dist<=18: pairs.append((dist,slugs[i],slugs[j]))
out['similar_card_pairs_ahash_le18']=sorted(pairs)[:40]
# recipes fields
def ingcount(r): return sum(len(g['items']) for g in r['ingredientGroups'])
out['ing_dist']={'<=5':sum(ingcount(r)<=5 for r in recipes),'<=7':sum(ingcount(r)<=7 for r in recipes),'<=10':sum(ingcount(r)<=10 for r in recipes),'max':max(ingcount(r) for r in recipes),'over10':[(r['slug'],ingcount(r)) for r in recipes if ingcount(r)>10]}
for field in ['course','method','type','cut','cuisine','difficulty']:
    out[field]=dict(collections.Counter(r.get(field) for r in recipes).most_common())
out['methods_multi']=dict(collections.Counter(m for r in recipes for m in r.get('methods',[])).most_common())
out['tags']=dict(collections.Counter(t for r in recipes for t in r.get('tags',[])).most_common()) if recipes and 'tags' in recipes[0] else {}
# completeness
req=['slug','title','description','intro','course','method','type','cut','cuisine','difficulty','prep','cook','servings','equipment','ingredientGroups','steps','notes','storage','faqs']
incomplete=[]
for r in recipes:
    miss=[f for f in req if not r.get(f)]
    if miss: incomplete.append((r['slug'],miss))
out['incomplete_recipes']=incomplete
out['keys_union']=sorted(set().union(*[set(r.keys()) for r in recipes]))
out['prep_range']=(min(r['prep'] for r in recipes),max(r['prep'] for r in recipes))
out['cook_range']=(min(r['cook'] for r in recipes),max(r['cook'] for r in recipes))
out['total_max']=[(r['slug'],r['prep']+r['cook']) for r in sorted(recipes,key=lambda r:-(r['prep']+r['cook']))[:5]]
out['servings']=dict(collections.Counter(r['servings'] for r in recipes))
out['steps_range']=(min(len(r['steps']) for r in recipes),max(len(r['steps']) for r in recipes))
out['faq_range']=(min(len(r.get('faqs',[])) for r in recipes),max(len(r.get('faqs',[])) for r in recipes))
out['no_165']=[r['slug'] for r in recipes if '165' not in json.dumps(r)]
out['dup_slugs']=[s for s,c in collections.Counter(r['slug'] for r in recipes).items() if c>1]
out['dup_titles']=[s for s,c in collections.Counter(r['title'] for r in recipes).items() if c>1]
# dist html checks
htmlfiles=glob.glob('dist/**/*.html',recursive=True)
out['html_files']=len(htmlfiles)
broken=[]; ext=collections.Counter(); noalt=[]; nodim=[]; schemas=collections.Counter(); badjson=[]; nocanon=[]; noog=[]; fake=[]
for f in htmlfiles:
    txt=open(f,errors='ignore').read()
    for m in re.finditer(r'<img[^>]*>',txt):
        tag=m.group(0)
        if 'alt=' not in tag or re.search(r'alt=""',tag): noalt.append((f,tag[:160]))
        if 'width=' not in tag or 'height=' not in tag: nodim.append((f,tag[:160]))
    for href in re.findall(r'href="([^"]+)"',txt):
        if href.startswith('http'):
            ext[urllib.parse.urlparse(href).netloc]+=1
        elif href.startswith('/') and not href.startswith('//'):
            path=href.split('#')[0].split('?')[0]
            if not path: continue
            target='dist'+path
            ok=os.path.exists(target) or os.path.exists(target.rstrip('/')+'/index.html') or os.path.exists(target+'index.html')
            if not ok: broken.append((f,href))
    for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>',txt,re.S):
        try:
            data=json.loads(m.group(1))
            def walk(x):
                if isinstance(x,dict):
                    if '@type' in x: schemas[str(x['@type'])]+=1
                    for v in x.values(): walk(v)
                elif isinstance(x,list):
                    for v in x: walk(v)
            walk(data)
        except Exception as e: badjson.append((f,str(e)))
    if 'rel="canonical"' not in txt: nocanon.append(f)
    if 'property="og:title"' not in txt: noog.append(f)
    low=txt.lower()
    for pat in ['aggregateRating','reviewCount','"ratingValue"','calories:','kcal','comments</']:
        if pat.lower() in low: fake.append((f,pat))
out['broken_internal']=sorted(set(broken))[:60]; out['broken_internal_count']=len(set(broken))
out['external_domains']=dict(ext.most_common())
out['img_no_alt_count']=len(noalt); out['img_no_alt_sample']=noalt[:10]
out['img_no_dims_count']=len(nodim); out['img_no_dims_sample']=nodim[:10]
out['schema_types']=dict(schemas); out['bad_jsonld']=badjson
out['no_canonical']=nocanon; out['no_og_title_count']=len(noog); out['no_og_sample']=noog[:10]
out['fake_pattern_hits']=fake[:30]
# sitemap robots
sm=''
for p in glob.glob('dist/sitemap*.xml'): sm+=open(p).read()
urls=re.findall(r'<loc>([^<]+)</loc>',sm)
out['sitemap_urls']=len(urls); out['sitemap_print']=sum('/print/' in u for u in urls)
out['robots']=open('dist/robots.txt').read() if os.path.exists('dist/robots.txt') else None
protected=['/','/recipes/','/tuscan-chicken-and-orzo/','/recipe-category/oven-baked/','/recipe-difficulty/beginner/','/author/izabela/','/about-us/','/contact-us/','/terms-and-conditions/','/privacy-policy/']
out['protected']={p:os.path.exists('dist'+p+'index.html') for p in protected}
out['dist_mb']=round(sum(os.path.getsize(os.path.join(dp,f)) for dp,_,fs in os.walk('dist') for f in fs)/1e6,2)
big=[]
for dp,_,fs in os.walk('dist'):
    for f in fs: big.append((os.path.getsize(os.path.join(dp,f)),os.path.join(dp,f)))
out['largest_dist']=[(p,round(s/1024)) for s,p in sorted(big,reverse=True)[:15]]
json.dump(out,open('qa-audit/audit-data.json','w'),indent=1,default=str)
print(json.dumps(out,indent=1,default=str)[:12000])
