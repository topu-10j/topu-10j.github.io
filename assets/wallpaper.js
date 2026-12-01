(() => {
  const root = document.body;
  const canvas = document.getElementById('wallpaper');
  const buttons = document.querySelectorAll('[data-mode]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const color = '94,226,219', gold = '122,151,255';
  let frame = 0, last = 0, elapsed = 0;
  let width = 0, height = 0, points = [];
  const pointer = { x: 0, y: 0, active: false };
  const context = canvas.getContext('2d');

  function theme(mode, remember) {
    root.dataset.theme = mode;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
    document.querySelector('meta[name="theme-color"]').content = mode === 'light' ? '#ffffff' : '#0a0f1c';
    if (remember) {
      try { localStorage.setItem('topu-theme', mode); } catch {}
    }
    if (context && width) schedule();
  }
  buttons.forEach(button => button.addEventListener('click', () => theme(button.dataset.mode, true)));
  theme(root.dataset.theme === 'dark' ? 'dark' : 'light', false);
  if (!context) return;

  function resize() {
    width = innerWidth; height = innerHeight;
    const ratio = Math.min(devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(100, Math.max(22, Math.round(width * height / 13000)));
    points = Array.from({length:count}, () => ({
      x: Math.random() * width, y: Math.random() * height, depth: .4 + Math.random() * .8,
      phase: Math.random() * Math.PI * 2, warm: Math.random() < .08
    }));
    paint();
  }
  function line(a,b,opacity,tint) {
    context.strokeStyle = 'rgba(' + tint + ',' + opacity + ')';
    context.beginPath(); context.moveTo(a.x,a.y); context.lineTo(b.x,b.y); context.stroke();
  }
  function paint() {
    context.clearRect(0,0,width,height);
    if (root.dataset.theme === 'light') return;
    const range = width < 640 ? 114 : 162;
    const nodes = points.map(p => {
      const margin = 36;
      const span = width + 2 * margin;
      const drift = elapsed * Math.cos(p.phase) * 10 * p.depth;
      let x = ((p.x + margin + drift) % span + span) % span - margin;
      let y = p.y + Math.sin(elapsed * .26 + p.phase) * 31 * p.depth;
      let pull = 0;
      if (pointer.active && !reduced.matches) {
        const dx = pointer.x - x, dy = pointer.y - y;
        pull = Math.max(0,1 - Math.hypot(dx,dy)/215);
        x += dx * pull * .27 + (pointer.x/width - .5)*12*p.depth;
        y += dy * pull * .27 + (pointer.y/height - .5)*12*p.depth;
      }
      return {x,y,pull,warm:p.warm,depth:p.depth};
    });
    for (let i=0;i<nodes.length;i++) {
      const a=nodes[i], tint=a.warm ? gold : color;
      for (let j=i+1;j<nodes.length;j++) {
        const b=nodes[j], d=Math.hypot(a.x-b.x,a.y-b.y);
        if(d<range) line(a,b,(1-d/range)*(.29+.48*a.pull),tint);
      }
      if(a.pull>.46) line(a,pointer,a.pull*.46,tint);
      const r=1+a.depth+a.pull*2;
      const glow=context.createRadialGradient(a.x,a.y,0,a.x,a.y,r*5);
      glow.addColorStop(0,'rgba('+tint+',.32)'); glow.addColorStop(1,'rgba('+tint+',0)');
      context.fillStyle=glow;context.fillRect(a.x-r*5,a.y-r*5,r*10,r*10);
      context.fillStyle='rgba('+tint+','+(.55+a.pull*.4)+')';
      context.beginPath();context.arc(a.x,a.y,r,0,Math.PI*2);context.fill();
    }
  }
  function tick(now) {
    if(now-last>32) {elapsed+=Math.min((now-last)/1000,.1);last=now;paint();}
    frame=requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame);last=performance.now();
    if(root.dataset.theme !== 'light' && !document.hidden && !reduced.matches) frame=requestAnimationFrame(tick);
    else paint();
  }
  function track(e) {pointer.x=e.clientX;pointer.y=e.clientY;pointer.active=true;}
  window.addEventListener('pointermove',track,{passive:true});
  window.addEventListener('pointerdown',track,{passive:true});
  window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')pointer.active=false;});
  window.addEventListener('pointercancel',()=>{pointer.active=false;});
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)pointer.active=false;});
  window.addEventListener('blur',()=>{pointer.active=false;});
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',schedule);
  resize();schedule();
})();
