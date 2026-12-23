// [cím, év, epizódszám (0 = film)]
const L=[["Eyes of Wakanda",2025,4],["Captain America: The First Avenger",2011,0],["Marvel One-Shot: Agent Carter",2013,0],["Agent Carter – 1. évad",2015,8],["Agent Carter – 2. évad",2016,10],["Captain Marvel",2019,0],["Iron Man",2008,0],["Iron Man 2",2010,0],["The Incredible Hulk",2008,0],["Marvel One-Shot: The Consultant",2011,0],["Marvel One-Shot: A Funny Thing Happened…",2011,0],["Thor",2011,0],["The Avengers",2012,0],["Marvel One-Shot: Item 47",2012,0],["Thor: The Dark World",2013,0],["Iron Man 3",2013,0],["Marvel One-Shot: All Hail the King",2014,0],["Captain America: The Winter Soldier",2014,0],["Guardians of the Galaxy",2014,0],["Guardians of the Galaxy Vol. 2",2017,0],["I Am Groot – 1. évad",2022,5],["I Am Groot – 2. évad",2023,5],["Daredevil – 1. évad",2015,13],["Jessica Jones – 1. évad",2015,13],["Avengers: Age of Ultron",2015,0],["Ant-Man",2015,0],["Daredevil – 2. évad",2016,13],["Luke Cage – 1. évad",2016,13],["Iron Fist – 1. évad",2017,13],["The Defenders",2017,8],["Captain America: Civil War",2016,0],["Black Widow",2021,0],["Black Panther",2018,0],["Spider-Man: Homecoming",2017,0],["The Punisher – 1. évad",2017,13],["Doctor Strange",2016,0],["Jessica Jones – 2. évad",2018,13],["Luke Cage – 2. évad",2018,13],["Iron Fist – 2. évad",2018,10],["Daredevil – 3. évad",2018,13],["Thor: Ragnarok",2017,0],["The Punisher – 2. évad",2019,13],["Jessica Jones – 3. évad",2019,13],["Ant-Man and the Wasp",2018,0],["Avengers: Infinity War",2018,0],["Avengers: Endgame",2019,0],["Loki – 1. évad",2021,6],["Loki – 2. évad",2023,6],["What If…? – 1. évad",2021,9],["What If…? – 2. évad",2023,9],["What If…? – 3. évad",2024,8],["WandaVision",2021,9],["The Falcon and the Winter Soldier",2021,6],["Shang-Chi and the Legend of the Ten Rings",2021,0],["Eternals",2021,0],["Spider-Man: Far From Home",2019,0],["Spider-Man: No Way Home",2021,0],["Doctor Strange in the Multiverse of Madness",2022,0],["Hawkeye",2021,6],["Moon Knight",2022,6],["Black Panther: Wakanda Forever",2022,0],["Echo",2024,5],["She-Hulk: Attorney at Law",2022,9],["Ms. Marvel",2022,6],["Thor: Love and Thunder",2022,0],["Werewolf by Night",2022,0],["The Guardians of the Galaxy Holiday Special",2022,0],["Ant-Man and the Wasp: Quantumania",2023,0],["Guardians of the Galaxy Vol. 3",2023,0],["Secret Invasion",2023,6],["The Marvels",2023,0],["Deadpool & Wolverine",2024,0],["Agatha All Along",2024,9],["Daredevil: Born Again – 1. évad",2025,9],["Ironheart",2025,6],["Captain America: Brave New World",2025,0],["Thunderbolts*",2025,0],["Wonder Man",2026,8],["Daredevil: Born Again – 2. évad",2026,8],["The Punisher: One Last Kill",2026,0],["The Fantastic Four: First Steps",2025,0],["Spider-Man: Brand New Day",2026,0],["VisionQuest",2026,8],["Avengers: Doomsday",2026,0]];
const KEY="idovonal-v1",$=s=>document.querySelector(s);
const key=i=>(L[i][0]+"-"+L[i][1]).toLowerCase().replace(/[^a-z0-9]+/g,"-");
let state={},filter="",locked=false;
try{state=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){locked=true}
const get=i=>state[key(i)]||{s:"none",ep:0,h:[]};
const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
const btn=(x,f,c)=>{const b=el("button",x,c);b.onclick=f;return b};
let tm;function toast(m){const t=$("#toast");t.textContent=m;t.hidden=false;clearTimeout(tm);tm=setTimeout(()=>t.hidden=true,3000)}
function persist(){try{if(locked)throw 0;localStorage.setItem(KEY,JSON.stringify(state))}catch(e){toast("A mentés nem sikerült. Zárd be, majd nyisd meg újra az appot.")}}
function set(i,ep,s){
 const n=L[i][2],o=get(i);
 if(n){ep=Math.max(0,Math.min(n,ep));s=ep===n?"done":ep?"prog":s==="prog"?"prog":"none"}else ep=0;
 const what=n&&s!=="none"?`${ep}/${n}. rész`:{none:"Nem láttam",prog:"Folyamatban",done:"Láttam"}[s];
 state[key(i)]={s,ep,h:[...o.h,{at:Date.now(),m:L[i][0]+": "+what}].slice(-30)};
 persist();render();
}
const cycle=i=>{const s=get(i).s,n=L[i][2];const nx={none:"prog",prog:"done",done:"none"}[s];set(i,nx==="done"?n:nx==="none"?0:get(i).ep,nx)};
const fmt=a=>new Date(a).toLocaleString("hu-HU",{dateStyle:"medium",timeStyle:"short"});
function render(){
 const all=L.map((_,i)=>get(i)),done=all.filter(d=>d.s==="done").length,p=Math.round(done/L.length*100);
 $("#ring").style.setProperty("--p",p+"%");$("#ring").textContent=p+"%";
 let i=all.findIndex(d=>d.s==="prog");if(i<0)i=all.findIndex(d=>d.s!=="done");
 const nx=$("#next");nx.replaceChildren(el("small",`${done} / ${L.length} megnézve`));
 if(i<0)nx.append(el("b","Mindent megnéztél"));
 else{const n=L[i][2],d=all[i];nx.append(el("b",L[i][0]),btn(n?`${d.ep+1}. rész kész`:"Megnéztem",()=>set(i,n?d.ep+1:0,"done"),"red"))}
 const q=$("#q").value.toLowerCase();
 $("#list").replaceChildren(...L.map(([t,y,n],i)=>{
  const d=all[i];if(filter&&d.s!==filter||!t.toLowerCase().includes(q))return null;
  const row=el("div",null,"it "+d.s),dot=btn(d.s==="done"?"✓":"",()=>cycle(i),"dot");
  dot.setAttribute("aria-label",t+": állapot váltása");
  row.append(dot,el("h3",t),el("small",y+(n?`, ${d.ep} / ${n} rész`:", film")+(d.s==="prog"?", folyamatban":"")));
  if(n){const box=el("div",null,"ep"),seg=el("div",null,"seg");for(let k=0;k<n;k++)seg.append(el("i",null,k<d.ep?"f":""));
   box.append(btn("−",()=>set(i,d.ep-1,"none")),seg,btn("+1",()=>set(i,d.ep+1,"prog")));row.append(box)}
  return row}).filter(Boolean));
 if(!$("#list").children.length)$("#list").append(el("p","Nincs ilyen cím. Válassz másik szűrőt.","m"));
 const h=all.flatMap(d=>d.h).sort((a,b)=>b.at-a.at).slice(0,200);
 $("#log").replaceChildren(...h.map(e=>{const r=el("div",e.m,"log");r.append(el("br"),el("small",fmt(e.at)));return r}));
 if(!h.length)$("#log").append(el("p","Jelölj meg egy címet, és itt megjelenik.","m"));
}
[["","Mind"],["none","Még nem láttam"],["prog","Folyamatban"],["done","Láttam"]].forEach(([v,x],k)=>{const b=btn(x,()=>{filter=v;[...$("#chips").children].forEach(c=>c.classList.toggle("on",c===b));render()},k?"":"on");$("#chips").append(b)});
["Idővonal","Napló","Mentés"].forEach((x,k)=>{const b=btn(x,()=>{[0,1,2].forEach(j=>$("#v"+j).hidden=j!==k);[...$("nav").children].forEach(c=>c.classList.toggle("on",c===b));scrollTo(0,0)},k?"":"on");$("nav").append(b)});
$("#q").oninput=render;
$("#exp").onclick=async()=>{
 const name="idovonal-mentes-"+new Date().toISOString().slice(0,10)+".json",f=new File([JSON.stringify(state)],name,{type:"application/json"});
 if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==="AbortError")return}}
 const a=el("a");a.href=URL.createObjectURL(f);a.download=name;a.click();
};
$("#imp").onclick=()=>$("#file").click();
$("#file").onchange=async e=>{
 try{const d=JSON.parse(await e.target.files[0].text());
  const ok=d&&typeof d==="object"&&Object.values(d).every(v=>["none","prog","done"].includes(v.s)&&Number.isInteger(v.ep)&&Array.isArray(v.h));
  if(!ok)throw 0;state=d;locked=false;persist();render();toast("Visszaállítva")}
 catch(x){toast("Ez nem Idővonal mentésfájl.")}
 e.target.value="";
};
render();
navigator.storage?.persist?.();
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
