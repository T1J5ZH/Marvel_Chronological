// [cím, év, epizódszám (0 = film)]
let L=[];
const KEY="idovonal-v1",$=s=>document.querySelector(s);
const key=i=>L[i][3]||(L[i][0]+"-"+L[i][1]).toLowerCase().replace(/[^a-z0-9]+/g,"-");
const full=i=>L[i][0]+(L[i][4]?" ("+L[i][4]+")":"");
const type=i=>L[i][5]?L[i][5]:L[i][2]?"series":/One-Shot|Werewolf by Night|Holiday Special|One Last Kill/.test(L[i][0])?"special":"film";
// cím -> ikon (icons/ mappa); a sorrend számít
const ICONS=[
 [/Thor's Hammer/,"50_one_shot_gas_station"],
 [/The Consultant/,"48_one_shot_consultant"],
 [/Item 47/,"49_one_shot_item_47"],
 [/All Hail the King/,"51_one_shot_all_hail_the_king"],
 [/Agent Carter/,"05_agent_carter"],
 [/^Agents of S\.H\.I\.E\.L\.D/,"01_agents_of_shield"],
 [/^She-Hulk/,"03_she_hulk"],
 [/Hulk/,"02_the_incredible_hulk"],
 [/^Captain America/,"04_captain_america"],
 [/^Iron Man/,"06_iron_man"],
 [/^Ironheart/,"40_ironheart"],
 [/^Iron Fist/,"20_iron_fist"],
 [/^Thor\b/,"07_thor"],
 [/Avengers/,"08_avengers"],
 [/^Ms\. Marvel/,"10_ms_marvel"],
 [/^Captain Marvel|^The Marvels/,"09_captain_marvel"],
 [/Guardians of the Galaxy/,"11_guardians"],
 [/^I Am Groot/,"12_i_am_groot"],
 [/^Ant-Man/,"13_ant_man"],
 [/^Black Widow/,"14_black_widow"],
 [/^Black Panther|Wakanda/,"15_black_panther"],
 [/Spider-Man|Peter's To-Do/,"16_spider_man"],
 [/^Daredevil/,"17_daredevil"],
 [/^Jessica Jones/,"18_jessica_jones"],
 [/^Luke Cage/,"19_luke_cage"],
 [/^The Defenders/,"21_the_defenders"],
 [/Punisher/,"22_the_punisher"],
 [/^Inhumans/,"23_inhumans"],
 [/^Cloak/,"24_cloak_and_dagger"],
 [/^Runaways/,"25_runaways"],
 [/^Helstrom/,"26_helstrom"],
 [/Doctor Strange/,"27_doctor_strange"],
 [/^Loki/,"28_loki"],
 [/^What If/,"29_what_if"],
 [/^Marvel Zombies/,"30_marvel_zombies"],
 [/^WandaVision/,"31_wandavision"],
 [/^Agatha/,"32_agatha_all_along"],
 [/^VisionQuest/,"33_visionquest"],
 [/^Shang-Chi/,"34_shang_chi"],
 [/Falcon and the Winter/,"35_falcon_winter_soldier"],
 [/^Eternals/,"36_eternals"],
 [/^Hawkeye/,"37_hawkeye"],
 [/^Moon Knight/,"38_moon_knight"],
 [/^Echo\b/,"39_echo"],
 [/^Werewolf by Night/,"41_werewolf_by_night"],
 [/^Secret Invasion/,"42_secret_invasion"],
 [/^Deadpool/,"43_deadpool_wolverine"],
 [/^Wonder Man/,"44_wonder_man"],
 [/^Thunderbolts/,"45_thunderbolts"],
 [/Fantastic Four/,"46_fantastic_four"],
 [/^WHIH/,"47_whih_news_front"]
];
const icon=t=>ICONS.find(([r])=>r.test(t))?.[1];
const TYPE={film:"film",series:"sorozat",special:"speciális"};
let kind="",state={},filter="",locked=false,popped="";
const open=new Set();
try{state=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){locked=true}
const get=i=>state[key(i)]||{s:"none",ep:0,h:[]};
const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
const btn=(x,f,c)=>{const b=el("button",x,c);b.onclick=f;return b};
let tm;function toast(m,undo){const t=$("#toast");t.replaceChildren(el("span",m));if(undo)t.append(btn("Visszavonás",()=>{t.hidden=true;undo()}));t.hidden=false;clearTimeout(tm);tm=setTimeout(()=>t.hidden=true,6000)}
function persist(){try{if(locked)throw 0;localStorage.setItem(KEY,JSON.stringify(state));return true}catch(e){toast("A mentés nem sikerült. Nyisd meg újra az appot.");return false}}
function set(i,ep,s){
 const n=L[i][2],o=get(i),k=key(i),old=state[k];
 if(n){ep=Math.max(0,Math.min(n,ep));s=ep===n?"done":ep?"prog":s==="prog"?"prog":"none"}else ep=0;
 const what=n&&s!=="none"?`${ep}/${n}. rész`:{none:"Nem láttam",prog:"Folyamatban",done:"Láttam"}[s];
 state[k]={...o,s,ep,h:[...o.h,{at:Date.now(),m:full(i)+": "+what}].slice(-30)};
 popped=k;const ok=persist();render();popped="";
 if(ok)toast(full(i)+": "+what,()=>{old?state[k]=old:delete state[k];persist();render()});
}
const cycle=i=>{const d=get(i),n=L[i][2],s={none:"prog",prog:"done",done:"none"}[d.s];set(i,s==="done"?n:s==="none"?0:d.ep,s)};
const extra=(i,p)=>{state[key(i)]={...get(i),...p};persist()};
const current=()=>{let i=L.findIndex((_,j)=>get(j).s==="prog");return i<0?L.findIndex((_,j)=>get(j).s!=="done"):i};
function jump(i){filter=kind="";$("#order").value="";$("#q").value=$("#status").value=$("#type").value="";render();$("#list").children[i].scrollIntoView({block:"start"})}
function item(i){
 const [t,y,n]=L[i],d=get(i),k=key(i),row=el("div",null,"it "+d.s),top=el("div",null,"row");
 const dot=btn("",()=>cycle(i),"dot"+(popped===k?" pop":""));
 const ic=icon(t);if(ic)dot.style.backgroundImage=`url("icons/${ic}.svg")`;
 dot.setAttribute("aria-label",t+": állapot váltása");
 const head=btn(null,()=>{open.has(k)?open.delete(k):open.add(k);render()},"title");
 head.setAttribute("aria-expanded",open.has(k));
 head.append(el("b",(i+1)+". "+t),el("small",(L[i][4]?L[i][4]+" · ":"")+y+" · "+(n?`${d.ep} / ${n} rész`:TYPE[type(i)])+(d.r?" · "+"★".repeat(d.r):"")));
 if(n){const tr=el("span",null,"track"),f=el("i");f.style.width=d.ep/n*100+"%";tr.append(f);head.append(tr)}
 top.append(dot,head);row.append(top);
 if(open.has(k)){const m=el("div",null,"more");
  if(n){const e=el("div",null,"eps");for(let x=1;x<=n;x++)e.append(btn(x,()=>set(i,d.ep===x?x-1:x,"none"),x<=d.ep?"f":""));m.append(e)}
  const r=el("select");r.setAttribute("aria-label","Értékelés");for(let x=0;x<=5;x++)r.add(new Option(x?"★".repeat(x):"Nincs értékelés",x));r.value=d.r||0;r.onchange=()=>{extra(i,{r:+r.value});render()};
  const note=el("textarea");note.placeholder="Megjegyzés";note.value=d.n||"";note.oninput=()=>extra(i,{n:note.value});
  m.append(r,note);row.append(m)}
 return row;
}
function render(){
 if(!L.length)return;
 const all=L.map((_,i)=>get(i)),done=all.filter(d=>d.s==="done").length,p=Math.round(done/L.length*100);
 $("#ring").style.setProperty("--p",p+"%");$("#ring").textContent=p+"%";
 const i=current(),nx=$("#next"),group=x=>{const g=L.map((_,j)=>j).filter(j=>type(j)===x);return `${TYPE[x]} ${g.filter(j=>all[j].s==="done").length}/${g.length}`};
 nx.replaceChildren(el("small",["film","series","special"].map(group).join(" · ")));
 if(i<0)nx.append(el("b","Végigértél az idővonalon. Szép munka!"));
 else{const n=L[i][2];nx.append(el("b",full(i)),btn(n?`${all[i].ep+1}. rész kész`:"Megnéztem",()=>set(i,n?all[i].ep+1:0,"done"),"red"),btn("Ugrás ide",()=>jump(i),"alt"))}
 const q=$("#q").value.toLowerCase();
 const ids=L.map((_,j)=>j);if($("#order").value)ids.sort((a,b)=>L[a][1]-L[b][1]||a-b);
 $("#list").removeAttribute("aria-busy");
 $("#list").replaceChildren(...ids.filter(j=>!(filter&&all[j].s!==filter||kind&&type(j)!==kind||!L[j][0].toLowerCase().includes(q))).map(item));
 if(!$("#list").children.length)$("#list").append(el("p","Ezt még a TVA sem találja. Próbálj más címet vagy szűrőt.","m"));
 const h=all.flatMap(d=>d.h).sort((a,b)=>b.at-a.at).slice(0,200);
 $("#log").replaceChildren(...h.map(e=>{const r=el("div",e.m,"log");r.append(el("br"),el("small",new Date(e.at).toLocaleString("hu-HU")));return r}));
}
$("nav").setAttribute("role","tablist");
["Lista","Előzmények","Mentés"].forEach((x,k)=>{const b=btn(x,()=>{[0,1,2].forEach(j=>$("#v"+j).hidden=j!==k);[...$("nav").children].forEach(c=>{c.classList.toggle("on",c===b);c.setAttribute("aria-selected",c===b)});scrollTo(0,0)},k?"":"on");b.setAttribute("role","tab");b.setAttribute("aria-controls","v"+k);b.setAttribute("aria-selected",!k);$("nav").append(b)});
$("#q").oninput=render;
$("#status").onchange=e=>{filter=e.target.value;render()};
$("#type").onchange=e=>{kind=e.target.value;render()};
filter=$("#status").value;kind=$("#type").value;
const BK="mcu-mentes",ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const lastBackup=()=>{const d=+ls(BK);$("#last").textContent=d?"Utolsó mentés: "+new Date(d).toLocaleString("hu-HU"):"Még nem készült mentés."};
const saved=()=>{ls(BK,Date.now());lastBackup();toast("Mentés elkészült. A haladásod biztonságban.")};
$("#exp").onclick=async()=>{
 const name="mcu-mentes-"+new Date().toISOString().slice(0,10)+".json",f=new File([JSON.stringify(state)],name,{type:"application/json"});
 if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return saved()}catch(e){if(e.name==="AbortError")return}}
 const a=el("a");a.href=URL.createObjectURL(f);a.download=name;a.click();saved();
};
$("#imp").onclick=()=>$("#file").click();
const stamp=v=>v?.h?.at(-1)?.at||0;
let incoming;
$("#file").onchange=async e=>{
 try{const d=JSON.parse(await e.target.files[0].text());
  if(!(d&&typeof d==="object"&&Object.values(d).every(v=>["none","prog","done"].includes(v.s)&&Number.isInteger(v.ep)&&Array.isArray(v.h))))throw 0;
  incoming=d;$("#dlg").returnValue="";$("#dlg").showModal()}
 catch(x){toast("Ez nem ennek az appnak a mentésfájlja.")}
 e.target.value="";
};
$("#dlg").onclose=()=>{const m=$("#dlg").returnValue;if(!m)return;
 if(m==="replace")state=incoming;else for(const[k,v]of Object.entries(incoming))if(!state[k]||stamp(v)>stamp(state[k]))state[k]=v;
 locked=false;if(persist()){render();toast("Mentés betöltve.")}};
lastBackup();
$("#order").onchange=render;
const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone;
$("#warn").hidden=!!standalone;
$("#ios").hidden=standalone||!(/iPhone|iPad|iPod/.test(navigator.userAgent));
let prompt_;addEventListener("beforeinstallprompt",e=>{e.preventDefault();prompt_=e;$("#inst").hidden=false});
$("#inst").onclick=async()=>{await prompt_.prompt();$("#inst").hidden=true};
function load(){fetch("list.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{L=d;render()}).catch(()=>$("#list").replaceChildren(el("p","A lista nem tölthető be. Ellenőrizd az internetkapcsolatot."),btn("Újrapróbálás",load,"red")))}
load();
navigator.storage?.persist?.();
if("serviceWorker"in navigator){const had=navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(had)$("#upd").hidden=false});navigator.serviceWorker.register("sw.js").then(r=>r.update()).catch(()=>{})}
