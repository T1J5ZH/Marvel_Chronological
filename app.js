// [cím, év, epizódszám (0 = film)]
let L=[];
const KEY="idovonal-v1",$=s=>document.querySelector(s);
const key=i=>L[i][3]||(L[i][0]+"-"+L[i][1]).toLowerCase().replace(/[^a-z0-9]+/g,"-");
const full=i=>L[i][0]+(L[i][4]?" ("+L[i][4]+")":"");
const type=i=>L[i][5]?L[i][5]:L[i][2]?"series":/One-Shot|Werewolf by Night|Holiday Special|One Last Kill/.test(L[i][0])?"special":"film";
const TYPE={film:"film",series:"sorozat",special:"speciális"};
let kind="",state={},filter="",locked=false;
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
 state[key(i)]={s,ep,h:[...o.h,{at:Date.now(),m:full(i)+": "+what}].slice(-30)};
 persist();render();
}
const cycle=i=>{const s=get(i).s,n=L[i][2];const nx={none:"prog",prog:"done",done:"none"}[s];set(i,nx==="done"?n:nx==="none"?0:get(i).ep,nx)};
const fmt=a=>new Date(a).toLocaleString("hu-HU",{dateStyle:"medium",timeStyle:"short"});
function render(){
 const all=L.map((_,i)=>get(i)),done=all.filter(d=>d.s==="done").length,p=Math.round(done/(L.length||1)*100);
 $("#ring").style.setProperty("--p",p+"%");$("#ring").textContent=p+"%";
 let i=all.findIndex(d=>d.s==="prog");if(i<0)i=all.findIndex(d=>d.s!=="done");
 const nx=$("#next");nx.replaceChildren(el("small",`${done} / ${L.length} megnézve`));
 if(i<0)nx.append(el("b","Mindent megnéztél"));
 else{const n=L[i][2],d=all[i];nx.append(el("b",full(i)),btn(n?`${d.ep+1}. rész kész`:"Megnéztem",()=>set(i,n?d.ep+1:0,"done"),"red"))}
 const q=$("#q").value.toLowerCase();
 $("#list").replaceChildren(...L.map(([t,y,n],i)=>{
  const d=all[i];if(filter&&d.s!==filter||kind&&type(i)!==kind||!t.toLowerCase().includes(q))return null;
  const row=el("div",null,"it "+d.s),dot=btn("",()=>cycle(i),"dot "+type(i));
  dot.setAttribute("aria-label",t+": állapot váltása");
  row.append(dot,el("h3",(i+1)+". "+t),el("small",(L[i][4]?L[i][4]+" · ":"")+y+(n?`, ${d.ep} / ${n} rész`:", "+TYPE[type(i)])+(d.s==="prog"?", folyamatban":"")));
  if(n){const box=el("div",null,"ep"),seg=el("div",null,"seg");for(let k=0;k<n;k++)seg.append(el("i",null,k<d.ep?"f":""));
   box.append(btn("−",()=>set(i,d.ep-1,"none")),seg,btn("+1",()=>set(i,d.ep+1,"prog")));row.append(box)}
  return row}).filter(Boolean));
 if(!$("#list").children.length)$("#list").append(el("p","Nincs ilyen cím. Válassz másik szűrőt.","m"));
 const h=all.flatMap(d=>d.h).sort((a,b)=>b.at-a.at).slice(0,200);
 $("#log").replaceChildren(...h.map(e=>{const r=el("div",e.m,"log");r.append(el("br"),el("small",fmt(e.at)));return r}));
 if(!h.length)$("#log").append(el("p","Jelölj meg egy címet, és itt megjelenik.","m"));
}
[["","Mind"],["none","Még nem láttam"],["prog","Folyamatban"],["done","Láttam"]].forEach(([v,x],k)=>{const b=btn(x,()=>{filter=v;[...$("#chips").children].forEach(c=>c.classList.toggle("on",c===b));render()},k?"":"on");$("#chips").append(b)});
[["","Minden típus"],["film","Filmek"],["series","Sorozatok"],["special","Speciális"]].forEach(([v,x],k)=>{const b=btn(x,()=>{kind=v;[...$("#types").children].forEach(c=>c.classList.toggle("on",c===b));render()},k?"":"on");$("#types").append(b)});
["Lista","Napló","Mentés"].forEach((x,k)=>{const b=btn(x,()=>{[0,1,2].forEach(j=>$("#v"+j).hidden=j!==k);[...$("nav").children].forEach(c=>c.classList.toggle("on",c===b));scrollTo(0,0)},k?"":"on");$("nav").append(b)});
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
 catch(x){toast("Ez nem ennek az appnak a mentésfájlja.")}
 e.target.value="";
};
fetch("list.json",{cache:"no-cache"}).then(r=>r.json()).then(d=>{L=d;render()}).catch(()=>toast("A lista nem tölthető be. Csatlakozz az internethez."));
navigator.storage?.persist?.();
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
