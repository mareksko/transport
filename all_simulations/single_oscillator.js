'use strict';
const $ = id => document.getElementById(id);
const m=$('m'), k=$('k'), a=$('a'), mass=$('mass'), spring=$('spring');
let phase=0, running=false, last=null;
function draw(){
 const M=+m.value,K=+k.value,A=+a.value;
 $('mv').textContent=M.toFixed(2); $('kv').textContent=K.toFixed(1); $('av').textContent=A.toFixed(2);
 const r=22*Math.cbrt(M), x=320+100*A*Math.cos(phase), end=x-r;
 mass.setAttribute('cx',x); mass.setAttribute('r',r);
 const start=48, stop=end-18, n=20;
 let d='M30 90 L'+start+' 90';
 for(let i=1;i<n;i++) d+=' L'+(start+(stop-start)*i/n)+' '+(90+(i%2?12:-12));
 d+=' L'+stop+' 90 L'+end+' 90'; spring.setAttribute('d',d);
 spring.setAttribute('stroke-width',1.5+0.75*Math.sqrt(K));
}
function frame(t){if(running && last!==null) phase=(phase+Math.sqrt(+k.value/+m.value)*Math.min((t-last)/1000,0.05))%(2*Math.PI); last=t;draw();requestAnimationFrame(frame);}
$('release').onclick=()=>{running=true;last=null;};
$('pause').onclick=()=>{running=false;};
$('reset').onclick=()=>{running=false;phase=0;draw();};
for(const slider of [m,k,a]) slider.addEventListener('input',draw);
draw();requestAnimationFrame(frame);
