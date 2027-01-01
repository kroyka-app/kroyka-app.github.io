"use strict";
// The words and the units of a language: gen_kroyka.py puts its own line in place of this one (from texts/kroyka.ui.<lang>.json); metric: 1 means centimetres only
const W={"in":"inç","cm":"cm","dec":",","metric":1,"lab":"{who}, {eu} beden (ABD {us})","size":"{eu} (ABD {us})","pct":"%{n}","colon":": "};
// Arithmetic of the tools: lengths in the unit of the page (inches or centimetres). Tested by tests/kroyka_tools.js
const K={
up8:x=>Math.ceil(x*8-.01)/8,up10:x=>Math.ceil(x*10-.01)/10,
frac(x,d=8){const n=Math.round(x*d),w=Math.floor(n/d);let r=n%d,q=d;while(r&&r%2==0){r/=2;q/=2}return(w||!r?String(w):"")+(r?(w?" ":"")+r+"/"+q:"")},
circle(w,len,hem,sa,f){const r=w/(2*Math.PI*f);return{r,R:r+len+hem,cut:Math.max(0,r-sa)}},
circleCloth(f,R,W){const per=x=>Math.floor(W/x+1e-9),o=[];
 if(f==1){if(per(2*R))o.push(Math.ceil(2/per(2*R))*R);if(per(R))o.push(Math.ceil(2/per(R))*2*R)}
 else if(f==.75){if(per(R))o.push(Math.ceil(3/per(R))*R);if(per(2*R))o.push(2*R)}
 else if(f==.5){if(per(2*R))o.push(R);if(per(R))o.push(2*R)}
 else if(per(R))o.push(R);
 return o.length?Math.min(...o):null},
gather(fin,ratio,h,W){const total=fin*ratio,panels=Math.ceil(total/W-1e-9);return{total,panels,cloth:panels*h}},
pleat(fin,n,d,box,sa){const total=fin+(box?4:2)*d*n;return{total,gap:fin/n,cut:total+2*sa}},
elastic:(b,l,o)=>b-l+o,
square:(need,strip)=>Math.sqrt(need*strip),strip:(a,b,w)=>a*b/w,
buttons(a,b,n){const g=(b-a)/(n-1);return{gap:g,marks:Array.from({length:n},(_,i)=>a+g*i)}},
otherWidth:(l,w,v)=>l*w/v,
shrink(b,a,need){const s=(b-a)/b;return{s,buy:s>0?need/(1-s):need}},
find(v,list){const i=list.findIndex(x=>Math.abs(x-v)<=10);if(i>=0)return[i];const j=list.findIndex(x=>x>v);return j>0?[j-1,j]:null},
scale:(size,side,at)=>Math.abs(side-size)<.3?null:Math.round(at*size/side)
};
if(typeof module!="undefined")module.exports=K;else(()=>{
const D=document,H=D.documentElement,$=x=>D.getElementById(x),T=D.querySelector("[data-tool]"),C=T?JSON.parse($("cfg").textContent):{},cm=()=>!!W.metric||H.dataset.u=="c",nu=x=>String(x).replace(".",W.dec);let run=()=>{};
try{if(localStorage.u=="c")H.dataset.u="c"}catch(e){}
const mark=()=>D.querySelectorAll("[data-un]").forEach(b=>b.setAttribute("aria-pressed",(b.dataset.un=="c")==cm()));
const conv=()=>D.querySelectorAll("[data-len]").forEach(e=>{if(e.value!=="")e.value=cm()?Math.round(e.value*(e.dataset.len=="cloth"?.9144:2.54)*100)/100>9.99?Math.round(e.value*(e.dataset.len=="cloth"?.9144:2.54)*10)/10:Math.round(e.value*(e.dataset.len=="cloth"?.9144:2.54)*100)/100:Math.round(e.value/(e.dataset.len=="cloth"?.9144:2.54)*8)/8});
if(cm()&&!W.metric)conv();mark();
D.querySelectorAll("[data-un]").forEach(b=>b.onclick=()=>{if((b.dataset.un=="c")==cm())return;if(b.dataset.un=="c")H.dataset.u="c";else delete H.dataset.u;try{localStorage.u=b.dataset.un}catch(e){}conv();mark();run()});
const v=i=>{const x=parseFloat($(i).value);return isFinite(x)?x:NaN},ok=(...a)=>a.every(x=>x>=0),u=()=>cm()?"cm":"in";
const len=x=>cm()?`${nu(x.toFixed(1))} ${W.cm}`:`${nu(+x.toFixed(2))} ${W.in}`+(Math.abs(x*8-Math.round(x*8))>.04?` <small>(${K.frac(x)} ${W.in})</small>`:""),tidy=x=>cm()?`${nu(+x.toFixed(1))} ${W.cm}`:`${K.frac(x)} ${W.in}`;
const cloth=x=>cm()?`${nu(K.up10(x/100))} ${C.m}`:`${K.frac(K.up8(x/36))} ${C.yd}`;
const show=a=>$("out").innerHTML=a.map(([l,x,c])=>`<div class="${c||""}">${l?`<dt>${l}</dt>`:""}<dd>${x}</dd></div>`).join(""),F=(s,o)=>s.replace(/\{(\w+)\}/g,(_,k)=>o[k]);
const R={
circle(){const f=+$("ty").value,[w,l,h,s,W]=["wa","le","he","sa","wi"].map(v);if(!(w>0&&l>0&&W>0)||!ok(h,s))return show([]);const o=K.circle(w,l,h,s,f),c=K.circleCloth(f,o.R,W);
 show([[C.out.waist_radius,len(o.r)],[C.out.cut_radius,len(o.cut)],[C.out.hem_radius,len(o.R)],c==null?["",F(C.out.too_narrow,{w:tidy(cm()?Math.ceil(o.R):Math.ceil(o.R*8)/8)}),"wide no"]:[C.out.fabric,cloth(c)]]);
 const g=$("arc");if(g){const[x,y,q]=f>.5?[220,115,105]:f==.5?[220,10,210]:[115,10,210],a=f*Math.PI*2,k=r=>r*q/o.R,p=(r,t)=>`${x+k(r)*Math.cos(t)} ${y+k(r)*Math.sin(t)}`,A=(r,s,e,d)=>[(s+e)/2,e].map(t=>`A${k(r)} ${k(r)} 0 0 ${d} ${p(r,t)}`).join("");g.setAttribute("d",`M${p(o.R,0)}${A(o.R,0,a,1)}${f==1?"ZM":"L"}${p(o.r,a)}${A(o.r,a,0,0)}Z`)}},
gather(){const [f,h,W]=["fi","he","wi"].map(v);if(!(f>0&&h>0&&W>0))return show([]);const o=K.gather(f,+$("ra").value,h,W);show([[C.out.total,tidy(o.total)],[C.out.panels,o.panels],[C.out.fabric,cloth(o.cloth)]])},
pleat(){const [f,n,d]=["fi","nu","de"].map(v);if(!(f>0&&n>=1&&d>0))return show([]);const o=K.pleat(f,Math.round(n),d,$("ki").value=="box",cm()?1:.375);show([[C.out.total,tidy(o.total)],[C.out.spacing,tidy(o.gap)],[C.out.fabric,tidy(o.cut)]])},
elastic(){const [b,l,o]=["bo","ls","ov"].map(v),x=K.elastic(b,l,o);show(ok(b,l,o)&&x>0?[[C.out,tidy(x)]]:[])},
bias(){const [n,s,a,b]=["ne","st","a","b"].map(v),o=[],up=x=>cm()?Math.ceil(x*2)/2:Math.ceil(x*8-.001)/8;if(n>0&&s>0){const q=tidy(up(K.square(n,s)));o.push([C.out.square,`${q} × ${q}`])}if(a>0&&b>0&&s>0){const x=K.strip(a,b,s);o.push([C.out.strip,`${tidy(x)} <small>(${cm()?`${nu((x/100).toFixed(2))} ${C.m}`:`${nu((x/36).toFixed(1))} ${C.yd}`})</small>`])}show(o)},
buttons(){const [a,b,n]=["fr","la","nu"].map(v);if(!(b>a&&a>=0&&n>=2&&n<=60))return show([]);const o=K.buttons(a,b,Math.round(n));show([[C.out.gap,tidy(o.gap)],[C.out.marks,o.marks.map(tidy).join(" &nbsp;·&nbsp; "),"wide"]])},
yards(){const [l,w,n]=["hl","hw","nw"].map(v);show(l>0&&w>0&&n>0?[[C.result,cm()?`${nu(K.up10(K.otherWidth(l,w,n)))} ${C.m}`:`${K.frac(K.up8(K.otherWidth(l,w,n)))} ${C.yd}`]]:[])},
shrink(){const [b,a,n]=["be","af","ne"].map(v);if(!(b>0&&a>0))return show([]);const o=K.shrink(b,a,n||0);show([[C.out.pct,F(W.pct,{n:nu(+(o.s*100).toFixed(1))})]].concat(n>0?[[C.out.buy,cm()?`${nu(K.up10(o.buy))} ${C.m}`:`${K.frac(K.up8(o.buy))} ${C.yd}`]]:[]))},
finder(){const L=C.sizes,top=$("ga").value=="top",x=v(top?"bu":"hi")*(cm()?10:25.4);if(!(x>0))return show([]);const r=K.find(x,L.map(z=>z[top?2:4])),t=C.t,by=t[top?C.by:"by_hip"];show(!r?[["",t.out,"wide no"]]:r.length==1?[["",F(t.size,{eu:L[r[0]][0],us:L[r[0]][1]}),"wide"],["",`<small>${by}</small>`,"wide"]]:[["",F(t.between,{a:F(W.size,{eu:L[r[0]][0],us:L[r[0]][1]}),b:F(W.size,{eu:L[r[1]][0],us:L[r[1]][1]})}),"wide"],["",`<small>${by}</small>`,"wide"]]);D.querySelectorAll("[data-row]").forEach(e=>e.classList.toggle("hot",!!r&&r.map(i=>String(L[i][0])).includes(e.dataset.row)))},
scale(){const s=v("si")*(cm()?10:25.4),at=v("at");if(!(s>0&&at>0))return show([]);const p=K.scale(cm()?50:50.8,s,at);show([p==null?["",C.out.right,"wide"]:["",F(C.out.set,{p}),"wide no"]])},
fabric(){const J=R.J;if(!J){show([]);if(!R.asked){R.asked=1;fetch(C.data).then(r=>r.json()).then(j=>{R.J=j;run()})}return}
 const g=J[$("ga").value],un=cm()?"c":"i",z=$("sz"),was=z.value,sig=g.s.join();if(z.dataset.s!=sig){z.dataset.s=sig;z.innerHTML=g.s.map(x=>`<option value="${x}">${x=="one"?C.one:F(W.lab,{who:x[0]=="w"?C.women:C.men,us:C.us[x],eu:x.slice(1)})}</option>`).join("");z.value=g.s.includes(was)?was:g.s.includes("w40")?"w40":g.s.includes("m50")?"m50":g.s[0]}
 const i=g.s.indexOf(z.value),w=+$("wd").value,say=e=>{const[a,n]=Array.isArray(e)?e:[e],t=cm()?`${nu(a/10)} ${C.m}`:`${K.frac(a/8)} ${C.yd}`;return n?F(C.wide,{len:t,w:cm()?`${n} ${W.cm}`:`${n} ${W.in}`}):t};
 [...$("wd").options].forEach((o,k)=>o.textContent=cm()?[110,140,150][k]+" "+W.cm:[45,54,60][k]+" "+W.in);
 const m=g[un].map(([n,t])=>[n,say(t[i][w])]);show([[C.out.main,m[0][1]]].concat(m.length>1?[[C.out.other,m.slice(1).map(x=>x[0]+W.colon+x[1]).join("<br>"),"wide"]]:[]));$("go").href=g.p;$("go").textContent=g.h},
pdf(){const z=$("sz").value,p=$("pa").value;$("go").href=C.f[z+"-"+p][0];$("nn").textContent=C.f[z+"-"+p][1]},
filter(){const t=$("q").value.trim().replace(/[Iİı]/g,"i").toLowerCase(),f=T.querySelector("[data-f][aria-pressed=true]").dataset.f;let n=0;D.querySelectorAll("[data-q]").forEach(e=>{const s=e.dataset,k=(!t||s.q.includes(t))&&(f=="all"||s.k.split(" ").includes(f));e.hidden=!k;n+=k});D.querySelectorAll(".sect").forEach(s=>s.hidden=![...s.querySelectorAll("[data-q]")].some(e=>!e.hidden));$("no").hidden=n>0}
};
if(!T)return;const name=T.dataset.tool;run=R[name];
if(name=="yards"){const y=$("yd"),m=$("me");y.oninput=()=>m.value=y.value===""?"":+(y.value*.9144).toFixed(2);m.oninput=()=>y.value=m.value===""?"":+(m.value/.9144).toFixed(2)}
if(name=="filter")T.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{T.querySelectorAll("[data-f]").forEach(x=>x.setAttribute("aria-pressed",x==b));run()});
T.addEventListener("input",run);T.addEventListener("change",run);run()})();
