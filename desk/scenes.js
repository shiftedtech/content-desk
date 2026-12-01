/* CSTG scene engine: draws one reel scene (270x480 design units) at local time t.
   Shared by the Content Desk storyboard preview and the video renderer.
   Text looks: "kinetic" (default: kinetic type with blur-in words, a glowing hero word,
   italic serif accents, sparkles, glass cards) and "classic" (the old light look: brand.style = "classic"). */
(function(){
const POSES=["arms-crossed-low-angle","big-grin","celebrating","confused","count-one","determined","exhausted","face-palm","fullbody-pointing","fullbody-wave","jaw-dropped","laughing","mind-blown","peek-over-glasses","pointing-side","proud-tie","sceptical-eyebrow","shushing","smirk-glasses-lowered","thinking","whispering","worried-sweat"];
const KINDS=["media","icon","phone","search","chat","counter","checklist","cards","stamp","quote","versus","bigtext","table","steps"];
const CSS=`
.cs-st{position:absolute;left:0;top:0;width:270px;height:480px;overflow:hidden;transform-origin:0 0;background:radial-gradient(120% 70% at 50% 62%,#cfe6da,#f1f6f3 70%);font-family:Inter,system-ui,sans-serif;color:var(--ink);
 --ink:#151c2b;--sub:#5b6474;--card:#fff;--cardb:none;--soft:#eef0f3;--soft2:#e3f3ea;--onacc:#fff;--cshadow:0 8px 16px rgba(21,28,43,.16);--glow:transparent}
.cs-st.k:not(.lt){background:#050607}
.cs-st.k{--ink:#f3f5ef;--sub:#a3aa9f;--card:rgba(255,255,255,.075);--cardb:1px solid rgba(255,255,255,.2);--soft:rgba(255,255,255,.07);--soft2:color-mix(in srgb,var(--acc) 16%,transparent);--onacc:#0a0c06;--cshadow:0 14px 30px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.12);--glow:color-mix(in srgb,var(--acc) 48%,transparent)}
.cs-st.k.lt{--stampbg:#fff;--glow:color-mix(in srgb,var(--acc) 22%,transparent);--ink:#10140f;--sub:#4d5649;--card:rgba(255,255,255,.72);--cardb:1px solid rgba(0,0,0,.08);--soft:rgba(0,0,0,.05);--onacc:#fff;--cshadow:0 12px 26px rgba(0,0,0,.14)}
.cs-cam{position:absolute;inset:0;transform-origin:135px 240px}
.cs-a{position:absolute;inset:0}
.cs-o{position:absolute;box-sizing:border-box}
.cs-hd{position:absolute;left:16px;top:40px;max-width:236px;background:#fff;border-radius:12px;padding:8px 12px;font:900 21px/1.12 Montserrat,'Arial Black',sans-serif;letter-spacing:-.4px;box-shadow:0 6px 14px rgba(21,28,43,.13);transform-origin:20px 40px;z-index:5}
.cs-hd em,.cs-sb em{font-style:normal;color:var(--acc,#12824a)}
.cs-sb{position:absolute;left:6px;right:6px;bottom:84px;text-align:center;font:900 20px Montserrat,'Arial Black',sans-serif;z-index:6;text-shadow:0 0 4px #fff,2px 2px 0 #fff,-2px 2px 0 #fff,2px -2px 0 #fff,-2px -2px 0 #fff,0 2px 0 #fff,0 -2px 0 #fff,2px 0 0 #fff,-2px 0 0 #fff}
.k .cs-sb{bottom:70px;font:700 15px/1.2 Inter,sans-serif;letter-spacing:-.2px;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.9),0 0 2px rgba(0,0,0,.8)}
.k .cs-sb em{color:var(--acc);text-shadow:0 0 12px var(--glow),0 2px 8px rgba(0,0,0,.9)}
.k .cs-sb span{display:inline-block;margin:0 2px}
.cs-tg{position:absolute;left:14px;bottom:50px;font:700 9px Inter,sans-serif;background:rgba(255,255,255,.85);border-radius:999px;padding:3px 8px;z-index:6}
.k .cs-tg{bottom:22px;left:50%;transform:translateX(-50%);background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);color:rgba(255,255,255,.75);font:600 8.5px Inter,sans-serif;letter-spacing:.3px;padding:3px 9px}
.k.lt .cs-sb{color:var(--ink);text-shadow:0 0 4px #fff,0 0 8px #fff,1px 1px 0 #fff,-1px -1px 0 #fff}
.k.lt .cs-sb em{text-shadow:0 0 4px #fff,0 0 8px #fff}
.k.lt .cs-sh{height:14px;background:rgba(21,28,43,.16);filter:blur(4px)}
.k.lt .cs-vf{border-color:rgba(21,28,43,.55)}
.k.lt .cs-rec{color:var(--ink);text-shadow:none}
.k.lt .cs-tg{color:var(--sub);background:rgba(255,255,255,.6)}
.cs-av{position:absolute;filter:drop-shadow(0 8px 8px rgba(21,28,43,.2));z-index:4}
.k .cs-av{filter:drop-shadow(0 0 1px rgba(255,255,255,.35)) drop-shadow(0 14px 18px rgba(0,0,0,.65))}
.cs-sh{position:absolute;height:14px;border-radius:50%;background:rgba(21,28,43,.16);filter:blur(4px)}
.k .cs-sh{height:22px;background:radial-gradient(closest-side,rgba(255,255,255,.34),rgba(255,255,255,0));filter:blur(2px)}
.cs-pill{background:var(--card);border:var(--cardb);border-radius:999px;box-shadow:var(--cshadow);display:flex;align-items:center;gap:8px;font:700 13px Inter,sans-serif;padding:0 14px;white-space:nowrap;overflow:hidden;color:var(--ink)}
.cs-mag{width:14px;height:14px;border:3px solid var(--sub);border-radius:50%;position:relative;flex:none}
.cs-mag:after{content:"";position:absolute;right:-6px;bottom:-5px;width:7px;height:3px;background:var(--sub);transform:rotate(45deg);border-radius:2px}
.cs-chip{position:absolute;background:#151c2b;color:#fff;border-radius:999px;padding:5px 11px;font:800 11px Inter,sans-serif;letter-spacing:.4px;white-space:nowrap;z-index:5}
.k .cs-chip{background:var(--acc);color:var(--onacc);box-shadow:0 0 16px var(--glow);font:800 10px Inter,sans-serif}
.cs-card{background:var(--card);border:var(--cardb);border-radius:12px;box-shadow:var(--cshadow);color:var(--ink)}
.k .cs-card{border-radius:16px;backdrop-filter:blur(6px)}
.cs-emo{font-family:'Noto Color Emoji','Apple Color Emoji','Segoe UI Emoji',sans-serif;line-height:1;text-align:center}
.cs-orb{border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#e4efe8 60%,#c3dccd);box-shadow:0 14px 24px rgba(21,28,43,.18),inset 0 -6px 0 rgba(21,28,43,.05);display:flex;align-items:center;justify-content:center}
.k .cs-orb{border-radius:28%;background:linear-gradient(160deg,rgba(255,255,255,.16),rgba(255,255,255,.04));border:1.5px solid rgba(255,255,255,.28);box-shadow:0 18px 34px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.25),0 0 0 6px color-mix(in srgb,var(--acc) 0%,transparent)}
.k.lt .cs-orb{background:linear-gradient(160deg,#fff,#eef0ea);border-color:rgba(0,0,0,.08)}
.cs-beam{position:absolute;left:50%;top:-30px;width:190px;margin-left:-95px;height:470px;background:linear-gradient(rgba(255,255,255,.30),rgba(255,255,255,.07) 55%,rgba(255,255,255,0));clip-path:polygon(41% 0,59% 0,100% 100%,0 100%);filter:blur(9px);pointer-events:none}
.cs-pool{position:absolute;left:30px;width:210px;top:410px;height:52px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.2),rgba(255,255,255,.05) 70%,rgba(255,255,255,0))}
.cs-kh{position:absolute;left:10px;right:10px;top:26px;text-align:center;z-index:5;pointer-events:none}
.cs-kh .kl,.cs-kh .kt{font:600 15px/1.25 Inter,sans-serif;color:var(--ink);letter-spacing:-.2px;text-shadow:0 2px 10px rgba(0,0,0,.55)}
.cs-kh .kt{font-size:13px;margin-top:2px}
.lt .cs-kh .kl,.lt .cs-kh .kt{text-shadow:none}
.cs-kh .kw{display:inline-block;margin:0 2.5px;will-change:transform,filter}
.cs-kh .ks{font:italic 400 21px/1 'Instrument Serif',Georgia,serif;color:var(--acc);letter-spacing:0}
.cs-kh .kx{display:inline-block;padding:1px 7px;border-radius:999px;background:var(--acc);color:var(--onacc);font:italic 400 17px/1.1 'Instrument Serif',Georgia,serif}
.cs-kh .kh{position:relative;display:inline-block;font:800 48px/1.02 Inter,sans-serif;letter-spacing:-1.8px;color:var(--acc);text-shadow:0 0 14px var(--glow),0 0 1px var(--glow);white-space:nowrap;margin-top:1px}
.cs-kh .kh.w{color:#fff;text-shadow:0 0 16px rgba(255,255,255,.35)}
.lt .cs-kh .kh.w{color:var(--ink);text-shadow:none}
.cs-kh .kc{display:inline-block;will-change:transform,filter}
.cs-kh .kd{color:var(--acc)}
.cs-kh .kg{position:absolute;left:0;top:0;white-space:nowrap;pointer-events:none}
.cs-kh .ku{position:absolute;left:2%;height:2.5px;bottom:-5px;background:#fff;border-radius:2px;box-shadow:0 0 8px rgba(255,255,255,.6)}
.cs-kh svg{position:absolute;overflow:visible;pointer-events:none}
.cs-sp{position:absolute;width:12px;height:12px;z-index:6;pointer-events:none}
.cs-sp:before,.cs-sp:after{content:"";position:absolute;left:50%;top:50%;width:100%;height:24%;margin:-12% 0 0 -50%;border-radius:2px;background:var(--acc);box-shadow:0 0 6px var(--glow)}
.cs-sp:after{transform:rotate(90deg)}
.cs-vf{position:absolute;width:16px;height:16px;border:0 solid rgba(255,255,255,.85);z-index:3}
.cs-rec{position:absolute;font:700 7.5px/1 'Courier New',monospace;color:rgba(255,255,255,.85);letter-spacing:.5px;z-index:3;text-shadow:0 1px 4px rgba(0,0,0,.6)}
`;
function css(){if(document.getElementById('cs-css'))return;const s=document.createElement('style');s.id='cs-css';s.textContent=CSS;document.head.appendChild(s);
  try{if(location.protocol!=='file:'&&!document.getElementById('cs-font')){const l=document.createElement('link');l.id='cs-font';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@600;700;800&display=swap';document.head.appendChild(l)}}catch(_){}}
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hl=s=>esc(s).replace(/\*([^*]+)\*/g,'<em>$1</em>');
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const oc=x=>1-Math.pow(1-cl(x),3);
const oq=x=>1-Math.pow(1-cl(x),5);
const back=x=>{x=cl(x);const c=1.70158,c3=c+1;return 1+c3*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const bounce=x=>{x=cl(x);const n=7.5625,d=2.75;if(x<1/d)return n*x*x;if(x<2/d)return n*(x-=1.5/d)*x+.75;if(x<2.5/d)return n*(x-=2.25/d)*x+.9375;return n*(x-=2.625/d)*x+.984375};
const hash=s=>{let h=2166136261;for(const c of String(s||''))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const rng=seed=>()=>{seed=(seed+0x6D2B79F5)>>>0;let t=seed;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
// an animated wrapper: list of [anim, start] ; origin
const A=(an,h,o)=>`<div class="cs-a" data-an='${JSON.stringify(an)}' style="transform-origin:${o?o[0]+'px '+o[1]+'px':'135px 240px'}">${h}</div>`;
function pose(p){return POSES.includes(p)?p:null}
// text look: brand.text 'kinetic' (default) | 'classic' (old white headline card). brand.style 'classic' = old look too.
// stage: brand.stage 'spotlight' = dark stage with a light beam; otherwise the light stage, or brand.bg.
function isK(br){return !br||(br.style!=='classic'&&br.text!=='classic')}
function isDark(br){br=br||{};return br.bg?lum(br.bg)<=.6:br.stage==='spotlight'}
function lum(bg){const m=String(bg||'').match(/#([0-9a-f]{6}|[0-9a-f]{3})\b/i);if(!m)return /white|#fff/i.test(bg)?1:0;let h=m[1];if(h.length===3)h=h.replace(/./g,c=>c+c);const n=parseInt(h,16);return(.2126*(n>>16&255)+.7152*(n>>8&255)+.0722*(n&255))/255}
function emo(e,size,x,y){return `<div class="cs-o cs-emo" style="left:${x}px;top:${y}px;width:${size}px;font-size:${size*.8}px">${esc(e||'✨')}</div>`}
// ---- kinetic headline: lead words (small, blur-in one by one), one hero word (big, glowing), trailing words ----
// "*word*" = hero. "_word_" = italic serif accent. "[word]" = accent pill. No stars: the longest word is the hero.
function kParse(text){const raw=String(text||'').trim().replace(/\s+/g,' ');let toks=raw.split(' ').filter(Boolean);
  let hi=toks.findIndex(t=>/^\*.*\*[.,!?]*$/.test(t)||t.startsWith('*'));
  if(hi<0){let best=0;toks.forEach((t,i)=>{if(t.replace(/[^\w]/g,'').length>=toks[best].replace(/[^\w]/g,'').length)best=i});hi=best}
  // a starred phrase may span words: *free AI*
  let he=hi;if(toks[hi]&&toks[hi].startsWith('*')&&!/\*[.,!?]*$/.test(toks[hi].slice(1)))for(let j=hi+1;j<toks.length;j++){he=j;if(/\*[.,!?]*$/.test(toks[j]))break}
  const hero=toks.slice(hi,he+1).join(' ').replace(/\*/g,'');const lead=toks.slice(0,hi).map(t=>t.replace(/\*/g,'')),trail=toks.slice(he+1).map(t=>t.replace(/\*/g,''));
  return {lead,hero,trail}}
function kWord(w,i,t0,serifIdx){let cls='kw',txt=w;
  if(/^_.+_[.,!?]*$/.test(w)){cls+=' ks';txt=w.replace(/_/g,'')}else if(/^\[.+\][.,!?]*$/.test(w)){txt=w.replace(/[\[\]]/g,'');return `<span class="kw" data-kw="${t0}"><span class="kx">${esc(txt)}</span></span>`}
  else if(i===serifIdx)cls+=' ks';
  return `<span class="${cls}" data-kw="${t0}">${esc(txt)}</span>`}
function kHead(text,o){o=o||{};const P=kParse(text),big=o.big||1;const fxs=['rise','sweep','slam','ring','rise','sweep'];const fx=o.fx||fxs[hash(text)%fxs.length];
  let hero=P.hero.replace(/[.,!?:;]+$/,'');const punct=(P.hero.match(/[.,!?:;]+$/)||[''])[0];
  const len=Math.max(hero.length,1),W=250*big;let fs=Math.max(22,Math.min(56*big,Math.floor(W/(len*0.6))));if(hero.includes(' '))fs=Math.max(22,Math.min(fs,Math.floor(W/(len*0.57))));
  const leadLong=P.lead.filter(w=>!/^[_\[]/.test(w));let serifIdx=-1;if(P.lead.length>=2){const c=P.lead.length-1,w=P.lead[c];if(w.replace(/\W/g,'').length>=3&&!/^[_\[]/.test(w))serifIdx=c}
  let t=0.04;const step=0.11;
  const lead=P.lead.map((w,i)=>{const h=kWord(w,i,t.toFixed(2),serifIdx);t+=step;return h}).join('');
  const ht=+(t+0.06).toFixed(2);const white=fx==='ring';
  const letters=[...hero].map((c,i)=>`<span class="kc" data-kc="${(ht+i*0.035).toFixed(3)}">${c===' '?'&nbsp;':esc(c)}</span>`).join('');
  const dot=(punct||(!P.trail.length?'.':''));
  const ghosts=fx==='sweep'?[1,2,3].map(g=>`<span class="kg" data-kg="${g}" style="opacity:0">${esc(hero)}</span>`).join(''):'';
  const deco=fx==='slam'?`<span class="ku" data-ku="${(ht+0.3).toFixed(2)}" style="width:0"></span>`:fx==='ring'?`<svg data-ring="${(ht+0.28).toFixed(2)}" viewBox="0 0 100 40" preserveAspectRatio="none" style="left:-9%;top:-8%;width:118%;height:118%"><path d="M8 24 C 6 8, 40 3, 62 5 C 90 7, 98 18, 92 28 C 84 38, 30 40, 12 32 C 4 28, 6 20, 20 14" fill="none" stroke="var(--acc)" stroke-width="1.3" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" style="filter:drop-shadow(0 0 3px var(--glow))"/></svg>`:'';
  let tt=ht+len*0.035+0.22;const trail=P.trail.map((w,i)=>{const h=kWord(w,-1,tt.toFixed(2),-2);tt+=step;return h}).join('');
  const lfs=Math.round(15*Math.min(big,1.35));
  return `<div class="cs-kh" data-fx="${fx}" data-ht="${ht}" style="${o.top!=null?`top:${o.top}px`:''}">`
   +(lead?`<div class="kl" style="font-size:${lfs}px">${lead}</div>`:'')
   +`<div><span class="kh${white?' w':''}" data-kh="${ht}" style="font-size:${fs}px;letter-spacing:${(-fs*0.035).toFixed(1)}px">${ghosts}<span style="position:relative">${letters}${dot?`<span class="kc kd" data-kc="${(ht+len*0.035+0.05).toFixed(3)}">${esc(dot)}</span>`:''}</span>${deco}</span></div>`
   +(trail?`<div class="kt" style="font-size:${Math.round(lfs*.87)}px;text-align:${P.trail.length<=3?'right':'center'};padding-right:${P.trail.length<=3?'18%':'0'}">${trail}</div>`:'')+`</div>`}
// sparkles (+ and x) around the headline and the object
function sparks(seed,n,box,edge){const r=rng(seed);let h='';for(let i=0;i<n;i++){const s=7+r()*9,x=edge?(i%2?box.x+box.w-r()*edge:box.x+r()*edge):box.x+r()*box.w,y=box.y+r()*box.h,rot=r()<.5?0:45,t0=(0.15+r()*0.9).toFixed(2),sp=(r()*2-1).toFixed(2);
  h+=`<div class="cs-sp" data-sp="${t0}" data-r="${rot}" data-v="${sp}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${s.toFixed(1)}px;height:${s.toFixed(1)}px;opacity:0"></div>`}return h}
// ---- object builders: return html; area box {x,y,w,h} for main object ----
// blur: 0-1 (or 0-100 %) softens the photo/clip; contrast: 'high' | 'low' | a number
function fx(d){d=d||{};let b=Number(d.blur)||0;if(b>1)b/=100;b=Math.max(0,Math.min(1,b));const c=d.contrast==='high'?1.3:d.contrast==='low'?0.85:(Number(d.contrast)||1);const f=(b?`blur(${(b*12).toFixed(2)}px) `:'')+(c!==1?`contrast(${c}) saturate(${c>1?1.1:1})`:'');return f?`;filter:${f.trim()}${b?`;transform:scale(${(1+b*.12).toFixed(3)})`:''}`:''}
const B={
 media(d,b,o){const m=((o&&o.media)||[])[d.media|0]||{};const full=d.fit==='full',x=b.x,y=b.y,w=b.w,h=b.h,fit=d.fit==='contain'?'contain':'cover';const st=Number(d.start)||0;const K=o.K;
   const css=`position:absolute;inset:0;width:100%;height:100%;object-fit:${fit};background:#151c2b${fx(d)}`;
   const inner=!m.url||m.kind==='audio'?`<div class="cs-emo" style="${css};display:flex;align-items:center;justify-content:center;font-size:60px;background:${K?'rgba(255,255,255,.06)':'#e4efe8'}">🖼️</div>`
     :m.kind==='video'?(o.frameSrc?`<img data-vf="1" alt="" src="${esc(o.frameSrc(0))}" style="${css}">`:`<video data-mv="${st}" muted playsinline preload="auto" src="${esc(m.url)}#t=${st}" style="${css}"></video>`)
     :`<img alt="" src="${esc(m.url)}" style="${css}">`;
   if(full)return `<div class="cs-o" style="left:0;top:0;width:270px;height:480px;overflow:hidden">${inner}<div style="position:absolute;inset:0;background:${K?'linear-gradient(rgba(0,0,0,.72),rgba(0,0,0,.25) 30%,rgba(0,0,0,0) 48%,rgba(0,0,0,0) 62%,rgba(0,0,0,.6))':'linear-gradient(rgba(0,0,0,.28),rgba(0,0,0,0) 30%,rgba(0,0,0,0) 70%,rgba(0,0,0,.25))'}"></div></div>`
     +(K?vf(14,150,242,300,m.kind==='video'):'')
     +(d.label?A([['pop',.4]],`<div class="cs-chip" style="left:16px;top:${(o&&o.pose)?120:150}px">${esc(d.label)}</div>`,[60,150]):'');
   return A([['pop',0]],`<div class="cs-o cs-card" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;overflow:hidden;border:${K?'1.5px solid rgba(255,255,255,.35)':'4px solid #fff'}">${inner}</div>`,[x+w/2,y+h/2])
   +(K?vf(x-6,y-6,w+12,h+12,m.kind==='video'):'')
   +(d.label?A([['pop',.4]],`<div class="cs-chip" style="left:${x+10}px;top:${y+h-18}px">${esc(d.label)}</div>`,[x+60,y+h]):'')},
 icon(d,b,o){const s=Math.min(b.w,b.h,o.K?140:170),x=b.x+(b.w-s)/2,y=b.y+(b.h-s)/2;const m=d.motion||'drop';
   return A([[m=='pop'?'pop':m=='spin'?'pop':'drop',0],[m=='spin'?'spin':'float',0]],`<div class="cs-o cs-orb" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px"><div class="cs-emo" style="font-size:${s*.55}px">${esc(d.emoji)}</div></div>`,[x+s/2,y+s/2])
   +(d.label?A([['pop',.45]],`<div class="cs-chip" style="left:${x+s/2-60}px;top:${y+s-8}px;min-width:120px;text-align:center">${esc(d.label)}</div>`,[x+s/2,y+s]):'')},
 phone(d,b,o){const w=120,h=210,x=b.x+(b.w-w)/2,y=b.y+(b.h-h)/2;const K=o.K;
   return A([['up',0]],`<div class="cs-o" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${K?'linear-gradient(170deg,rgba(255,255,255,.12),rgba(255,255,255,.03))':'#fff'};border:${K?'1.5px solid rgba(255,255,255,.3)':'5px solid #1b2233'};border-radius:22px;box-shadow:var(--cshadow);padding:16px 10px;font:700 11px/1.35 Inter,sans-serif;overflow:hidden;color:var(--ink)">${K?`<div style="position:absolute;left:50%;top:6px;width:30px;height:4px;margin-left:-15px;border-radius:3px;background:rgba(255,255,255,.7)"></div>`:''}${(d.lines||[d.screen||'']).map((l,i)=>`<div style="background:${i%2?'var(--soft2)':'var(--soft)'};border-radius:10px;padding:6px 8px;margin-bottom:6px">${esc(l)}</div>`).join('')}</div>`,[x+w/2,y+h/2])
   +(d.bubble?A([['pop',.5]],`<div class="cs-o" style="left:${x-20}px;top:${y-34}px;background:var(--acc,#12824a);color:var(--onacc);border-radius:16px 16px 16px 4px;padding:7px 11px;font:800 12px Inter,sans-serif;box-shadow:0 6px 14px var(--glow);white-space:nowrap">${esc(d.bubble)}</div>`,[x,y-20]):'')},
 search(d,b){const w=Math.min(250,b.w),x=b.x+(b.w-w)/2,y=b.y+b.h/2-30;
   return A([['pop',0]],`<div class="cs-o cs-pill" style="left:${x}px;top:${y}px;width:${w}px;height:56px;font-size:15px"><span class="cs-mag"></span><span data-type="${esc(d.text)}" data-t0=".15" data-t1="1.0" ${d.fix?`data-fix="${esc(d.fix)}"`:''}></span></div>`,[x+w/2,y+28])
   +(d.fix?A([['pop',1.35]],`<div class="cs-o" style="left:${x+w/2-28}px;top:${y+74}px;width:56px;height:56px;border-radius:50%;background:var(--acc,#12824a);color:var(--onacc);font:900 34px/56px Montserrat,sans-serif;text-align:center;box-shadow:0 0 22px var(--glow),0 8px 16px rgba(0,0,0,.3)">✓</div>`,[x+w/2,y+100]):'')},
 chat(d,b){const w=Math.min(232,b.w),x=b.x+(b.w-w)/2,y=b.y+20;
   return A([['pop',0]],`<div class="cs-o" style="left:${x}px;top:${y}px;width:${w}px;min-height:80px;background:var(--acc,#12824a);color:var(--onacc);border-radius:22px 22px 6px 22px;padding:14px;font:700 15px/1.3 Inter,sans-serif;box-shadow:0 0 26px var(--glow),0 8px 16px rgba(0,0,0,.25)"><span data-type="${esc(d.text)}" data-t0=".15" data-t1="1.2"></span></div>`,[x+w/2,y+40])},
 counter(d,b){const x=b.x,w=b.w,y=b.y+b.h/2-60;const L=((d.prefix||'')+(Number(d.value)||0).toLocaleString('en-US')+(d.suffix||'')).length,fs=Math.max(26,Math.min(64,Math.floor(w*1.6/Math.max(L,1))));
   return A([['pop',0]],`<div class="cs-o" style="left:${x}px;top:${y}px;width:${w}px;text-align:center"><div style="font:900 ${fs}px/1 Montserrat,sans-serif;color:var(--acc,#12824a);letter-spacing:-2px;text-shadow:0 8px 0 rgba(18,130,74,.15),0 0 22px var(--glow)"><span data-count="${Number(d.value)||0}" data-pre="${esc(d.prefix||'')}" data-suf="${esc(d.suffix||'')}"></span></div>${d.label?`<div style="margin-top:10px;font:800 15px Inter,sans-serif">${esc(d.label)}</div>`:''}</div>`,[x+w/2,y+40])},
 checklist(d,b){const it=(d.items||[]).slice(0,5),w=Math.min(200,b.w),x=b.x+(b.w-w)/2,y=b.y+Math.max(0,(b.h-(it.length*38+30))/2);
   return A([['drop',0]],`<div class="cs-o cs-card" style="left:${x}px;top:${y}px;width:${w}px;padding:20px 14px 10px"><div class="cs-o" style="left:${w/2-25}px;top:-8px;width:50px;height:16px;border-radius:6px;background:var(--acc-dark,#151c2b)"></div>${it.map((t,i)=>`<div style="display:flex;gap:8px;align-items:center;font:800 14px Inter,sans-serif;padding:7px 0;border-bottom:1px solid var(--soft)"><span class="cs-a" style="position:relative;display:inline-flex" data-an='[["pop",${.55+i*.4}]]'><span style="display:inline-flex;width:18px;height:18px;border-radius:50%;background:var(--acc,#12824a);color:var(--onacc);font:900 11px Inter;align-items:center;justify-content:center;box-shadow:0 0 10px var(--glow)">✓</span></span>${esc(t)}</div>`).join('')}</div>`)},
 cards(d,b){const it=(d.items||[]).slice(0,5),n=it.length||1,cx=b.x+b.w/2,y=b.y+b.h/2-50,hi=d.highlight;
   return it.map((t,i)=>{const r=(i-(n-1)/2)*11,x=cx-36+(i-(n-1)/2)*42;const hot=i===hi;
     return A([['from',.05+i*.09,(cx-x)*0.8,150]],`<div class="cs-o cs-card" style="left:${x}px;top:${y+Math.abs(i-(n-1)/2)*10-(hot?16:0)}px;width:76px;height:104px;transform:rotate(${r}deg);${hot?'outline:2px solid var(--acc);box-shadow:0 0 20px var(--glow)':''}"><div style="height:30px;border-radius:12px 12px 0 0;background:${hot?'var(--acc)':'var(--soft)'}"></div><div style="font:800 10px/1.2 Inter,sans-serif;padding:7px 5px;text-align:center;word-break:break-word">${esc(t)}</div></div>`,[x+36,y+50])}).join('')},
 stamp(d,b,o){const s=Math.min(b.w,b.h,o.K?140:160),x=b.x+(b.w-s)/2,y=b.y+(b.h-s)/2;const K=o.K;
   return A([['pop',0]],`<div class="cs-o cs-orb" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px"><div class="cs-emo" style="font-size:${s*.55}px">${esc(d.emoji)}</div></div>`,[x+s/2,y+s/2])
   +A([['slam',.55]],`<div class="cs-o" style="left:${x-20}px;top:${y+s/2-26}px;width:${s+40}px;text-align:center;transform:rotate(${K?-7:-12}deg)"><span style="display:inline-block;${K?'border:2px solid var(--acc);color:var(--acc);border-radius:999px;padding:4px 16px;font:800 26px Inter,sans-serif;letter-spacing:-.5px;background:var(--stampbg,rgba(0,0,0,.55));box-shadow:0 0 20px var(--glow);text-shadow:0 0 12px var(--glow)':'border:5px solid #d93025;color:#d93025;border-radius:10px;padding:4px 12px;font:900 30px Montserrat,sans-serif;background:rgba(255,255,255,.85)'}">${esc(d.text)}</span></div>`,[x+s/2,y+s/2])},
 quote(d,b,o){const w=Math.min(236,b.w),x=b.x+(b.w-w)/2,y=b.y+b.h/2-70;
   return A([['pop',0]],`<div class="cs-o cs-card" style="left:${x}px;top:${y}px;width:${w}px;padding:18px 16px"><div style="font:${o.K?"italic 400 54px/0.6 'Instrument Serif',Georgia,serif":'900 44px/0.6 Montserrat,sans-serif'};color:var(--acc,#12824a)">“</div><div style="font:${o.K?"italic 400 21px/1.2 'Instrument Serif',Georgia,serif":'800 17px/1.3 Inter,sans-serif'};margin-top:6px">${esc(d.text)}</div>${d.by?`<div style="margin-top:10px;font:600 12px Inter,sans-serif;color:var(--sub)">${esc(d.by)}</div>`:''}</div>`,[x+w/2,y+60])},
 versus(d,b,o){const L=d.left||{},R=d.right||{},w=104,y=b.y+b.h/2-70;
   const box=(q,x,c)=>`<div class="cs-o cs-card" style="left:${x}px;top:${y}px;width:${w}px;height:140px;padding:12px 8px;text-align:center;border-top:${o.K?'2px':'6px'} solid ${c}${o.K&&c!=='var(--sub)'?';box-shadow:0 0 22px var(--glow)':''}"><div class="cs-emo" style="font-size:52px">${esc(q.emoji||'❓')}</div><div style="font:800 13px/1.2 Inter,sans-serif;margin-top:10px">${esc(q.text)}</div></div>`;
   return A([['from',0,-120,0]],box(L,b.x+b.w/2-w-12,o.K?'var(--sub)':'#5b6474'))+A([['from',.15,120,0]],box(R,b.x+b.w/2+12,o.K?'var(--acc)':'#12824a'))+A([['pop',.45]],`<div class="cs-o" style="left:${b.x+b.w/2-20}px;top:${y+48}px;width:40px;height:40px;border-radius:50%;background:${o.K?'var(--acc)':'#151c2b'};color:${o.K?'var(--onacc)':'#fff'};font:900 13px/40px Montserrat;text-align:center;z-index:3${o.K?';box-shadow:0 0 18px var(--glow)':''}">VS</div>`,[b.x+b.w/2,y+68])},
 bigtext(d,b,o){const t=String(d.text||'');const fs=t.length<=4?120:t.length<=8?72:46;
   if(o.K){const f=Math.min(fs,Math.floor(b.w/(Math.max(t.length,1)*0.6)));return `<div class="cs-o" style="left:${b.x}px;top:${b.y+b.h/2-f*.6}px;width:${b.w}px;text-align:center"><span class="cs-big" style="display:inline-block;font:800 ${f}px/1 Inter,sans-serif;letter-spacing:${(-f*.04).toFixed(1)}px;color:var(--acc);text-shadow:0 0 24px var(--glow)">${[...t].map((c,i)=>`<span class="kc" data-kc="${(0.1+i*0.045).toFixed(3)}" style="display:inline-block">${c===' '?'&nbsp;':esc(c)}</span>`).join('')}</span></div>`}
   return A([['drop',0],['wob',0]],`<div class="cs-o" style="left:${b.x}px;top:${b.y+b.h/2-fs*.6}px;width:${b.w}px;text-align:center;font:900 ${fs}px/1 Montserrat,sans-serif;color:var(--acc,#12824a);text-shadow:0 8px 0 rgba(18,130,74,.18)">${esc(t)}</div>`,[b.x+b.w/2,b.y+b.h/2])},
 table(d,b){const cols=(d.cols||[]).slice(0,3),rows=(d.rows||[]).slice(0,5),w=Math.min(220,b.w),x=b.x+(b.w-w)/2,y=b.y+20;
   return A([['rise',0]],`<div class="cs-o cs-card" style="left:${x}px;top:${y}px;width:${w}px;padding:10px;font:600 11px Inter,sans-serif"><div style="display:grid;grid-template-columns:repeat(${Math.max(cols.length,1)},1fr);gap:6px">${cols.map(c=>`<b style="color:var(--acc,#12824a)">${esc(c)}</b>`).join('')}${rows.map(r=>r.slice(0,cols.length||3).map(c=>`<span>${esc(c)}</span>`).join('')).join('')}</div></div>`,[x+w/2,y+120])},
 steps(d,b){const it=(d.items||[]).slice(0,4),n=it.length||1,h=58,y0=b.y+(b.h-n*h)/2,w=Math.min(220,b.w),x=b.x+(b.w-w)/2;
   return it.map((s,i)=>A([['from',.05+i*.25,-160,0]],`<div class="cs-o cs-pill" style="left:${x}px;top:${y0+i*h}px;width:${w}px;height:46px;border-radius:14px"><span style="display:inline-flex;width:24px;height:24px;border-radius:50%;background:var(--acc,#12824a);color:var(--onacc);font:900 12px Montserrat;align-items:center;justify-content:center;flex:none;box-shadow:0 0 10px var(--glow)">${i+1}</span><span class="cs-emo" style="font-size:20px">${esc(s.emoji||'')}</span><span style="white-space:normal;line-height:1.15">${esc(s.text)}</span></div>`,[x+w/2,y0+i*h+23])).join('')}
};
// viewfinder corners (+ REC and a running timecode for clips) around media
function vf(x,y,w,h,rec){const c=(l,t,bw)=>`<div class="cs-vf" style="left:${l}px;top:${t}px;border-width:${bw}"></div>`;
  return A([['vfin',.05]],c(x,y,'1.5px 0 0 1.5px')+c(x+w-16,y,'1.5px 1.5px 0 0')+c(x,y+h-16,'0 0 1.5px 1.5px')+c(x+w-16,y+h-16,'0 1.5px 1.5px 0')
    +(rec?`<div class="cs-rec" style="left:${x+6}px;top:${y+6}px"><span data-blink="1" style="display:inline-block;width:5px;height:5px;border-radius:50%;background:var(--acc);margin-right:3px;vertical-align:0"></span>REC</div><div class="cs-rec" data-tc="1" style="right:${270-x-w+6}px;top:${y+6}px">00:00:00</div>`:''),[x+w/2,y+h/2])}
function build(scene,opts){
  opts=opts||{};const k=KINDS.includes(scene.kind)?scene.kind:'icon';const d=scene.data||{};const br=opts.brand||{};const K=isK(br);
  const p=br.avatar===false?null:pose(scene.pose),side=scene.posePos==='right'?'right':'left';
  const area=p?{x:side==='left'?96:14,y:K?132:118,w:160,h:K?228:240}:{x:20,y:K?140:120,w:230,h:K?250:260};
  if(p&&['table','search','chat','quote','steps','checklist','versus'].includes(k)){area.x=20;area.w=230;area.h=170}
  if(k==='media'&&!p){area.x=18;area.y=K?138:114;area.w=234;area.h=K?240:252}
  const full=k==='media'&&d.fit==='full';
  let h='';
  if(K&&!full&&isDark(br))h+=`<div class="cs-beam" data-beam="1"></div><div class="cs-pool"></div>`;
  h+=`<div class="cs-cam">`+B[k](d,area,{...opts,pose:p,K});
  if(scene.chip)h+=A([['pop',.35]],`<div class="cs-chip" style="right:18px;top:${area.y-6}px">${esc(scene.chip)}</div>`,[230,area.y]);
  if(p){const big=/fullbody|arms-crossed/.test(p),w=big?100:130,x=side==='left'?6:270-w-6,y=big?222:250;
    h+=A([[side==='left'?'left':'right',.08],['float',0]],`<div class="cs-sh" style="left:${x+15}px;top:${y+(big?148:120)}px;width:${w-30}px"></div><img class="cs-av" src="${opts.avBase||'av/'}${p}.png" alt="" style="left:${x}px;top:${y}px;width:${w}px">`,[x+w/2,y+80])}
  h+=`</div>`;
  if(K){h+=kHead(scene.headline);const sd=hash(scene.headline+'|'+k);h+=sparks(sd,4,{x:6,y:22,w:252,h:96},30)+sparks(sd+7,3,{x:14,y:area.y+20,w:242,h:area.h-40})}
  else h+=`<div class="cs-hd">${hl(scene.headline)}</div>`;
  if(opts.captions!==false)h+=`<div class="cs-sb"></div>`;
  const tg=handle(br);if(tg)h+=`<div class="cs-tg">${esc(tg)}</div>`;
  return h}
function handle(br){br=br||{};return br.handle===undefined||br.handle===null?'@yourhandle':String(br.handle).slice(0,40)}
function skin(stage,br){br=br||{};const K=isK(br);stage.classList.toggle('k',K);const D=isDark(br);stage.classList.toggle('lt',K&&!D);
  stage.style.background=br.bg?String(br.bg):'';stage.style.setProperty('--acc',br.accent?String(br.accent):(K&&D?'#d4f24a':'#12824a'))}
function animEl(el,lt,K){const sp=JSON.parse(el.dataset.an);let tr='',op=1,bl=0;
  for(const s of sp){const [a,t0,dx,dy]=s;const p=(lt-t0)/.35;
    if(K){ // modern entrances: short, eased, with a blur that clears
      if(a=='pop'){const q=oq(p/1.05);tr+=` scale(${p<=0?.8:.8+.2*back(cl(p/1.05))})`;op*=cl(p*2.6);bl+=(1-q)*8}
      else if(a=='up'||a=='rise'){const q=oq(p/1.3);tr+=` translateY(${(1-q)*46}px)`;op*=cl(p*2.4);bl+=(1-q)*7}
      else if(a=='left'||a=='right'){const q=oq(p/1.3);tr+=` translateX(${(a=='left'?-1:1)*(1-q)*70}px)`;op*=cl(p*2.4);bl+=(1-q)*6}
      else if(a=='drop'){const q=oq(p/1.2);tr+=` translateY(${-(1-q)*30}px) scale(${.92+.08*q})`;op*=cl(p*2.4);bl+=(1-q)*8}
      else if(a=='from'){const q=p<=0?0:oq(cl(p/1.2));tr+=` translate(${(1-q)*(dx||0)*.5}px,${(1-q)*(dy||0)*.4}px) scale(${.7+.3*q})`;op*=cl(p*3);bl+=(1-q)*6}
      else if(a=='slam'){const q=oq(p/.7);tr+=` scale(${p<=0?1.8:1.8-.8*q})`;op*=cl(p*4);bl+=(1-q)*10}
      else if(a=='vfin'){const q=oq(p/1.1);tr+=` scale(${1.08-.08*q})`;op*=cl(p*2.5)}
      else if(a=='spin'){tr+=` rotate(${lt*40}deg)`}
      else if(a=='float'){tr+=` translateY(${Math.sin(lt*2.6)*2.5}px)`}
      else if(a=='wob'){}
      continue}
    if(a=='pop'){tr+=` scale(${p<=0?0:back(p)})`;op*=cl(p*3)}
    else if(a=='up'){tr+=` translateY(${(1-oc(p/1.2))*330}px)`}
    else if(a=='left'){tr+=` translateX(${-(1-oc(p/1.2))*220}px)`}
    else if(a=='right'){tr+=` translateX(${(1-oc(p/1.2))*220}px)`}
    else if(a=='drop'){tr+=` translateY(${-(1-bounce(p/2))*460}px)`}
    else if(a=='rise'){tr+=` translateY(${(1-oc(p/1.4))*190}px) scale(${.3+.7*oc(p/1.4)})`;op*=cl(p*2.5)}
    else if(a=='from'){const q=p<=0?0:back(cl(p/1.2));tr+=` translate(${(1-q)*(dx||0)}px,${(1-q)*(dy||0)}px) scale(${.3+.7*cl(q)})`;op*=cl(p*3)}
    else if(a=='slam'){const q=cl(p/.8);tr+=` scale(${p<=0?0:3-2*oc(q)})`;op*=cl(p*4)}
    else if(a=='vfin'){op*=cl(p*3)}
    else if(a=='spin'){tr+=` rotate(${lt*60}deg)`}
    else if(a=='float'){tr+=` translateY(${Math.sin(lt*3.2)*3}px)`}
    else if(a=='wob'){tr+=` rotate(${Math.sin(lt*5)*5*Math.max(0,1-lt/1.5)}deg)`}}
  el.style.transform=tr;el.style.opacity=op;el.style.filter=bl>.15?`blur(${bl.toFixed(2)}px)`:''}
// kinetic type at local time lt (ex = exit amount 0..1)
function kAnim(stage,lt,ex){const kh=stage.querySelector('.cs-kh');if(!kh)return;const fxn=kh.dataset.fx;
  stage.querySelectorAll('[data-kw]').forEach(e=>{const p=(lt-(+e.dataset.kw))/.3,q=oq(p);e.style.opacity=cl(p*2.4);e.style.transform=`translateX(${((1-q)*16).toFixed(2)}px)`;const b=(1-q)*6;e.style.filter=b>.15?`blur(${b.toFixed(2)}px)`:''});
  const hero=stage.querySelector('[data-kh]');
  if(hero){const ht=+hero.dataset.kh;
    stage.querySelectorAll('.cs-kh [data-kc]').forEach((e,i)=>{const p=(lt-(+e.dataset.kc))/.36;let tr='',b=0;const q=oq(p);
      if(fxn==='rise'){tr=`translateY(${((1-back(cl(p)))*24).toFixed(2)}px)`;b=(1-q)*5}
      else if(fxn==='sweep'){tr=`translateX(${((1-q)*34).toFixed(2)}px)`;b=(1-q)*9}
      else if(fxn==='slam'){tr=`scale(${(1.7-.7*q).toFixed(3)})`;b=(1-q)*10}
      else {tr=`translateY(${((1-q)*10).toFixed(2)}px) scale(${(1.15-.15*q).toFixed(3)})`;b=(1-q)*7}
      e.style.opacity=cl(p*2.2);e.style.transform=tr;e.style.filter=b>.15?`blur(${b.toFixed(2)}px)`:''});
    stage.querySelectorAll('[data-kg]').forEach(e=>{const g=+e.dataset.kg,p=(lt-ht)/.5;const a=p<=0||p>=1?0:(1-p)*(.42-g*.1);e.style.opacity=a.toFixed(3);e.style.transform=`translateX(${(g*10*(1-oq(p))+g*3).toFixed(1)}px)`;e.style.filter=`blur(${(g*1.5).toFixed(1)}px)`});
    const u=stage.querySelector('[data-ku]');if(u){const p=oq((lt-(+u.dataset.ku))/.4);u.style.width=(p*96).toFixed(1)+'%'}
    const r=stage.querySelector('[data-ring] path');if(r){const p=oc((lt-(+r.parentNode.dataset.ring))/.55);r.style.strokeDashoffset=(1-p).toFixed(3)}
    // a soft glow pulse on the hero after it lands
    const pl=lt-ht-0.4;hero.style.filter=pl>0?`brightness(${(1+.12*Math.sin(pl*4)*Math.exp(-pl*.8)).toFixed(3)})`:''}
  if(ex>0){kh.style.opacity=(1-ex).toFixed(3);kh.style.filter=`blur(${(ex*8).toFixed(2)}px)`;kh.style.transform=`translateX(${(-ex*14).toFixed(1)}px)`}else{kh.style.opacity='';kh.style.filter='';kh.style.transform=''}}
function sparkAnim(stage,lt){stage.querySelectorAll('[data-sp]').forEach(e=>{const t0=+e.dataset.sp,p=(lt-t0)/.3,v=+e.dataset.v;const s=p<=0?0:back(cl(p))*(1+.12*Math.sin(lt*5+t0*9));
  e.style.opacity=cl(p*3)*(0.75+.25*Math.sin(lt*6+t0*13));e.style.transform=`rotate(${(+e.dataset.r)+lt*30*v}deg) scale(${s.toFixed(3)})`})}
// draw scene into stage at local time lt; dur = scene duration (for camera); words = [{w,s}] captions
function frame(stage,scene,lt,o){o=o||{};const K=isK(o.brand);
  if(stage._scene!==scene){skin(stage,o.brand);stage.innerHTML=build(scene,o);stage._scene=scene}
  const cam=stage.querySelector('.cs-cam'),dur=o.dur||2.5;
  cam.style.transform=K?`scale(${1+.035*cl(lt/dur)})`:`scale(${1+.05*cl(lt/dur)})`;
  if(K){const ex=o.dur&&o.dur>1.2?cl((lt-(dur-.2))/.2):0;kAnim(stage,lt,ex);sparkAnim(stage,lt);
    const bm=stage.querySelector('[data-beam]');if(bm)bm.style.opacity=(.88+.08*Math.sin(lt*7)+.04*Math.sin(lt*17)).toFixed(3);
    stage.querySelectorAll('[data-blink]').forEach(e=>e.style.opacity=Math.floor(lt*2)%2?.25:1);
    stage.querySelectorAll('[data-tc]').forEach(e=>{const f=Math.floor(lt*30),s=Math.floor(lt);e.textContent=`00:${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}:${String(f%30).padStart(2,'0')}`.slice(3)})}
  else{const hd=stage.querySelector('.cs-hd'),hp=lt/.22;hd.style.transform=`scale(${hp<=0?0:back(hp)})`;hd.style.opacity=cl(hp*3)}
  stage.querySelectorAll('[data-an]').forEach(e=>animEl(e,lt,K));
  if(K)stage.querySelectorAll('.cs-big [data-kc]').forEach(e=>{const p=(lt-(+e.dataset.kc))/.36,q=oq(p);e.style.opacity=cl(p*2.2);e.style.transform=`translateY(${((1-back(cl(p)))*30).toFixed(2)}px)`;const b=(1-q)*6;e.style.filter=b>.15?`blur(${b.toFixed(2)}px)`:''});
  stage.querySelectorAll('[data-type]').forEach(e=>{const full=e.dataset.type,a=+e.dataset.t0,b=+e.dataset.t1;const n=Math.round(full.length*cl((lt-a)/(b-a)));
    if(e.dataset.fix&&lt>1.25){e.innerHTML=`<span style="color:var(--acc,#12824a)">${esc(e.dataset.fix)}</span>`}else e.textContent=full.slice(0,n)+(n<full.length&&n>0?'▍':'')});
  stage.querySelectorAll('[data-count]').forEach(e=>{const v=+e.dataset.count,q=oc(cl((lt-.1)/1.1));e.textContent=e.dataset.pre+Math.round(v*q).toLocaleString('en-US')+e.dataset.suf});
  stage.querySelectorAll('[data-vf]').forEach(e=>{const s=o.frameSrc&&o.frameSrc(lt);if(s&&e.getAttribute('src')!==s)e.setAttribute('src',s)});
  stage.querySelectorAll('[data-mv]').forEach(e=>{const tg=(+e.dataset.mv||0)+lt;try{if(o.live){if(e.paused){e.currentTime=tg;e.play().catch(()=>{})}}else{if(!e.paused)e.pause();if(Math.abs(e.currentTime-tg)>.1)e.currentTime=tg}}catch(_){}});
  const sb=stage.querySelector('.cs-sb');
  if(sb){const ws=o.words||[];if(!ws.length||lt<ws[0].s-.02)sb.innerHTML='';else{let k=0;ws.forEach((w,j)=>{if(lt>=w.s)k=j});const g=Math.floor(k/3)*3;
    if(K)sb.innerHTML=ws.slice(g,g+3).map((w,j)=>{const p=(lt-w.s)/.18,q=oq(p);if(p<0)return `<span style="opacity:0">${esc(w.w)}</span>`;const b=(1-q)*5;return `<span style="opacity:${cl(p*2.5).toFixed(2)};transform:translateY(${((1-q)*6).toFixed(1)}px);${b>.15?`filter:blur(${b.toFixed(1)}px)`:''}">${g+j==k?`<em>${esc(w.w)}</em>`:esc(w.w)}</span>`}).join('');
    else sb.innerHTML=ws.slice(g,g+3).map((w,j)=>g+j==k?`<em>${esc(w.w)}</em>`:esc(w.w)).join(' ')}}
}
function thumb(stage,th,o){o=o||{};const br=o.brand||{};skin(stage,br);const K=isK(br);const p=br.avatar===false||th.pose==='none'?null:(pose(th.pose)||(th.pose===null&&th.media!=null?null:'jaw-dropped'));const tgt=handle(br);const tm=th.media!=null?((o.media||[])[th.media|0]||null):null;
  const tsrc=tm&&tm.kind!=='audio'?(tm.image||(tm.kind==='image'?tm.url:null)):null;
  const tcss='position:absolute;inset:0;width:100%;height:100%;object-fit:cover'+fx(th);
  const fullBg=tm&&tm.kind!=='audio'&&(th.full||!p);
  if(K){
    stage.innerHTML=(isDark(br)&&!fullBg?`<div class="cs-beam"></div><div class="cs-pool"></div>`:'')
    +(fullBg?`<div class="cs-o" style="left:0;top:0;width:270px;height:480px;overflow:hidden">${tsrc?`<img alt="" src="${esc(tsrc)}" style="${tcss}">`:`<video muted playsinline preload="auto" src="${esc(tm.url)}#t=${Number(th.start)||0.5}" style="${tcss}"></video>`}<div style="position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.8),rgba(0,0,0,.35) 38%,rgba(0,0,0,0) 55%,rgba(0,0,0,.55))"></div></div>`
     :tm&&tm.kind!=='audio'?`<div class="cs-o cs-card" style="left:66px;top:186px;width:186px;height:200px;overflow:hidden;border:1.5px solid rgba(255,255,255,.4);transform:rotate(2deg);box-shadow:0 0 34px var(--glow),0 20px 40px rgba(0,0,0,.6)">${tsrc?`<img alt="" src="${esc(tsrc)}" style="${tcss}">`:`<video muted playsinline preload="auto" src="${esc(tm.url)}#t=${Number(th.start)||0.5}" style="${tcss}"></video>`}</div>`
     :`<div class="cs-o cs-orb" style="left:${p?120:80}px;top:200px;width:110px;height:110px;box-shadow:0 0 34px var(--glow),0 18px 34px rgba(0,0,0,.6)"><div class="cs-emo" style="font-size:62px">${esc(th.emoji||'🤯')}</div></div>`)
    +kHead(th.headline||'',{big:1.25,fx:'slam',top:30})
    +sparks(hash(th.headline||'x'),6,{x:4,y:20,w:256,h:150},26)
    +(p?`<div class="cs-sh" style="left:8px;top:440px;width:140px"></div><img class="cs-av" src="${o.avBase||'av/'}${p}.png" alt="" style="left:-6px;top:300px;width:150px">`:'')
    +(th.sticker?`<div class="cs-o" style="left:${p?140:16}px;top:${p?398:404}px;max-width:118px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.22);color:var(--ink);border-radius:14px;padding:8px 11px;font:700 13px/1.2 Inter,sans-serif;transform:rotate(-3deg);backdrop-filter:blur(6px)">${hl(th.sticker).replace(/<em>/g,'<em style="font:italic 400 17px/1 \'Instrument Serif\',Georgia,serif;color:var(--acc)">')}</div>`:'')
    +(tgt?`<div class="cs-tg" style="left:auto;right:12px;bottom:12px;transform:none">${esc(tgt)}</div>`:'');
    stage._scene=null;stage.querySelectorAll('[data-kw],[data-kc]').forEach(e=>{e.style.opacity=1});stage.querySelectorAll('[data-kg]').forEach(e=>e.remove());
    stage.querySelectorAll('[data-sp]').forEach(e=>{e.style.opacity=.9;e.style.transform=`rotate(${e.dataset.r}deg)`});
    const u=stage.querySelector('[data-ku]');if(u)u.style.width='96%';const r=stage.querySelector('[data-ring] path');if(r)r.style.strokeDashoffset=0;return}
  stage.innerHTML=(fullBg?`<div class="cs-o" style="left:0;top:0;width:270px;height:480px;overflow:hidden">${tsrc?`<img alt="" src="${esc(tsrc)}" style="${tcss}">`:`<video muted playsinline preload="auto" src="${esc(tm.url)}#t=${Number(th.start)||0.5}" style="${tcss}"></video>`}<div style="position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.3),rgba(0,0,0,0) 35%,rgba(0,0,0,0) 65%,rgba(0,0,0,.35))"></div></div>`
  :tm&&tm.kind!=='audio'?`<div class="cs-o cs-card" style="left:60px;top:132px;width:196px;height:220px;overflow:hidden;border:4px solid #fff;transform:rotate(2deg);box-shadow:0 0 30px rgba(53,194,122,.55)">${tsrc?`<img alt="" src="${esc(tsrc)}" style="${tcss}">`:`<video muted playsinline preload="auto" src="${esc(tm.url)}#t=${Number(th.start)||0.5}" style="${tcss}"></video>`}</div>`
  :`<div class="cs-o cs-orb" style="left:70px;top:150px;width:170px;height:170px;box-shadow:0 0 30px rgba(53,194,122,.55)"><div class="cs-emo" style="font-size:96px">${esc(th.emoji||'🤯')}</div></div>`)+`
  <div class="cs-hd" style="left:16px;top:40px;max-width:none;width:214px;font-size:27px;padding:10px 12px;transform:rotate(-2deg)">${hl(th.headline||'')}</div>
  ${p?`<div class="cs-sh" style="left:8px;top:438px;width:140px"></div><img class="cs-av" src="${o.avBase||'av/'}${p}.png" alt="" style="left:-6px;top:300px;width:150px">`:''}
  ${th.sticker?`<div class="cs-o" style="left:${p?146:16}px;top:${p?350:370}px;width:112px;background:#151c2b;color:#fff;border-radius:14px;padding:10px 12px;font:900 15px/1.15 Montserrat,sans-serif;transform:rotate(3deg)">${hl(th.sticker).replace(/<em>/g,'<em style="font-style:normal;color:#35c27a">')}</div>`:''}
  ${tgt?`<div class="cs-tg" style="bottom:14px;left:auto;right:14px">${esc(tgt)}</div>`:''}`;stage._scene=null}
window.CSTG={POSES,KINDS,css,build,frame,thumb,handle};
})();
