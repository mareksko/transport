const $=id=>document.getElementById(id);const A=41;let K=.05,t=0,running=false,last=null;
function spring(id,l,r){let d=`M${l} 90`;for(let i=0;i<10;i++)d+=` L${l+(r-l)*(i+.5)/10} ${i%2?104:76}`;d+=` L${r} 90`;$(id).setAttribute('d',d);}
function draw(){const w=Math.sqrt(1+2*K),x=A/2*(Math.cos(t)+Math.cos(w*t)),y=A/2*(Math.cos(t)-Math.cos(w*t)),p=202+x,q=398+y;$('m1').setAttribute('cx',p);$('m2').setAttribute('cx',q);spring('s1',30,p-22);spring('s2',p+22,q-22);spring('s3',q+22,570);$('s2').setAttribute('stroke-width',3*(.2+.8*K));}
function reset(){running=false;t=0;last=null;draw();$('pause').textContent='Pause';$('pause').disabled=true;}
$('release').onclick=()=>{t=0;last=null;running=true;$('pause').disabled=false;$('pause').textContent='Pause';draw();};$('pause').onclick=()=>{running=!running;last=null;$('pause').textContent=running?'Pause':'Resume';};$('reset').onclick=reset;$('ratio').oninput=()=>{K=Number($('ratio').value);$('value').textContent=K.toFixed(2);reset();};
function tick(ts){if(running){if(last!==null)t+=Math.min((ts-last)/1000,.05)*2;draw();last=ts;}requestAnimationFrame(tick);}reset();requestAnimationFrame(tick);
