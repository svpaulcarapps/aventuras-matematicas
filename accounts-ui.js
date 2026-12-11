import {caraCuenta} from './cara-cuenta.js?v=20261211';
import {COSTUMES} from './costumes.js?v=20261210-fotogramas';
import {DEFAULT_SCHOOL,schoolName,schoolOptions} from './schools.js?v=20261120-guia-v2';
import {avatarSvg,DEFAULT_AVATAR} from './avatar.js?v=20261210-fotogramas';
const $=s=>document.querySelector(s),esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rooms=(selected='3A')=>['1','2','3','4','5','6'].flatMap(g=>['A','B','C','D'].map(c=>g+c)).map(r=>`<option value="${r}" ${r===selected?'selected':''}>${r[0]}º${r[1]}</option>`).join('');
let account=null,adminKey='',hooks;
const avatarFromLanguage=new URLSearchParams(location.search).get('avatar')==='lengua';
const profileFromLanguage=avatarFromLanguage||new URLSearchParams(location.search).get('cuenta')==='lengua';
const languageAccount='https://svpaulcarapps.github.io/el-secreto-de-las-palabras/';
function useLanguageHeader(){
 if(!profileFromLanguage)return;
 document.title='Mi cuenta · El secreto de las palabras';
 document.documentElement.classList.add('language-account');
 const header=$('header'),brand=$('#home-link'),logo=brand.querySelector('img'),title=brand.lastElementChild;
 brand.href=languageAccount;
 logo.src=languageAccount+'logo-lengua.png';
 logo.alt='';
 title.replaceChildren(document.createTextNode('Aventuras de Lengua'),document.createElement('br'));
 const name=document.createElement('b');name.textContent='El secreto de las palabras';title.append(name);
 const tag=header.querySelector('.level-tag');if(tag)tag.textContent='LENGUA · PRIMARIA';
 const footer=$('footer'), label=document.createElement('strong'), motto=document.createElement('span'), credit=document.createElement('span'), link=document.createElement('a'), badge=document.createElement('img');
 label.textContent='★ El secreto de las palabras';
 motto.textContent='Lee. Escucha. Descubre.';
 credit.textContent='Creador: Carlos Mercader Conesa';
 link.href='https://svpaulcarapps.github.io/aventuras-matematicas/';
 badge.src='assets/art/oaoa-logo-v5.webp';badge.alt='';badge.width=28;badge.height=28;
 link.append(badge,document.createTextNode(' Aventuras Matemáticas ↗'));
 footer.replaceChildren(label,motto,credit,link);
 header.addEventListener('click',event=>{
  const target=event.target.closest('#home-link,#ranking-link,#teacher-link,#learn-link');
  if(!target)return;
  event.preventDefault();event.stopImmediatePropagation();
  const panel={'ranking-link':'Ranking','teacher-link':'Profesor','learn-link':'Cómo se juega'}[target.id];
  const url=new URL(languageAccount);if(panel)url.searchParams.set('panel',panel);
  location.assign(url.href);
 },true);
}
async function api(body,query=''){const response=await fetch('/api/accounts'+query,{method:body?'POST':'GET',headers:{...(body?{'Content-Type':'application/json'}:{}),...(adminKey?{'X-Accounts-Key':adminKey}:{})},...(body?{body:JSON.stringify(body)}:{})});const data=await response.json();if(!response.ok)throw Error(data.error||'No se ha podido conectar.');return data}
function setAccount(a){account=a;window.oaoaAccount=a;const pl=$('#pupil-link');if(pl)pl.title=a?'Mi cuenta · '+a.name:'Mi cuenta';caraCuenta(a);hooks.onAccount(a)}
export function setupAccounts(options){hooks=options;const nav=$('header nav');for(const [id,label,handler] of [['pupil-link','Mi cuenta',showAccount]]){const b=document.createElement('button');b.id=id;b.textContent=label;b.onclick=()=>hooks.leave(handler);if(nav.querySelector('[data-panel="Mi cuenta"]')){b.hidden=true;b.style.display='none'}nav.insertBefore(b,$('#teacher-link'))}window.oaoaOpenAccounts=showAdmin;useLanguageHeader();const resetToken=new URLSearchParams(location.search).get('reset');if(resetToken){const clean=new URL(location.href);clean.searchParams.delete('reset');history.replaceState(null,'',clean)}return api().then(d=>{setAccount(d.account);if(/^[a-f0-9]{64}$/.test(resetToken||''))showReset(resetToken);else if(avatarFromLanguage){if(account)showAvatar();else showAccount()}else if(profileFromLanguage)showAccount()}).catch(()=>{if(/^[a-f0-9]{64}$/.test(resetToken||''))showReset(resetToken);else if(profileFromLanguage)showAccount()});}
function showAccount(register=false){
 loadAvatarStyles();
 const app=$('#app');if(account){app.innerHTML=`<section class="account-page account-profile"><div class="account-stage profile-stage"><div class="account-hero profile-hero"><span class="profile-kicker">TU PERFIL</span><h1>Hola, ${esc(account.name)}</h1><div class="profile-avatar">${avatarSvg(account.avatar)}</div><p class="profile-class">Clase ${esc(account.room[0]+'º'+account.room[1])} · ${esc(schoolName(account.school))}</p><div class="account-actions"><button id="edit-avatar" class="primary">Elegir personaje</button><button id="account-play" class="secondary">¡A jugar!</button></div></div><div class="account-panel profile-panel"><div class="profile-stats"><div class="profile-stat"><span class="reward-coin reward-coin-inline" aria-hidden="true">★</span><b>${Number(account.coins||0)}</b><small>Monedas</small></div><div class="profile-stat"><span class="profile-stat-icon" aria-hidden="true">🏆</span><b>${Number(account.points||0)}</b><small>Puntos del ranking</small></div></div><h2 class="profile-h">Tus datos</h2><dl class="profile-data"><div><dt>Usuario</dt><dd>${esc(account.username||account.code)}</dd></div><div><dt>Identificador</dt><dd>${esc(account.code)}</dd></div><div><dt>Correo de recuperación</dt><dd>${account.email?esc(account.email):'sin guardar'}</dd></div></dl>${account.email?'':'<p class="account-notice">Guarda un correo de tu familia: si olvidas la contraseña, te enviaremos un enlace para crear otra.</p>'}<h2 class="profile-h">Ajustes</h2><div class="profile-settings"><button id="account-name-change" class="secondary">Cambiar mi nombre</button><button id="account-room-change" class="secondary">Cambiar de clase</button><button id="account-password" class="secondary">Cambiar contraseña</button><button id="account-email" class="secondary">${account.email?'Cambiar correo':'Guardar correo'}</button></div><button id="account-logout" class="profile-logout">Salir de mi cuenta</button><p id="account-error" role="alert"></p></div></div></section>`;$('#edit-avatar').onclick=showAvatar;$('#account-name-change').onclick=showChangeName;$('#account-room-change').onclick=showChangeRoom;$('#account-password').onclick=showChangePassword;$('#account-email').onclick=showEmail;if(profileFromLanguage)$('#account-play').textContent='Volver a Lengua';$('#account-play').onclick=profileFromLanguage?()=>location.assign(languageAccount):hooks.home;$('#account-logout').onclick=async()=>{try{await api({action:'logout'});setAccount(null);showAccount()}catch(e){$('#account-error').textContent=e.message}};return}
 app.innerHTML=`<section class="account-page account-entry"><span class="eyebrow">TU CUENTA DE JUEGO</span><h1>${register?'Crea tu cuenta':'Entra en tu cuenta'}</h1><p>Guarda tus puntos y tu avatar. No compartas tu contraseña con otros alumnos.</p><div class="account-stage"><div class="account-hero"><div class="account-lineup" aria-hidden="true">${['girl','curly','vulpi','boy','bob','amina','bruno'].map(id=>avatarSvg({...DEFAULT_AVATAR,character:id},'')).join('')}</div><p class="account-hero-text">${register?'Crea tu cuenta y después elige tu personaje y tus atuendos.':'Entra para recuperar tu personaje, tus monedas y tus atuendos.'}</p><div class="account-actions"><button id="guest-play" class="secondary">Seguir como invitado</button><button id="guest-avatar" class="secondary">Probar personajes</button></div><p class="account-guest-note">Como invitado puedes probar el avatar, pero no guardarlo.</p></div><div class="account-panel"><div class="account-tabs"><button id="login-tab" class="secondary" aria-pressed="${!register}">Ya tengo cuenta</button><button id="register-tab" class="secondary" aria-pressed="${register}">Crear cuenta</button></div><form id="pupil-form" class="account-form"><label>${register?'Usuario de acceso':'Usuario'}<input name="login" maxlength="24" minlength="3" ${register?'pattern="[a-z0-9]{3,24}" placeholder="Ej.: analopez18" autocapitalize="none" spellcheck="false"':''} required autocomplete="username"></label>${register?'<p>Escribe tu usuario <strong>todo junto y en minúsculas</strong>, sin espacios ni tildes. Formato recomendado: nombre + primer apellido + las dos últimas cifras del año de nacimiento. Ejemplo: analopez18.</p><label>Nombre que mostrarás en clase<input name="displayName" maxlength="24" minlength="2" required placeholder="Ej.: Ana López" autocomplete="off"></label>':''}${register ? `<label>Colegio<select name="school" required><option value="">Elige tu colegio</option>${schoolOptions('')}</select></label><label>Curso<select name="course">${['1','2','3','4','5','6'].map(g=>`<option value="${g}" ${(localStorage.getItem('oaoa-room')||'3A')[0]===g?'selected':''}>${g}.º Primaria</option>`).join('')}</select></label><label>Clase<select name="room">${rooms(localStorage.getItem('oaoa-room')||'3A')}</select></label>` : ''}<label>Contraseña<input name="password" type="password" minlength="6" maxlength="64" required autocomplete="${register?'new-password':'current-password'}"></label>${register?'<label>Repite la contraseña<input name="confirm" type="password" minlength="6" maxlength="64" required autocomplete="new-password"></label><p>¿Ya tenías puntos? Pide al profesor que cree o vincule tu cuenta a tu alias anterior. Nadie puede reclamar esos puntos sin su ayuda.</p>':'<p><button type="button" id="forgot-password" class="secondary">He olvidado mi contraseña</button></p>'}<button class="primary">${register?'Crear mi cuenta':'Entrar'}</button><p id="account-error" role="alert"></p></form></div></div></section>`;
 const course=$('#pupil-form [name=course]'),room=$('#pupil-form [name=room]');const updateRooms=()=>{room.innerHTML=rooms(course.value+'A').split('</option>').filter(s=>s.includes('value="'+course.value)).join('</option>')+'</option>'};if(register){updateRooms();course.onchange=updateRooms;}$('#login-tab').onclick=()=>showAccount(false);$('#register-tab').onclick=()=>showAccount(true);$('#guest-play').onclick=profileFromLanguage?()=>location.assign(languageAccount):hooks.home;$('#guest-avatar').onclick=showAvatar;if(!register)$('#forgot-password').onclick=showForgot;$('#pupil-form').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget,button=form.querySelector('button');button.disabled=true;try{const d=new FormData(form);if(register&&d.get('password')!==d.get('confirm'))throw Error('Las contraseñas no coinciden.');const result=await api(register?{action:'register',username:d.get('login'),name:d.get('displayName'),school:d.get('school'),room:d.get('room'),password:d.get('password')}:{action:'login',login:d.get('login'),password:d.get('password')});setAccount(result.account);if(avatarFromLanguage&&account)showAvatar();else showAccount()}catch(e){$('#account-error').textContent=e.message}finally{button.disabled=false}};
}
function showChangeRoom(){
 const app=$('#app');
 app.innerHTML=`<section class="account-page"><h1>Cambiar de clase</h1>
 <p>Colegio: ${esc(schoolName(account.school))}</p>
 <form id="change-room" class="account-form">
 <label>Nueva clase<select name="room" required>${rooms(account.room)}</select></label>
 <div class="account-actions"><button type="submit" class="primary">Guardar clase</button><button type="button" id="cancel-room" class="secondary">Cancelar</button></div>
 <p id="room-error" role="alert"></p></form></section>`;
 $('#cancel-room').onclick=()=>showAccount();
 $('#change-room').onsubmit=async event=>{
  event.preventDefault();
  const form=event.currentTarget;
  const room=new FormData(form).get('room');
  const buttons=[...form.querySelectorAll('button')];
  buttons.forEach(button=>button.disabled=true);
  try{
   const result=await api({action:'changeRoom',room});
   setAccount(result.account);
   showAccount();
   const status=$('#account-error');
   status.setAttribute('role','status');
   status.textContent='Clase guardada.';
  }catch(error){
   form.querySelector('#room-error').textContent=error.message;
  }finally{
   buttons.forEach(button=>button.disabled=false);
  }
 };
}

