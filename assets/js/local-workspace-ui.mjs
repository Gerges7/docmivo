import {readWorkspace,saveWorkspace} from './local-workspace-core.mjs';
export function mountWorkspace(root,cards,text){
 const panel=document.createElement('details');panel.className='dm-local-workspace';
 const el=(tag,id)=>{const n=document.createElement(tag);if(id)n.id=id;return n};
 const summary=el('summary'),note=el('p'),row=el('div'),label=el('label'),select=el('select','dmFavoriteSelect'),add=el('button','dmFavoriteAdd'),favorites=el('div','dmFavorites'),history=el('div','dmRecentTools'),historyLabel=el('label'),remember=el('input','dmRememberTools'),clear=el('button','dmClearRecent'),status=el('p','dmWorkspaceStatus');
 row.className='dm-workspace-actions';label.htmlFor=select.id;add.type=clear.type='button';add.className=clear.className='btn btn-ghost';remember.type='checkbox';status.setAttribute('role','status');
 historyLabel.append(remember,document.createTextNode(''));row.append(label,select,add);panel.append(summary,note,row,favorites,historyLabel,history,clear,status);
 root.querySelector('.section-head').after(panel);
 const bySlug=new Map(cards.map(({card,h})=>[card.dataset.tool,{url:card.getAttribute('href'),title:()=>h.textContent}]));
 const store=()=>{try{return localStorage}catch{return null}};
 let state=readWorkspace(store());
 const t=(...a)=>text(...a);
 const change=next=>{
  state=next;const ok=saveWorkspace(store(),state);
  render();status.textContent=ok?'':t('التخزين المحلي غير متاح.','Local storage is unavailable.','Le stockage local est indisponible.','El almacenamiento local no está disponible.');
 };
 const link=(slug,remove)=>{
  const item=el('span');item.className='dm-workspace-item';const info=bySlug.get(slug),a=el('a');a.href=info.url;a.textContent=info.title();item.append(a);
  if(remove){const b=el('button');b.type='button';b.textContent='×';b.setAttribute('aria-label',t('إزالة ','Remove ','Retirer ','Quitar ')+info.title());b.onclick=()=>change({...state,favorites:state.favorites.filter(s=>s!==slug)});item.append(b)}
  return item;
 };
 function render(){
  state.favorites=state.favorites.filter(s=>bySlug.has(s));state.recent=state.recent.filter(s=>bySlug.has(s));
  summary.textContent=t('أدواتي — المفضلة والأخيرة','My tools — favorites and recent','Mes outils — favoris et récents','Mis herramientas — favoritas y recientes');
  note.textContent=t('تُحفظ أسماء الأدوات فقط على هذا المتصفح، وليس ملفاتك.','Only tool identifiers are saved in this browser, never your files.','Seuls les identifiants des outils sont enregistrés dans ce navigateur, jamais vos fichiers.','Solo se guardan identificadores de herramientas en este navegador, nunca tus archivos.');
  label.textContent=t('اختر أداة للمفضلة','Choose a favorite tool','Choisir un outil favori','Elegir una herramienta favorita');
  add.textContent=t('إضافة','Add','Ajouter','Añadir');
  const selected=select.value;select.replaceChildren();
  for(const [slug,info] of bySlug){if(state.favorites.includes(slug))continue;const option=el('option');option.value=slug;option.textContent=info.title();select.append(option)}
  if([...select.options].some(o=>o.value===selected))select.value=selected;
  add.disabled=!select.options.length||state.favorites.length>=12;select.disabled=add.disabled;
  favorites.replaceChildren(...state.favorites.map(s=>link(s,true)));
  if(!state.favorites.length)favorites.textContent=t('لا توجد أدوات مفضلة بعد.','No favorites yet.','Aucun favori pour le moment.','Aún no hay favoritas.');
  remember.checked=state.remember;historyLabel.lastChild.nodeValue=' '+t('تذكر الأدوات التي أفتحها','Remember tools I open','Mémoriser les outils ouverts','Recordar herramientas abiertas');
  history.replaceChildren(...state.recent.map(s=>link(s,false)));history.hidden=!state.remember;
  if(state.remember&&!state.recent.length)history.textContent=t('لا توجد أدوات حديثة بعد.','No recent tools yet.','Aucun outil récent.','Aún no hay herramientas recientes.');
  clear.textContent=t('مسح السجل','Clear history','Effacer l’historique','Borrar historial');clear.hidden=!state.remember||!state.recent.length;
 }
 add.onclick=()=>{if(bySlug.has(select.value)&&state.favorites.length<12)change({...state,favorites:[...state.favorites,select.value]})};
 remember.onchange=()=>change({...state,remember:remember.checked,recent:remember.checked?state.recent:[]});
 clear.onclick=()=>change({...state,recent:[]});
 window.addEventListener('pageshow',()=>{state=readWorkspace(store());render()});
 window.addEventListener('storage',()=>{state=readWorkspace(store());render()});
 render();return render;
}
