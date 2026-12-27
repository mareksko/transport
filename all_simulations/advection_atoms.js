(function(){
  'use strict';
  const ns='http://www.w3.org/2000/svg';
  const $=id=>document.getElementById(id);
  const N=96,R=5.55,D=2*R,W=584,TOP=130+R,BOTTOM=236-R,PERIOD=W+2*R,TAU=.175;
  let drift=80,thermal=20,seed=43718,particles=[],last=null,running=false,started=false;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed+.5)/4294967296;}
  function direction(p){
    const th=2*Math.PI*rand();
    p.ux=Math.cos(th);p.uy=Math.sin(th);
    p.turn=0;chooseTurn(p);
  }
  // A continuously varying angular velocity replaces sudden random changes of direction.
  function chooseTurn(p){
    p.targetTurn=12*(2*rand()-1);
    p.scatter=-TAU*Math.log(rand());
  }
  function steer(p,dt){
    p.scatter-=dt;if(p.scatter<=0)chooseTurn(p);
    p.turn+=(p.targetTurn-p.turn)*(1-Math.exp(-dt/.12));
    const a=p.turn*dt,c=Math.cos(a),s=Math.sin(a),u=p.ux,v=p.uy;
    p.ux=c*u-s*v;p.uy=s*u+c*v;
  }
  function readControls(){
    drift=Number($('drift').value);thermal=Number($('thermal').value);
    $('drift-value').textContent=drift;$('thermal-value').textContent=thermal;
    // The entire arrow length is proportional to average drift velocity.
    const length=2.4*drift, x=292-length/2, end=x+length, y=49;
    const head=Math.min(28,length*.45), half=Math.min(15,length*.5), shaft=Math.min(6,half*.65);
    const arrow=$('drift-arrow');
    arrow.setAttribute('visibility',drift>0?'visible':'hidden');
    arrow.setAttribute('d',`M${x} ${y-shaft} H${end-head} V${y-half} L${end} ${y} L${end-head} ${y+half} V${y+shaft} H${x} Z`);
  }
  function dxPeriodic(dx){return dx-Math.round(dx/PERIOD)*PERIOD;}
  function wrap(p){
    if(p.x>W+R)p.x-=PERIOD;
    if(p.x<-R)p.x+=PERIOD;
  }
  function wall(p){
    if(p.y<TOP){p.y=TOP;if(p.uy<0)p.uy=-p.uy;}
    if(p.y>BOTTOM){p.y=BOTTOM;if(p.uy>0)p.uy=-p.uy;}
    wrap(p);
  }
  function reset(){
    seed=43718;last=null;running=false;started=false;$('pause').textContent='Start';readControls();
    $('atoms').replaceChildren();particles=[];
    for(let i=0;i<N;i++){
      const el=document.createElementNS(ns,'circle');
      el.setAttribute('r',R);el.setAttribute('fill','#222');$('atoms').appendChild(el);
      let p;
      // Rejection sampling avoids any initial overlap.
      do{
        p={x:W*rand(),y:TOP+(BOTTOM-TOP)*rand(),el};
      }while(particles.some(q=>Math.hypot(dxPeriodic(p.x-q.x),p.y-q.y)<D+.1));
      direction(p);particles.push(p);
    }
    draw();
  }
  function collisions(){
    // Equal-mass elastic hard-disc collisions: exchange normal velocity components.
    // Iterative positional correction resolves simultaneous contacts near the walls.
    for(let pass=0;pass<10;pass++){
      let hit=false;
      for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){
        const a=particles[i],b=particles[j];
        let dx=dxPeriodic(b.x-a.x),dy=b.y-a.y;
        const d2=dx*dx+dy*dy;
        if(d2>=D*D)continue;
        let d=Math.sqrt(d2),nx=d>1e-9?dx/d:1,ny=d>1e-9?dy/d:0;
        const correction=(D-d+.002)/2;
        a.x-=correction*nx;a.y-=correction*ny;
        b.x+=correction*nx;b.y+=correction*ny;
        const rel=(b.ux-a.ux)*nx+(b.uy-a.uy)*ny;
        if(rel<0){
          a.ux+=rel*nx;a.uy+=rel*ny;
          b.ux-=rel*nx;b.uy-=rel*ny;
        }
        wall(a);wall(b);hit=true;
      }
      if(!hit)break;
    }
  }
  function advance(dt){
    for(const p of particles){
      steer(p,dt);
      p.x+=(drift+thermal*p.ux)*dt;p.y+=thermal*p.uy*dt;
      if(p.y<TOP){p.y=2*TOP-p.y;p.uy=Math.abs(p.uy);}
      if(p.y>BOTTOM){p.y=2*BOTTOM-p.y;p.uy=-Math.abs(p.uy);}
      wall(p);
    }
    collisions();
  }
  function draw(){for(const p of particles){p.el.setAttribute('cx',p.x.toFixed(2));p.el.setAttribute('cy',p.y.toFixed(2));}}
  $('drift').oninput=readControls;$('thermal').oninput=readControls;
  $('pause').onclick=()=>{running=!running;last=null;if(running)started=true;$('pause').textContent=running?'Pause':started?'Resume':'Start';};
  $('reset').onclick=reset;
  function frame(t){
    if(last!==null&&running){
      let dt=Math.min(.06,(t-last)/1000);
      // Small substeps keep contacts resolved even at the highest selected speed.
      while(dt>1e-9){let s=Math.min(.005,dt);advance(s);dt-=s;}draw();
    }
    last=t;requestAnimationFrame(frame);
  }
  reset();requestAnimationFrame(frame);
})();
