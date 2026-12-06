/* =====================================================
   app.js  —  المنطق: عرض المنيو، السلة، الطلب
   ===================================================== */

/* ---------- 1) أدوات مساعدة وحالة الصفحة ---------- */
const $=id=>document.getElementById(id),KEY="shoman_cart_v1",PK="shoman_me_v1";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>n.toLocaleString("ar-EG")+" ج.م";
const find=id=>P.find(p=>p.id===id);
const ls={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const track=(e,d)=>{try{window.fbq&&fbq("trackCustom",e,d);window.gtag&&gtag("event",e,d)}catch{}};
const valid=l=>{const p=find(l.id);return !!p&&l.ex.every(i=>p.ex&&p.ex[i])};
const cached=ls.get("shoman_menu_v1",null);if(CFG.sheet&&Array.isArray(cached)&&cached.length)P=cached;
let menuState=P.length?"ok":(CFG.sheet?"loading":"empty"); /* loading | ok | error | empty */
let cart=ls.get(KEY,[]).filter(valid),cat="all",term="",geo="",opener=null,cur=null;
const lp=l=>{const p=find(l.id);return p.p+l.ex.reduce((s,i)=>s+((p.ex||[])[i]?.[1]||0),0)};
const sub=()=>cart.reduce((s,l)=>s+lp(l)*l.q,0);
const delivery=()=>document.querySelector('[name=ful]:checked').value==="delivery";
const feeNow=()=>delivery()?(CFG.areas[$("area").selectedIndex]?.[1]||0):0;
const isOpen=()=>{if(CFG.forceOpen!==null)return CFG.forceOpen;const h=new Date().getHours(),[o,c]=CFG.hours;return o<c?h>=o&&h<c:h>=o||h<c};
let tt;const toast=m=>{const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("show"),2200)};
const save=()=>ls.set(KEY,cart);


/* ---------- 2) عرض المنيو والسلة ---------- */
function renderMenu(){
 if(!P.length){$("grid").innerHTML=`<p class="none">${{loading:"⏳ جاري تحميل المنيو...",error:"مش قادرين نحمّل المنيو دلوقتي. حدّث الصفحة وجرّب تاني."}[menuState]||"المنيو هيتضاف قريبًا."}</p>`;return}
 const s=term.trim().toLowerCase();
 const list=P.filter(p=>(cat==="all"||p.c===cat)&&(!s||(p.n+p.d).toLowerCase().includes(s)));
 $("grid").innerHTML=list.length?list.map(p=>`<article class="card${p.out?" out":""}"><div class="pic">${p.i?`<img src="${esc(U(p.i))}" width="500" height="375" alt="${esc(p.n)}" loading="lazy" decoding="async">`:""}${p.t?`<span class="tag">${esc(p.t)}</span>`:""}</div><div class="info"><h3>${esc(p.n)}</h3><p>${esc(p.d)}</p><div class="bot"><span class="price">${money(p.p)}</span>${p.out?`<button class="add" disabled>غير متاح</button>`:`<button class="add" data-add="${p.id}" aria-label="أضف ${esc(p.n)} للسلة">+</button>`}</div></div></article>`).join(""):`<p class="none">مفيش نتائج، جرّب كلمة تانية.</p>`;
}
function renderCart(){
 const n=cart.reduce((s,l)=>s+l.q,0),st=sub(),fee=feeNow(),open=isOpen();
 $("cnt").textContent=n.toLocaleString("ar-EG");$("barTotal").textContent=money(st);
 $("lines").innerHTML=cart.length?cart.map((l,i)=>{const p=find(l.id),ex=l.ex.map(x=>p.ex[x][0]).join("، ");return`<div class="line">${p.i?`<img src="${esc(U(p.i,120))}" alt="" loading="lazy">`:""}<div class="t"><h4>${esc(p.n)}</h4>${ex?`<small>+ ${esc(ex)}</small>`:""}${l.note?`<small>📝 ${esc(l.note)}</small>`:""}<b>${money(lp(l)*l.q)}</b><div class="qty"><button data-q="-1" data-i="${i}" aria-label="تقليل الكمية">−</button><span aria-live="polite">${l.q.toLocaleString("ar-EG")}</span><button data-q="1" data-i="${i}" aria-label="زيادة الكمية">+</button></div></div><button class="rm" data-rm="${i}" aria-label="حذف ${esc(p.n)}">✕</button></div>`}).join(""):`<div class="empty">🛍️<br><b>السلة فاضية</b><br>اختار وجبتك وإحنا نجهزهالك.</div>`;
 $("sub").textContent=money(st);$("fee").textContent=delivery()?money(fee):"—";$("total").textContent=money(st+fee);
 let h="";if(!open)h="المطعم مقفول دلوقتي. مواعيدنا من "+CFG.hours[0]+":00 لـ "+CFG.hours[1]+":00.";else if(CFG.minOrder&&st<CFG.minOrder&&cart.length)h="أقل قيمة للطلب "+money(CFG.minOrder)+".";
 $("hint").textContent=h;$("send").disabled=!cart.length||!open||(CFG.minOrder&&st<CFG.minOrder);
 const s=$("status");s.textContent=open?"مفتوح الآن":"مقفول";s.classList.toggle("off",!open);
}

