(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const ns = 'http://www.w3.org/2000/svg';
  const L = 536, H = 214 / L, X = 52, Y = 58;
  const EPS = 1e-9;
  let particles = [], running = true, last = null;
  let delta, mfp, speed, count, hot, cold;
  let time = 0, numberNet = 0, energyNet = 0;
  let rng = 123456789;
  function random() {
    rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
    return (rng + .5) / 4294967296;
  }
  function element(tag, attrs, parent) {
    const e = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) e.setAttribute(key, value);
    parent.appendChild(e);
    return e;
  }
  function freePath() { return -mfp * Math.log(random()); }
  function scatter(p) {
    const a = 2 * Math.PI * random();
    p.ux = Math.cos(a); p.uy = Math.sin(a);
    p.free = freePath();
  }
  function emit(p, fromHot) {
    // Diffuse thermal reservoir: cosine-law directions in 2D.
    p.uy = 2 * random() - 1;
    p.ux = (fromHot ? 1 : -1) * Math.sqrt(1 - p.uy * p.uy);
    p.energy = fromHot ? hot : cold;
    p.free = freePath();
  }
  function color(e) {
    const neutral = [155,155,155], low = [69,130,190], high = [211,77,56];
    const c = e >= 1 ? high : low;
    const a = Math.min(1, Math.abs(e - 1) / .9);
    return 'rgb(' + c.map((v,i)=>Math.round(neutral[i] + a*(v-neutral[i]))).join(',') + ')';
  }
  function updateControls() {
    delta = Number($('delta').value); mfp = Number($('mfp').value);
    speed = Number($('speed').value); count = Number($('count').value);
    hot = 1 + delta / 2; cold = 1 - delta / 2;
    $('delta-value').textContent = delta.toFixed(2);
    $('mfp-value').textContent = mfp.toFixed(2);
    $('speed-value').textContent = speed.toFixed(2);
    $('count-value').textContent = count;
    $('hot-temp').textContent = 'T = ' + hot.toFixed(2);
    $('cold-temp').textContent = 'T = ' + cold.toFixed(2);
    $('hot-wall').setAttribute('fill',color(hot));
    $('cold-wall').setAttribute('fill',color(cold));
  }
  function reset() {
    rng = 123456789;
    updateControls();
    time = 0; numberNet = 0; energyNet = 0; last = null;
    const layer = $('carriers');
    layer.replaceChildren();
    particles = [];
    for(let i=0;i<count;i++){
      const x = random(), y = H * random();
      // Start from an approximately linear mixture of the two reservoir energies.
      const p = {x,y,energy:random()<1-x?hot:cold};
      scatter(p);
      const g=element('g',{},layer);
      p.dot=element('circle',{stroke:'#333','stroke-width':.7},g);
      p.dir=element('path',{stroke:'#444','stroke-width':1.15,fill:'none','stroke-linecap':'round'},g);
      particles.push(p);
    }
    draw();
  }
  function move(p, distance) {
    while (distance > EPS) {
      const dx = p.ux > EPS ? (1-p.x)/p.ux : p.ux < -EPS ? -p.x/p.ux : Infinity;
      const dy = p.uy > EPS ? (H-p.y)/p.uy : p.uy < -EPS ? -p.y/p.uy : Infinity;
      const d = Math.max(0, Math.min(distance, dx, dy, p.free));
      const prevX = p.x;
      p.x = Math.max(0, Math.min(1, p.x + p.ux*d));
      p.y = Math.max(0, Math.min(H, p.y + p.uy*d));
      if (prevX < .5 && p.x >= .5) { numberNet++; energyNet += p.energy; }
      if (prevX >= .5 && p.x < .5) { numberNet--; energyNet -= p.energy; }
      distance -= d;
      p.free -= d;
      if(dx <= d + EPS) {
        const fromHot = p.ux < 0;
        p.x = fromHot ? 0 : 1;
        emit(p,fromHot);
      } else if(dy <= d + EPS) {
        p.y = p.uy < 0 ? 0 : H;
        p.uy *= -1; // reflective transverse boundary
      } else if(p.free <= EPS) {
        scatter(p); // elastic scattering: unchanged carrier energy
      } else { break; }
    }
  }
  function advance(dt) {
    for(const p of particles) move(p,speed*dt);
    time += dt;
  }
  function signed(n) { return (n > 0 ? '+' : '') + n.toFixed(1); }
  function draw() {
    for(const p of particles) {
      const cx=X+L*p.x, cy=Y+L*p.y;
      const r=3.4+2.4*Math.sqrt(p.energy);
      p.dot.setAttribute('cx',cx);p.dot.setAttribute('cy',cy);
      p.dot.setAttribute('r',r);p.dot.setAttribute('fill',color(p.energy));
      const x1=cx+(r+1)*p.ux,y1=cy+(r+1)*p.uy;
      const x2=cx+(r+7)*p.ux,y2=cy+(r+7)*p.uy;
      p.dir.setAttribute('d',`M${x1} ${y1} L${x2} ${y2} l${-3*p.ux+2*p.uy} ${-3*p.uy-2*p.ux} M${x2} ${y2} l${-3*p.ux-2*p.uy} ${-3*p.uy+2*p.ux}`);
    }
    const enough = time >= 1;
    const n = enough ? numberNet/time : 0, e = enough ? energyNet/time : 0;
    $('number-flux').textContent = enough ? signed(n)+' carriers/s' : '—';
    $('energy-flux').textContent = enough ? signed(e)+' energy/s' : '—';
    const arrow=$('flux-arrow');
    const magnitude=Math.min(75,Math.abs(e)*3);
    arrow.setAttribute('visibility',enough&&magnitude>3?'visible':'hidden');
    arrow.setAttribute('d',`M${320-Math.sign(e)*magnitude/2} 324 H${320+Math.sign(e)*magnitude/2}`);
    $('average-time').textContent = 'Averaging time: '+time.toFixed(1)+' s';
  }
  $('pause').onclick=()=>{running=!running;last=null;$('pause').textContent=running?'Pause':'Resume';};
  $('reset').onclick=reset;
  for(const id of ['delta','mfp','speed','count']) $(id).oninput=reset;
  function tick(ts) {
    if(last!==null&&running) {
      const dt=Math.min(.05,(ts-last)/1000);
      advance(dt);draw();
    }
    last=ts;
    requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
})();
