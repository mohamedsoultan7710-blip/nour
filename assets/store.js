/* Nour — données : Supabase (en ligne) ou mode démo (sur cet appareil) */
(function(){
const cfg=window.NOUR_CONFIG||{};
const live=!!(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY&&!/XXXX/.test(cfg.SUPABASE_URL+cfg.SUPABASE_ANON_KEY));
const ALPH='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const genCode=()=>Array.from(crypto.getRandomValues(new Uint32Array(6)),x=>ALPH[x%ALPH.length]).join('');
const normCode=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const uid=()=>(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));

/* ---------- Supabase ---------- */
let sb=null;
async function cli(){if(sb)return sb;if(!window.supabase)await new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';s.onload=res;s.onerror=()=>rej(new Error('تعذّر الاتصال بالإنترنت'));document.head.appendChild(s)});sb=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);return sb}
const ok=r=>{if(r.error)throw new Error(r.error.message);return r.data};
const Live={live:true,genCode,normCode,
  async session(){const c=await cli();const {data}=await c.auth.getSession();const u=data.session?.user;return u?{email:u.email,name:u.user_metadata?.name||''}:null},
  async signUp(email,password,name){const c=await cli();const r=await c.auth.signUp({email,password,options:{data:{name},emailRedirectTo:location.href.split('#')[0]}});if(r.error)throw r.error;return{needConfirm:!r.data.session}},
  async signIn(email,password){const c=await cli();const r=await c.auth.signInWithPassword({email,password});if(r.error)throw r.error},
  async resetPassword(email){const c=await cli();const r=await c.auth.resetPasswordForEmail(email,{redirectTo:location.href.split('#')[0]});if(r.error)throw r.error},
  async signOut(){const c=await cli();await c.auth.signOut()},
  async classes(){const c=await cli();return ok(await c.from('classes').select('*').order('created_at'))},
  async addClass(o){const c=await cli();return ok(await c.from('classes').insert(o).select().single())},
  async delClass(id){const c=await cli();ok(await c.from('classes').delete().eq('id',id))},
  async students(){const c=await cli();return ok(await c.from('students').select('*').order('name'))},
  async addStudents(class_id,names){const c=await cli();for(let k=0;k<3;k++){const r=await c.from('students').insert(names.map(name=>({class_id,name,code:genCode()}))).select();if(!r.error)return r.data;if(!/duplicate|unique/i.test(r.error.message))throw new Error(r.error.message)}throw new Error('أعد المحاولة')},
  async delStudent(id){const c=await cli();ok(await c.from('students').delete().eq('id',id))},
  async renewCode(id){const c=await cli();return ok(await c.from('students').update({code:genCode()}).eq('id',id).select().single())},
  async devoirs(){const c=await cli();return ok(await c.from('devoirs').select('*').order('created_at',{ascending:false}))},
  async saveDevoir(d){const c=await cli();const row={title:d.title,level:d.level,class_id:d.class_id||null,questions:d.questions,active:d.active!==false,due:d.due||null};return ok(d.id?await c.from('devoirs').update(row).eq('id',d.id).select().single():await c.from('devoirs').insert(row).select().single())},
  async delDevoir(id){const c=await cli();ok(await c.from('devoirs').delete().eq('id',id))},
  async results(){const c=await cli();return ok(await c.from('results').select('*').order('created_at',{ascending:false}).limit(5000))},
  async studentLogin(code){const c=await cli();return ok(await c.rpc('student_login',{p_code:normCode(code)}))},
  async submit(code,devoir_id,r){const c=await cli();return ok(await c.rpc('submit_result',{p_code:normCode(code),p_devoir:devoir_id,p_score:r.score,p_max:r.max,p_correct:r.correct,p_total:r.total,p_secs:r.secs}))},
  async setAvatar(code,a){const c=await cli();ok(await c.rpc('set_avatar',{p_code:normCode(code),p_avatar:a}))}
};

/* ---------- Démo (localStorage) ---------- */
const K='nour-demo-v2';
let D;try{D=JSON.parse(localStorage.getItem(K))}catch(e){}
if(!D||!Array.isArray(D.classes))D={teacher:null,session:false,classes:[],students:[],devoirs:[],results:[]};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(D))}catch(e){}};
const now=()=>new Date().toISOString();
function seed(){if(D.classes.length)return;const c={id:uid(),name:'القسم الخامس أ',level:5,created_at:now()};D.classes.push(c);
  ['آمنة','يوسف','حليمة','عبد الرحمن','فاطمة','إبراهيم','مريم','عمر'].forEach(name=>D.students.push({id:uid(),class_id:c.id,name,code:genCode(),avatar:Math.floor(Math.random()*9),created_at:now()}));
  if(window.N)D.devoirs.push({id:uid(),title:'واجب اللغة العربية – مثال',level:5,class_id:c.id,questions:N.clone(N.BANK[5].slice(0,6).concat(N.BANK[5][11])),active:true,due:null,created_at:now()})}