/* ---------- 3) إضافة للسلة والنوافذ (السلة + نافذة الإضافات) ---------- */
function add(id,ex=[],note="",q=1){
 ex=[...ex].sort((a,b)=>a-b);
 const l=cart.find(x=>x.id===id&&x.note===note&&x.ex.join()===ex.join());
 l?l.q+=q:cart.push({id,ex,note,q});
 save();renderCart();toast("اتضافت للسلة ✓");track("AddToCart",{item:find(id).n});
}
/* نوافذ: فتح/غلق مع إدارة التركيز */
function open(el){opener=document.activeElement;el.removeAttribute("inert");el.classList.add("open");$("bd").classList.add("show");document.body.style.overflow="hidden";setTimeout(()=>el.querySelector("button,input")?.focus(),50)}
function closeAll(){document.querySelectorAll(".panel.open").forEach(p=>{p.classList.remove("open");p.setAttribute("inert","")});$("bd").classList.remove("show");document.body.style.overflow="";opener?.focus?.()}
function openSheet(id){
 const p=find(id);cur=p;$("st").textContent=p.n;$("sd").textContent=p.d;
 $("exs").innerHTML=(p.ex||[]).map((e,i)=>`<label class="ex"><span><input type="checkbox" value="${i}">${esc(e[0])}</span><span>+${money(e[1])}</span></label>`).join("");
 $("inote").value="";upd();open($("sheet"));
}
function upd(){const x=[...$("exs").querySelectorAll(":checked")].reduce((s,c)=>s+cur.ex[c.value][1],0);$("sadd").textContent="أضف للسلة • "+money(cur.p+x)}


/* ---------- 4) الأحداث (ضغطات الأزرار والبحث) ---------- */
document.addEventListener("click",e=>{
 const g=s=>e.target.closest(s);
 let b;
 if(b=g("[data-add]")){const id=b.dataset.add,p=find(id);p.ex?openSheet(id):add(id)}
 else if(b=g("[data-q]")){const l=cart[+b.dataset.i];l.q+=+b.dataset.q;if(l.q<1)cart.splice(+b.dataset.i,1);save();renderCart()}
 else if(b=g("[data-rm]")){cart.splice(+b.dataset.rm,1);save();renderCart()}
 else if(b=g("[data-cat]")){cat=b.dataset.cat;document.querySelectorAll(".chip").forEach(c=>{const on=c===b;c.classList.toggle("on",on);c.setAttribute("aria-selected",on)});renderMenu()}
 else if(g("[data-close]")||e.target===$("bd"))closeAll();
});
$("exs").addEventListener("change",upd);
$("sadd").onclick=()=>{add(cur.id,[...$("exs").querySelectorAll(":checked")].map(c=>+c.value),$("inote").value.trim().slice(0,80));closeAll()};
$("openCart").onclick=()=>{open($("drawer"));track("ViewCart")};
document.addEventListener("keydown",e=>{
 const pn=document.querySelector(".panel.open");if(!pn)return;
 if(e.key==="Escape")closeAll();
 if(e.key==="Tab"){const f=[...pn.querySelectorAll("button,input,select,textarea")].filter(x=>!x.disabled&&x.offsetParent);if(!f.length)return;
  const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
});
let dbt;$("q").addEventListener("input",e=>{clearTimeout(dbt);dbt=setTimeout(()=>{term=e.target.value;renderMenu()},120)});


/* ---------- 5) نموذج الطلب وإرسال واتساب ---------- */
const f=$("form");
$("area").innerHTML=CFG.areas.map(a=>`<option>${esc(a[0])} — ${a[1]} ج.م</option>`).join("");
f.addEventListener("change",()=>{$("dl").style.display=delivery()?"grid":"none";renderCart()});
$("loc").onclick=()=>{
 if(!navigator.geolocation)return toast("المتصفح مش بيدعم تحديد الموقع");
 toast("جاري تحديد موقعك...");
 navigator.geolocation.getCurrentPosition(p=>{geo=`https://maps.google.com/?q=${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`;$("loc").textContent="✅ تم تحديد موقعك";},()=>toast("مقدرناش نحدد موقعك، اكتب العنوان بالتفصيل"),{enableHighAccuracy:true,timeout:10000});
};
const me=ls.get(PK,{});if(me.name)f.name.value=me.name;if(me.phone)f.phone.value=me.phone;if(me.address)f.address.value=me.address;
const digits=s=>s.replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^\d]/g,"");