function showChangeName(){
 const app=$('#app');
 app.innerHTML=`<section class="account-page"><h1>Cambiar mi nombre</h1><p>Es el nombre que verán tus compañeros en el ranking de todos los juegos.</p>
 <form id="name-form" class="account-form">
 <label>Nombre a mostrar<input name="name" maxlength="24" minlength="2" required autocomplete="nickname" value="${esc(account.name||'')}"></label>
 <p>${account.username?'Para entrar seguirás usando tu usuario <strong>'+esc(account.username)+'</strong>.':'Para entrar podrás usar el nombre nuevo o tu identificador <strong>'+esc(account.code||'')+'</strong>.'}</p>
 <button class="primary">Guardar nombre</button><button type="button" class="secondary" id="name-back">Volver a mi cuenta</button>
 <p id="name-error" role="alert"></p></form></section>`;
 const form=$('#name-form'),back=$('#name-back'),message=$('#name-error'),submit=form.querySelector('button:not([type])');
 back.onclick=()=>showAccount();
 form.onsubmit=async event=>{
  event.preventDefault();submit.disabled=back.disabled=true;message.textContent='';
  try{const result=await api({action:'changeName',name:new FormData(form).get('name')});setAccount(result.account);showAccount();const status=$('#account-error');status.setAttribute('role','status');status.textContent='Nombre guardado. Así aparecerás en los rankings.'}
  catch(error){message.textContent=error.message}finally{submit.disabled=back.disabled=false}
 };
}

