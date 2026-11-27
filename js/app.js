// Image paths (swap a file in assets/img, keep the name)
const IMG={
  yard:'assets/img/yard.jpg',
  basket:'assets/img/basket.jpg',
  badm:'assets/img/badm.jpg',
  tt:'assets/img/tt.jpg',
  carrom:'assets/img/carrom.jpg',
  chess:'assets/img/chess.jpg',
  ps5:'assets/img/ps5.jpg',
  logo:'assets/img/logo.png'
};
document.querySelectorAll('[data-img]').forEach(i=>i.src=IMG[i.dataset.img]);

// ---------- Config ----------
const CLOSED_DAYS=[5,6];               // 0=Sun … 5=Fri, 6=Sat
const HOURS=[9,10,11,12,13,14,15,16];  // last slot ends at 5 pm
const MAX_PER_DAY=2;
const REG_RE=/^\d{8}$/;                // 8-digit registration number
const RES=[
 {id:'court',zone:'yard',name:'Multi-sport court',sports:['Futsal','Basketball','Badminton'],note:'One court shared by all three sports. Booking one blocks the others.',wide:1,
  imgs:{Futsal:['yard','center'],Basketball:['basket','center'],Badminton:['badm','center']}},
 {id:'tt',zone:'indoor',name:'Table tennis',note:'Rackets and balls at the desk.',img:'tt'},
 {id:'carrom',zone:'indoor',name:'Carrom',note:'Board and strikers provided.',img:'carrom'},
 {id:'chess',zone:'indoor',name:'Chess',note:'Boards and clocks provided.',img:'chess',pos:'50% 82%'},
 {id:'ludo',zone:'indoor',name:'Ludo',note:'Up to 4 players.'},
 {id:'ps5',zone:'indoor',name:'PS5',note:'Controllers at the desk. Up to 4 players.',img:'ps5'}
];

// ---------- State ----------
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let zone='yard',date=null,sel={res:null,hs:[]},sport='Futsal',B=[];
try{B=JSON.parse(localStorage.getItem('uap-bookings')||'[]')}catch(e){}
const save=()=>{try{localStorage.setItem('uap-bookings',JSON.stringify(B))}catch(e){}};
let accounts=[];try{accounts=JSON.parse(localStorage.getItem('uap-accounts')||'[]')}catch(e){}
let currentUser=null;try{currentUser=JSON.parse(sessionStorage.getItem('uap-session')||'null')}catch(e){}
const saveAccounts=()=>localStorage.setItem('uap-accounts',JSON.stringify(accounts));
const ADMIN_EMAIL='admin@uap.edu',ADMIN_PASSWORD='PlayDeckAdmin2026!';
let adminMode=false;
const hashPassword=async value=>{if(window.crypto&&crypto.subtle){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));return [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,'0')).join('')}return 'demo-'+btoa(unescape(encodeURIComponent(value)))};
const setSession=user=>{currentUser=user;if(user)sessionStorage.setItem('uap-session',JSON.stringify(user));else sessionStorage.removeItem('uap-session');updateAccountMenu();};
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const fmt=h=>(h%12||12)+(h<12?' am':' pm'),rng=h=>fmt(h)+' – '+fmt(h+1);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// Demo only: some slots look already taken
const seeded=(r,d,h)=>{let n=h*7+RES.findIndex(x=>x.id===r)*13;for(const c of d)n+=c.charCodeAt(0);return n%6===0};
const taken=(r,d,h)=>seeded(r,d,h)||B.some(b=>b.res===r&&b.date===d&&b.h===h&&(b.status||'Booked')==='Booked');
const past=(d,h)=>d===ymd(new Date())&&h<=new Date().getHours();

