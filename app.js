let apps=[],playlists=[],guides=[];
let sortOrder='asc',searchQuery='';
const panel=document.querySelector('#panel'),dialog=document.querySelector('#detail'),content=document.querySelector('#dialog-content');let current='apps';
const icon=(id,cls='')=>`<svg aria-hidden="true" class="${cls}"><use href="#${id}"/></svg>`;
function row(title,description,type,index,attrs='',color='#b7c9b8',bg='#252925'){const link=attrs.startsWith('href');return `<${link?'a':'button'} class="row" style="--i:${index};--icon-color:${color};--icon-bg:${bg}" ${attrs}><span class="row-icon">${icon(type)}</span><span class="row-text"><span class="row-title">${title}</span><span class="row-description">${description}</span></span>${icon(link?'external':'arrow','row-arrow')}</${link?'a':'button'}>`}
const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Change logo to any image URL or relative path when adding an app.
function appRow(a,i){return `<a class="row app-row" style="--i:${Math.min(i,8)}" href="${escapeText(safeURL(a.url))}" target="_blank" rel="noopener"><span class="app-logo"><img src="${escapeText(mediaURL(a.logo))}" alt="" width="56" height="56" decoding="async" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden aria-hidden="true">${escapeText(a.name.slice(0,1))}</span></span><span class="row-text"><span class="row-title">${escapeText(a.name)}</span><span class="row-description">${escapeText(a.description)}</span></span>${icon('external','row-arrow')}</a>`}
function moveIndicator(){const el=document.querySelector(`[data-tab="${current}"]`),line=document.querySelector('.indicator');line.style.left=el.offsetLeft+'px';line.style.width=el.offsetWidth+'px'}
function showApps(query=searchQuery){searchQuery=query;const list=apps.filter(a=>(a.name+' '+a.description).toLowerCase().includes(query.toLowerCase())).sort((a,b)=>a.name.localeCompare(b.name,'en',{sensitivity:'base',numeric:true})*(sortOrder==='asc'?1:-1));document.querySelector('#app-list').innerHTML=list.map(appRow).join('')||'<div class="empty">No apps found.<button class="reset">Clear search</button></div>'}
function selectTab(tab){current=['apps','posts','guides'].includes(tab)?tab:'apps';document.querySelectorAll('[data-tab]').forEach(b=>{const active=b.dataset.tab===current;b.setAttribute('aria-selected',active);b.tabIndex=active?0:-1});panel.setAttribute('aria-labelledby','tab-'+current);try{history.replaceState(null,'','#'+current)}catch{}if(current==='apps'){panel.innerHTML=`<div class="search-toolbar"><label class="search">${icon('search')}<input id="app-search" type="search" placeholder="Search apps" aria-label="Search apps"></label><select id="app-sort" aria-label="Sort apps" title="Sort apps"><option value="asc">A–Z</option><option value="desc">Z–A</option></select></div><div class="list" id="app-list" aria-live="polite"></div>`;document.querySelector('#app-search').value=searchQuery;document.querySelector('#app-sort').value=sortOrder;document.querySelector('#app-sort').addEventListener('change',e=>{sortOrder=e.target.value;showApps()});showApps();document.querySelector('#app-search').addEventListener('input',e=>showApps(e.target.value))}else if(current==='posts'){panel.innerHTML='<div class="list">'+playlists.map((p,i)=>row(escapeText(p.title),escapeText(p.description),'post',i,`href="${escapeText(safeURL(p.url))}" target="_blank" rel="noopener"`)).join('')+'</div>'}else{panel.innerHTML='<div class="list">'+guides.map((p,i)=>row(escapeText(p.title),escapeText(p.description),'download',i,`href="${escapeText(safeURL(p.url))}" target="_blank" rel="noopener"`)).join('')+'</div>'}panel.classList.remove('panel-enter');void panel.offsetWidth;panel.classList.add('panel-enter');moveIndicator()}
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;if(b.matches('.row,[role=tab]')){const r=b.getBoundingClientRect(),s=document.createElement('span');s.className='ripple';s.style.left=(e.clientX-r.left)+'px';s.style.top=(e.clientY-r.top)+'px';b.appendChild(s);setTimeout(()=>s.remove(),550)}if(b.dataset.tab)selectTab(b.dataset.tab);if(b.matches('.reset')){document.querySelector('#app-search').value='';showApps('');document.querySelector('#app-search').focus()}});
const tabs=[...document.querySelectorAll('[data-tab]')];tabs.forEach((b,i)=>b.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const j=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;selectTab(tabs[j].dataset.tab);tabs[j].focus()}));window.addEventListener('resize',moveIndicator);window.addEventListener('hashchange',()=>selectTab(location.hash.slice(1)));document.fonts.ready.then(moveIndicator);