function showEmail(){
 const app=$('#app');
 app.innerHTML=`<section class="account-page"><h1>Correo de recuperación</h1><p>Si olvidas la contraseña, enviaremos a este correo un enlace para crear una nueva. Mejor que sea el correo de tu familia.</p>
 <form id="email-form" class="account-form">
 <label>Correo electrónico<input name="email" type="email" maxlength="120" autocomplete="email" placeholder="familia@gmail.com" value="${esc(account.email||'')}"></label>
 <p>Déjalo vacío y guarda si quieres borrarlo.</p>
 <button class="primary">Guardar correo</button><button type="button" class="secondary" id="email-back">Volver a mi cuenta</button>
 <p id="email-error" role="alert"></p></form></section>`;
 const form=$('#email-form'),back=$('#email-back'),message=$('#email-error'),submit=form.querySelector('button:not([type])');
 back.onclick=()=>showAccount();
 form.onsubmit=async event=>{
  event.preventDefault();submit.disabled=back.disabled=true;message.textContent='';
  try{const result=await api({action:'setEmail',email:new FormData(form).get('email')});setAccount(result.account);showAccount();const status=$('#account-error');status.setAttribute('role','status');status.textContent=result.account.email?'Correo guardado.':'Correo borrado.'}
  catch(error){message.textContent=error.message}finally{submit.disabled=back.disabled=false}
 };
}

