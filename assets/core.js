/* Nour — moteur commun : outils, sons, musique, banque de questions, personnages, jeux */
(function(){
const N=window.N={};
const $=N.$=(s,r=document)=>r.querySelector(s);
const $$=N.$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=N.esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=N.shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const graph=N.graph=s=>{try{return [...new Intl.Segmenter('ar',{granularity:'grapheme'}).segment(s)].map(x=>x.segment).filter(x=>x.trim())}catch(e){const o=[];for(const ch of s){if(/[ً-ْٰ]/.test(ch)&&o.length)o[o.length-1]+=ch;else if(ch.trim())o.push(ch)}return o}};
N.mmss=t=>{t=Math.max(0,Math.round(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const pick=N.pick=a=>a[Math.floor(Math.random()*a.length)];
N.splitWords=s=>String(s||'').split(/[,،\n]+/).map(x=>x.trim()).filter(Boolean);
const STAR=N.STAR='<path d="M12 1.8l3.1 6.6 7.1.8-5.3 4.9 1.5 7.1L12 17.6l-6.4 3.6 1.5-7.1L1.8 9.2l7.1-.8z"/>';
N.starSvg=c=>`<svg viewBox="0 0 24 24" class="${c||''}" aria-hidden="true">${STAR}</svg>`;
N.LEVELS={3:'السنة الثالثة',4:'السنة الرابعة',5:'السنة الخامسة'};
const TYPES=N.TYPES={qcm:'اختيار من متعدد',tf:'صح أم خطأ',fill:'أكمل الفراغ',order:'رتّب',match:'صِل',rain:'مطر الكلمات'};
N.TCOL={qcm:'var(--c2)',tf:'var(--c1)',fill:'var(--c3)',order:'var(--c4)',match:'#c99400',rain:'#2c7be5'};
const PRAISE=N.PRAISE=['أحسنت!','ممتاز!','رائع، نجمة جديدة!','بارك الله فيك!','جواب صحيح!'];
N.clone=o=>JSON.parse(JSON.stringify(o));

/* ---------- toast, copy, confetti, dialog ---------- */
let toastT;N.toast=m=>{let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,3400)};
N.copy=async txt=>{try{await navigator.clipboard.writeText(txt);N.toast('تم النسخ ✓')}catch(e){N.toast('حدّد النص وانسخه يدويًا')}};
N.confetti=()=>{const c=document.createElement('div');c.className='confetti';const cols=['#ffc83d','#0fb5a2','#4c63f5','#f9703e','#9b51f0'];c.innerHTML=Array.from({length:40},()=>`<span style="left:${Math.random()*100}%;animation-duration:${2.2+Math.random()*2}s;animation-delay:${Math.random()*.8}s"><svg viewBox="0 0 24 24" fill="${pick(cols)}">${STAR}</svg></span>`).join('');document.body.appendChild(c);setTimeout(()=>c.remove(),5200)};
N.dialog=(html,onMount)=>{const d=document.createElement('div');d.className='dlg';d.innerHTML=`<div class="panel" role="dialog" aria-modal="true">${html}</div>`;document.body.appendChild(d);const close=()=>{d.remove();document.removeEventListener('keydown',k)};const k=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',k);d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))close()});if(onMount)onMount(d,close);return close};

/* ---------- sound effects + halal background (none / daf / nasheed) ---------- */
const S=N.sound={fx:true,bg:'none',vol:.6,file:null};
try{Object.assign(S,JSON.parse(localStorage.getItem('nour-sound')||'{}'));S.file=null}catch(e){}
const saveS=()=>{try{localStorage.setItem('nour-sound',JSON.stringify({fx:S.fx,bg:S.bg,vol:S.vol}))}catch(e){}};
let AC=null;const ac=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}return AC};
function tone(f,d,type='sine',v=.16,delay=0,f2){if(!S.fx)return;const c=ac();if(!c)return;const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*S.vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.05)}
const SFX=N.SFX={ok(){tone(660,.16);tone(990,.3,'sine',.14,.09)},bad(){tone(220,.28,'triangle',.14,0,150)},tap(){tone(560,.06,'sine',.07)},tick(){tone(900,.04,'square',.03)},pop(){tone(500,.12,'sine',.16,0,1100)},drop(){tone(1400,.08,'sine',.04,0,700)},win(){[523,659,784,1047].forEach((f,i)=>tone(f,.4,'sine',.12,i*.13))},whoosh(){tone(300,.35,'sine',.08,0,900)}};
let noiseBuf=null;
function daf(t,heavy){const c=AC;if(heavy){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(42,t+.2);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35*S.vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.32);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.35)}
  if(!noiseBuf){noiseBuf=c.createBuffer(1,c.sampleRate*.08,c.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)}
  const n=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain();n.buffer=noiseBuf;bp.type='bandpass';bp.frequency.value=heavy?900:2600;bp.Q.value=1.2;g.gain.value=(heavy?.08:.12)*S.vol;n.connect(bp).connect(g).connect(c.destination);n.start(t)}