// ---------- Dates (Sunday to Thursday only) ----------
const days=[];for(let i=0;days.length<7;i++){const d=new Date();d.setDate(d.getDate()+i);if(!CLOSED_DAYS.includes(d.getDay()))days.push(d)}
date=ymd(days[0]);
function renderDates(){$('#dates').innerHTML=days.map(d=>`<button data-d="${ymd(d)}" aria-pressed="${ymd(d)===date}">${ymd(d)===ymd(new Date())?'Today':d.toLocaleDateString('en',{weekday:'short'})}<b>${d.getDate()}</b>${d.toLocaleDateString('en',{month:'short'})}</button>`).join('')}

// ---------- Cards ----------
function renderGrid(){
 $('#grid').innerHTML=RES.filter(r=>r.zone===zone).map(r=>{
  const chips=r.sports?`<div class="chips" role="group" aria-label="Sport">${r.sports.map(s=>`<button data-sport="${s}" aria-pressed="${s===sport}">${s}</button>`).join('')}</div>`:'';
  const slots=HOURS.map(h=>{const p=past(date,h),off=p||taken(r.id,date,h),on=sel.res===r.id&&sel.hs.includes(h);
   return `<button class="slot" data-r="${r.id}" data-h="${h}" aria-pressed="${on}" ${off?'disabled':''}>${rng(h)}<em>${off?(p?'passed':'booked'):'free'}</em></button>`}).join('');
  const [k,pos]=r.imgs?r.imgs[sport]:[r.img,r.pos||'center'];
  const media=k?`<img src="${IMG[k]}" alt="${r.sports?sport:r.name} at UAP" style="object-position:${pos}">`:`<div class="ludo" aria-hidden="true"><i></i><i></i><i></i><i></i></div>`;
  return `<article class="card${r.wide?' wide':''}"><div class="media">${media}</div><div class="body"><h3>${r.name}</h3><small>${r.note}</small>${chips}<div class="slots">${slots}</div></div></article>`}).join('');
 renderBar();
}
function renderBar(){
 const r=RES.find(x=>x.id===sel.res);
 if(!r||!sel.hs.length){$('#bar').classList.remove('on');return}
 const hs=[...sel.hs].sort((a,b)=>a-b);
 $('#barTxt').innerHTML=`<b>${r.sports?sport:r.name}</b> · ${fmt(hs[0])} – ${fmt(hs[hs.length-1]+1)}`;
 $('#bar').classList.add('on');
}

// ---------- Events ----------
document.addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t)return;
 if(t.dataset.zone){zone=t.dataset.zone;sel={res:null,hs:[]};$$('.zones button').forEach(b=>b.setAttribute('aria-pressed',b===t));renderGrid()}
 else if(t.dataset.d){date=t.dataset.d;sel={res:null,hs:[]};renderDates();renderGrid()}
 else if(t.dataset.sport){sport=t.dataset.sport;renderGrid()}
 else if(t.classList.contains('slot')){
  const h=+t.dataset.h,r=t.dataset.r;
  if(sel.res!==r)sel={res:r,hs:[h]};
  else if(sel.hs.includes(h))sel.hs=sel.hs.filter(x=>x!==h);
  else{const n=[...sel.hs,h].sort((a,b)=>a-b);sel.hs=(n.length<=MAX_PER_DAY&&n[n.length-1]-n[0]===n.length-1)?n:[h]}
  renderGrid()}
 else if(t.id==='go')openForm();
 
 else if(t.dataset.cancel){const b=B.find(b=>b.code+b.h===t.dataset.cancel);if(b&&currentUser&&(b.email===currentUser.email||b.sid===currentUser.sid)){b.status='Cancelled';save();renderMine();renderGrid()}}
});
document.addEventListener('input',e=>{if(e.target.id==='sid'||e.target.id==='lookId')e.target.value=e.target.value.replace(/\D/g,'').slice(0,8)});