function safeURL(value){try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:'#'}catch{return '#'}}
function mediaURL(value){if(!value)return '';if(/^https?:\/\//i.test(value))return safeURL(value);if(/^[a-z][a-z0-9+.-]*:/i.test(value)||value.startsWith('//'))return '';return new URL(value.replace(/^\//,''),document.baseURI).href}
function toast(){const note=document.querySelector('.social-note');note.textContent='Link unavailable right now';clearTimeout(window.socialNoteTimer);window.socialNoteTimer=setTimeout(()=>note.textContent='',2000)}
async function loadContent(){
 try{
  const response=await fetch('./content.json',{cache:'no-cache'});if(!response.ok)throw new Error('Content unavailable');
  const data=await response.json();if(!['apps','playlists','guides'].every(k=>Array.isArray(data[k])))throw new Error('Invalid lists');
  apps=data.apps;playlists=data.playlists;guides=data.guides;
  const p=data.profile||{};document.querySelector('.profile h1').textContent=p.name||'Techy Bozo';document.title=p.name||'Techy Bozo';document.querySelector('.profile p').textContent=p.bio||'';
  document.querySelector('[title="TikTok"]').href=safeURL(p.tiktok);
  const mail=document.querySelector('[href^="mailto:"]');mail.href='mailto:'+encodeURIComponent(p.email||'');mail.title=p.email||'Email';
  const youtube=document.querySelector('[data-social="YouTube"]');youtube.onclick=()=>{if(safeURL(p.youtube)!=='#')window.open(safeURL(p.youtube),'_blank','noopener');else toast()};
  if(p.avatar&&mediaURL(p.avatar)){const img=document.createElement('img');img.className='avatar';img.alt=(p.name||'Techy Bozo')+' profile picture';img.src=mediaURL(p.avatar);document.querySelector('.avatar').replaceWith(img)}
  selectTab(location.hash.slice(1));
 }catch(error){panel.replaceChildren();const message=document.createElement('p');message.className='empty';message.textContent='Could not load the links. Please refresh and try again.';panel.append(message);console.error(error)}
}
loadContent();

const themeButton=document.querySelector('#theme-toggle');
function applyTheme(theme){
 document.documentElement.dataset.theme=theme;
 const light=theme==='light',label=light?'Switch to dark mode':'Switch to light mode';
 themeButton.setAttribute('aria-label',label);themeButton.title=label;
 themeButton.innerHTML=light?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14a9 9 0 0 1-10.5-10.5A9 9 0 1 0 20.5 14Z"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>';
 document.querySelector('meta[name="theme-color"]').content=light?'#f7f8f5':'#111111';
}
applyTheme(document.documentElement.dataset.theme==='light'?'light':'dark');
themeButton.addEventListener('click',()=>{const theme=document.documentElement.dataset.theme==='light'?'dark':'light';applyTheme(theme);try{localStorage.setItem('bozo-theme',theme)}catch{}});
window.addEventListener('storage',e=>{if(e.key==='bozo-theme')applyTheme(e.newValue==='light'?'light':'dark')});