const M={users:0,timer:null,next:0,step:0,audio:null};
const PAT=[2,0,1,1,2,0,1,0];
N.music={
  start(){M.users++;if(M.users>1)return;this._play()},
  stop(){M.users=Math.max(0,M.users-1);if(!M.users)this._halt()},
  _play(){this._halt();if(S.bg==='daf'){const c=ac();if(!c)return;M.next=c.currentTime+.1;M.step=0;M.timer=setInterval(()=>{while(M.next<AC.currentTime+.2){const p=PAT[M.step%8];if(p)daf(M.next,p===2);M.next+=60/96/2;M.step++}},60)}
    else if(S.bg==='nasheed'){M.audio=new Audio(S.file||'assets/audio/nachid.mp3');M.audio.loop=true;M.audio.volume=.35*S.vol;M.audio.play().catch(()=>{});M.audio.onerror=()=>N.toast('لم يُعثر على ملف النشيد: اختره من إعدادات الصوت')}},
  _halt(){clearInterval(M.timer);M.timer=null;if(M.audio){M.audio.pause();M.audio=null}},
  refresh(){if(M.users)this._play()}
};
const SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>';
N.soundDialog=()=>N.dialog(`<div class="row between"><h3>الصوت</h3><button class="btn ghost small" data-close type="button">إغلاق</button></div>
  <label class="lb">المؤثرات (نقرة، نجاح، خطأ)</label><div class="seg" id="sfx"><button type="button" data-v="1" class="${S.fx?'on':''}">تشغيل</button><button type="button" data-v="0" class="${S.fx?'':'on'}">إيقاف</button></div>
  <label class="lb">الخلفية أثناء الألعاب</label><div class="seg" id="sbg"><button type="button" data-v="none">بدون</button><button type="button" data-v="daf">إيقاع دفّ خفيف</button><button type="button" data-v="nasheed">نشيد بلا آلات</button></div>
  <div id="nf" style="margin-top:10px"><label class="lb" for="nfile">ملف النشيد (صوت فقط، بلا آلات موسيقية)</label><input class="in" type="file" id="nfile" accept="audio/*"><p class="mute small-t" style="margin-top:6px">أو ضع الملف في الموقع باسم assets/audio/nachid.mp3 ليُستعمل تلقائيًا.</p></div>
  <label class="lb" for="vol">مستوى الصوت</label><input type="range" id="vol" min="0.1" max="1" step="0.1" value="${S.vol}" style="width:100%">
  <div class="row" style="margin-top:14px"><button class="btn teal" id="tst" type="button">جرّب الصوت</button></div>`,(d)=>{
    const paint=()=>{N.$$('#sbg button',d).forEach(b=>b.classList.toggle('on',b.dataset.v===S.bg));N.$('#nf',d).hidden=S.bg!=='nasheed'};paint();
    N.$$('#sfx button',d).forEach(b=>b.onclick=()=>{S.fx=b.dataset.v==='1';saveS();N.$$('#sfx button',d).forEach(x=>x.classList.toggle('on',x===b));SFX.tap()});
    N.$$('#sbg button',d).forEach(b=>b.onclick=()=>{S.bg=b.dataset.v;saveS();paint();N.music.refresh()});
    N.$('#nfile',d).onchange=e=>{const f=e.target.files[0];if(f){S.file=URL.createObjectURL(f);N.toast('تم اختيار النشيد ✓');N.music.refresh()}};
    N.$('#vol',d).oninput=e=>{S.vol=+e.target.value;saveS()};
    let testing=false;N.$('#tst',d).onclick=()=>{SFX.ok();if(S.bg!=='none'&&!testing){testing=true;N.music.start();setTimeout(()=>{N.music.stop();testing=false},3500)}};
  });
document.addEventListener('DOMContentLoaded',()=>{const b=$('#snd');if(b){b.innerHTML=SPK;b.onclick=N.soundDialog}
  if(window.Store&&!window.Store.live){const d=$('#demo');if(d)d.hidden=false}});

