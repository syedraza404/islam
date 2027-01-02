/* Recursive, source-linked explorers for traditions, law and canonical history. */
(function(){
"use strict";
const D=window.ATLAS_AUTHORITY_DATA;
const byId=new Map(D.nodes.map(n=>[n.id,n]));
const rootIds=D.nodes.filter(n=>!n.parent).map(n=>n.id);
const childMap=new Map(D.nodes.map(n=>[n.id,D.nodes.filter(c=>c.parent===n.id)]));
const modes=[["genealogy","Genealogy"],["timeline","Timeline"],["compare","Compare traditions"],["geography","Geography"]];
const periods=[["all","All periods"],["800","c. 800"],["1000","c. 1000"],["1300","c. 1300"],["1600","c. 1600"],["1900","c. 1900"],["2025","Contemporary"]];
const state={mode:"genealogy",period:"all",left:"hanafi",right:"imami",location:"",search:"",node:""};
const moduleModes=new Map();
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=s=>window.AtlasPeople?.normalize(s)||String(s).toLowerCase();
const branchOf=n=>{let p=n;while(p?.parent)p=byId.get(p.parent);return p?.id||""};
const colors={sunni:"#9a572b",shia:"#247355",ibadi:"#8f6b21","early-dissent":"#7c6260",theology:"#53688d",sufism:"#537a9a",philosophy:"#75618c",modern:"#5d6d62",regions:"#526d81",boundaries:"#7c6260"};
const isActiveAt=n=>state.period==="all"||(n.from<=Number(state.period)&&(!n.until||n.until>=Number(state.period)));
const visible=n=>isActiveAt(n)||(childMap.get(n.id)||[]).some(visible);
const crumb=n=>{const a=[];while(n){a.unshift(n);n=byId.get(n.parent)}return a};
const assetLinks={"traditions":"Traditions","law":"Law & Jurisprudence","hadith":"Hadith & Canon","lecture":"Lecture","civilizations":"Civilizations & Empires","modernity":"Modernity & Reform","controversies":"Controversies & Fault Lines"};
function linkText(path){
 const [pillar,id,topic]=path.split("/");
 if(pillar==="traditions"&&byId.has(id))return byId.get(id).title;
 const mod=D.modules[pillar]?.find(m=>m.id===id);
 if(mod){const t=mod.topics.find(t=>t.id===topic);return t?.title||mod.label;}
 const legacy=window.BOOKS_DATA?.[pillar]?.subtabs?.find(x=>x.id===id);
 return (legacy?.label||assetLinks[pillar]||pillar);
}
function sourceList(refs){
 const entries=[...new Set(refs)].map(k=>D.sources[k]).filter(Boolean);
 return '<details class="au-sources"><summary>Sources &amp; further reading <span>'+entries.length+'</span></summary><ul class="readings-list">'+entries.map(([title,url])=>'<li>'+ (url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+'</a>':esc(title))+'</li>').join("")+'</ul><p>Selected scholarly anchors for this synthesis; consult the works for the evidence, debates and primary-source detail.</p></details>';
}
function links(paths){
 return paths?.length?'<div class="au-related"><h4>Explore connected material</h4><div>'+paths.map(path=>'<a href="#'+esc(path)+'" class="au-link">'+esc(linkText(path))+' <span aria-hidden="true">↗</span></a>').join("")+'</div></div>':"";
}
function people(text){return window.AtlasPeople?.chips(text)||""}
function option(value,label,active){return '<option value="'+esc(value)+'"'+(value===active?" selected":"")+'>'+esc(label)+'</option>'}
function nodeCard(n){
 const count=childMap.get(n.id)?.filter(visible).length||0;
 return '<button type="button" class="au-node" data-node="'+esc(n.id)+'" style="--branch:'+colors[branchOf(n)]+'" aria-label="Explore '+esc(n.title)+'"><span class="au-node-kind">'+esc(n.kind)+'</span><strong>'+esc(n.title)+'</strong><span class="au-node-action">'+(count?count+' topics':'View profile')+' <span aria-hidden="true">→</span></span></button>';
}
function nodeCards(list){return list.length?'<div class="au-node-grid">'+list.map(nodeCard).join("")+'</div>':'<p class="au-empty">No further branches in the selected historical view.</p>'}
function nodeRoute(id){window.AtlasNavigate("traditions",id||null,{skipScroll:true,pushHistory:true});if(innerWidth<760)document.querySelector("#pillar-traditions .au-crumb")?.scrollIntoView({block:"start",behavior:"smooth"});}
function nodeDetail(n){
 return '<article class="au-detail" style="--branch:'+colors[branchOf(n)]+'"><div class="au-meta">'+esc(n.kind)+'</div><h3>'+esc(n.title)+'</h3><p class="au-summary">'+esc(n.summary)+'</p>'+
 '<div class="au-facts">'+[["Intellectual authorities",n.figures],["Texts & scholarly inheritance",n.texts],["Method & authority",n.method],["Selected historical centers",n.places.join(" · ")]].map(([label,val])=>'<section><h4>'+esc(label)+'</h4><p>'+esc(val)+'</p></section>').join("")+'</div>'+
 people([n.summary,n.figures].join(" "))+links(n.links)+sourceList(n.refs)+'</article>';
}
function header(title,lead){return '<div class="chapter-hero au-hero"><h2>'+esc(title)+'</h2><p class="chapter-lead">'+esc(lead)+'</p></div>'}
function controls(){return '<div class="au-controls"><div class="au-mode" role="group" aria-label="Choose visualization">'+modes.map(([id,label])=>'<button type="button" data-mode="'+id+'" aria-pressed="'+(state.mode===id)+'">'+esc(label)+'</button>').join("")+'</div><label class="au-period"><span>Historical lens</span><select data-period>'+periods.map(([v,l])=>option(v,l,state.period)).join("")+'</select></label></div>'}
function crumbs(n){return '<nav class="au-crumb" aria-label="Tradition path"><button data-node="" type="button">Islam</button>'+crumb(n).map(x=>'<span aria-hidden="true">›</span><button data-node="'+esc(x.id)+'" type="button" '+(x.id===state.node?'aria-current="page"':'')+'>'+esc(x.title)+'</button>').join("")+'</nav>'}
function gene(n){
 if(!n){const roots=rootIds.map(id=>byId.get(id)).filter(visible),primary=roots.filter(r=>["sunni","shia","ibadi"].includes(r.id)),others=roots.filter(r=>!primary.includes(r));
 return '<div class="au-root-tree"><div class="au-root">Islam</div><div class="au-tree-line" aria-hidden="true"></div>'+nodeCards(primary)+'</div><h3 class="au-section-title">Cross-cutting and historical formations</h3><p class="au-caption">Theology, philosophy, devotional lineages, regional worlds and movements can overlap with confessional and legal affiliations. These are not additional mutually exclusive sects.</p>'+nodeCards(others);
 }
 const children=(childMap.get(n.id)||[]).filter(visible);
 return '<div class="au-tree-selected" style="--branch:'+colors[branchOf(n)]+'"><div class="au-root">'+esc(n.title)+'</div>'+(children.length?'<div class="au-tree-line" aria-hidden="true"></div>'+nodeCards(children):'')+'</div>'+nodeDetail(n);
}
function timeline(n){
 const pool=(n?D.nodes.filter(x=>crumb(x).some(c=>c.id===n.id)):D.nodes).filter(isActiveAt).sort((a,b)=>a.from-b.from||a.title.localeCompare(b.title));
 return '<p class="au-caption">Approximate dates mark historically visible formations or institutions; they do not date the religious origin of doctrines or imply a sudden founding. Select a profile to examine the context.</p><div class="au-timeline">'+(pool.map(x=>'<div class="au-time-row"><div class="au-year">c. '+esc(x.from)+'</div><button data-node="'+esc(x.id)+'" data-open-genealogy="true" style="--branch:'+colors[branchOf(x)]+'"><strong>'+esc(x.title)+'</strong><span>'+esc(x.kind)+' · '+esc(x.summary.split(". ")[0])+(x.summary.split(". ").length>1?'.':'')+'</span></button></div>').join("")||'<p class="au-empty">No entries for this historical lens.</p>')+'</div>';
}
function compare(){
 const pool=D.nodes.filter(isActiveAt);
 if(!pool.length)return '<p>No entries in this historical lens.</p>';
 const a=pool.find(x=>x.id===state.left)||pool[0],b=pool.find(x=>x.id===state.right)||pool.find(x=>x.id!==a.id)||a;state.left=a.id;state.right=b.id;
 const sel=(side,id)=>'<label><span>'+side+'</span><select data-compare="'+(side==="First tradition"?"left":"right")+'">'+pool.map(x=>option(x.id,x.title,id)).join("")+'</select></label>';
 const dims=[["Classification","kind"],["Historical development","summary"],["Intellectual authorities","figures"],["Texts & scholarly inheritance","texts"],["Method & authority","method"],["Selected historical centers","places"]];
 return '<div class="au-compare-select">'+sel("First tradition",a.id)+sel("Second tradition",b.id)+'</div><div class="au-comparison"><div class="au-compare-head"><strong>'+esc(a.title)+'</strong><strong>'+esc(b.title)+'</strong></div>'+dims.map(([label,key])=>'<section><h4>'+esc(label)+'</h4><div><p>'+esc(Array.isArray(a[key])?a[key].join(" · "):a[key])+'</p><p>'+esc(Array.isArray(b[key])?b[key].join(" · "):b[key])+'</p></div></section>').join("")+'</div>'+sourceList([...a.refs,...b.refs]);
}
function geo(n){
 const pool=(n?D.nodes.filter(x=>crumb(x).some(c=>c.id===n.id)):D.nodes).filter(isActiveAt);
 const names=[...new Set(pool.flatMap(x=>x.places))].filter(x=>D.locations[x]).sort();
 if(!names.length)return '<p class="au-empty">No mapped centers for this selection.</p>';
 const selected=names.includes(state.location)?state.location:"";
 const plotted=names.filter(name=>D.locations[name][1]>=-20);
 const point=n=>{const [lat,lon]=D.locations[n];return [((lon+20)/140)*100,((55-lat)/78)*100]};
 return '<p class="au-caption">Selected historical centers, not present-day population distributions or territorial boundaries. This schematic longitude/latitude plot shows relative location; the list includes centers outside its main geographic window.</p><div class="au-geo"><div class="au-geo-plot" role="group" aria-label="Schematic longitude and latitude plot">'+
 '<span class="au-geo-label maghreb">Maghrib / W. Africa</span><span class="au-geo-label mideast">West Asia</span><span class="au-geo-label central">Central Asia</span><span class="au-geo-label india">South Asia</span><span class="au-geo-label east">East / SE Asia</span>'+
 plotted.map(name=>{const [x,y]=point(name);return '<button class="au-pin '+(name===selected?"active":"")+'" data-location="'+esc(name)+'" type="button" title="'+esc(name)+'" aria-label="'+esc(name)+'" style="left:'+x+'%;top:'+y+'%"></button>'}).join("")+'</div><div class="au-geo-side"><label><span>Choose a center</span><select data-location-select>'+option("","All mapped centers",selected)+names.map(name=>option(name,name,selected)).join("")+'</select></label>'+
 (selected?'<h3>'+esc(selected)+'</h3>'+nodeCards(pool.filter(x=>x.places.includes(selected))):'<p>Choose a map point or search the location menu to discover associated intellectual traditions.</p><div class="au-place-cloud">'+names.map(s=>'<button data-location="'+esc(s)+'" type="button">'+esc(s)+'</button>').join("")+'</div>')+'</div></div>';
}
function searchResults(root){
 const el=root.querySelector(".au-search-results");if(!el)return;
 const query=norm(state.search).trim();
 if(!query){el.innerHTML="";return;}
 const found=D.nodes.filter(visible).filter(n=>query.split(/\s+/).every(q=>norm([n.title,n.kind,n.figures,n.texts,n.summary,n.places.join(" ")].join(" ")).includes(q)));
 el.innerHTML='<div class="au-search-status" role="status">'+found.length+' matching profiles'+(found.length>24?' · first 24 shown':'')+'</div>'+nodeCards(found.slice(0,24));
}
function renderTraditions(root,id){
 if(!root)return;
 if(id!==undefined){const next=byId.has(id)?id:"";if(next!==state.node&&next)state.mode="genealogy";state.node=next;if(next&&!visible(byId.get(next)))state.period="all";}
 let n=byId.get(state.node);
 const render=()=>{
  n=byId.get(state.node);
  root.innerHTML=header("Traditions & intellectual genealogies","Explore nested traditions, overlapping intellectual affiliations and regional histories. Select a box to unfold its related topics, scholars, texts and institutions.")+
  controls()+crumbs(n)+'<div class="au-search-wrap"><label><span>Find a tradition, scholar, text or region</span><input type="search" value="'+esc(state.search)+'" placeholder="e.g. Ibadi, Hanafi, Fatimid, al-Kulayni…" class="search-input" data-search></label><div class="au-search-results"></div></div>'+
  (state.period!=="all"?'<p class="au-caption">Historical lens uses approximate formation dates and only approximate endpoints for historical movements. A long-lived label may change meaning over time.</p>':'')+
  '<div class="au-view">'+(state.mode==="timeline"?timeline(n):state.mode==="compare"?compare():state.mode==="geography"?geo(n):gene(n))+'</div>';
  searchResults(root);
 };
 render();
 root.onclick=e=>{
 const btn=e.target.closest("button");if(!btn||!root.contains(btn))return;
 if(btn.dataset.node!==undefined){if(btn.dataset.openGenealogy||state.mode==="geography"||state.mode==="compare")state.mode="genealogy";state.search="";nodeRoute(btn.dataset.node);return;}
 if(btn.dataset.mode){state.mode=btn.dataset.mode;render();root.querySelector('[data-mode="'+state.mode+'"]')?.focus({preventScroll:true});return;}
 if(btn.dataset.location){state.location=btn.dataset.location;render();root.querySelector("[data-location-select]")?.focus({preventScroll:true});}
 };
 root.onchange=e=>{const el=e.target;if(el.matches("[data-period]")){state.period=el.value;if(n&&!visible(n)){state.node="";nodeRoute("");}else{render();root.querySelector("[data-period]")?.focus({preventScroll:true});}}else if(el.dataset.compare){state[el.dataset.compare]=el.value;render();root.querySelector('[data-compare="'+el.dataset.compare+'"]')?.focus({preventScroll:true});}else if(el.matches("[data-location-select]")){state.location=el.value;render();root.querySelector("[data-location-select]")?.focus({preventScroll:true});}};
 root.oninput=e=>{if(e.target.matches("[data-search]")){state.search=e.target.value;searchResults(root);}};
}
function topicCard(t,active){return '<button type="button" class="au-topic '+(active?"active":"")+'" data-topic="'+esc(t.id)+'" aria-pressed="'+active+'"><span>'+esc(t.date)+'</span><strong>'+esc(t.title)+'</strong></button>'}
function fields(t){const a=t.fields.split("|");return a.filter((_,i)=>i%2===0).map((l,i)=>[l,a[i*2+1]||""]);}
function topicDetail(t){
 return '<article class="au-detail au-topic-detail"><div class="au-meta">'+esc(t.date)+'</div><h3>'+esc(t.title)+'</h3><div class="au-question">'+esc(t.question)+'</div><p class="au-summary">'+esc(t.summary)+'</p><div class="au-facts">'+fields(t).map(([label,val])=>'<section><h4>'+esc(label)+'</h4><p>'+esc(val)+'</p></section>').join("")+'</div>'+people(t.summary+" "+t.fields)+links(t.links)+sourceList(t.refs)+'</article>';
}
function renderModule(root,pillar,id,topic){
 const mod=D.modules[pillar]?.find(m=>m.id===id);if(!root||!mod)return false;
 const key=pillar+"/"+id,st=moduleModes.get(key)||{mode:"explore",topic:mod.topics[0].id,left:mod.topics[0].id,right:mod.topics[1]?.id};
 moduleModes.set(key,st);
 if(topic!==undefined){const next=mod.topics.some(t=>t.id===topic)?topic:mod.topics[0].id;if(next!==st.topic&&st.mode==="compare")st.mode="explore";st.topic=next;}
 const get=id=>mod.topics.find(t=>t.id===id)||mod.topics[0];
 function render(){
 const selected=get(st.topic);
 const control='<div class="au-controls"><div class="au-mode" role="group" aria-label="View">'+[["explore","Explore topics"],["timeline","Timeline"],["compare","Compare two"]].map(([id,l])=>'<button data-module-mode="'+id+'" type="button" aria-pressed="'+(st.mode===id)+'">'+l+'</button>').join("")+'</div><button type="button" class="au-copy" data-copy>Copy link</button></div>';
 let body;
 if(st.mode==="compare"){
 const a=get(st.left),b=get(st.right);
 const fieldMap=t=>Object.fromEntries(fields(t));const fa=fieldMap(a),fb=fieldMap(b),titles=[...new Set([...Object.keys(fa),...Object.keys(fb)])];
 const picks=(side,value)=>'<label><span>'+side+'</span><select data-module-compare="'+(side==="First topic"?"left":"right")+'">'+mod.topics.map(t=>option(t.id,t.title,value)).join("")+'</select></label>';
 body='<div class="au-compare-select">'+picks("First topic",a.id)+picks("Second topic",b.id)+'</div><div class="au-comparison"><div class="au-compare-head"><strong>'+esc(a.title)+'</strong><strong>'+esc(b.title)+'</strong></div>'+[["Date or period",a.date,b.date],["Key question",a.question,b.question],["Historical interpretation",a.summary,b.summary],...titles.map(t=>[t,fa[t]||"—",fb[t]||"—"])].map(([title,x,y])=>'<section><h4>'+esc(title)+'</h4><div><p>'+esc(x)+'</p><p>'+esc(y)+'</p></div></section>').join("")+'</div>'+sourceList([...a.refs,...b.refs]);
 }else{
 const items=st.mode==="timeline"?[...mod.topics].sort((a,b)=>a.year-b.year):mod.topics;
 body='<div class="au-module-layout"><aside aria-label="Select a topic" class="au-topic-list '+(st.mode==="timeline"?"au-topic-timeline":"")+'">'+items.map(t=>topicCard(t,t.id===selected.id)).join("")+'</aside>'+topicDetail(selected)+'</div>';
 }
 root.innerHTML=header(mod.title,mod.lead)+control+body;
 };
 render();
 root.onclick=e=>{const btn=e.target.closest("button");if(!btn||!root.contains(btn))return;
 if(btn.dataset.topic){st.topic=btn.dataset.topic;window.AtlasNavigate(pillar,id,{topic:st.topic,skipScroll:true,pushHistory:true});const d=root.querySelector(".au-topic-detail");if(innerWidth<760)d?.scrollIntoView({block:"start",behavior:"smooth"});else root.querySelector('[data-topic="'+st.topic+'"]')?.focus({preventScroll:true});}
 if(btn.dataset.moduleMode){st.mode=btn.dataset.moduleMode;if(st.mode==="compare"){st.left=st.topic;st.right=mod.topics.find(t=>t.id!==st.left)?.id||st.left;}render();root.querySelector('[data-module-mode="'+st.mode+'"]')?.focus({preventScroll:true});}
 if(btn.hasAttribute("data-copy")){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(location.href).then(()=>{btn.textContent="Link copied";},()=>{btn.textContent="Copy URL from address bar";});}else{btn.textContent="Copy URL from address bar";}}
 };
 root.onchange=e=>{const side=e.target.dataset.moduleCompare;if(side){st[side]=e.target.value;render();root.querySelector('[data-module-compare="'+side+'"]')?.focus({preventScroll:true});}};root.oninput=null;
 return true;
}
const subnav={
 law:D.modules.law.map(({id,label})=>({id,label})),
 hadith:[...D.modules.hadith.slice(0,2).map(({id,label})=>({id,label})),{id:"methods",label:"Hadith methodologies"},...D.modules.hadith.slice(2).map(({id,label})=>({id,label}))]
};
window.AtlasAuthority={renderTraditions,renderModule,subnav};
})();