function showForgot(){
 const app=$('#app');
 app.innerHTML=`<section class="account-page"><h1>He olvidado mi contraseña</h1><p>Escribe tu usuario o tu identificador (SV-…). Si tu cuenta tiene un correo guardado, te enviaremos un enlace para crear una contraseña nueva.</p>
 <form id="forgot-form" class="account-form">
 <label>Usuario o identificador<input name="login" maxlength="64" minlength="3" required autocapitalize="none" spellcheck="false" autocomplete="username"></label>
 <button class="primary">Enviar enlace</button><button type="button" class="secondary" id="forgot-back">Volver</button>
 <p id="forgot-message" role="status"></p></form></section>`;
 const form=$('#forgot-form'),back=$('#forgot-back'),message=$('#forgot-message'),submit=form.querySelector('button:not([type])');
 back.onclick=()=>showAccount();
 form.onsubmit=async event=>{
  event.preventDefault();submit.disabled=true;message.textContent='Enviando…';
  try{const result=await api({action:'forgotPassword',login:new FormData(form).get('login')});message.textContent=result.message||'Revisa el correo.'}
  catch(error){message.textContent=error.message}finally{submit.disabled=false}
 };
}

function showReset(token){
 const app=$('#app');
 app.innerHTML=`<section class="account-page"><h1>Crea tu contraseña nueva</h1><p>Usarás la nueva contraseña en todos los juegos que comparten tu cuenta.</p>
 <form id="reset-form" class="account-form">
 <label>Nueva contraseña (mínimo 6 caracteres)<input name="password" type="password" autocomplete="new-password" required minlength="6" maxlength="64"></label>
 <label>Repite la nueva contraseña<input name="confirm" type="password" autocomplete="new-password" required minlength="6" maxlength="64"></label>
 <button class="primary">Guardar contraseña</button>
 <p id="reset-error" role="alert"></p></form></section>`;
 const form=$('#reset-form'),message=$('#reset-error'),submit=form.querySelector('button');
 form.onsubmit=async event=>{
  event.preventDefault();const data=Object.fromEntries(new FormData(form));
  if(data.password!==data.confirm){message.textContent='Las contraseñas no coinciden.';return}
  submit.disabled=true;message.textContent='';
  try{const result=await api({action:'resetPassword',token,...data});setAccount(result.account);showAccount();const status=$('#account-error');status.setAttribute('role','status');status.textContent='¡Contraseña nueva guardada! Ya has entrado en tu cuenta.'}
  catch(error){message.textContent=error.message}finally{submit.disabled=false}
 };
}