/* ---------- drawings (original characters) ---------- */
N.skyStars=(n,seed)=>{let s=seed;const r=()=>(s=(s*9301+49297)%233280)/233280;return`<svg class="stars" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">${Array.from({length:n},()=>`<circle cx="${(r()*1000).toFixed(0)}" cy="${(r()*500).toFixed(0)}" r="${(r()*1.8+.6).toFixed(1)}" fill="#fff" opacity="${(r()*.6+.25).toFixed(2)}"/>`).join('')}</svg>`};
N.mascot=(cls='')=>`<svg class="mascot ${cls}" viewBox="0 0 120 150" aria-hidden="true"><circle cx="60" cy="10" r="7" fill="none" stroke="#ffc83d" stroke-width="4"/><path d="M30 42Q60 8 90 42Z" fill="#ffc83d"/><rect x="22" y="40" width="76" height="9" rx="4.5" fill="#c4860f"/><path d="M22 85Q6 78 9 60" stroke="#c4860f" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M98 85Q114 78 111 60" stroke="#c4860f" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M28 49h64l10 38-10 38H28l-10-38z" fill="#ffd25a"/><path d="M34 55h52l8 32-8 32H34l-8-32z" fill="#fff3c4"/><circle cx="47" cy="80" r="6.5" fill="#1c1948"/><circle cx="73" cy="80" r="6.5" fill="#1c1948"/><circle cx="49" cy="78" r="2.2" fill="#fff"/><circle cx="75" cy="78" r="2.2" fill="#fff"/><ellipse cx="38" cy="93" rx="6" ry="4" fill="#ff9aa8"/><ellipse cx="82" cy="93" rx="6" ry="4" fill="#ff9aa8"/><path d="M50 96Q60 107 70 96" stroke="#1c1948" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="22" y="124" width="76" height="8" rx="4" fill="#c4860f"/><path d="M32 132h56l-8 13H40z" fill="#ffc83d"/></svg>`;
N.LANTERN=`<svg class="lantern" viewBox="0 0 200 300" aria-hidden="true"><defs><radialGradient id="hl"><stop offset="0" stop-color="#ffd76a" stop-opacity=".75"/><stop offset="1" stop-color="#ffc83d" stop-opacity="0"/></radialGradient><linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6cf"/><stop offset="1" stop-color="#ffb21f"/></linearGradient><linearGradient id="fr" x1="0" x2="1"><stop offset="0" stop-color="#f2b02a"/><stop offset=".5" stop-color="#ffd25a"/><stop offset="1" stop-color="#b97a0c"/></linearGradient></defs><circle class="halo" cx="100" cy="165" r="105" fill="url(#hl)"/><circle cx="100" cy="16" r="10" fill="none" stroke="#ffc83d" stroke-width="5"/><rect x="96" y="25" width="8" height="22" rx="3" fill="#e0a41f"/><path d="M52 92Q100 30 148 92Z" fill="url(#fr)"/><circle cx="100" cy="52" r="7" fill="#ffd25a"/><rect x="44" y="90" width="112" height="10" rx="5" fill="#c4860f"/><path d="M50 100h100l16 62-16 70H50l-16-70z" fill="url(#fr)"/><path d="M58 108h84l12 54-12 62H58l-12-62z" fill="url(#gl)"/><path d="M100 108v116M58 108l42 54 42-54M58 224l42-62 42 62M46 162h108" stroke="#c4860f" stroke-width="4" fill="none" opacity=".85"/><g fill="#fff">${[[74,140],[126,140],[74,190],[126,190]].map(([x,y])=>`<path transform="translate(${x-7} ${y-7}) scale(.6)" d="M12 1.8l3.1 6.6 7.1.8-5.3 4.9 1.5 7.1L12 17.6l-6.4 3.6 1.5-7.1L1.8 9.2l7.1-.8z"/>`).join('')}</g><rect x="44" y="230" width="112" height="10" rx="5" fill="#c4860f"/><path d="M54 240h92l-16 26H70z" fill="url(#fr)"/><circle cx="100" cy="276" r="8" fill="#ffd25a"/></svg>`;
const AV=[
['#ffe6b8','<path d="M18 74V60q2-14 14-16 6-16 16-4 6-12 14 0l8 2q2-16 12-18l8 4-4 6-6 1-2 22v17" fill="#c98a4b"/><rect x="24" y="72" width="6" height="16" rx="3" fill="#a96f37"/><rect x="38" y="72" width="6" height="16" rx="3" fill="#a96f37"/><rect x="58" y="72" width="6" height="16" rx="3" fill="#a96f37"/><rect x="70" y="72" width="6" height="16" rx="3" fill="#a96f37"/><circle cx="83" cy="30" r="2" fill="#1c1948"/>','جمل'],
['#c9e7ff','<path d="M26 28l8 12M74 28l-8 12" stroke="#7a4f33" stroke-width="7" stroke-linecap="round"/><ellipse cx="50" cy="58" rx="28" ry="31" fill="#8a5a3c"/><ellipse cx="50" cy="66" rx="18" ry="20" fill="#e8c9a0"/><circle cx="39" cy="47" r="10" fill="#fff"/><circle cx="61" cy="47" r="10" fill="#fff"/><circle cx="40" cy="48" r="5" fill="#1c1948"/><circle cx="60" cy="48" r="5" fill="#1c1948"/><path d="M46 56h8l-4 7z" fill="#ffb020"/>','بومة'],
['#ffd6e0','<path d="M26 40l4-20 14 12M74 40l-4-20-14 12" fill="#f39a3d"/><circle cx="50" cy="56" r="28" fill="#f39a3d"/><ellipse cx="40" cy="52" rx="4" ry="6" fill="#1c1948"/><ellipse cx="60" cy="52" rx="4" ry="6" fill="#1c1948"/><path d="M47 62h6l-3 4z" fill="#e2546b"/><path d="M50 66q-5 5-9 1M50 66q5 5 9 1" stroke="#1c1948" stroke-width="2" fill="none"/><path d="M20 60h14M20 66l14-2M80 60H66M80 66l-14-2" stroke="#fff" stroke-width="2"/>','قطة'],
['#c8f4ee','<path d="M68 50l20-16v32z" fill="#e85d2a"/><ellipse cx="44" cy="50" rx="28" ry="19" fill="#ff7a45"/><path d="M40 33q6 17 0 34" stroke="#fff" stroke-width="5" fill="none"/><circle cx="28" cy="46" r="5" fill="#fff"/><circle cx="27" cy="46" r="2.5" fill="#1c1948"/><circle cx="20" cy="22" r="4" fill="none" stroke="#7fd3e8" stroke-width="2"/><circle cx="14" cy="34" r="2.5" fill="none" stroke="#7fd3e8" stroke-width="2"/>','سمكة'],
['#d8f5c8','<circle cx="80" cy="54" r="10" fill="#8bd06a"/><circle cx="83" cy="51" r="2" fill="#1c1948"/><ellipse cx="34" cy="70" rx="7" ry="5" fill="#8bd06a"/><ellipse cx="64" cy="70" rx="7" ry="5" fill="#8bd06a"/><path d="M20 64q0-30 30-30t30 30z" fill="#3a9a5b"/><path d="M36 44l14 10 14-10M50 54v10M30 64l6-10M70 64l-6-10" stroke="#2c7a46" stroke-width="3" fill="none"/>','سلحفاة'],
['#1a1750','<path d="M62 20a32 32 0 1 0 0 60a26 26 0 1 1 0-60z" fill="#ffc83d"/><circle cx="44" cy="46" r="3" fill="#1c1948"/><path d="M40 58q5 4 10 0" stroke="#1c1948" stroke-width="2.5" fill="none"/><path transform="translate(66 24) scale(.6)" d="'+'M12 1.8l3.1 6.6 7.1.8-5.3 4.9 1.5 7.1L12 17.6l-6.4 3.6 1.5-7.1L1.8 9.2l7.1-.8z'+'" fill="#fff"/><circle cx="80" cy="66" r="2" fill="#fff"/>','قمر'],
['#fff1c4','<path transform="translate(8 8) scale(3.5)" d="M12 1.8l3.1 6.6 7.1.8-5.3 4.9 1.5 7.1L12 17.6l-6.4 3.6 1.5-7.1L1.8 9.2l7.1-.8z" fill="#ffb21f"/><circle cx="43" cy="50" r="3.5" fill="#1c1948"/><circle cx="57" cy="50" r="3.5" fill="#1c1948"/><path d="M44 58q6 5 12 0" stroke="#1c1948" stroke-width="2.5" fill="none"/>','نجمة'],
['#dfe4ff','<path d="M50 12q16 14 16 44v14H34V56q0-30 16-44z" fill="#fff" stroke="#4c63f5" stroke-width="3"/><circle cx="50" cy="40" r="8" fill="#9fd0ff" stroke="#4c63f5" stroke-width="3"/><path d="M34 58l-10 14h10zM66 58l10 14H66z" fill="#e5484d"/><path d="M42 70h16l-8 18z" fill="#ffb21f"/>','صاروخ'],
['#2d2878','<ellipse cx="50" cy="52" rx="40" ry="10" fill="none" stroke="#ffc83d" stroke-width="5" transform="rotate(-18 50 52)"/><circle cx="50" cy="52" r="22" fill="#f9703e"/><path d="M30 46q20 6 40-2" stroke="#ffb08a" stroke-width="4" fill="none"/><path d="M12 64q38 10 76-26" stroke="#ffc83d" stroke-width="5" fill="none" opacity=".9"/>','كوكب']];
N.AVATARS=AV.map(a=>a[2]);
N.avatar=i=>{const a=AV[(+i||0)%AV.length];return`<svg viewBox="0 0 100 100" role="img" aria-label="${a[2]}"><circle cx="50" cy="50" r="50" fill="${a[0]}"/>${a[1]}</svg>`};

