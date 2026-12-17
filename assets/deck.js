/* The Soil Lab · shared presentation engine */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const S=$$('.slide'),menu=$('#menu');let i=0,snd=false,ac;
function tick(f){if(!snd)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f||560;g.gain.value=.04;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.07)}catch(e){}}
function go(n){n=Math.max(0,Math.min(S.length-1,n));stopN();S.forEach((s,k)=>{s.classList.toggle('on',k==n);s.classList.toggle('past',k<n);s.setAttribute('aria-hidden',k!=n)});S[n].scrollTop=0;i=n;
$('#num').textContent=(n+1)+' / '+S.length;$('#prog').style.width=((n+1)/S.length*100)+'%';[...menu.children].forEach((b,k)=>b.classList.toggle('cur',k==n));history.replaceState(null,'','#'+(n+1));tick();S[n].dispatchEvent(new Event('show'))}
S.forEach((s,k)=>{const b=document.createElement('button');b.textContent=(k+1)+'. '+s.dataset.t;b.onclick=()=>{go(k);menu.classList.remove('open')};menu.append(b)});
addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key=='ArrowRight'||e.key=='PageDown'){e.preventDefault();go(i+1)}else if(e.key=='ArrowLeft'||e.key=='PageUp')go(i-1);else if(e.key=='Home')go(0);else if(e.key=='Escape')menu.classList.remove('open')});
let tx=0,ty=0;addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;if(Math.abs(d)>70&&Math.abs(d)>Math.abs(dy)*1.5&&!e.target.closest('.tw,input'))go(i+(d<0?1:-1))});
function fs(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen()}
/* narration */
let vs=[];function loadV(){vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));$('#vs').innerHTML=vs.map((v,k)=>`<option value=${k}>${v.name}</option>`).join('')}
if('speechSynthesis'in window){loadV();speechSynthesis.onvoiceschanged=loadV}
function narr(){if(!('speechSynthesis'in window)){alert('Speech synthesis is not supported in this browser.');return}stopN();
const u=new SpeechSynthesisUtterance(S[i].innerText.replace(/\s+/g,' '));if(vs.length)u.voice=vs[$('#vs').value]||vs[0];u.lang='en-GB';u.rate=+$('#sp').value;
u.onend=u.onerror=()=>$('#nar').classList.remove('act');$('#nar').classList.add('act');speechSynthesis.speak(u)}
function stopN(){if('speechSynthesis'in window)speechSynthesis.cancel();const n=$('#nar');n&&n.classList.remove('act')}
/* ---------- learning helpers ---------- */
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
/* multiple-choice: [[question,[options],answerIndex,explanation]] */
function quiz(sel,Q){const box=$(sel);let sc=0,done=0;const out=el('p','score','Score: 0 / '+Q.length);
Q.forEach((q,n)=>{const d=el('div','c');d.style.marginBottom='12px';d.innerHTML=`<p><b>${n+1}. ${q[0]}</b></p>`;const w=el('div','chips');
q[1].forEach((o,k)=>{const b=el('button','opt',o);b.onclick=()=>{if(d.dataset.done)return;d.dataset.done=1;done++;const ok=k==q[2];if(ok)sc++;b.classList.add(ok?'ok':'no');if(!ok)w.children[q[2]].classList.add('ok');tick(ok?760:220);
d.append(el('p','',`<b>${ok?'Correct.':'Not quite.'}</b> ${q[3]}`));out.textContent=`Score: ${sc} / ${Q.length}`+(done==Q.length?(sc==Q.length?' · perfect!':' · finished'):'')};w.append(b)});d.append(w);box.append(d)});box.append(out)}
/* sorter: items [[label,correctCat,explanation]], cats [names] */
function sorter(sel,cats,items){const box=$(sel);box.classList.add('sort');let sc=0,done=0;const out=el('p','score','Sorted correctly: 0 / '+items.length);
items.forEach(it=>{const r=el('div','it',`<span>${it[0]}</span>`);cats.forEach(c=>{const b=el('button','opt',c);b.onclick=()=>{if(r.dataset.d)return;r.dataset.d=1;done++;const ok=c==it[1];if(ok)sc++;b.classList.add(ok?'ok':'no');tick(ok?760:220);r.append(el('p','x',(ok?'✓ ':'✗ Answer: <b>'+it[1]+'</b>. ')+(it[2]||'')));out.textContent=`Sorted correctly: ${sc} / ${items.length}`+(done==items.length?' · finished':'')};r.append(b)});box.append(r)});box.append(out)}
/* flash cards: [[term,definition]] */
function cards(sel,D){const box=$(sel);D.forEach(d=>{const b=el('button','btn flip',`<b>${d[0]}</b><span class="rev">${d[1]}</span>`);b.onclick=()=>{b.classList.toggle('show');tick()};box.append(b)})}
/* tabs: [[label,html]] */
function tabs(sel,out,D){const box=$(sel),o=$(out);const bs=D.map((d,k)=>{const b=el('button','btn',d[0]);b.onclick=()=>{bs.forEach(x=>x.classList.remove('on-b'));b.classList.add('on-b');o.innerHTML=d[1];tick()};box.append(b);return b});bs[0].click()}
/* reveal buttons inside markup: <button class="btn" data-show>Show</button><div class="rev">…</div> */
document.addEventListener('click',e=>{const b=e.target.closest('[data-show]');if(!b)return;const r=b.nextElementSibling;if(!b.dataset.label)b.dataset.label=b.textContent;r.classList.toggle('show');b.textContent=r.classList.contains('show')?(b.dataset.hide||'Hide answer'):(b.dataset.label||'Show answer');tick()});
addEventListener('load',()=>go(Math.max(0,(parseInt(location.hash.slice(1))||1)-1)));

/* number format */
const fx=(v,d=3)=>!isFinite(v)?'—':(Math.abs(v)>=1e4||Math.abs(v)<1e-3&&v!=0)?v.toExponential(2):(+v.toFixed(d)).toString();