f.addEventListener("submit",e=>{
 e.preventDefault();
 if(!cart.length||!isOpen())return;
 const name=f.name.value.trim(),phone=digits(f.phone.value),addr=f.address.value.trim(),del=delivery();
 [f.name,f.phone,f.address].forEach(x=>x.classList.remove("bad"));
 if(!name){f.name.classList.add("bad");f.name.focus();return toast("اكتب اسمك من فضلك")}
 if(!/^01[0125]\d{8}$/.test(phone)){f.phone.classList.add("bad");f.phone.focus();return toast("اكتب رقم موبايل مصري صحيح (11 رقم)")}
 if(del&&!addr&&!geo){f.address.classList.add("bad");f.address.focus();return toast("اكتب العنوان أو شارك موقعك")}
 if(CFG.whatsapp.includes("X"))return toast("لازم تضيف رقم واتساب المطعم في الإعدادات");
 ls.set(PK,{name,phone:f.phone.value.trim(),address:addr});
 const st=sub(),fee=feeNow(),area=CFG.areas[$("area").selectedIndex]?.[0];
 const lines=cart.map(l=>{const p=find(l.id),ex=l.ex.map(x=>p.ex[x][0]).join("، ");return`• ${p.n} × ${l.q} = ${money(lp(l)*l.q)}`+(ex?`\n   + ${ex}`:"")+(l.note?`\n   📝 ${l.note}`:"")});
 const msg=[`🍔 *طلب جديد من ${CFG.brand}*`,"",`👤 الاسم: ${name}`,`📞 الموبايل: ${phone}`,`📦 الاستلام: ${del?"توصيل":"من المطعم"}`,
  ...(del?[`📍 المنطقة: ${area}`,...(addr?[`🏠 العنوان: ${addr}`]:[]),...(geo?[`🗺️ الموقع: ${geo}`]:[])]:[]),"","*الطلب:*",...lines,"",
  `🧾 المنتجات: ${money(st)}`,...(del?[`🛵 التوصيل: ${money(fee)}`]:[]),`💰 *الإجمالي: ${money(st+fee)}*`,`💵 الدفع: ${CFG.payment}`,
  ...(f.notes.value.trim()?[`📝 ملاحظات: ${f.notes.value.trim()}`]:[])].join("\n");
 track("Purchase",{value:st+fee,currency:"EGP"});
 const url=`https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(msg)}`;
 cart=[];save();geo="";f.notes.value="";$("loc").textContent="📍 شارك موقعي على الخريطة";renderCart();closeAll();
 /* نفس التبويب: أضمن في متصفح فيسبوك وعلى الموبايل */
 location.href=url;
});


/* ---------- 6) أقسام المنيو (الأزرار فوق) ---------- */
const catList=()=>[["all","الكل"],...[...new Set(P.map(p=>p.c))].map(c=>[c,c])];
function renderChips(){if(cat!=="all"&&!P.some(p=>p.c===cat))cat="all";$("chips").innerHTML=catList().map(([k,v])=>`<button class="chip${k===cat?" on":""}" role="tab" aria-selected="${k===cat}" data-cat="${esc(k)}">${esc(v)}</button>`).join("")}

/* ---------- 7) التشغيل (أول ما الصفحة تفتح) ---------- */
$("yr").textContent=new Date().getFullYear();
document.title=CFG.brand+" | اطلب أكلك أونلاين";
$("logo").innerHTML=esc(CFG.brand)+"<b>.</b>";$("brandFoot").textContent=CFG.brand;
document.addEventListener("error",e=>{if(e.target.tagName==="IMG")e.target.style.display="none"},true);
renderChips();renderMenu();renderCart();loadSheet();setInterval(renderCart,60000);setInterval(loadSheet,180000); /* تحديث المنيو كل 3 دقائق */