/* ---------- ready-made question bank ---------- */
N.BANK={
3:[{t:'qcm',q:'ما ضدّ كلمة «كبير»؟',a:['صغير','طويل','جميل','سريع']},
{t:'qcm',q:'ما جمع كلمة «كتاب»؟',a:['كُتُب','كاتب','مكتبة','كتابة']},
{t:'tf',q:'كلمة «الشمس» تبدأ بلام شمسية.',v:true},
{t:'tf',q:'كلمة «القمر» تبدأ بلام شمسية.',v:false},
{t:'fill',q:'ذهب أحمد إلى ___ ليتعلّم.',a:['المدرسة','المطبخ','السرير']},
{t:'fill',q:'___ تطير في السماء.',a:['الطيور','الأسماك','الأشجار']},
{t:'order',q:'رتّب الكلمات لتكوين جملة',a:'أحب لغتي العربية'},
{t:'order',q:'رتّب الحروف لتكوين كلمة',a:'مدرسة'},
{t:'match',q:'صِل كل كلمة بضدّها',pairs:[['طويل','قصير'],['حارّ','بارد'],['نهار','ليل'],['فرح','حزن']]},
{t:'qcm',q:'أيّ كلمة تنتهي بتاء مربوطة؟',a:['شجرة','بيت','وقت','كتبتُ']},
{t:'rain',q:'التقط كلمات حقل «البيت»',good:['مروحة','مصباح','سرير','باب','نافذة','كرسي','وسادة','مطبخ','طاولة','ثلاجة'],bad:['سحابة','أسد','قطار','نهر','جبل','نجمة']},
{t:'rain',q:'التقط أسماء الفواكه',good:['تفاح','موز','برتقال','عنب','مانجو','بطيخ','تمر','رمان'],bad:['جزر','خبز','قلم','حذاء','بصل','كرة']}],
4:[{t:'qcm',q:'ما مفرد كلمة «أشجار»؟',a:['شجرة','شجرتان','شجيرات','أشجاري']},
{t:'qcm',q:'أيّ كلمة من هذه الكلمات فعل؟',a:['يكتبُ','قلم','في','جميل']},
{t:'tf',q:'«في» حرف جرّ.',v:true},
{t:'tf',q:'كلمة «معلّمون» جمع مؤنث سالم.',v:false},
{t:'fill',q:'هذه ___ جميلة.',a:['حديقة','بستان','قصر']},
{t:'fill',q:'الطلاب ___ الدرس باهتمام.',a:['يكتبون','يكتب','تكتب']},
{t:'order',q:'رتّب الكلمات لتكوين جملة',a:'تشرق الشمس في الصباح'},
{t:'order',q:'رتّب الحروف لتكوين كلمة',a:'كتاب'},
{t:'match',q:'صِل المفرد بجمعه',pairs:[['ولد','أولاد'],['قلم','أقلام'],['بيت','بيوت'],['نجمة','نجوم']]},
{t:'qcm',q:'ما مؤنث كلمة «معلّم»؟',a:['معلّمة','معلّمون','تعليم','عالِم']},
{t:'rain',q:'التقط كلمات حقل «المدرسة»',good:['قلم','كرّاسة','سبّورة','معلّم','محفظة','مسطرة','ممحاة','قسم','كتاب'],bad:['ثلاجة','جمل','ملعقة','سرير','شاطئ','طائرة']},
{t:'rain',q:'التقط أسماء الحيوانات',good:['جمل','أسد','غزال','قطّ','حصان','دجاجة','سلحفاة','فيل'],bad:['شجرة','باب','قمر','تفاحة','مدرسة','وردة']}],
5:[{t:'qcm',q:'ما إعراب «الطالبُ» في جملة «نجحَ الطالبُ»؟',a:['فاعل مرفوع','مفعول به منصوب','اسم مجرور','حرف جرّ']},
{t:'qcm',q:'ما نوع جملة «الجوُّ جميلٌ»؟',a:['جملة اسمية','جملة فعلية','شبه جملة','جملة استفهامية']},
{t:'tf',q:'علامة رفع جمع المذكر السالم هي الواو.',v:true},
{t:'tf',q:'«كان» حرف من حروف الجرّ.',v:false},
{t:'fill',q:'قرأتُ ___ مفيدًا.',a:['كتابًا','كتابٌ','كتابٍ']},
{t:'fill',q:'إنّ ___ مجتهدٌ.',a:['الطالبَ','الطالبُ','الطالبِ']},
{t:'order',q:'رتّب الكلمات لتكوين جملة',a:'العلم نور يضيء الطريق'},
{t:'order',q:'رتّب الحروف لتكوين كلمة',a:'سماء'},
{t:'match',q:'صِل الكلمة بنوعها',pairs:[['كتبَ','فعل ماضٍ'],['يكتبُ','فعل مضارع'],['اكتبْ','فعل أمر'],['كاتب','اسم']]},
{t:'match',q:'صِل الكلمة بمرادفها',pairs:[['سعيد','فرحان'],['شجاع','جريء'],['بيت','منزل'],['ذكيّ','نبيه']]},
{t:'qcm',q:'في أيّ كلمة همزة متوسطة؟',a:['سؤال','أمل','سماء','قرأ']},
{t:'rain',q:'التقط الأفعال فقط',good:['كتبَ','يقرأُ','اذهبْ','لعبَ','يسبحُ','فهمَ','ينامُ','اجلسْ'],bad:['كتاب','قلم','جميل','في','على','مدرسة','سريع']},
{t:'rain',q:'التقط كلمات حقل «الفضاء»',good:['كوكب','نجمة','قمر','شمس','صاروخ','مجرّة','رائد فضاء','مذنّب'],bad:['سمكة','كرسي','خبز','حذاء','سيارة','بقرة']}]};
N.qPreview=q=>q.t==='match'?q.q+': '+q.pairs.map(p=>p[0]+' ← '+p[1]).join('، '):q.t==='order'?q.q+': '+q.a:q.t==='tf'?q.q+' ('+(q.v?'صح':'خطأ')+')':q.t==='rain'?q.q+': '+q.good.slice(0,5).join('، ')+'…':q.q+' ← '+q.a[0];
N.answerText=q=>q.t==='qcm'||q.t==='fill'?q.a[0]:q.t==='tf'?(q.v?'صح':'خطأ'):q.t==='order'?q.a:'';