function showChangePassword(){
 const app=$('#app');
 app.innerHTML=`<section class="account-page"><h1>Cambiar contraseña</h1><p>Usarás la nueva contraseña en los juegos que comparten tu cuenta.</p>
 <form id="change-password" class="account-form">
 <label>Contraseña actual<input name="currentPassword" type="password" autocomplete="current-password" required maxlength="64"></label>
 <label>Nueva contraseña (mínimo 6 caracteres)<input name="password" type="password" autocomplete="new-password" required minlength="6" maxlength="64"></label>
 <label>Repite la nueva contraseña<input name="confirm" type="password" autocomplete="new-password" required minlength="6" maxlength="64"></label>
 <button class="primary">Guardar contraseña</button><button type="button" class="secondary" id="password-back">Volver a mi cuenta</button>
 <p id="password-error" role="alert"></p></form></section>`;
 const form=$('#change-password'),back=$('#password-back'),message=$('#password-error');
 const submit=form.querySelector('button[type="submit"],button:not([type])');
 back.onclick=()=>showAccount();
 form.onsubmit=async event=>{
  event.preventDefault();
  const data=Object.fromEntries(new FormData(form));
  if(data.password!==data.confirm){message.textContent='Las contraseñas no coinciden.';return}
  submit.disabled=back.disabled=true;
  message.textContent='';
  try{
   await api({action:'changePassword',...data});
   form.reset();
   if(!form.isConnected)return;
   showAccount();
   const status=$('#account-error');
   status.setAttribute('role','status');
   status.textContent='Contraseña cambiada.';
  }catch(error){message.textContent=error.message}
  finally{submit.disabled=back.disabled=false}
 };
}
function loadAvatarStyles(){
 if(!document.getElementById('avatar-selection-style')){
  const style=document.createElement('link');
  style.id='avatar-selection-style';
  style.rel='stylesheet';
  style.href=new URL('./avatar-selection.css?v=20261210-perfil',import.meta.url).href;
  document.head.append(style);
 }
}
function showAvatar(){
 loadAvatarStyles();
 let fresh=account,saved={};try{saved=typeof fresh?.avatar==='string'?JSON.parse(fresh.avatar):fresh?.avatar||{}}catch{}if(!saved||typeof saved!=='object')saved={};
 let draft={...DEFAULT_AVATAR,...saved,outfit:0,accessory:'none',equipment:{},motion:'still',costume:saved.costume||'none'},presentationTimer;
 const characters=[['boy','Nico'],['girl','Alba'],['curly','Leo'],['bob','Nora'],['vulpi','Vulpi Junior'],['amina','Amina'],['bruno','Bruno']];if(!characters.some(([id])=>id===draft.character))draft.character='boy';
 const available=c=>!!c.variants?.[draft.character],owned=c=>!Number(c.coins||0)||(fresh?.ownedCostumes||[]).includes(c.id);
 if(draft.costume!=='none'&&!available(COSTUMES.find(c=>c.id===draft.costume)||{}))draft.costume='none';
 const app=$('#app');app.innerHTML=`<section class="account-page"><span class="eyebrow">TU PERSONAJE DE AVENTURA</span><h1>Tu personaje y sus atuendos</h1>${!fresh?'<p class="account-notice"><strong>Necesitas una cuenta para guardar tu personaje y ganar monedas.</strong> Puedes probar las opciones antes de crearla.</p>':'<p>Tu personaje conserva su cara y su peinado al cambiar de atuendo.</p>'}<div class="avatar-editor"><div id="avatar-preview" class="avatar-preview"></div><div class="character-choices" role="group" aria-label="Elige tu personaje">${characters.map(([id,label])=>`<button type="button" class="character-choice" data-character="${id}" aria-pressed="${draft.character===id}">${avatarSvg({...DEFAULT_AVATAR,character:id},label)}<span>${label}</span><small>${draft.character===id?'Elegido':'Elegir personaje'}</small></button>`).join('')}</div></div><h2>Atuendos completos</h2><div class="costume-editor"><div class="costume-side"><p id="coin-wallet" class="coin-wallet"></p><p class="costume-help">Los puntos del ranking no se gastan. Ganas 1 moneda por cada 100 puntos al completar nuevas partidas con tu cuenta.</p><div class="costume-motion-controls" role="group" aria-label="Animaciones del personaje">${[['still','Reposo'],['jump','Salto'],['thumb','Enhorabuena'],['dance','Baile']].map(([id,label])=>`<button type="button" class="secondary" data-avatar-motion="${id}">${label}</button>`).join('')}</div></div><div id="costume-choices" class="costume-choices" role="group" aria-label="Elige tu atuendo"></div></div><div class="account-actions"><button id="avatar-save" class="primary"></button><button id="avatar-back" class="secondary">Volver al juego</button></div><p id="avatar-status" role="status" aria-live="polite"></p></section>`;
 const render=()=>{$('#avatar-preview').innerHTML=avatarSvg(draft,'Tu personaje elegido');const c=COSTUMES.find(c=>c.id===draft.costume),price=Number(c?.coins||0);$('#coin-wallet').innerHTML='<span class="reward-coin reward-coin-inline" aria-hidden="true">★</span> '+Number(fresh?.coins||0)+' monedas';$('#avatar-save').textContent=!fresh?'Crear cuenta para guardar':c&&!owned(c)?'Canjear y guardar · '+price+' monedas':'Guardar personaje';};
 const choices=()=>{$('#costume-choices').innerHTML=`<button type="button" class="character-choice costume-choice" data-outfit-choice="none" aria-pressed="${draft.costume==='none'}">${avatarSvg({...DEFAULT_AVATAR,character:draft.character},'Uniforme del colegio')}<span>Uniforme del colegio</span><small>Gratis</small></button>`+COSTUMES.map(c=>`<button type="button" class="character-choice costume-choice" data-outfit-choice="${c.id}" aria-pressed="${draft.costume===c.id}" ${!available(c)?'disabled':''}>${available(c)?avatarSvg({...DEFAULT_AVATAR,character:draft.character,costume:c.id},c.label):'<span class="variant-pending">Variante pendiente para este personaje</span>'}<span>${c.label}</span><small>${!Number(c.coins||0)?'Gratis':owned(c)?'Ya es tuyo':c.coins+' monedas'}</small></button>`).join('');document.querySelectorAll('[data-outfit-choice]').forEach(button=>button.onclick=()=>{clearTimeout(presentationTimer);draft.costume=button.dataset.outfitChoice;draft.motion='thumb';choices();render();$('#avatar-preview').scrollIntoView({behavior:'smooth',block:'center'});presentationTimer=setTimeout(()=>{if(document.querySelector('#avatar-preview')){draft.motion='still';render()}},2400)});};
 document.querySelectorAll('[data-character]').forEach(button=>button.onclick=()=>{clearTimeout(presentationTimer);draft.character=button.dataset.character;draft.motion='still';const c=COSTUMES.find(c=>c.id===draft.costume);if(c&&!available(c)){draft.costume='none';$('#avatar-status').textContent='Ese atuendo aún no tiene una variante con esta cara.'}document.querySelectorAll('[data-character]').forEach(b=>{const active=b.dataset.character===draft.character;b.setAttribute('aria-pressed',String(active));b.querySelector('small').textContent=active?'Elegido':'Elegir personaje'});choices();render()});
 document.querySelectorAll('[data-avatar-motion]').forEach(button=>button.onclick=()=>{clearTimeout(presentationTimer);draft.motion=button.dataset.avatarMotion;render();$('#avatar-preview').scrollIntoView({behavior:'smooth',block:'center'})});
 if(profileFromLanguage)$('#avatar-back').textContent=avatarFromLanguage?'Volver a Lengua':'Volver a mi cuenta';$('#avatar-back').onclick=()=>{clearTimeout(presentationTimer);if(avatarFromLanguage)location.assign(languageAccount);else if(profileFromLanguage)showAccount();else hooks.home()};$('#avatar-save').onclick=async e=>{if(!fresh){showAccount(true);return}const button=e.currentTarget;button.disabled=true;try{const c=COSTUMES.find(c=>c.id===draft.costume);if(c&&!owned(c)){const purchase=await api({action:'buyCostume',costume:c.id});fresh.coins=purchase.coins;fresh.ownedCostumes=purchase.ownedCostumes;}const d=await api({action:'avatar',avatar:draft});fresh.avatar=d.avatar;account=fresh;window.oaoaAccount=fresh;caraCuenta(fresh);$('#avatar-status').textContent='¡Personaje guardado! Ya aparece en el ranking.';choices();render()}catch(e){$('#avatar-status').textContent=e.message}finally{button.disabled=false}};
 choices();render();
}

