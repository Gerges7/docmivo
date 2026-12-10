import {mountWorkspace} from './local-workspace-ui.mjs';
import {normalizeToolQuery,makeToolSearchRecord,toolSearchScore} from './catalog-search-core.mjs';
import {homePhrases,legacyCards,newCards,languages} from './home-locales.mjs';
const root=document.getElementById('tools');
if(root?.querySelector('[data-catalog="1"]')){
 const search=root.querySelector('#toolSearch'),chips=[...root.querySelectorAll('.chip')],groups=[...root.querySelectorAll('[data-catalog-group]')],all=root.querySelector('#dmShowAll'),result=root.querySelector('#dmResults'),empty=root.querySelector('#dmNoResults');
 const lang=()=>languages.includes(document.documentElement.lang)?document.documentElement.lang:'ar';
 const li=()=>languages.indexOf(lang());
 const text=(ar,en,fr,es)=>[ar,en,fr||en,es||en][li()];
 const translations=[];
 // The global UI owns the nav; this module owns the entire home content and footer.
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let node;
 while((node=walker.nextNode())){
  const el=node.parentElement;if(!el||el.closest('script,style,noscript,textarea,pre,option,.nav,.dm-consent-banner,.dm-language-notice,[data-tool],#dmResults,#dmNoResults,#dmShowAll,.dm-group-more'))continue;
  const ar=node.nodeValue.trim();const values=homePhrases.get(ar);if(values)translations.push([node,node.nodeValue,values]);
 }
 const cards=[...root.querySelectorAll('[data-tool]')].map(card=>{
  const h=card.querySelector('h3'),p=card.querySelector('p'),slug=card.dataset.tool,old=legacyCards.get(slug),fresh=newCards.get(slug);
  if(!h||!p)return null;
  const values=old||[h.dataset.catalogEn,p.dataset.catalogEn,...(fresh||[])];
  const badges=[...card.querySelectorAll('.badge,.popular-badge')].map(el=>[el,el.textContent,homePhrases.get(el.textContent.trim())]);
  return {card,h,p,ar:[h.textContent,p.textContent],values,badges};
 }).filter(Boolean);
 const index=new Map();
 for(const {card,ar,values} of cards)index.set(card,makeToolSearchRecord({slug:card.dataset.tool,titles:[ar[0],values[0],values[2],values[4]],descriptions:[ar[1],values[1],values[3],values[5]],extra:card.dataset.search||''}));
 const defaultOrder=new Map(groups.map(group=>[group,[...group.querySelectorAll('[data-tool]')]]));
 const expanded=new Set();let cat='all',showAll=false;
 const renderWorkspace=mountWorkspace(root,cards,text);
 function filter(){
  const q=normalizeToolQuery(search.value);let matched=0,shown=0;
  for(const group of groups){
   const id=group.dataset.catalogGroup,cards=defaultOrder.get(group);
   const matching=cards.filter(c=>(cat==='all'||cat===id)&&toolSearchScore(index.get(c),q)>=0);
   if(q)matching.sort((a,b)=>toolSearchScore(index.get(b),q)-toolSearchScore(index.get(a),q));
   const grid=group.querySelector('.dm-catalog-grid');
   // Reorder DOM rather than CSS order so keyboard and visual order agree.
   const ordered=q?[...matching,...cards.filter(c=>!matching.includes(c))]:cards;
   if(ordered.some((c,i)=>grid.children[i]!==c))grid.append(...ordered);
   const reveal=showAll||expanded.has(id)||cat!=='all'||!!q;
   const visible=new Set(reveal?matching:matching.slice(0,3));
   for(const card of cards)card.hidden=!visible.has(card);
   matched+=matching.length;shown+=visible.size;group.hidden=!matching.length;
   const more=group.querySelector('.dm-group-more');more.hidden=cat!=='all'||!!q||showAll||matching.length<=3;
   more.textContent=expanded.has(id)?text('عرض أقل','Show fewer','Afficher moins','Ver menos'):text('عرض باقي الأدوات ('+Math.max(0,matching.length-3)+')','Show '+Math.max(0,matching.length-3)+' more','Voir '+Math.max(0,matching.length-3)+' de plus','Ver '+Math.max(0,matching.length-3)+' más');
   more.setAttribute('aria-expanded',String(expanded.has(id)));
  }
  for(const chip of chips){chip.classList.toggle('active',chip.dataset.cat===cat);chip.setAttribute('aria-pressed',String(chip.dataset.cat===cat))}
  empty.hidden=matched!==0;empty.textContent=text('لا توجد نتائج. جرّب كلمة أقصر.','No results. Try a shorter query.','Aucun résultat. Essayez une recherche plus courte.','Sin resultados. Prueba una búsqueda más corta.');
  result.textContent=text('عرض '+shown+' من '+matched+' أداة','Showing '+shown+' of '+matched+' tools',shown+' outils sur '+matched,'Mostrando '+shown+' de '+matched+' herramientas');
  all.hidden=cat!=='all'||!!q||matched<=shown&&!showAll;
  all.textContent=showAll?text('عرض أدوات أقل','Show fewer tools','Afficher moins d’outils','Ver menos herramientas'):text('عرض كل الأدوات ('+matched+')','Show all '+matched+' tools','Voir les '+matched+' outils','Ver las '+matched+' herramientas');
  all.setAttribute('aria-expanded',String(showAll));
 }
 function localize(){
  const l=li();
  for(const link of document.querySelectorAll('[data-account-page]')){const p=link.dataset.accountPage;if(['/account','/pricing'].includes(p))link.href=p+'?lang='+lang();}
  for(const [node,original,values] of translations)node.nodeValue=original.replace(original.trim(),l?values[l-1]:original.trim());
  for(const {h,p,ar,values,badges} of cards){
   h.textContent=l?(values[(l-1)*2]||values[0]||ar[0]):ar[0];
   p.textContent=l?(values[(l-1)*2+1]||values[1]||ar[1]):ar[1];
   for(const [el,ar,values] of badges)el.textContent=l&&values?values[l-1]:ar;
  }
  const main=document.querySelector('main');if(main){main.lang=lang();main.dir=l?'ltr':'rtl'}
  root.lang=lang();root.dir=l?'ltr':'rtl';
  document.title=text('DocMivo — أدوات المستندات والصور والكتابة','DocMivo — PDF, image and writing tools','DocMivo — Outils PDF, images et écriture','DocMivo — Herramientas PDF, imágenes y escritura');
  search.placeholder=text('ابحث عن أي أداة: دمج، Word، ترجمة، QR…','Search tools: merge, Word, translate, QR…','Rechercher : fusion, Word, traduction, QR…','Buscar: unir, Word, traducir, QR…');
  search.setAttribute('aria-label',text('البحث في الأدوات','Search tools','Rechercher des outils','Buscar herramientas'));
  root.querySelector('.dm-catalog-categories').setAttribute('aria-label',text('تصنيفات الأدوات','Tool categories','Catégories d’outils','Categorías de herramientas'));
  document.querySelector('.dm-quick-start')?.setAttribute('aria-label',text('اختصارات الأدوات الشائعة','Featured tool shortcuts','Raccourcis des outils vedettes','Accesos directos a herramientas destacadas'));
  const menu=document.querySelector('.menu-btn');if(menu)menu.setAttribute('aria-label',text('القائمة','Menu','Menu','Menú'));
  renderWorkspace();filter();
 }
 search.addEventListener('input',()=>{cat='all';showAll=false;expanded.clear();filter()});
 search.addEventListener('keydown',e=>{if(e.key==='Escape'&&search.value){e.preventDefault();search.value='';cat='all';showAll=false;expanded.clear();filter()}});
 for(const chip of chips)chip.addEventListener('click',()=>{cat=chip.dataset.cat;search.value='';showAll=false;expanded.clear();filter()});
 for(const group of groups)group.querySelector('.dm-group-more').addEventListener('click',()=>{const id=group.dataset.catalogGroup;if(expanded.has(id))expanded.delete(id);else expanded.add(id);filter()});
 all.addEventListener('click',()=>{showAll=!showAll;expanded.clear();filter()});
 function anchor(){const group=groups.find(g=>'#'+g.id===location.hash);if(group){cat='all';search.value='';expanded.add(group.dataset.catalogGroup);filter()}}
 window.addEventListener('hashchange',anchor);document.addEventListener('docmivo:languagechange',localize);
 localize();anchor();window.DocMivoLocaleReady?.();
}