/* ---------- question player ---------- */
N.playQ=(q,el,done,opt={})=>{
  let over=false;const fin=(f,ok,x)=>{if(over)return;over=true;el.classList.add('locked');done(f,ok,x)};
  el.classList.remove('locked');
  const head=`<span class="qtype">${TYPES[q.t]}</span>`;
  if(q.t==='rain')return N.playRain(q,el,fin,opt);
  if(q.t==='qcm'||q.t==='fill'){
    const opts=shuffle(q.a.filter(x=>String(x).trim()).map((x,i)=>({x,ok:i===0})));
    const qt=q.t==='fill'?esc(q.q).replace('___','<span class="blank">؟</span>'):esc(q.q);
    el.innerHTML=`${head}<h2 class="qtext">${qt}</h2><div class="choices">${opts.map((o,i)=>`<button type="button" class="ch c${i%4+1}" data-i="${i}">${esc(o.x)}</button>`).join('')}</div>`;
    $$('.ch',el).forEach(b=>b.onclick=()=>{if(over)return;const o=opts[b.dataset.i];
      $$('.ch',el).forEach((x,i)=>{if(opts[i].ok)x.classList.add('right');else if(x!==b)x.classList.add('dim')});
      if(!o.ok)b.classList.add('wrong');const bl=$('.blank',el);if(bl)bl.textContent=q.a[0];fin(o.ok?1:0,o.ok)});
  }else if(q.t==='tf'){
    el.innerHTML=`${head}<h2 class="qtext">${esc(q.q)}</h2><div class="choices tf"><button type="button" class="ch c3" data-v="1">صح ✓</button><button type="button" class="ch c1" data-v="0">خطأ ✗</button></div>`;
    $$('.ch',el).forEach(b=>b.onclick=()=>{if(over)return;const v=b.dataset.v==='1',ok=v===!!q.v;
      $$('.ch',el).forEach(x=>{if((x.dataset.v==='1')===!!q.v)x.classList.add('right');else if(x!==b)x.classList.add('dim')});
      if(!ok)b.classList.add('wrong');fin(ok?1:0,ok)});
  }else if(q.t==='order'){
    const ans=String(q.a).trim(),words=/\s/.test(ans),parts=words?ans.split(/\s+/):graph(ans),sep=words?' ':'';
    let pool=parts.map((x,i)=>({x,i}));for(let k=0;k<8;k++){pool=shuffle(pool);if(pool.map(p=>p.x).join(sep)!==ans||parts.length<2)break}
    let lane=[];
    const draw=()=>{el.innerHTML=`${head}<h2 class="qtext">${esc(q.q||(words?'رتّب الكلمات':'رتّب الحروف'))}</h2>
      <div class="lane" aria-label="جوابك">${lane.length?lane.map((p,k)=>`<button type="button" class="tile" data-l="${k}">${esc(p.x)}</button>`).join(''):'<span class="mute">اضغط على البطاقات بالترتيب الصحيح</span>'}</div>
      ${words?'':`<p class="preview">${esc(lane.map(p=>p.x).join(''))}</p>`}
      <div class="row" style="min-height:64px;margin-bottom:14px">${pool.map((p,k)=>`<button type="button" class="tile" data-p="${k}">${esc(p.x)}</button>`).join('')}</div>
      <div class="row"><button type="button" class="btn gold" data-chk ${pool.length?'disabled':''}>تحقّق</button><button type="button" class="btn ghost" data-rst>أعد الترتيب</button></div>`;
      $$('[data-p]',el).forEach(b=>b.onclick=()=>{SFX.tap();lane.push(pool.splice(+b.dataset.p,1)[0]);draw()});
      $$('[data-l]',el).forEach(b=>b.onclick=()=>{SFX.tap();pool.push(lane.splice(+b.dataset.l,1)[0]);draw()});
      $('[data-rst]',el).onclick=()=>{pool=pool.concat(lane);lane=[];draw()};
      $('[data-chk]',el).onclick=()=>{const ok=lane.map(p=>p.x).join(sep)===parts.join(sep);$('.lane',el).style.borderColor=ok?'var(--ok)':'var(--bad)';fin(ok?1:0,ok)}};
    draw();
  }else if(q.t==='match'){
    const pr=q.pairs.filter(p=>p[0]&&p[1]),L=shuffle(pr.map((p,i)=>({x:p[0],i}))),R=shuffle(pr.map((p,i)=>({x:p[1],i})));
    const cols=['var(--c1)','var(--c2)','var(--c3)','var(--c4)','#c99400','#e0457b'];
    let sel=null,doneN=0,miss=0;
    el.innerHTML=`${head}<h2 class="qtext">${esc(q.q||'صِل كل كلمة بما يناسبها')}</h2><div class="mgrid"><div class="mcol">${L.map(o=>`<button type="button" class="mt" data-s="L" data-i="${o.i}">${esc(o.x)}</button>`).join('')}</div><div class="mcol">${R.map(o=>`<button type="button" class="mt" data-s="R" data-i="${o.i}">${esc(o.x)}</button>`).join('')}</div></div>`;
    $$('.mt',el).forEach(b=>b.onclick=()=>{if(over||b.classList.contains('done'))return;
      if(!sel||sel.dataset.s===b.dataset.s){if(sel)sel.classList.remove('sel');sel=b;b.classList.add('sel');SFX.tap();return}
      if(sel.dataset.i===b.dataset.i){const c=cols[doneN%cols.length];[sel,b].forEach(x=>{x.classList.remove('sel');x.classList.add('done');x.style.background=c});doneN++;sel=null;SFX.pop();if(doneN===pr.length){const f=miss===0?1:miss<=2?.5:0;fin(f,f>0)}}
      else{miss++;SFX.bad();const s=sel;[s,b].forEach(x=>{x.classList.remove('no');void x.offsetWidth;x.classList.add('no')});s.classList.remove('sel');sel=null}});
  }
  return()=>fin(0,false);
};