// ---------- Booking form ----------
function openForm(){
 if(!currentUser){openAuth('login','Please log in or create a student account before booking.');return}
 const r=RES.find(x=>x.id===sel.res),hs=[...sel.hs].sort((a,b)=>a-b);
 $('#dlg').innerHTML=`<form method="dialog" id="f" novalidate>
 <h3>Confirm your booking</h3>
 <p class="sub">${r.sports?sport:r.name} · ${new Date(date+'T00:00').toLocaleDateString('en',{weekday:'long',day:'numeric',month:'short'})} · ${fmt(hs[0])} – ${fmt(hs[hs.length-1]+1)}</p>
 <label for="nm">Full name</label><input id="nm" autocomplete="name" value="${esc(currentUser.name)}">
 <label for="sid">Registration no. (8 digits)</label><input id="sid" inputmode="numeric" maxlength="8" placeholder="e.g. 22101045" value="${esc(currentUser.sid)}" readonly>
 <div class="row"><div><label for="dept">Department</label><select id="dept"><option>CSE</option><option>EEE</option><option>Civil</option><option>Architecture</option><option>BBA</option><option>English</option><option>Law</option><option>Pharmacy</option><option>Other</option></select></div>
 <div><label for="ph">Mobile</label><input id="ph" inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(currentUser.phone || "")}"></div></div>
 <label style="display:flex;gap:8px;align-items:flex-start;font-weight:600"><input type="checkbox" id="ck" style="width:20px;margin-top:3px"> I will carry my UAP ID card to the venue.</label>
 <div class="err" id="err" role="alert"></div>
 <div style="display:flex;gap:10px;margin-top:8px"><button class="btn" type="submit">Confirm booking</button><button class="btn alt" type="button" id="x">Cancel</button></div></form>`;
 $('#dlg').showModal();
 $('#x').onclick=()=>$('#dlg').close();
 $('#f').onsubmit=ev=>{ev.preventDefault();submit(r,hs)};
}
// Replace with a real lookup against the university database when a backend exists.
function verifyReg(id){return REG_RE.test(id)}
function submit(r,hs){
 const v=id=>$('#'+id).value.trim(),err=m=>{$('#err').textContent=m};
 const name=v('nm'),sid=v('sid'),ph=v('ph');
 if(name.length<3)return err('Enter your full name.');
 if(!verifyReg(sid))return err('Enter your 8-digit registration number, digits only.');
 if(!/^01[3-9]\d{8}$/.test(ph))return err('Enter an 11-digit mobile number starting with 01.');
 if(!$('#ck').checked)return err('Tick the box to confirm you will carry your ID card.');
 if(hs.some(h=>taken(r.id,date,h)))return err('That slot was just booked. Pick another.');
 const used=B.filter(b=>b.sid===sid&&b.date===date&&(b.status||'Booked')==='Booked').length;
 if(used+hs.length>MAX_PER_DAY)return err(`The limit is ${MAX_PER_DAY} hours per student per day. You already have ${used}.`);
 const code='UAP-'+Math.random().toString(36).slice(2,6).toUpperCase();
 hs.forEach(h=>B.push({code,res:r.id,sport:r.sports?sport:r.name,date,h,sid,name,phone:ph,dept:v('dept'),email:currentUser.email,status:'Booked',createdAt:new Date().toISOString()}));
 save();sel={res:null,hs:[]};renderGrid();
 $('#dlg').innerHTML=`<div class="ticket"><h3>You’re booked, ${esc(name.split(' ')[0])}.</h3>
 <div class="code">${code}</div><p>${esc(r.sports?sport:r.name)} · ${date} · ${fmt(hs[0])} – ${fmt(hs[hs.length-1]+1)}</p>
 <p class="sub" style="margin:8px 0 16px">Show this code and your ID card at the venue.</p><button class="btn" onclick="dlg.close()">Done</button></div>`;
}

