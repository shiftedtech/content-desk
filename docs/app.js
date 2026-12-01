/* Content Desk page: cycles the storyboard scenes in the hero phone and handles the pause button. */
(function(){
  var scenes=[].slice.call(document.querySelectorAll('#screen .sc'));
  var prog=document.getElementById('prog');
  var btn=document.getElementById('pauseBtn');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var paused=reduce, i=0, t=0, DUR=2600, last=null;
  function show(n){scenes.forEach(function(s,k){s.classList.toggle('on',k===n)})}
  function tick(ts){
    if(last===null) last=ts;
    var dt=ts-last; last=ts;
    if(!paused){
      t+=dt;
      if(t>=DUR){t=0;i=(i+1)%scenes.length;show(i)}
      if(prog) prog.style.width=((i+t/DUR)/scenes.length*100).toFixed(2)+'%';
    }
    requestAnimationFrame(tick);
  }
  function setPaused(p){
    paused=p;
    document.documentElement.classList.toggle('paused',p);
    if(btn){btn.setAttribute('aria-pressed',p?'true':'false');btn.textContent=p?'Play animations':'Pause animations'}
  }
  if(btn) btn.addEventListener('click',function(){setPaused(!paused)});
  show(0);
  if(reduce) setPaused(true);
  requestAnimationFrame(tick);
})();