/* ---------- word rain ---------- */
const CLOUDS='<svg class="clouds" viewBox="0 0 800 90" preserveAspectRatio="none" aria-hidden="true"><g fill="#fff" opacity=".9"><ellipse cx="90" cy="18" rx="90" ry="34"/><ellipse cx="190" cy="10" rx="80" ry="30"/><ellipse cx="330" cy="14" rx="100" ry="32"/><ellipse cx="480" cy="8" rx="90" ry="30"/><ellipse cx="620" cy="16" rx="100" ry="34"/><ellipse cx="760" cy="10" rx="80" ry="30"/></g></svg>';
N.playRain=(q,el,fin,opt={})=>{
  const dur=opt.dur||q.dur||45,good=q.good.filter(Boolean),bad=(q.bad||[]).filter(Boolean),every=opt.every||1.25,fallT=opt.fall||7;
  el.innerHTML=`<span class="qtype">${TYPES.rain}</span><div class="rain">${CLOUDS}<div class="hud"><span class="pill">الوقت <b data-t>${dur}</b></span><span class="pill">التقطتَ <b data-g>0</b></span><span class="pill">النقاط <b data-s>0</b></span></div><p class="task">${esc(q.q)}</p><div class="ground"></div>${N.mascot()}<div class="over"><div><h3>استعدّ!</h3><p style="margin:8px 0 16px;font-size:19px">اضغط على الكلمات الصحيحة فقط قبل أن تصل إلى الأرض.<br>انتبه للكلمات الدخيلة!</p><button class="btn gold" type="button" data-go>ابدأ المطر ☂</button></div></div></div>`;
  const box=$('.rain',el),ms=$('.mascot',box),over=$('.over',box);
  let seq=[],got=0,wrong=0,shownGood=0,score=0,t0=0,last=0,raf=0,ended=false,drops=[],lanes=[];
  const fill=()=>{seq=seq.concat(shuffle([...good.map(w=>({w,ok:1})),...bad.map(w=>({w,ok:0}))]))};
  const face=c=>{ms.classList.remove('happy','sad');void ms.offsetWidth;ms.classList.add(c)};
  const float=(x,y,txt)=>{const p=document.createElement('span');p.className='plus';p.textContent=txt;p.style.left=x+'px';p.style.top=y+'px';box.appendChild(p);setTimeout(()=>p.remove(),800)};
  const hud=()=>{$('[data-g]',box).textContent=got;$('[data-s]',box).textContent=score};
  function spawn(){if(!seq.length)fill();const it=seq.shift(),b=document.createElement('button');b.type='button';b.className='drop';b.textContent=it.w;box.appendChild(b);
    const W=box.clientWidth,bw=b.offsetWidth,slots=Math.max(2,Math.floor((W-20)/Math.max(bw,110)));let s;for(let k=0;k<6;k++){s=Math.floor(Math.random()*slots);if(!lanes.includes(s))break}lanes=[s,...lanes].slice(0,Math.min(2,slots-1));
    const x=Math.min(W-bw-8,10+s*(W-20)/slots+Math.random()*12);const d={b,ok:it.ok,x,y:-60,v:(box.clientHeight)/fallT,dead:false};if(it.ok)shownGood++;
    b.style.transform=`translate(${x}px,-60px)`;
    b.onpointerdown=e=>{e.preventDefault();if(d.dead||ended)return;d.dead=true;
      if(d.ok){got++;score+=10;b.classList.add('got');SFX.pop();face('happy');float(d.x+10,d.y,'+10')}else{wrong++;score=Math.max(0,score-5);b.classList.add('oops');SFX.bad();face('sad');float(d.x+10,d.y,'-5')}
      hud();setTimeout(()=>b.remove(),400)};
    drops.push(d)}
  function loop(ts){if(!el.isConnected){stop();return}const now=ts/1000;if(!t0){t0=now;last=now-every}const dt=Math.min(.05,now-(loop.p||now));loop.p=now;const el2=now-t0,left=Math.max(0,Math.ceil(dur-el2));$('[data-t]',box).textContent=left;
    if(el2<dur&&now-last>=every){spawn();last=now}
    const H=box.clientHeight-70;drops.forEach(d=>{if(d.dead)return;d.y+=d.v*dt;d.b.style.transform=`translate(${d.x}px,${d.y}px)`;if(d.y>H-30){d.dead=true;d.b.remove();if(d.ok)SFX.drop()}});
    drops=drops.filter(d=>!d.dead||d.b.isConnected);
    if(el2>=dur&&drops.every(d=>d.dead)||el2>=dur+fallT)return end();raf=requestAnimationFrame(loop)}
  function stop(){cancelAnimationFrame(raf);if(!ended){ended=true;N.music.stop()}}
  function end(){if(ended)return;stop();drops.forEach(d=>d.b.remove());const f=Math.max(0,Math.min(1,(got-wrong*.5)/Math.max(1,shownGood*.8)));
    over.hidden=false;over.innerHTML=`<div><h3>${f>=.8?'ما شاء الله!':f>=.5?'أحسنت!':'حاول مرة أخرى'}</h3><p style="font-size:20px;margin-top:8px">التقطتَ ${got} كلمة صحيحة${wrong?' و'+wrong+' كلمة دخيلة':''}</p></div>`;
    face(f>=.5?'happy':'sad');fin(f,f>=.5,{got,wrong,score})}
  const go=()=>{over.hidden=true;N.music.start();SFX.whoosh();raf=requestAnimationFrame(loop)};
  $('[data-go]',box).onclick=go;if(opt.autostart)go();
  return()=>{if(!ended){if(raf)end();else{ended=true;fin(0,false,{got,wrong,score})}}};
};

