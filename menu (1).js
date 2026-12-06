/* =====================================================
   menu.js  —  المنيو
   1) المنيو بيبدأ فاضي (كل الأصناف بتيجي من الجدول)
   2) قراءة المنيو من Google Sheet
   ===================================================== */

/* ---------- 1) المنيو والصور ---------- */
const U=(i,w=500)=>!i?"":/^https?:/.test(i)?i.replace(/([?&]w=)\d+/,"$1"+w):`https://images.unsplash.com/photo-${i}?auto=format&fit=crop&w=${w}&q=70`;
/* المنيو فاضي من الأول: كل الأصناف بتيجي من Google Sheet */
let P=[];

/* ---------- 2) قراءة المنيو من Google Sheet ---------- */
function parseCSV(t){const rows=[];let r=[],c="",q=false;t=t.replace(/^\uFEFF/,"");
 for(let i=0;i<t.length;i++){const ch=t[i];
  if(q){if(ch=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=ch}
  else if(ch=='"')q=true;
  else if(ch==","){r.push(c);c=""}
  else if(ch=="\n"||ch=="\r"){if(ch=="\r"&&t[i+1]=="\n")i++;r.push(c);c="";if(r.some(x=>x.trim()))rows.push(r);r=[]}
  else c+=ch}
 r.push(c);if(r.some(x=>x.trim()))rows.push(r);return rows}
function menuFromCSV(t){
 const rows=parseCSV(t);if(!rows.length)return null;
 const H=rows[0].map(h=>h.trim().toLowerCase()),used={},out=[];
 if(!H.includes("name")||!H.includes("price"))return null; /* مش جدول منيو صالح */
 rows.slice(1).forEach(r=>{
  const g=k=>(r[H.indexOf(k)]||"").trim();
  const ad=x=>x.replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)),name=g("name"),price=parseFloat(ad(g("price")).replace(/[^\d.]/g,""));
  if(!name||!(price>=0))return;
  used[name]=(used[name]||0)+1;
  const it={id:used[name]>1?name+"#"+used[name]:name,n:name,c:g("category")||"أخرى",p:price,d:g("description"),i:g("image"),t:g("tag"),out:/^(no|n|false|0|لا|خلصان|غير متاح)$/i.test(g("available"))};
  const ex=ad(g("extras")).split("|").map(e=>e.trim().match(/^(.+?)\s*[:：]\s*([\d.]+)$/)).filter(Boolean).map(m=>[m[1].trim(),+m[2]]);
  if(ex.length)it.ex=ex;
  out.push(it)});
 return out}
async function loadSheet(){
 if(!CFG.sheet)return;
 try{const ac=new AbortController(),to=setTimeout(()=>ac.abort(),8000);
  const res=await fetch(CFG.sheet+(CFG.sheet.includes("?")?"&":"?")+"_="+Date.now(),{signal:ac.signal,cache:"no-store"});clearTimeout(to);
  if(!res.ok)throw 0;
  const m=menuFromCSV(await res.text());
  if(!m)throw 0;
  P=m;menuState="ok";ls.set("shoman_menu_v1",m);cart=cart.filter(valid);save();renderChips();renderMenu();renderCart();
 }catch{if(!P.length){menuState="error";renderMenu()}}
}