function showAdminPassword(account){
 const box=$('#admin-result');
 box.hidden=false;
 box.innerHTML=`<h2>Cambiar contraseña</h2><p>${esc(account.name)} · ${esc(account.room)} · ${esc(account.code)}</p>
 <form class="account-form">
 <label>Nueva contraseña (de 6 a 64 caracteres)<input name="password" type="password" autocomplete="new-password" minlength="6" maxlength="64" required></label>
 <div class="account-actions"><button type="button" class="secondary" data-toggle-password>Mostrar contraseña</button></div>
 <p>Al guardar se cerrarán las sesiones abiertas de este alumno.</p>
 <div class="account-actions"><button type="submit" class="primary">Guardar contraseña</button><button type="button" class="secondary" data-cancel-password>Cancelar</button></div>
 <p role="alert"></p></form>`;
 const form=box.querySelector('form'),password=form.elements.password;
 const toggle=form.querySelector('[data-toggle-password]');
 const cancel=form.querySelector('[data-cancel-password]');
 const submit=form.querySelector('[type=submit]');
 const message=form.querySelector('[role=alert]');
 toggle.onclick=()=>{
  const visible=password.type==='password';
  password.type=visible?'text':'password';
  toggle.textContent=visible?'Ocultar contraseña':'Mostrar contraseña';
 };
 cancel.onclick=()=>{box.replaceChildren();box.hidden=true};
 form.onsubmit=async event=>{
  event.preventDefault();
  if(submit.disabled||!form.reportValidity())return;
  password.type='password';
  toggle.textContent='Mostrar contraseña';
  submit.disabled=cancel.disabled=toggle.disabled=password.disabled=true;
  message.textContent='';
  try{
   await api({action:'adminSetPassword',id:account.id,password:password.value});
   password.value='';
   if(form.isConnected)box.textContent=`Contraseña actualizada para ${account.name}. Comunícasela en privado.`;
  }catch(error){
   if(form.isConnected)message.textContent=error.message;
  }finally{
   submit.disabled=cancel.disabled=toggle.disabled=password.disabled=false;
  }
 };
 box.scrollIntoView({behavior:'smooth',block:'center'});
 password.focus({preventScroll:true});
}