// ---------- Accounts, booking history and admin ----------
function updateAccountMenu(){
 const logged=!!currentUser;
 $('#accountTrigger').textContent=logged?`${currentUser.name.split(' ')[0]} ▾`:'My Account ▾';
 $('#accountSummary').innerHTML=logged?`<b>${esc(currentUser.name)}</b><small>${esc(currentUser.email)}</small><small>Reg. ${esc(currentUser.sid)}</small>`:'Welcome to UAP PlayDeck';
 $('#menuLogin').hidden=logged;$('#menuLogout').hidden=!logged;
}
function openAuth(mode='login',notice=''){
 const signup=mode==='signup';
 $('#dlg').innerHTML=`<form method="dialog" id="authForm" novalidate><h3>${signup?'Create student account':'Student login'}</h3><p class="sub">${notice||(signup?'Create an account to manage your bookings.':'Log in to access your booking history.')}</p>
 ${signup?`<label for="authName">Full name</label><input id="authName" autocomplete="name"><label for="authSid">8-digit registration number</label><input id="authSid" inputmode="numeric" maxlength="8"><label for="authPhone">Mobile number</label><input id="authPhone" inputmode="tel" placeholder="01XXXXXXXXX">`:''}
 <label for="authEmail">Email</label><input id="authEmail" type="email" autocomplete="email"><label for="authPassword">Password (minimum 8 characters)</label><input id="authPassword" type="password" minlength="8">
 <div class="err" id="authErr" role="alert"></div><div class="auth-actions"><button class="btn" type="submit">${signup?'Create account':'Log in'}</button><button class="btn alt" type="button" id="authSwitch">${signup?'I already have an account':'Create new account'}</button><button class="btn alt" type="button" id="x">Close</button></div></form>`;
 $('#dlg').showModal();$('#x').onclick=()=>$('#dlg').close();$('#authSwitch').onclick=()=>openAuth(signup?'login':'signup');
 $('#authForm').onsubmit=async ev=>{
  ev.preventDefault();const val=id=>$('#'+id).value.trim(),email=val('authEmail').toLowerCase(),password=val('authPassword');
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return $('#authErr').textContent='Enter a valid email address.';
  if(password.length<8)return $('#authErr').textContent='Password must contain at least 8 characters.';
  const digest=await hashPassword(password);
  if(signup){
   const name=val('authName'),sid=val('authSid'),phone=val('authPhone');
   if(name.length<3)return $('#authErr').textContent='Enter your full name.';
   if(!REG_RE.test(sid))return $('#authErr').textContent='Enter an 8-digit registration number.';
   if(!/^01[3-9]\d{8}$/.test(phone))return $('#authErr').textContent='Enter a valid 11-digit mobile number.';
   if(accounts.some(a=>a.email===email||a.sid===sid))return $('#authErr').textContent='An account already exists with this email or registration number.';
   accounts.push({name,sid,phone,email,passwordHash:digest});saveAccounts();setSession({name,sid,phone,email});$('#dlg').close();renderMine();
  }else{
   const user=accounts.find(a=>a.email===email&&a.passwordHash===digest);
   if(!user)return $('#authErr').textContent='Incorrect email or password, or account not found.';
   setSession({name:user.name,sid:user.sid,phone:user.phone,email:user.email});$('#dlg').close();renderMine();
  }
 };
}
function renderMine(){
 const el=$('#mineList');if(!currentUser){el.innerHTML='<p class="sub">Log in to view your bookings and booking history.</p>';return}
 const mine=B.filter(b=>b.email===currentUser.email||b.sid===currentUser.sid).sort((a,b)=>b.date.localeCompare(a.date)||b.h-a.h);
 el.innerHTML=mine.length?mine.map(b=>`<div class="bk"><span><b>${esc(b.sport)}</b> · ${esc(b.date)} · ${rng(b.h)}<br><small>${esc(b.code)} · ${esc(b.status||'Booked')}</small></span>${b.status==='Cancelled'?'<span class="status-cancel">Cancelled</span>':`<button data-cancel="${b.code+b.h}">Cancel</button>`}</div>`).join(''):'<p class="sub">No bookings yet. Choose a slot above to make your first booking.</p>';
}
function openAdminLogin(){
 $('#dlg').innerHTML=`<form method="dialog" id="adminLogin" novalidate><h3>Administrator login</h3><p class="sub">Restricted administrator access.</p><label for="adminEmail">Admin email</label><input id="adminEmail" type="email"><label for="adminPass">Password</label><input id="adminPass" type="password"><div class="err" id="adminErr"></div><div class="auth-actions"><button class="btn" type="submit">Access dashboard</button><button class="btn alt" type="button" id="x">Close</button></div></form>`;
 $('#dlg').showModal();$('#x').onclick=()=>$('#dlg').close();
 $('#adminLogin').onsubmit=e=>{e.preventDefault();if($('#adminEmail').value.trim().toLowerCase()!==ADMIN_EMAIL||$('#adminPass').value!==ADMIN_PASSWORD)return $('#adminErr').textContent='Invalid administrator credentials.';adminMode=true;$('#dlg').close();renderAdmin();$('#adminPanel').hidden=false;$('#adminPanel').scrollIntoView({behavior:'smooth'});};
}
function renderAdmin(){
 if(!adminMode)return;
 const active=B.filter(b=>(b.status||'Booked')==='Booked').length;
 $('#adminStats').innerHTML=`<div><b>${B.length}</b><span>Booking entries</span></div><div><b>${active}</b><span>Active slots</span></div><div><b>${accounts.length}</b><span>Student accounts</span></div>`;
 const rows=[...B].sort((a,b)=>b.date.localeCompare(a.date)||b.h-a.h);
 $('#adminList').innerHTML=`<h3 style="margin:22px 0 8px">All bookings</h3>${rows.length?rows.map((b,i)=>`<article class="admin-booking"><div><b>${esc(b.name)}</b> · ${esc(b.sport)}<p>${esc(b.date)} · ${rng(b.h)} · ${esc(b.code)}</p><small>Reg: ${esc(b.sid)} · ${esc(b.dept||'—')} · ${esc(b.phone||'—')} · ${esc(b.email||'Legacy booking')}</small><br><small>Status: ${esc(b.status||'Booked')}</small></div>${(b.status||'Booked')==='Booked'?`<button class="btn admin-cancel" data-admin-cancel="${i}">Cancel slot</button>`:''}</article>`).join(''):'<p class="sub">No booking records available.</p>'}<h3 style="margin:26px 0 8px">Registered student accounts</h3>${accounts.length?accounts.map(a=>`<article class="admin-booking"><div><b>${esc(a.name)}</b><p>${esc(a.email)}</p><small>Registration: ${esc(a.sid)} · Mobile: ${esc(a.phone)}</small></div></article>`).join(''):'<p class="sub">No student accounts registered.</p>'}`;
}
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-account-action]');
 if(action){$('#accountMenu').classList.remove('open');$('#accountTrigger').setAttribute('aria-expanded','false');
  if(action.dataset.accountAction==='login')openAuth('login');
  if(action.dataset.accountAction==='bookings'){if(!currentUser)openAuth('login');else{$('#mine').scrollIntoView({behavior:'smooth'});renderMine()}}
  if(action.dataset.accountAction==='profile'){if(!currentUser)openAuth('login');else alert(`Name: ${currentUser.name}\nEmail: ${currentUser.email}\nRegistration: ${currentUser.sid}\nMobile: ${currentUser.phone}`)}
  if(action.dataset.accountAction==='logout'){setSession(null);renderMine()}
  if(action.dataset.accountAction==='admin')openAdminLogin();
 }
 const cancel=e.target.closest('[data-admin-cancel]');
 if(cancel){const rows=[...B].sort((a,b)=>b.date.localeCompare(a.date)||b.h-a.h),target=rows[+cancel.dataset.adminCancel];if(target&&confirm('Cancel this booking slot?')){target.status='Cancelled';target.cancelledAt=new Date().toISOString();save();renderAdmin();renderMine();renderGrid()}}
});
$('#accountTrigger').addEventListener('click',()=>{const open=$('#accountMenu').classList.toggle('open');$('#accountTrigger').setAttribute('aria-expanded',String(open))});
document.addEventListener('click',e=>{if(!e.target.closest('#accountWrap')){$('#accountMenu').classList.remove('open');$('#accountTrigger').setAttribute('aria-expanded','false')}});
updateAccountMenu();renderMine();
renderDates();renderGrid();
