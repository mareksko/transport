(function simulation(){
const $=id=>document.getElementById(id);
let t=0,last=null,running=false,A=1,q=0,u=0;
const lambda=520,omega=1.25,v=lambda*omega/(2*Math.PI);
const cycles=8,D=cycles*2*Math.PI/omega,delay=.3,F=4*omega/D;
const arrows=[],markers=[];
for(let x=35;x<=610;x+=19){
const line=document.createElementNS('http://www.w3.org/2000/svg','line');
for(const [k,a] of Object.entries({x1:x,x2:x,y1:155,y2:155,stroke:'black','stroke-width':1.65,'marker-end':'url(#field-arrow)'}))line.setAttribute(k,a);
$('field-arrows').appendChild(line);arrows.push({x,line});
}
for(let n=0;n<2*cycles;n++){
const c=document.createElementNS('http://www.w3.org/2000/svg','circle');
c.setAttribute('r',5);$('markers').appendChild(c);markers.push({c,tau:(.5+n)*Math.PI/omega});
}
function envelope(tau){return tau>0&&tau<D?Math.sin(Math.PI*tau/D)**2:0;}
function field(x,time=t){const tau=time-delay-(x-22)/v;return A*envelope(tau)*Math.sin(omega*tau);}
function force(time,displacement){return F*field(320,time)-omega*omega*displacement;}
function step(h){
const a1=force(t,q),k1=u;
const k2=u+h*a1/2,a2=force(t+h/2,q+h*k1/2);
const k3=u+h*a2/2,a3=force(t+h/2,q+h*k2/2);
const k4=u+h*a3,a4=force(t+h,q+h*k3);
q+=h*(k1+2*k2+2*k3+k4)/6;u+=h*(a1+2*a2+2*a3+a4)/6;t+=h;
}
function draw(){
const top=95-23*q+24, bottom=215+14.9*q-32;
// Spring joins the two moving ion surfaces, matching the lattice style.
let spring='M320 '+top;
for(let j=0;j<10;j++){
  const y=top+(bottom-top)*(j+.5)/10;
  spring+=' L'+(320+(j%2?5:-5))+' '+y;
}
spring+=' L320 '+bottom;
$('ion-spring').setAttribute('d',spring);
let d='';for(let x=22;x<=618;x+=2)d+=(x===22?'M':' L')+x+' '+(155-48*field(x));
$('wave').setAttribute('d',d);
for(const {x,line} of arrows){
const e=field(x);line.setAttribute('y2',155-48*e);line.setAttribute('opacity',Math.min(1,Math.abs(e)*6));
}
$('positive').setAttribute('transform','translate(0 '+(-23*q)+')');
$('negative').setAttribute('transform','translate(0 '+(14.9*q)+')');
for(const {c,tau} of markers){
const x=22+v*(t-delay-tau);
c.setAttribute('cx',x);c.setAttribute('cy',155-48*field(x));
c.setAttribute('opacity',x>=22&&x<=618?Math.min(1,A*envelope(tau)*5):0);
}
const local=t-delay-(320-22)/v;
$('phase').textContent=local<=0?(t===0?'Initially at rest':'Wave approaching ions'):local<D?'Energy transferred to ions':'Free vibration after excitation';
}
function reset(){running=false;t=0;q=0;u=0;last=null;$('run').textContent='Start / Resume';draw();}
$('run').onclick=()=>{running=!running;last=null;$('run').textContent=running?'Pause':'Start / Resume';};
$('reset').onclick=reset;
$('amp').oninput=()=>{A=Number($('amp').value);$('value').textContent=A.toFixed(2);reset();};
function tick(ts){if(last!==null&&running){const dt=Math.min(.05,(ts-last)/1000);for(let j=0;j<8;j++)step(dt/8);}last=ts;draw();requestAnimationFrame(tick);}
draw();requestAnimationFrame(tick);
})();
