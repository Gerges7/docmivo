const root=document.getElementById('tools');
if(root?.querySelector('[data-catalog="1"]')){
 const search=root.querySelector('#toolSearch'),chips=[...root.querySelectorAll('.chip')],groups=[...root.querySelectorAll('[data-catalog-group]')],all=root.querySelector('#dmShowAll'),result=root.querySelector('#dmResults'),empty=root.querySelector('#dmNoResults');
 const lang=()=>document.documentElement.lang==='en'?'en':'ar';
 const text=(ar,en)=>lang()==='en'?en:ar;
 const translations=[...root.querySelectorAll('[data-catalog-en]')].map(el=>[el,el.textContent,el.dataset.catalogEn]);
 const normalize=s=>String(s).normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[_-]/g,' ').replace(/\s+/g,' ').trim();
 const index=new Map();
 for(const card of root.querySelectorAll('[data-tool]'))index.set(card,normalize(card.textContent+' '+card.dataset.tool+' '+(card.dataset.search||'')));
 const expanded=new Set();let cat='all',showAll=false;
 function filter(){
  const q=normalize(search.value),terms=q.split(' ').filter(Boolean);let matched=0,shown=0;
  for(const group of groups){
   const id=group.dataset.catalogGroup,cards=[...group.querySelectorAll('[data-tool]')];
   const matching=cards.filter(c=>(cat==='all'||cat===id)&&terms.every(t=>index.get(c).includes(t)));
   const reveal=showAll||expanded.has(id)||cat!=='all'||!!q;
   const visible=new Set(reveal?matching:matching.slice(0,3));
   for(const card of cards)card.hidden=!visible.has(card);
   matched+=matching.length;shown+=visible.size;group.hidden=!matching.length;
   const more=group.querySelector('.dm-group-more');more.hidden=cat!=='all'||!!q||showAll||matching.length<=3;
   more.textContent=expanded.has(id)?text('عرض أقل','Show fewer'):text('عرض باقي الأدوات ('+Math.max(0,matching.length-3)+')','Show '+Math.max(0,matching.length-3)+' more');
   more.setAttribute('aria-expanded',String(expanded.has(id)));
  }
  for(const chip of chips){chip.classList.toggle('active',chip.dataset.cat===cat);chip.setAttribute('aria-pressed',String(chip.dataset.cat===cat))}
  empty.hidden=matched!==0;empty.textContent=text('لا توجد نتائج. جرّب كلمة أقصر.','No results. Try a shorter query.');
  result.textContent=text('عرض '+shown+' من '+matched+' أداة','Showing '+shown+' of '+matched+' tools');
  all.hidden=cat!=='all'||!!q||matched<=shown&&!showAll;
  all.textContent=showAll?text('عرض أدوات أقل','Show fewer tools'):text('عرض كل الأدوات ('+matched+')','Show all '+matched+' tools');
  all.setAttribute('aria-expanded',String(showAll));
 }
 function localize(){
  for(const [el,ar,en] of translations)el.textContent=lang()==='en'?en:ar;
  root.lang=lang();root.dir=lang()==='en'?'ltr':'rtl';
  search.placeholder=text('ابحث عن أي أداة: دمج، Word، ترجمة، QR…','Search tools: merge, Word, translate, QR…');
  search.setAttribute('aria-label',text('البحث في الأدوات','Search tools'));filter();
 }
 search.addEventListener('input',()=>{cat='all';showAll=false;expanded.clear();filter()});
 for(const chip of chips)chip.addEventListener('click',()=>{cat=chip.dataset.cat;search.value='';showAll=false;expanded.clear();filter()});
 for(const group of groups)group.querySelector('.dm-group-more').addEventListener('click',()=>{const id=group.dataset.catalogGroup;if(expanded.has(id))expanded.delete(id);else expanded.add(id);filter()});
 all.addEventListener('click',()=>{showAll=!showAll;expanded.clear();filter()});
 function anchor(){const group=groups.find(g=>'#'+g.id===location.hash);if(group){cat='all';search.value='';expanded.add(group.dataset.catalogGroup);filter()}}
 window.addEventListener('hashchange',anchor);document.addEventListener('docmivo:languagechange',localize);
 localize();anchor();
}
