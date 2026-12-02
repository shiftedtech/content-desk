/* Content Desk page: plays the storyboard strip in the desk drawing, copy buttons, pause. */
(function(){
  var frames=[].slice.call(document.querySelectorAll('#strip i'));
  var btn=document.getElementById('pauseBtn');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var paused=reduce, k=0;
  function step(){
    if(paused) return;
    frames.forEach(function(f,i){f.classList.toggle('on',i===k)});
    k=(k+1)%frames.length;
  }
  setInterval(step,700); step();
  function setPaused(p){
    paused=p;
    document.documentElement.classList.toggle('paused',p);
    if(btn){btn.setAttribute('aria-pressed',p?'true':'false');btn.textContent=p?'Play':'Pause'}
  }
  if(btn) btn.addEventListener('click',function(){setPaused(!paused)});
  if(reduce) setPaused(true);

  [].forEach.call(document.querySelectorAll('.copy'),function(b){
    b.addEventListener('click',function(){
      var el=document.getElementById(b.getAttribute('data-copy'));
      var text=el?el.textContent:'';
      function ok(){b.textContent='Copied ✓';b.classList.add('done');setTimeout(function(){b.textContent='Copy prompt';b.classList.remove('done')},1800)}
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(ok,fallback)}else fallback();
      function fallback(){var t=document.createElement('textarea');t.value=text;document.body.appendChild(t);t.select();try{document.execCommand('copy');ok()}catch(e){}document.body.removeChild(t)}
    });
  });
})();
