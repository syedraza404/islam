/* Shared text-to-network profile links. Only unambiguous, existing profile identities are eligible. */
(function(){
'use strict';
const records = (window.ISLAM_NETWORK_DATA || {}).thinkers || [];
const byId = new Map(records.map(n=>[n.id,n]));
const curated = {"muhammad":"Prophet Muhammad;Prophet Muḥammad;Muhammad ibn Abdullah;Muhammad ibn Abd Allah","ali_abi_talib":"Imam Ali;Imam ‘Ali;Ali ibn Abi Talib;Ali b. Abi Talib;Ali ibn Abu Talib","fatima_zahra":"Fatima al-Zahra;Fatimah al-Zahra;Fatima Zahra;Lady Fatima","hasan_ali":"Imam Hasan;Hasan ibn Ali;al-Hasan ibn Ali","husayn_ali":"Imam Husayn;Imam Hussein;Husayn ibn Ali;Hussein ibn Ali;al-Husayn ibn Ali","ali_zayn_abidin":"Zayn al-Abidin;Imam Zayn al-Abidin","jafar_sadiq":"Ja'far al-Sadiq;Jafar al-Sadiq;Imam Ja'far al-Sadiq;Ja'far Sadiq;Imam Sadiq","muhammad_baqir":"Imam al-Baqir;Imam Baqir;Muhammad al-Baqir","muhammad_mahdi":"Twelfth Imam;Imam al-Mahdi;Muhammad al-Mahdi","abu_bakr":"Abu Bakr al-Siddiq;Abu Bakr as-Siddiq","umar_khattab":"Umar ibn al-Khattab;Caliph Umar;Umar ibn Khattab","uthman_affan":"Uthman ibn Affan;Caliph Uthman;Uthman ibn 'Affan","muawiya":"Mu'awiya ibn Abi Sufyan;Muawiya ibn Abi Sufyan;Mu'awiya;Muawiya","aisha_abi_bakr":"A'isha bint Abi Bakr;Aisha bint Abi Bakr;A'isha;Aisha","abu_hanifa":"Abu Hanifa;Imam Abu Hanifa;Abu Hanifah","malik_anas":"Malik ibn Anas;Imam Malik;Malik b. Anas","shafii":"al-Shafi'i;al-Shafii;Imam Shafi'i;Imam al-Shafi'i","ibn_hanbal":"Ibn Hanbal;Ahmad ibn Hanbal;Imam Ahmad ibn Hanbal","kindi":"al-Kindi;Alkindus","farabi":"al-Farabi;Alfarabi","ibn_sina":"Ibn Sina;Avicenna","ibn_rushd":"Ibn Rushd;Averroes","ghazali":"Abu Hamid al-Ghazali;al-Ghazali;al-Ghazzali;Algazel","ashari":"al-Ash'ari;al-Ashari;Abu al-Hasan al-Ashari","maturidi":"al-Maturidi;Abu Mansur al-Maturidi","bukhari":"al-Bukhari;Imam Bukhari;Imam al-Bukhari;Bukhari","muslim_hajjaj":"Imam Muslim;Muslim ibn al-Hajjaj","kulayni":"al-Kulayni;al-Kulaini;Shaykh al-Kulayni","shaykh_tusi":"Shaykh al-Tusi;Shaykh Tusi;al-Shaykh al-Tusi;Shaykh al-Ta'ifa","nasir_tusi":"Nasir al-Din al-Tusi;Nasir al-Din Tusi;Nasiruddin Tusi","allama_hilli":"Allama al-Hilli;Allama Hilli;al-Allama al-Hilli;Ibn al-Mutahhar","muhaqqiq_hilli":"Muhaqqiq al-Hilli;al-Muhaqqiq al-Hilli","ibn_taymiyyah":"Ibn Taymiyya;Ibn Taymiyyah;Ibn Taymiya","ibn_qayyim":"Ibn al-Qayyim;Ibn Qayyim al-Jawziyya;Ibn Qayyim","ibn_arabi":"Ibn Arabi;Ibn 'Arabi;Ibn al-Arabi (Sufi);Muhyi al-Din Ibn Arabi;al-Shaykh al-Akbar","ibn_arabi_qadi":"Abu Bakr ibn al-Arabi;Qadi Ibn al-Arabi","ibn_abd_al_wahhab":"Muhammad ibn Abd al-Wahhab;Ibn Abd al-Wahhab;Muhammad ibn 'Abd al-Wahhab","ibn_salah":"Ibn al-Salah;Ibn al-Salāh;Ibn Salah","ibn_hajar":"Ibn Hajar al-Asqalani;Ibn Hajar","ibn_hajar_haytami":"Ibn Hajar al-Haytami","dhahabi":"al-Dhahabi;al-Zahabi","suyuti":"al-Suyuti","nawawi":"al-Nawawi;Imam Nawawi","tabari":"al-Tabari;Ibn Jarir al-Tabari","tirmidhi_hadith":"Abu Isa al-Tirmidhi;al-Tirmidhi","nasai":"al-Nasa'i;al-Nasai","abu_dawud":"Abu Dawud;Abu Dawud al-Sijistani","mufid":"Shaykh al-Mufid;al-Mufid;Shaykh Mufid","majlisi":"Allama Majlisi;al-Majlisi;Muhammad Baqir al-Majlisi","khui":"al-Khu'i;al-Khoei;Ayatollah Khoei;Abu al-Qasim al-Khu'i","bihbahani":"al-Bihbahani;al-Behbahani;Wahid Behbahani;Wahid Bihbahani","astarabad_akhbari":"al-Astarabadi;Muhammad Amin al-Astarabadi","mulla_sadra":"Mulla Sadra;Sadr al-Din al-Shirazi","tabatabai":"Allama Tabataba'i;Tabataba'i;Tabatabai;Muhammad Husayn Tabataba'i","khomeini":"Ruhollah Khomeini;Ayatollah Khomeini;Khomeini","sistani":"Ali al-Sistani;Ayatollah Sistani;al-Sistani;Sistani","baqir_sadr":"Muhammad Baqir al-Sadr;Muhammad Baqir Sadr;Ayatollah Baqir al-Sadr","musa_sadr":"Musa al-Sadr;Musa Sadr;Imam Musa al-Sadr","junayd":"al-Junayd;Junayd al-Baghdadi","hallaj":"al-Hallaj;Mansur al-Hallaj","rumi":"Jalal al-Din Rumi;Rumi;Jalaluddin Rumi","rabia_adawiyya":"Rabi'a al-Adawiyya;Rabia al-Adawiyya;Rabia of Basra","abd_qadir_jilani":"Abd al-Qadir al-Jilani;Abdul Qadir Jilani;al-Jilani","suhrawardi_shihab":"Shihab al-Din al-Suhrawardi;Shaykh al-Ishraq","suhrawardi_abu_hafs":"Abu Hafs Umar al-Suhrawardi","attar":"Farid al-Din Attar;Fariduddin Attar","ibn_khaldun":"Ibn Khaldun","shatibi":"al-Shatibi","fakhr_al_din_razi":"Fakhr al-Din al-Razi;Fakhr al-Din Razi","afghani":"Jamal al-Din al-Afghani;al-Afghani;Jamaluddin Afghani","muhammad_abduh":"Muhammad Abduh;Muhammad 'Abduh;Abduh","rashid_rida":"Rashid Rida;Muhammad Rashid Rida","shah_waliullah":"Shah Waliullah;Shah Wali Allah;Shah Waliullah Dehlawi","ahmad_raza_khan":"Ahmad Raza Khan;Ahmed Raza Khan;Ahmad Raza Khan Barelwi","iqbal":"Muhammad Iqbal;Allama Iqbal","mawdudi":"Abul A'la Mawdudi;Abul Ala Maududi;Mawdudi;Maududi","hasan_banna":"Hasan al-Banna;Hassan al-Banna;al-Banna","sayyid_qutb":"Sayyid Qutb;Syed Qutb","albani":"al-Albani;Nasir al-Din al-Albani","ibn_baz":"Ibn Baz;Abd al-Aziz ibn Baz","uthaymin":"Ibn Uthaymin;al-Uthaymin;al-'Uthaymin","fazlur_rahman":"Fazlur Rahman","soroush":"Abdolkarim Soroush;Abdulkarim Soroush;Soroush","abu_zayd":"Nasr Hamid Abu Zayd;Nasr Abu Zayd","ghamidi":"Javed Ahmad Ghamidi;Javed Ahmed Ghamidi;Ghamidi","mohsen_kadivar":"Mohsen Kadivar;Kadivar","tariq_ramadan":"Tariq Ramadan","yasir_qadhi":"Yasir Qadhi;Yasir Qadi","wadud":"Amina Wadud","asma_barlas":"Asma Barlas","marshall_hodgson":"Marshall G. S. Hodgson;Marshall Hodgson;Hodgson","tamim_ansary":"Tamim Ansary;Ansary","daniel_brown":"Daniel W. Brown;Daniel Brown","jonathan_brown":"Jonathan A. C. Brown;Jonathan A.C. Brown;Jonathan Brown","ibn_ishaq":"Ibn Ishaq","ibn_sad":"Ibn Sa'd;Ibn Sad","ibn_shihab_zuhri":"Ibn Shihab al-Zuhri;al-Zuhri","hasan_basri":"Hasan al-Basri;al-Hasan al-Basri","wasil_ata":"Wasil ibn Ata;Wasil ibn 'Ata","abd_al_jabbar":"Qadi Abd al-Jabbar;Abd al-Jabbar","juwayni":"al-Juwayni;Imam al-Haramayn","baqillani":"al-Baqillani","ibn_hazm":"Ibn Hazm","ibn_haytham":"Ibn al-Haytham;Alhazen","biruni":"al-Biruni","khwarizmi":"al-Khwarizmi","ibn_bajja":"Ibn Bajja;Avempace","ibn_tufayl":"Ibn Tufayl;Abubacer","usman_dan_fodio":"Usman dan Fodio;Uthman dan Fodio","ali_abd_raziq":"Ali Abd al-Raziq;Ali Abdel Raziq","taqi_usmani":"Muhammad Taqi Usmani;Taqi Usmani","qaradawi":"Yusuf al-Qaradawi;al-Qaradawi","shaltut":"Mahmud Shaltut;Mahmoud Shaltut","salman_awda":"Salman al-Awda;Salman al-Ouda","zaid_shakir":"Zaid Shakir","hamza_yusuf":"Hamza Yusuf"};
const normalize = s => String(s || '').normalize('NFD').replace(/\p{M}/gu,'').replace(/[‘’ʻʿʾʼ`]/g,"'").replace(/[‐‑‒–—−]/g,'-').toLowerCase().replace(/\s+/g,' ').trim();
const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const candidate = new Map();
function add(name,id){
 const key=normalize(name); if(key.length<5 || !byId.has(id))return;
 if(!candidate.has(key))candidate.set(key,new Set()); candidate.get(key).add(id);
}
for(const n of records){
 const canonical=n.name.trim(), base=canonical.replace(/\s*\([^)]*\)\s*$/,'').trim();
 if(/\s/.test(canonical)) add(canonical,n.id);
 if(/\s/.test(base)){
   add(base,n.id);
   const stripped=base.replace(/^(?:(?:Grand )?Ayatollah|Allama|Maulana|Shaykh|Sheikh|Imam|Mufti|Qadi|al-Shaykh)\s+/i,'');
   if(/\s/.test(stripped))add(stripped,n.id);
   const surname=base.match(/\b(?:al|an|as|ad|at|ash|az)-[\p{L}'’]+$/u);
   if(surname && surname[0].length>=7)add(surname[0],n.id);
 }
}
const aliases=new Map([...candidate].filter(([,ids])=>ids.size===1).map(([k,ids])=>[k,[...ids][0]]));
for(const [id,names] of Object.entries(curated)) if(byId.has(id)) for(const name of names.split(';')) aliases.set(normalize(name),id);
// Do not infer identities from generic names, titles, institutions, or collective labels.
for(const k of ['al-ansari','al-husayni','al-hasani','al-baghdadi','al-hilli','al-tusi','al-razi','al-shirazi','al-nasafi','al-najafi','al-hakim','al-sadr','al-harawi','al-suhrawardi','al-sanusi','al-madani','al-makki','al-qurashi','al-hanafi','al-misri','al-dimashqi','al-balkhi','al-tirmidhi','al-siddiq','al-farisi','al-zahra','al-mahdi','al-malik','muslim','caliph','muhammad','prophet','imam','hadith','al-husayn','al-hasan','al-abbas','abu bakr','ibn al-arabi']) aliases.delete(k);
aliases.set('al-tirmidhi','tirmidhi_hadith');
const pattern=[...aliases.keys()].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');
const re=new RegExp('(?<![\\p{L}\\p{N}])(?:'+pattern+')(?![\\p{L}\\p{N}])','gu');
function mapped(text){
 let normalized='',start=[],end=[];
 for(let i=0;i<text.length;){
  const c=String.fromCodePoint(text.codePointAt(i)), j=i+c.length;
  const value=c.normalize('NFD').replace(/\p{M}/gu,'').replace(/[‘’ʻʿʾʼ`]/g,"'").replace(/[‐‑‒–—−]/g,'-').toLowerCase().replace(/\s/g,' ');
  if(!value && end.length)end[end.length-1]=j;
  for(const v of value){
   if(v===' '&&normalized.endsWith(' ')){end[end.length-1]=j;continue}
   normalized+=v; for(let k=0;k<v.length;k++){start.push(i);end.push(j)}
  }
  i=j;
 }
 return {normalized,start,end};
}
function matches(text){
 const {normalized,start,end}=mapped(String(text||''));const out=[];re.lastIndex=0;
 for(const m of normalized.matchAll(re)){
   const prefix=normalized.slice(Math.max(0,m.index-20),m.index);
   if(/(?:sahih|sunan|musnad|tafsir|kitab|sharh)\s+(?:of\s+)?$/.test(prefix))continue;
   const id=aliases.get(m[0]);if(id&&byId.has(id))out.push({id,start:start[m.index],end:end[m.index+m[0].length-1]});
 }
 // Context-bound short names: avoid treating ordinary uses of “Muslim” or “Ali” as personal names.
 const plain=String(text||'');
 const historic=/(?:Saqifah|Ghadir|Rashidun|Rashida|caliph|allegiance|Prophet|Banu Hashim|Imamate|Karbala|Ahl al-Bayt)/i.test(plain);
 const shortIds={'Abu Bakr':'abu_bakr','Umar':'umar_khattab','Uthman':'uthman_affan','Ali':'ali_abi_talib','Fatima':'fatima_zahra','Husayn':'husayn_ali','Hasan':'hasan_ali'};
 for(const m of plain.matchAll(/\b(Abu Bakr|Umar|Uthman|Ali|Fatima|Husayn|Hasan|Muslim)\b/g)){
   const index=m.index, finish=index+m[0].length;
   if(out.some(x=>index<x.end&&finish>x.start))continue;
   const before=plain.slice(Math.max(0,index-45),index), after=plain.slice(finish,finish+30);
   // An unrecognized longer personal name is not evidence for the short alias.
   if(/^\s+(?:ibn|bin|b\.|al-|bint)\b/i.test(after))continue;
   if(m[0]==='Muslim'){
     if(!/(?:al-)?Bukhari\s*(?:,\s*|and\s*|&\s*)$/i.test(before)||/^\s+(?:communities|scholars|world|thinkers|societies|populations)/i.test(after))continue;
     if(/sahih\s+(?:al-)?bukhari/i.test(before))continue;
     out.push({id:'muslim_hajjaj',start:index,end:finish});
   }else if(historic || /(?:Imam|Caliph)\s*$/i.test(before) || /^(?:,|\s)+(?:Umar|Uthman|Ali|Fatima|Husayn|Hasan)(?:\b)/.test(after)){
     // Exclude a short name when it is clearly within another full name.
     if(/(?:Muhammad|Ahmad|Abd Allah|Ibn|ibn|Abu|Rashid|Sayyid)\s+$/.test(before))continue;
     out.push({id:shortIds[m[0]],start:index,end:finish});
   }
 }
 return out.sort((a,b)=>a.start-b.start);
}
function idsFor(text){return [...new Set(matches(text).map(m=>m.id))]}
function chips(text,extra=[]){
 const ids=[...new Set([...extra,...idsFor(text)])].filter(id=>byId.has(id));
 return ids.length?'<div class="atlas-people"><div class="atlas-people-label">Related people</div><div class="atlas-people-list">'+ids.map(id=>'<button type="button" class="atlas-person-chip" data-person-id="'+esc(id)+'">'+esc(byId.get(id).name)+'</button>').join('')+'</div></div>':'';
}
const exclusions='button,a,input,textarea,select,script,style,summary,code,.atlas-people,.ref-readings,.readings-list,.bibliography,.bib-list,.bib-card,.sources-list,.source-list,.atlas-glossary-sources,.nav-tab,.sub-nav-tab,[data-person-id]';
function linkWithin(root){
 if(!root || root.nodeType!==1)return;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(n){
   return n.parentElement&&!n.parentElement.closest(exclusions)&&n.nodeValue.trim().length>4?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;
 }});
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 for(const node of nodes){
   const text=node.nodeValue, found=matches(text);if(!found.length)continue;
   const frag=document.createDocumentFragment();let offset=0;
   for(const m of found){
    if(m.start<offset)continue;
    frag.append(text.slice(offset,m.start));const btn=document.createElement('button');
    btn.type='button';btn.className='atlas-person-link';btn.dataset.personId=m.id;btn.textContent=text.slice(m.start,m.end);
    btn.title='Open network profile: '+byId.get(m.id).name;
    frag.append(btn);offset=m.end;
   }
   frag.append(text.slice(offset));node.replaceWith(frag);
 }
}
window.AtlasPeople={matches,idsFor,chips,linkWithin,normalize};
document.addEventListener('click',e=>{
 const link=e.target.closest('[data-person-id]');if(!link)return;
 e.preventDefault();window.IslamNetwork?.showProfile(link.dataset.personId);
});
document.addEventListener('DOMContentLoaded',()=>{
 const roots=['lecture','controversies','civilizations','hadith','modernity','glossary','traditions','law'].map(x=>document.getElementById('pillar-'+x)).filter(Boolean);
 // Observe rerendered subpanels as well as first render; never touch the network itself.
 for(const root of roots){
  const observer=new MutationObserver(records=>{
   const elements=new Set();
   for(const record of records)for(const node of record.addedNodes){
    if(node.nodeType===1&&!node.closest(exclusions))elements.add(node);
    else if(node.nodeType===3&&node.parentElement&&!node.parentElement.closest(exclusions))elements.add(node.parentElement);
   }
   for(const el of elements)if(el.isConnected)linkWithin(el);
  });
  observer.observe(root,{childList:true,subtree:true});linkWithin(root);
 }
});
})();
