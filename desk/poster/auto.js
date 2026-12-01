/* Poster Alive auto scenes: builds the whole reel from a PLAN object (no hand-written animation).
   The same file runs in the desk's live preview (window.PREVIEW = true, pieces load from their asset urls)
   and in the agent's build (scenes.js = "const PLAN=...;" + this file, pieces load from p/<name>.png).
   PLAN = {bg, accent, capBg, navy, watermark, host, decor:[{piece,x,y,s,a}],
           pieces:{name:{x,y,w,h,url}}, poster:{url},
           scenes:[{name, kind:'poster'?, glow:{x,y,w,h}?, lines:[{say,cap}],
                    items:[{piece|text, color, size, line, word, delay, x, y, s, enter, box:'dark'|'glass'|null, host, wipe}]}]}
   enter: drop | slam | left | right | rise | spin | pop | zoom | fade | wipe */
const ENTERS=['drop','slam','left','right','rise','spin','pop','zoom','fade','wipe'];
function pimg(name,b,z,parent){const o=img(name,b,z,parent);const p=PLAN.pieces[name];if(window.PREVIEW&&p&&p.url)o.e.src=p.url;return o}
function buildScenes(){
  const P=PLAN,AC=P.accent||'#ffcf33';
  stage.style.background=P.bg||'radial-gradient(ellipse at 50% 35%,#5a1a7e 0%,#2a0b52 45%,#12062e 100%)';
  stage.style.setProperty('--cap-bg',P.capBg||'#2a0b52');stage.style.setProperty('--cap-hi',AC);stage.style.setProperty('--navy',P.navy||'#181314');
  const SC=P.scenes.map(s=>S[s.name]);const last=SC[SC.length-1];const finalIdx=P.scenes.findIndex(s=>s.kind==='poster');const END=finalIdx>=0?SC[finalIdx].t0:last.t0+last.d;
  // global line index of each scene's first line
  let li=0;const L0=P.scenes.map(s=>{const k=li;li+=(s.lines||[]).length;return k});
  // ---------- background ----------
  (P.decor||[]).forEach((d,i)=>{if(!M[d.piece])return;const o=pimg(d.piece,d.s||3,0);add(o,T=>T>=END?null:{x:d.x+Math.sin(T*.3+i)*10,y:d.y+Math.sin(T*.4+i)*8,s:d.s||3,a:d.a==null?.33:d.a})});
  if(M.bubble)floaters(16);
  if(M.star)[[110,300],[980,420],[80,1150],[1000,1250],[540,230],[300,1350],[800,1360]].forEach((p,i)=>{const o=img('star',4,1);add(o,T=>{const k=Math.max(0,Math.sin(T*2.2+i*1.7));return {x:p[0],y:p[1],s:(1+rnd(i)*1.4)*k,r:T*25+i*30,a:k}})});
  if(P.watermark){const wm=box(440,58,'',60);wm.e.style.cssText+=';font:800 30px/58px Montserrat;color:#fff;text-align:center;background:rgba(0,0,0,.35);border-radius:29px';wm.e.textContent=P.watermark;add(wm,T=>({x:830,y:120,s:1,a:.82}))}
  // ---------- scenes ----------
  P.scenes.forEach((sc,si)=>{const S0=SC[si],next=SC[si+1],tEnd=next?next.t0:S0.t0+S0.d,xOut=tEnd-.3;
    if(sc.kind==='poster'){posterScene(sc,S0);return}
    (sc.items||[]).forEach((it,k)=>{
      const ln=L[L0[si]+Math.min(it.line||0,(sc.lines||[1]).length-1)]||{s:S0.t0+.3,d:1,words:[]};const w=ln.words[Math.min(it.word||0,Math.max(0,ln.words.length-1))];
      const t0=(w?w.s:ln.s)+(it.delay||0)-.05,en=it.enter||'pop',sz=it.s||2.5;
      let o,W,H;
      if(it.text!=null){const fs=it.size||110;o=box(1000,fs*1.3,'',20+k);o.e.style.cssText+=`;font:900 ${fs}px/${fs*1.3}px Montserrat;color:${it.color||AC};text-align:center;text-shadow:0 8px 0 rgba(0,0,0,.45),0 0 40px rgba(255,180,0,.35);letter-spacing:-2px;white-space:nowrap`;o.e.textContent=it.text;W=1000;H=fs*1.3;o.b=1}
      else{if(!M[it.piece])return;const m=M[it.piece];
        if(it.box){W=m.w*sz+80;H=m.h*sz+40;o=box(W,H,it.box==='dark'?'navy':'',20+k);o.b=1;
          if(it.box==='dark')o.e.style.borderColor=AC;else o.e.style.cssText+=`;background:rgba(18,6,46,.8);border:4px solid ${AC};border-radius:${H/2}px;box-shadow:0 0 30px rgba(255,190,40,.3)`;
          const im=pimg(it.piece,sz,1,o);put(im,{x:W/2,y:H/2,s:sz});if(en==='wipe')o.wipeEl=im.e}
        else{o=pimg(it.piece,sz*1.1,20+k);W=m.w*sz;H=m.h*sz;o.wipeEl=o.e}}
      const base=it.text!=null||it.box?1:sz;const dir=k%2?1:-1;
      const exitDir=it.exit||['left','right','up','right','left','up'][k%6];
      // the host leaves its scene for the corner and stays until the final poster
      if(it.host){const HX=150,HY=300,hs=Math.min(sz,180/(M[it.piece]?M[it.piece].w:100));
        add(o,T=>{if(T<t0)return null;if(T>=END-.3){const p=tw(T,END-.3,.3);return {x:HX,y:HY-500*ic(p),s:hs,a:1-p}}
          if(T<xOut){const f=enterF(en,T,t0,it,sz,dir);return f&&{...f,y:f.y+Math.sin(T*3)*6}}
          const p=io(tw(T,xOut,.55));let nod=0;L.forEach(l=>{const q=T-l.s;if(q>0&&q<.5)nod=Math.sin(q/.5*Math.PI)*8});
          return {x:lerp(it.x,HX,p),y:lerp(it.y,HY,p)+Math.sin(T*2.6)*6,s:lerp(sz,hs,p),r:-nod,a:1}});
        fx(en,t0,it);return}
      add(o,T=>{if(T<t0||T>tEnd+.05)return null;const f=enterF(en,T,t0,it,base,dir);if(!f)return null;
        if(en==='wipe'&&o.wipeEl){const ws=ln.words.slice(it.word||0);let n=0;ws.forEach(x=>{if(T>=x.s)n++});o.wipeEl.style.clipPath=`inset(0 ${(1-Math.max(.04,n/Math.max(1,ws.length)))*100}% 0 0)`}
        const ex=ic(tw(T,xOut+k*.03,.3));f.y+=Math.sin(T*2.2+k)*5;
        if(exitDir==='left')f.x-=1400*ex;else if(exitDir==='right')f.x+=1400*ex;else if(exitDir==='up')f.y-=1600*ex;else f.y+=1600*ex;return f});
      fx(en,t0,it)})});
  function enterF(en,T,t0,it,b,dir){const p=tw(T,t0,en==='drop'?.7:en==='spin'?.8:.5),x=it.x,y=it.y;
    const wob=(d)=>{const q=T-t0-d;return q>0?1+.04*Math.exp(-q*8)*Math.sin(q*32):1};
    switch(en){
      case 'drop':return {x,y:lerp(-300,y,bounce(p)),s:b,r:Math.sin(T*2)*1.5,a:1};
      case 'slam':{const q=tw(T,t0,.3);return {x,y,s:lerp(b*2.4,b,oc(q))*wob(.3),r:lerp(-8,0,oc(q)),a:cl(q*4)}}
      case 'left':return {x:lerp(-700,x,back(p)),y,s:b,a:1};
      case 'right':return {x:lerp(1780,x,back(p)),y,s:b,a:1};
      case 'rise':return {x,y:lerp(2300,y,back(p)),s:b,a:1};
      case 'spin':return {x,y,s:b*cl(elastic(p),0,1.3),r:(1-elastic(p))*-25,a:cl(p*6)};
      case 'zoom':return {x,y,s:lerp(.05,b,oc(p)),r:0,a:cl(p*3)};
      case 'fade':return {x,y:y+30*(1-oc(p)),s:b,a:oc(p)};
      case 'wipe':return {x,y,s:b*(1+.02*Math.sin(T*6)),a:1};
      default:return {x,y,s:b*pop(T,t0,.45),r:0,a:1}}}
  function fx(en,t0,it){const x=it.x,y=it.y;
    if(en==='drop'){sfx(t0,'whoosh',.4);sfx(t0+.55,'thud',.55);shake(t0+.55,10)}
    else if(en==='slam'){sfx(t0,'whoosh',.45);sfx(t0+.25,'thud',.75);shake(t0+.25,18);if(M.bubble)burst(t0+.25,x,y,12,560)}
    else if(en==='left'||en==='right'||en==='rise'){sfx(t0,'whoosh',.4);sfx(t0+.35,'pop',.25,620)}
    else if(en==='spin'){sfx(t0,'whoosh',.4);sfx(t0+.4,'pop',.3,760)}
    else if(en==='zoom'){sfx(t0,'whoosh_long',.45)}
    else if(en==='pop'){sfx(t0+.1,'pop',.32,700)}
    else if(en==='wipe'){sfx(t0,'ring',.2)}}
  function posterScene(sc,S0){const z0=S0.t0+.05,pm=M.poster,K=Math.min(900/pm.w,1180/pm.h);const pw=pm.w*K,phh=pm.h*K;shake(z0+.45,16);
    const pp=box(pw,phh,'',40);pp.e.style.cssText+=`;border-radius:36px;overflow:hidden;box-shadow:0 0 70px rgba(255,190,40,.5);border:8px solid ${AC};box-sizing:content-box`;
    const pim=document.createElement('img');pim.src=window.PREVIEW&&P.poster&&P.poster.url?P.poster.url:'p/poster.jpg';pim.style.cssText=`position:absolute;left:0;top:0;width:${pw}px;height:${phh}px`;pp.e.appendChild(pim);
    if(sc.glow){const g=sc.glow,gl=box(g.w*K,g.h*K,'',2,pp);gl.e.style.cssText+=';border-radius:20px;border:6px solid #ffe14d;box-sizing:border-box';
      add(gl,T=>{const q=T-z0-1.1;if(q<0)return null;const k=Math.abs(Math.sin(q*3.4));gl.e.style.boxShadow=`0 0 ${20+40*k}px rgba(255,225,77,${.5+.5*k})`;return {x:(g.x-pm.x+g.w/2)*K,y:(g.y-pm.y+g.h/2)*K,s:1+.015*k,a:cl(q*4)}})}
    const sh=box(pw,phh,'',3,pp);sh.e.style.cssText+=';background:linear-gradient(110deg,rgba(255,255,255,0) 42%,rgba(255,255,255,.55) 50%,rgba(255,255,255,0) 58%);background-size:300% 100%;background-repeat:no-repeat';
    add(sh,T=>{const p=tw(T,z0+.6,1.0);if(T<z0+.6||p>=1)return null;sweep(sh,p);return {x:pw/2,y:phh/2,s:1,a:1}});
    add(pp,T=>{if(T<z0)return null;const p=tw(T,z0,.6);return {x:540,y:830+Math.sin(T*1.7)*6,s:lerp(.12,1,back(p)),r:lerp(-12,0,oc(p))+Math.sin(T*1.2)*.5,a:cl(p*5)}});
    if(M.bubble)burst(z0+.4,540,830,18,820);
    sfx(z0,'whoosh_long',.7);sfx(z0+.45,'thud',.8);sfx(z0+.5,'ding',.7);sfx(z0+.62,'ding',.5,1975.5)}
}
/* Preview timeline: an estimate of the narration timing (the real build measures the voice). Same shape as tl.json. */
function estimateTL(plan){let t=0;const scenes=[],lines=[];const n=plan.scenes.length;
  plan.scenes.forEach((s,si)=>{const t0=t;t+=s.lead!=null?s.lead:(si?.4:.5);
    (s.lines||[]).forEach((l,k)=>{if(k)t+=.26;const say=String(l.say||'').trim(),cap=String(l.cap||l.say||'').trim();const nw=Math.max(1,say.split(/\s+/).length);const d=nw*.38+.3;
      const ws=cap.split(/\s+/).filter(Boolean),wt=ws.map(w=>w.length+1+(/[.?!,]$/.test(w)?2:0)),tot=wt.reduce((a,b)=>a+b,0)||1;let pos=.04;
      const words=ws.map((w,j)=>{const dd=wt[j]/tot*Math.max(d-.15,.3);const o={w,s:+(t+pos).toFixed(3),e:+(t+pos+dd).toFixed(3)};pos+=dd;return o});
      lines.push({scene:s.name,cap,s:+t.toFixed(3),d:+d.toFixed(3),words});t+=d});
    t+=s.tail!=null?s.tail:(si===n-1?2.3:.5);scenes.push({name:s.name,t0:+t0.toFixed(3),d:+(t-t0).toFixed(3)})});
  return {sr:24000,scenes,lines,total:+t.toFixed(3)}}
