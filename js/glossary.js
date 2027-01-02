/* Searchable glossary; shared by the dedicated tab and reference modal. */
(function(){
'use strict';
const items=(window.ATLAS_GLOSSARY||[]).slice().sort((a,b)=>sortKey(a.term).localeCompare(sortKey(b.term),'en',{sensitivity:'base'}));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function sortKey(s){return window.AtlasPeople.normalize(s).replace(/^['’]+/,'')}
function searchKey(s){return window.AtlasPeople.normalize(s).replace(/['-]/g,'').replace(/\s+/g,' ')}
const categories=[...new Set((window.ATLAS_GLOSSARY||[]).map(g=>g.category))];
const sources=[
['Revelation, hadith & historical method','Jonathan A. C. Brown, Hadith: Muhammad’s Legacy in the Medieval and Modern World; The Canonization of al-Bukhari and Muslim; Harald Motzki (ed.), Hadith: Origins and Developments; Nicolai Sinai, The Qur’an: A Historical-Critical Introduction.'],
['Law & jurisprudence','Wael B. Hallaq, An Introduction to Islamic Law; Bernard G. Weiss, The Spirit of Islamic Law; Mohammad Hashim Kamali, Principles of Islamic Jurisprudence.'],
['Theology & Shi‘i traditions','Sabine Schmidtke (ed.), The Oxford Handbook of Islamic Theology; Najam Haider, Shi‘i Islam: An Introduction; Farhad Daftary, A History of Shi‘i Islam; Hossein Modarressi, Crisis and Consolidation in the Formative Period of Shi‘ite Islam.'],
['Philosophy & mysticism','Peter Adamson, Philosophy in the Islamic World; Seyyed Hossein Nasr and Oliver Leaman (eds.), History of Islamic Philosophy; Alexander Knysh, Sufism: A New History of Islamic Mysticism.'],
['Civilization, empire & modernity','Marshall G. S. Hodgson, The Venture of Islam; Ira M. Lapidus, A History of Islamic Societies; Cemal Kafadar, Between Two Worlds; Suraiya Faroqhi, The Ottoman Empire and the World Around It; Tamim Ansary, Destiny Disrupted.'],
['Reform, politics & ethics','Henri Lauzière, The Making of Salafism; Roel Meijer (ed.), Global Salafism; Muhammad Qasim Zaman, Modern Islamic Thought in a Radical Age; Talal Asad, Formations of the Secular; Amina Wadud, Qur’an and Woman; Muhammad Taqi Usmani, An Introduction to Islamic Finance.']
];
function mount(root,modal=false){
 if(!root||root.dataset.glossaryMounted)return;
 root.dataset.glossaryMounted='true';
 root.innerHTML=(modal?'':'<div class="atlas-glossary-intro"><h2 class="section-heading">Glossary</h2><p>Explore key concepts, institutions, traditions, and debates across the atlas. Definitions distinguish historical usage and competing interpretations where relevant.</p></div>')+
 '<div class="atlas-glossary-controls"><label class="atlas-glossary-search"><span>Search glossary</span><input type="search" class="search-input" placeholder="Search terms, transliterations, or definitions…" autocomplete="off"></label>'+
 '<label class="atlas-glossary-category"><span>Subject area</span><select class="search-input"><option value="">All subjects</option>'+categories.map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join('')+'</select></label></div>'+
 '<div class="atlas-glossary-alphabet" aria-label="Filter by initial">'+['All',...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l=>'<button type="button" data-letter="'+l+'" aria-pressed="'+(l==='All')+'">'+l+'</button>').join('')+'</div>'+
 '<div class="atlas-glossary-toolbar"><div role="status" class="atlas-glossary-count"></div><div><button type="button" data-expand="true">Expand all</button><button type="button" data-expand="false">Collapse all</button></div></div>'+
 '<div class="atlas-glossary-entries"></div>'+
 '<details class="atlas-glossary-sources ref-readings"><summary>Sources &amp; Further Reading</summary><p>Definitions are independent explanatory syntheses. These works provide entry points for the principal subject areas; individual traditions and interpretations are treated in greater detail in the atlas.</p><ul class="readings-list">'+sources.map(s=>'<li><strong>'+esc(s[0])+': </strong>'+esc(s[1])+'</li>').join('')+'</ul></details>';
 const input=root.querySelector('input'), select=root.querySelector('select'), list=root.querySelector('.atlas-glossary-entries'), count=root.querySelector('.atlas-glossary-count');
 let letter='All',open=new Set();
 function refresh(){
  const q=searchKey(input.value.trim());const words=q.split(/\s+/).filter(Boolean);
  const visible=items.filter(g=>(!select.value||g.category===select.value)&&(letter==='All'||sortKey(g.term).toUpperCase().startsWith(letter))&&words.every(w=>searchKey([g.term,...g.aliases,g.category,g.definition].join(' ')).includes(w)));
  count.textContent=visible.length+' of '+items.length+' terms';
  root.querySelectorAll('[data-letter]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.letter===letter));});
  if(!visible.length){list.innerHTML='<div class="empty-state">No terms match these filters. Try another spelling, letter, or subject.</div>';return}
  let previous='';
  list.innerHTML=visible.map(g=>{
   const initial=sortKey(g.term).charAt(0).toUpperCase();const header=initial!==previous?'<h3 class="atlas-glossary-letter">'+esc(initial)+'</h3>':'';previous=initial;
   return header+'<details class="atlas-glossary-entry" data-term="'+esc(g.term)+'"'+(open.has(g.term)?' open':'')+'><summary><span class="atlas-glossary-term">'+esc(g.term)+'</span><span class="atlas-glossary-subject">'+esc(g.category)+'</span></summary><div class="atlas-glossary-definition">'+(g.aliases.length?'<p class="atlas-glossary-aliases"><strong>Also searched as:</strong> '+esc(g.aliases.join(' · '))+'</p>':'')+'<p>'+esc(g.definition)+'</p>'+window.AtlasPeople.chips(g.definition,g.people||[])+'</div></details>'
  }).join('');
  window.AtlasPeople.linkWithin(list);
 }
 list.addEventListener('toggle',e=>{if(e.target.matches('.atlas-glossary-entry')){if(e.target.open)open.add(e.target.dataset.term);else open.delete(e.target.dataset.term)}},true);
 input.addEventListener('input',refresh);
 select.addEventListener('change',refresh);
 root.addEventListener('click',e=>{
  const letterBtn=e.target.closest('[data-letter]'),expand=e.target.closest('[data-expand]');
  if(letterBtn){letter=letterBtn.dataset.letter;refresh()}
  if(expand){const val=expand.dataset.expand==='true';list.querySelectorAll('.atlas-glossary-entry').forEach(d=>{d.open=val;if(val)open.add(d.dataset.term);else open.delete(d.dataset.term)})}
 });
 refresh();
}
window.AtlasGlossary={mount,count:items.length};
})();