function showAdmin(){if(adminKey){adminPanel();return}$('#app').innerHTML=`<section class="account-page"><span class="eyebrow">SOLO PARA EL PROFESOR</span><h1>Gestión de cuentas</h1><p>Ayuda a recuperar el acceso y conserva los puntos de cada alumno.</p><form id="admin-form" class="account-form"><label>Contraseña de gestión<input type="password" id="admin-key" required autocomplete="current-password"></label><button class="primary">Entrar</button><p id="admin-error" role="alert"></p></form></section>`;$('#admin-form').onsubmit=async e=>{e.preventDefault();const button=e.currentTarget.querySelector('button');button.disabled=true;adminKey=$('#admin-key').value;try{await api(null,'?admin=1');adminPanel()}catch(e){adminKey='';$('#admin-error').textContent=e.message;button.disabled=false}}}
async function adminPanel(){
 $('#app').innerHTML=`<section class="account-page"><div class="teacher-heading"><div><span class="eyebrow">PERFILES SIN CORREO</span><h1>Gestión de cuentas</h1></div><button id="admin-logout" class="secondary">Cerrar gestión</button></div><p>Edita el nombre y el usuario de acceso de cada alumno. Puedes establecer una nueva contraseña para recuperar el acceso.</p><div id="admin-result" class="account-notice" role="status" hidden></div><div class="rank-filters"><label>Buscar alias o identificador<input id="account-search" maxlength="32" type="search"></label><label>Colegio<select id="account-school">${schoolOptions('all',true)}</select></label><label>Clase<select id="account-room"><option value="all">Todas las clases</option>${rooms('')}</select></label><button id="account-refresh" class="secondary">Buscar</button></div><div id="account-list" aria-live="polite"></div><h2>Conservar puntos anteriores</h2><p>Comprueba el alias y la clase con el alumno antes de asociarlos. Los puntos se trasladan a su perfil, no se duplican.</p><div id="legacy-list" aria-live="polite"></div><p id="admin-status" role="alert"></p></section>`;
 $('#admin-logout').onclick=()=>{adminKey='';hooks.home()};let revision=0,legacy=[];
 const refresh=async()=>{const current=++revision;try{const q=new URLSearchParams({admin:'1',school:$('#account-school').value,room:$('#account-room').value,q:$('#account-search').value});const [d,l]=await Promise.all([api(null,'?'+q),api(null,'?admin=1&legacy=1&school='+$('#account-school').value)]);if(current!==revision||!$('#account-list'))return;legacy=l.legacy;$('#account-list').innerHTML=d.accounts.length?`<div class="report-scroll"><table><thead><tr><th>Alumno</th><th>Clase</th><th>Usuario / identificador</th><th>Puntos</th><th>Ayuda</th></tr></thead><tbody>${d.accounts.map(a=>`<tr><th>${esc(a.name)}</th><td>${schoolName(a.school)}<br>${esc(a.room)}</td><td>${esc(a.username||a.code)}<small>${esc(a.code)}</small></td><td>${a.points}</td><td><button class="secondary" data-edit="${a.id}">Editar nombre y usuario</button><button class="secondary" data-reset="${a.id}">Cambiar contraseña</button><button class="secondary" data-link="${a.id}">Asociar puntos anteriores</button></td></tr>`).join('')}</tbody></table></div>`:'<p>Aún no hay cuentas con estos filtros.</p>';
 const filtered=legacy.filter(a=>($('#account-room').value==='all'||a.room===$('#account-room').value)&&(!$('#account-search').value||a.name.toLocaleLowerCase('es').includes($('#account-search').value.toLocaleLowerCase('es'))));$('#legacy-list').innerHTML=filtered.length?`<div class="report-scroll"><table><thead><tr><th>Alias anterior</th><th>Clase</th><th>Puntos</th><th>Crear perfil</th></tr></thead><tbody>${filtered.map((a,i)=>`<tr><th>${esc(a.name)}</th><td>${schoolName(a.school)}<br>${esc(a.room)}</td><td>${a.points}</td><td><button class="secondary" data-legacy="${i}">Crear cuenta con sus puntos</button></td></tr>`).join('')}</tbody></table></div>`:'<p>No hay puntos anteriores pendientes con estos filtros.</p>';
 const result=text=>{const box=$('#admin-result');box.hidden=false;box.textContent=text;box.scrollIntoView({behavior:'smooth',block:'center'})};
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{const a=d.accounts.find(a=>a.id===b.dataset.edit),box=$('#admin-result');box.hidden=false;box.innerHTML=`<h2>Editar cuenta</h2><p>${esc(a.name)} · ${esc(a.room)} · ${esc(a.code)}</p><form id="edit-account-form" class="account-form"><label>Nombre que se muestra en clase<input name="name" value="${esc(a.name)}" minlength="2" maxlength="24" required autocomplete="off"></label><label>Usuario de acceso<input name="username" value="${esc(a.username||'')}" minlength="3" maxlength="24" pattern="[a-z0-9]{3,24}" ${a.username?'required':''} autocapitalize="none" spellcheck="false" autocomplete="off"></label><p>Formato recomendado: nombre + primer apellido + las dos últimas cifras del año de nacimiento (por ejemplo, analopez18). Todo junto y en minúsculas, sin espacios ni tildes. Si lo cambias, entrega el nuevo usuario al alumno. Su contraseña, identificador, puntos, monedas y avatar se conservan.</p><div class="account-actions"><button type="submit" class="primary">Guardar cambios</button><button type="button" id="cancel-account-edit" class="secondary">Cancelar</button></div><p id="edit-account-error" role="alert"></p></form>`;box.scrollIntoView({behavior:'smooth',block:'center'});$('#cancel-account-edit').onclick=()=>{box.hidden=true;box.textContent=''};$('#edit-account-form').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget,submit=form.querySelector('[type=submit]'),cancel=$('#cancel-account-edit');submit.disabled=cancel.disabled=true;try{const values=new FormData(form),r=await api({action:'editAccount',id:a.id,name:values.get('name'),username:values.get('username')});if(account?.id===r.account.id){account=r.account;window.oaoaAccount=account;$('#pupil-link').textContent='Mi cuenta · '+account.name;}result(`Cuenta actualizada: ${r.account.name} · Usuario: ${r.account.username||r.account.code}. Se conservan su contraseña, puntos, monedas y avatar.`);await refresh()}catch(e){const error=$('#edit-account-error');if(error)error.textContent=e.message;submit.disabled=cancel.disabled=false}}});
 document.querySelectorAll('[data-reset]').forEach(button=>button.onclick=()=>showAdminPassword(d.accounts.find(a=>a.id===button.dataset.reset)));
 document.querySelectorAll('[data-legacy]').forEach(b=>b.onclick=async()=>{const a=filtered[Number(b.dataset.legacy)];if(!confirm(`¿Has comprobado que ${a.name} de ${a.room} es este alumno? Se creará su cuenta con ${a.points} puntos anteriores.`))return;b.disabled=true;try{const r=await api({action:'createLegacy',name:a.name,room:a.room,school:a.school});result(`${r.account.name} · Usuario: ${r.account.username} · Identificador: ${r.account.code} · Contraseña inicial: ${r.password}. Entrega estos datos en privado.`);await refresh()}catch(e){$('#admin-status').textContent=e.message;b.disabled=false}});
 document.querySelectorAll('[data-link]').forEach(b=>b.onclick=()=>{const a=d.accounts.find(a=>a.id===b.dataset.link),choices=legacy.filter(l=>l.room===a.room&&(l.school||DEFAULT_SCHOOL)===(a.school||DEFAULT_SCHOOL));const box=$('#admin-result');box.hidden=false;box.innerHTML=`<p>Asociar puntos a <strong>${esc(a.name)} · ${esc(a.room)}</strong></p>${choices.length?`<label>Alias anterior<select id="legacy-choice">${choices.map((l,i)=>`<option value="${i}">${esc(l.name)} · ${l.points} puntos</option>`).join('')}</select></label><button id="confirm-link" class="primary">Confirmar asociación</button>`:'No hay puntos anteriores pendientes en esta clase.'}`;box.scrollIntoView({behavior:'smooth',block:'center'});if(choices.length)$('#confirm-link').onclick=async e=>{const old=choices[Number($('#legacy-choice').value)];if(!confirm(`¿Confirmas que los ${old.points} puntos de ${old.name} (${old.room}) pertenecen a ${a.name}?`))return;e.currentTarget.disabled=true;try{const r=await api({action:'linkLegacy',id:a.id,legacyName:old.name});result(`Asociadas ${r.linked} operaciones a ${a.name}. Sus puntos ya están en su cuenta.`);await refresh()}catch(e){$('#admin-status').textContent=e.message;$('#confirm-link').disabled=false}}});
 }catch(e){if(current===revision&&$('#admin-status'))$('#admin-status').textContent=e.message}};
 $('#account-refresh').onclick=refresh;$('#account-room').onchange=refresh;$('#account-school').onchange=refresh;$('#account-search').onkeydown=e=>{if(e.key==='Enter')refresh()};await refresh();
}

