# Turn a desk "posterPlan" (plan.json) into the build files: p/<piece>.png, p/poster.jpg, p/meta.json, script.json, scenes.js.
#   python3 fromplan.py plan.json dl/     -> pieces come from dl/<asset id>.<ext> (downloaded from the desk's asset store by their url /_blob/<id>)
#   python3 fromplan.py plan.json --local -> pieces are already in p/ (right after cutting); only writes meta.json, script.json, scenes.js
import json, sys, os, shutil, glob
plan=json.load(open(sys.argv[1])); src=sys.argv[2] if len(sys.argv)>2 else '--local'; os.makedirs('p',exist_ok=True)
def aid(u): return str(u or '').rstrip('/').split('/')[-1]
if src!='--local':
    def grab(u,dst):
        f=[x for x in glob.glob(os.path.join(src,aid(u)+'*'))]
        if not f: sys.exit(f'missing download for {u}')
        shutil.copy(f[0],dst)
    for k,v in plan['pieces'].items():
        if k=='poster' or not v.get('url'): continue
        grab(v['url'],f'p/{k}.png')
    if plan.get('poster',{}).get('url'): grab(plan['poster']['url'],'p/poster.jpg')
meta={k:{a:float(v[a]) for a in 'xywh'} for k,v in plan['pieces'].items()}
if 'poster' not in meta and plan.get('poster'): meta['poster']={'x':0.0,'y':0.0,'w':float(plan['poster']['w']),'h':float(plan['poster']['h'])}
json.dump(meta,open('p/meta.json','w'))
sc={'voice':int(plan.get('voice',16)),'speed':1.08,'gap':0.26,'music':True,'bpm':int(plan.get('bpm',108)),'lexicon':plan.get('lexicon',{}),'spoken':plan.get('spoken',{}),
    'scenes':[{k:v for k,v in {'name':s['name'],'lead':s.get('lead'),'tail':s.get('tail'),'lines':[{'say':l['say'],'cap':l.get('cap') or l['say']} for l in s.get('lines',[])]}.items() if v is not None} for s in plan['scenes']]}
if plan.get('thumbnail_at') is not None: sc['thumbnail_at']=plan['thumbnail_at']
json.dump(sc,open('script.json','w'),ensure_ascii=False,indent=1)
here=os.path.dirname(os.path.abspath(__file__))
open('scenes.js','w').write('const PLAN='+json.dumps(plan,ensure_ascii=False)+';\n'+open(os.path.join(here,'auto.js')).read())
missing=[k for k in meta if k!='poster' and not os.path.exists(f'p/{k}.png')]
print('pieces',len(meta),'scenes',len(plan['scenes']),'| missing piece files:',missing or 'none')
