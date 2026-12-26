'use strict';
const ns='http://www.w3.org/2000/svg', $=id=>document.getElementById(id);
const particles=[];
let rng=50927;
function random(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;}
let speed=1,running=true,time=0,last=null;
function svg(tag,attrs,parent){const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);parent.appendChild(el);return el;}
function warmAt(x,y){
  // The red plume broadens toward the heater.
  const d=Math.abs(x-768), width=140+105*Math.max(0,(y-530)/300);
  const f=Math.max(0,Math.min(1,1-d/width));
  return f*f*(3-2*f);
}
for(const side of [-1,1]){
  for(let j=0;j<100;j++){
    const r=(j+random())/100;
    const inner=15+165*r+random()*12,outer=465-220*Math.pow(r,1.45)-random()*18,top=331+125*r+random()*19,bottom=812-115*r-random()*18;
    const X=d=>768+side*d;
    // Up the inner leg, out across the top, down the outer leg, back inward.
    const w=outer-inner,h=bottom-top,rx=Math.min(76,w*.44),ry=Math.min(90,h*.27);
    const path=svg('path',{d:
      `M ${X(inner)} ${bottom-ry}
      L ${X(inner)} ${top+ry}
      Q ${X(inner)} ${top} ${X(inner+rx)} ${top}
      L ${X(outer-rx)} ${top}
      Q ${X(outer)} ${top} ${X(outer)} ${top+ry}
      L ${X(outer)} ${bottom-ry}
      Q ${X(outer)} ${bottom} ${X(outer-rx)} ${bottom}
      L ${X(inner+rx)} ${bottom}
      Q ${X(inner)} ${bottom} ${X(inner)} ${bottom-ry} Z`
    },$('tracks'));
    const length=path.getTotalLength(),N=240,points=[],times=[0];let total=0;
    for(let i=0;i<=N;i++){
      const p=path.getPointAtLength(i/N*length);
      points.push(p);
      if(i){
        const prev=points[i-1],d=Math.abs((p.x+prev.x)/2-768);
        const warm=warmAt((p.x+prev.x)/2,(p.y+prev.y)/2);
        // A faster central stream and slower outer return give lower central marker density.
        // Slow the cooler return stream near the walls, increasing its residence time and particle density.
        const wall=Math.max(0,Math.min(1,(d-300)/150));
        const wallWeight=wall*wall*(3-2*wall);
        const v=(58+92*warm+8*Math.max(0,1-d/250))*(1-0.65*wallWeight);
        total+=Math.hypot(p.x-prev.x,p.y-prev.y)/v;times.push(total);
      }
    }
    const track={points,times,total};
      const g=svg('g',{},$('particles'));
      svg('circle',{r:7.6,fill:'url(#blue)',stroke:'#064b86','stroke-width':.65},g);
      const hot=svg('circle',{r:7.6,fill:'url(#warm)',opacity:0},g);
      // Each marker has its own path, randomized phase, speed and smooth small-scale wandering.
      const phase=random()*total;
      particles.push({g,hot,track,phase,rate:0.83+0.34*random(),wx:6+5*random(),wy:5+7*random(),fx:0.7+0.8*random(),fy:0.7+0.8*random(),px:random()*6.283,py:random()*6.283});
  }
}
function draw(){
 for(const p of particles){
  const {points,times,total}=p.track;
  const t=(p.phase+time*p.rate)%total;
  let lo=0,hi=times.length-1;
  while(hi-lo>1){const m=(lo+hi)>>1;if(times[m]<=t)lo=m;else hi=m;}
  const f=(t-times[lo])/(times[hi]-times[lo]||1),a=points[lo],b=points[hi];
  const x=a.x+(b.x-a.x)*f+p.wx*Math.sin(p.fx*time+p.px),y=a.y+(b.y-a.y)*f+p.wy*Math.sin(p.fy*time+p.py);
  p.g.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)})`);
  p.hot.setAttribute('opacity',warmAt(x,y).toFixed(2));
 }
}
$('speed').oninput=e=>{speed=Number(e.target.value);$('value').value=speed.toFixed(2).replace(/0$/,'')+'×';};
$('pause').onclick=()=>{running=!running;$('pause').textContent=running?'Pause':'Resume';last=null;};
$('reset').onclick=()=>{time=0;last=null;draw();};
function tick(ts){if(last!==null&&running)time+=Math.min(.05,(ts-last)/1000)*speed;last=ts;if(running)draw();requestAnimationFrame(tick);}
draw();requestAnimationFrame(tick);
