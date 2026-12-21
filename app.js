const el=id=>document.getElementById(id);
const normalize=s=>s.toLocaleLowerCase('ru').replaceAll('ё','е');
const chapters=[...document.querySelectorAll('.transcript-chapter')];
const pages=[...document.querySelectorAll('.transcript-page')];
const indexed=new Map(pages.map(page=>[page,normalize(page.textContent)]));
let priorOpened=null;
function filter(){
 const terms=normalize(el('search').value.trim()).split(/\s+/).filter(Boolean);
 if(terms.length&&!priorOpened)priorOpened=new Set(pages.filter(page=>page.open));
 let count=0;
 for(const page of pages){
  const found=terms.every(term=>indexed.get(page).includes(term));
  page.hidden=!found;
  if(found)count++;
  if(terms.length)page.open=found;
  else if(priorOpened)page.open=priorOpened.has(page);
 }
 for(const chapter of chapters)chapter.hidden=[...chapter.querySelectorAll('.transcript-page')].every(page=>page.hidden);
 if(!terms.length)priorOpened=null;
 el('count').textContent=terms.length?(count?'Найдено страниц: '+count:'Ничего не найдено. Попробуйте другое слово.'):'Откройте нужную страницу по оглавлению или найдите фрагмент через поиск.';
}
if(el('search')) { el('search').addEventListener('input',filter);
el('expand-all').onclick=()=>pages.forEach(page=>{if(!page.hidden)page.open=true;});
el('collapse-all').onclick=()=>pages.forEach(page=>{page.open=false;});
function openLinkedPage(){
 const id=location.hash.slice(1);
 if(!/^page-\d+$/.test(id))return;
 const page=el(id);
 if(page){page.open=true;page.scrollIntoView();}
}
window.addEventListener('hashchange',openLinkedPage);
filter();
openLinkedPage();
}
const operations={
 and:['A ∧ B','Результат равен 1, если оба значения равны 1.',(a,b)=>a&&b],
 or:['A ∨ B','Результат равен 1, если хотя бы одно значение равно 1.',(a,b)=>a||b],
 xor:['A ⊕ B','Результат равен 1, если значения различаются.',(a,b)=>a!==b],
 imp:['A → B','Единственный случай с результатом 0: A = 1 и B = 0.',(a,b)=>!a||b],
 eq:['A ↔ B','Результат равен 1, если значения совпадают.',(a,b)=>a===b]
};
function showTruth(){
 const [symbol,rule,calculate]=operations[el('op').value];
 el('formula').textContent=symbol;el('rule').textContent=rule;
 el('truth').innerHTML=[[0,0],[0,1],[1,0],[1,1]].map(([a,b])=>{
  const result=Number(calculate(a,b));
  return `<tr><td>${a}</td><td>${b}</td><td class="${result?'one':''}">${result}</td></tr>`;
 }).join('');
}
if(el('op')) { el('op').addEventListener('change',showTruth);
showTruth();
}

const globalSearch = el('global-search');
if (globalSearch) {
 const resultList = el('global-results');
 const items = (window.notesIndex || []).map(page => ({...page,text:normalize(page.title+' '+page.body)}));
 const updateGlobal = () => {
  const tokens = normalize(globalSearch.value.trim()).split(/\s+/).filter(Boolean);
  resultList.replaceChildren();
  resultList.hidden = tokens.length === 0;
  if (!tokens.length) { el('global-count').textContent = ''; return; }
  const matches = items.filter(page => tokens.every(t => page.text.includes(t)));
  el('global-count').textContent = matches.length ? 'Найдено страниц: '+matches.length : 'Ничего не найдено. Попробуйте другое слово.';
  for (const page of matches) {
   const item = document.createElement('li');
   const link = document.createElement('a');
   link.href = page.url;
   link.textContent = 'Стр. '+page.n+' · '+page.title;
   item.append(link);
   resultList.append(item);
  }
 };
 globalSearch.addEventListener('input',updateGlobal);
 updateGlobal();
 const redirectOldBookmark = () => {
  const id = location.hash.slice(1);
  const page = /^page-(\d+)$/.exec(id);
  const chapter = /^chapter-([1-5])$/.exec(id);
  if (page) {
   const item = items.find(entry => entry.n === Number(page[1]));
   if (item) location.replace(item.url);
  } else if (chapter) location.replace('chapter-'+chapter[1]+'.html');
  else if (id === 'practice') location.replace('practice.html');
 };
 window.addEventListener('hashchange',redirectOldBookmark);
 redirectOldBookmark();
}