/* static view of a question (class buzzer mode) */
N.showQ=(q,el,reveal)=>{const head=`<span class="qtype">${TYPES[q.t]}</span>`;
  if(q.t==='qcm'||q.t==='fill'){const o=q._o||(q._o=shuffle(q.a.map((x,i)=>({x,ok:i===0}))));const qt=q.t==='fill'?esc(q.q).replace('___',`<span class="blank">${reveal?esc(q.a[0]):'؟'}</span>`):esc(q.q);el.innerHTML=`${head}<h2 class="qtext">${qt}</h2><div class="choices">${o.map((c,i)=>`<div class="ch c${i%4+1} ${reveal?(c.ok?'right':'dim'):''}" style="display:grid;place-items:center">${esc(c.x)}</div>`).join('')}</div>`}
  else if(q.t==='tf')el.innerHTML=`${head}<h2 class="qtext">${esc(q.q)}</h2><div class="choices tf"><div class="ch c3 ${reveal?(q.v?'right':'dim'):''}" style="display:grid;place-items:center">صح ✓</div><div class="ch c1 ${reveal?(!q.v?'right':'dim'):''}" style="display:grid;place-items:center">خطأ ✗</div></div>`;
  else if(q.t==='order'){const w=/\s/.test(q.a),p=q._o||(q._o=shuffle(w?q.a.split(/\s+/):graph(q.a)));el.innerHTML=`${head}<h2 class="qtext">${esc(q.q)}</h2><div class="row">${p.map(x=>`<span class="tile" style="display:inline-grid;place-items:center">${esc(x)}</span>`).join('')}</div>${reveal?`<p class="preview" style="margin-top:14px">${esc(q.a)}</p>`:''}`}
  else if(q.t==='match'){el.innerHTML=`${head}<h2 class="qtext">${esc(q.q)}</h2><div class="mgrid"><div class="mcol">${q.pairs.map(p=>`<div class="mt" style="display:grid;place-items:center">${esc(p[0])}</div>`).join('')}</div><div class="mcol">${(reveal?q.pairs:(q._o||(q._o=shuffle(q.pairs)))).map(p=>`<div class="mt" style="display:grid;place-items:center">${esc(p[1])}</div>`).join('')}</div></div>`}
};
})();
/* labels for stacked tables on phones */
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document.documentElement,{childList:true,subtree:true});