const Demo={live:false,genCode,normCode,
  async session(){return D.session&&D.teacher?{email:D.teacher.email,name:D.teacher.name}:null},
  async signUp(email,p,name){D.teacher={email,name};D.session=true;seed();save();return{needConfirm:false}},
  async signIn(email){if(!D.teacher)D.teacher={email,name:''};D.session=true;seed();save()},
  async resetPassword(){},
  async signOut(){D.session=false;save()},
  async classes(){return D.classes},
  async addClass(o){const c={id:uid(),created_at:now(),...o};D.classes.push(c);save();return c},
  async delClass(id){D.classes=D.classes.filter(c=>c.id!==id);const st=D.students.filter(s=>s.class_id===id).map(s=>s.id);D.students=D.students.filter(s=>s.class_id!==id);D.results=D.results.filter(r=>!st.includes(r.student_id));D.devoirs.forEach(d=>{if(d.class_id===id)d.class_id=null});save()},
  async students(){return D.students.slice().sort((a,b)=>a.name.localeCompare(b.name,'ar'))},
  async addStudents(class_id,names){const out=names.map(name=>({id:uid(),class_id,name,code:genCode(),avatar:0,created_at:now()}));D.students.push(...out);save();return out},
  async delStudent(id){D.students=D.students.filter(s=>s.id!==id);D.results=D.results.filter(r=>r.student_id!==id);save()},
  async renewCode(id){const s=D.students.find(x=>x.id===id);s.code=genCode();save();return s},
  async devoirs(){return D.devoirs.slice().sort((a,b)=>b.created_at.localeCompare(a.created_at))},
  async saveDevoir(d){let x=d.id&&D.devoirs.find(v=>v.id===d.id);const row={title:d.title,level:d.level,class_id:d.class_id||null,questions:d.questions,active:d.active!==false,due:d.due||null};if(x)Object.assign(x,row);else{x={id:uid(),created_at:now(),...row};D.devoirs.push(x)}save();return x},
  async delDevoir(id){D.devoirs=D.devoirs.filter(d=>d.id!==id);D.results=D.results.filter(r=>r.devoir_id!==id);save()},
  async results(){return D.results.slice().sort((a,b)=>b.created_at.localeCompare(a.created_at))},
  async studentLogin(code){const s=D.students.find(x=>x.code===normCode(code));if(!s)return null;const c=D.classes.find(x=>x.id===s.class_id)||{name:'',level:3};
    return{student:{id:s.id,name:s.name,avatar:s.avatar||0},klass:{name:c.name,level:c.level},devoirs:D.devoirs.filter(d=>d.class_id===s.class_id&&d.active).sort((a,b)=>b.created_at.localeCompare(a.created_at)).map(d=>({id:d.id,title:d.title,level:d.level,questions:d.questions,due:d.due,created_at:d.created_at})),results:D.results.filter(r=>r.student_id===s.id).map(r=>({devoir_id:r.devoir_id,score:r.score,max:r.max,created_at:r.created_at}))}},
  async submit(code,devoir_id,r){const s=D.students.find(x=>x.code===normCode(code));if(!s)throw new Error('رمز غير صالح');D.results.push({id:uid(),student_id:s.id,devoir_id,score:r.score,max:r.max,correct:r.correct,total:r.total,secs:r.secs,created_at:now()});save();return true},
  async setAvatar(code,a){const s=D.students.find(x=>x.code===normCode(code));if(s){s.avatar=a;save()}}
};
window.Store=live?Live:Demo;
})();
