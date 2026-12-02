"use client";
import {useCallback,useEffect,useState} from "react";
type Data={stats:{archers:number;teams:number;competitions:number;publishedCompetitions:number;results:number;admins:number};archers:any[];teams:any[];competitions:any[];results:any[];titles:any[]};
const tabs=[["archer","Харваачид"],["team","Багууд"],["competition","Тэмцээн"],["result","Үр дүн"],["title","Цолны эрэмбэ"]] as const;
const thumb=(u:string)=>u.replace("/upload/","/upload/c_fill,w_80,h_80,f_auto,q_auto/");

export default function Management(){const [data,setData]=useState<Data|null>(null);const [tab,setTab]=useState<string>("archer");const [error,setError]=useState("");const [busy,setBusy]=useState(false);const [editing,setEditing]=useState<any>(null);
 const load=useCallback(async()=>{const r=await fetch("/api/admin/management",{cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Мэдээлэл татаж чадсангүй.");setData(d)},[]);useEffect(()=>{load().catch(e=>setError(e.message))},[load]);

 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setError("");setBusy(true);
  const formElement=e.currentTarget;
  const f=new FormData(formElement);
  const obj:Record<string,FormDataEntryValue|null>=Object.fromEntries(f.entries());
  if(tab==="archer"&&obj.titleAwardedAt==="")obj.titleAwardedAt=null;
  Object.keys(obj).forEach(k=>{if(obj[k]===""&&k!=="title")delete obj[k]});
  try{
   // ===== Cloudinary зураг upload (эхлэл) =====
   const file=f.get("photoFile");
   delete obj.photoFile;
   if(tab==="archer"&&file instanceof File&&file.size>0){
    if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw new Error("Зөвхөн JPG, PNG, WEBP зөвшөөрнө.");
    if(file.size>10*1024*1024)throw new Error("Зураг 10MB-аас хэтрэхгүй байх ёстой.");
    const sr=await fetch("/api/admin/upload",{method:"POST"});
    const st=await sr.text();
    let s:any;
    try{s=JSON.parse(st)}catch{throw new Error(`Upload route ${sr.status}: JSON биш хариу ирлээ. Terminal дээрх алдааг хар.`)}
    if(!sr.ok)throw new Error(s.error||"Upload зөвшөөрөл авч чадсангүй.");
    const up=new FormData();
    up.append("file",file);
    up.append("api_key",s.apiKey);
    up.append("timestamp",String(s.timestamp));
    up.append("signature",s.signature);
    up.append("folder",s.folder);
    up.append("transformation",s.transformation);
    const ur=await fetch(`https://api.cloudinary.com/v1_1/${s.cloudName}/image/upload`,{method:"POST",body:up});
    const ud=await ur.json();
    if(!ur.ok)throw new Error(ud.error?.message||"Зураг хуулж чадсангүй.");
    obj.photo=ud.secure_url;
   }
   // ===== Cloudinary зураг upload (төгсгөл) =====

   const r=await fetch(editing?`/api/admin/management/${tab}/${editing._id}`:"/api/admin/management",{method:editing?"PATCH":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(editing?obj:{type:tab,data:obj})});
   const d=await r.json();
   if(!r.ok)throw new Error(d.error||"Хадгалж чадсангүй.");
   setEditing(null);formElement.reset();await load();
  }catch(e){setError(e instanceof Error?e.message:"Алдаа гарлаа.")}finally{setBusy(false)}
 }

 async function remove(row:any){if(!confirm("Энэ мэдээллийг устгахдаа итгэлтэй байна уу?"))return;try{const r=await fetch(`/api/admin/management/${tab}/${row._id}`,{method:"DELETE"});const d=await r.json();if(!r.ok)throw new Error(d.error);await load()}catch(e){setError(e instanceof Error?e.message:"Устгахад алдаа гарлаа.")}}
 const titleRank=new Map<string,number>((data?.titles||[]).map((t:any):[string,number]=>[t.name,Number(t.rankOrder)]));
 const rows=data?({archer:[...data.archers].sort((a,b)=>{const ar=titleRank.get(a.title)||9999,br=titleRank.get(b.title)||9999;if(ar!==br)return ar-br;const ad=a.titleAwardedAt?new Date(a.titleAwardedAt).getTime():Number.MAX_SAFE_INTEGER;const bd=b.titleAwardedAt?new Date(b.titleAwardedAt).getTime():Number.MAX_SAFE_INTEGER;return ad-bd||String(a.familyName).localeCompare(String(b.familyName),"mn");}),team:data.teams,competition:data.competitions,result:data.results,title:data.titles} as any)[tab]:[];
 const name=(r:any)=>tab==="archer"?`${r.familyName} ${r.givenName}`:tab==="title"?`${r.rankOrder}. ${r.name}`:tab==="result"?`${r.competition?.name||"Тэмцээн"} · ${r.category==="team"?(r.team?.name||"Баг"):(r.archer?`${r.archer.familyName} ${r.archer.givenName}`:"Харваач")} · ${r.placement}-р байр`:r.name;
 function editRow(r:any){setEditing(r);setError("")}
 return <><div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">{[["Харваач",data?.stats.archers],["Баг",data?.stats.teams],["Тэмцээн",data?.stats.competitions],["Нийт үр дүн",data?.stats.results],["Нийт админ",data?.stats.admins]].map(([label,value])=><section className="card" key={String(label)}><p className="muted text-sm">{label}</p><p className="text-2xl font-bold mt-1">{value??"—"}</p></section>)}</div>
 <div className="flex flex-wrap gap-2 mb-5">{tabs.map(([key,label])=><button key={key} onClick={()=>{setTab(key);setEditing(null);setError("")}} className={tab===key?"btn":"btn btn-secondary"}>{label}</button>)}</div>
 <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(300px,.8fr)] gap-5"><section className="card"><div className="flex justify-between items-center gap-3 mb-4"><div><h2 className="text-xl font-bold">{tabs.find(x=>x[0]===tab)?.[1]} · {rows?.length||0}</h2>{tab==="archer"&&<p className="mt-1 text-xs muted">Цолны эрэмбэ → ижил цолтой бол хамгийн эрт цол хүртсэн огноо.</p>}</div><button className="btn btn-secondary text-sm" onClick={()=>{setEditing(null);setError("")}}>+ Шинээр</button></div>{!data?<p className="muted">Уншиж байна...</p>:rows?.length?rows.map((r:any)=><div key={r._id} className="border-b py-3 flex justify-between gap-3 items-center"><div className="min-w-0 flex items-center gap-3">{tab==="archer"&&(r.photo?<img src={thumb(r.photo)} alt="" className="w-10 h-10 rounded-full object-cover shrink-0"/>:<div className="w-10 h-10 rounded-full bg-gray-200 shrink-0"/>)}<div className="min-w-0"><p className="font-semibold">{name(r)}</p><p className="text-xs muted">{tab==="archer"?[r.title,r.titleAwardedAt?`Цол авсан: ${new Date(r.titleAwardedAt).toLocaleDateString("mn-MN")}`:null,r.aimag,r.team?.name].filter(Boolean).join(" · "):tab==="title"?[r.isActive?"Идэвхтэй":"Идэвхгүй",r.description].filter(Boolean).join(" · "):tab==="competition"?[r.year,r.location,r.status].filter(Boolean).join(" · "):tab==="result"?[r.verificationStatus,`${r.points||0} оноо`].join(" · "):[r.aimag,r.captain?`${r.captain.familyName||""} ${r.captain.givenName||""}`.trim():null,r.sponsorCompany?`Ивээн тэтгэгч: ${r.sponsorCompany}`:null].filter(Boolean).join(" · ")||"Баг"}</p></div></div><div className="flex gap-2 shrink-0"><button className="btn btn-secondary text-xs" onClick={()=>editRow(r)}>Засах</button><button className="btn btn-secondary text-xs" onClick={()=>remove(r)}>Устгах</button></div></div>):<p className="muted">Одоогоор бүртгэл алга.</p>}</section>
 <form key={`${tab}-${editing?._id||"new"}`} className="card space-y-3" onSubmit={submit}><h2 className="text-xl font-bold">{editing?"Мэдээлэл засах":"Шинээр бүртгэх"}</h2>
 {tab==="archer"&&<><ImageField label="Зураг" value={editing?.photo}/><Field label="Овог" name="familyName" value={editing?.familyName}/><Field label="Нэр" name="givenName" value={editing?.givenName}/><Select label="Цол" name="title" value={editing?.title||""} options={(data?.titles||[]).filter((t:any)=>t.isActive).sort((a:any,b:any)=>a.rankOrder-b.rankOrder).map((t:any)=>[t.name,`${t.rankOrder}. ${t.name}`])}/><Field label="Цол авсан огноо" name="titleAwardedAt" type="date" value={editing?.titleAwardedAt?new Date(editing.titleAwardedAt).toISOString().slice(0,10):""}/><Field label="Аймаг" name="aimag" value={editing?.aimag}/><Field label="Сум" name="sum" value={editing?.sum}/><Field label="Харвасан жил" name="yearsShooting" type="number" value={editing?.yearsShooting??0}/><Select label="Харьяалах баг" name="team" value={editing?.team?._id||editing?.team} options={(data?.teams||[]).map(t=>[t._id,t.name])}/><Field label="Товч танилцуулга" name="bio" value={editing?.bio}/></>}
 {tab==="title"&&<><Field label="Цолны нэр" name="name" required value={editing?.name}/><Field label="Эрэмбийн дугаар (1 = хамгийн дээгүүр)" name="rankOrder" type="number" required value={editing?.rankOrder??1}/><Field label="Тайлбар" name="description" value={editing?.description}/><Select label="Төлөв" name="isActive" value={String(editing?.isActive??true)} options={[["true","Идэвхтэй"],["false","Идэвхгүй"]]}/></>}
 {tab==="team"&&<><Field label="Багийн нэр" name="name" required value={editing?.name}/><Field label="Байгуулагдсан он" name="foundedYear" type="number" value={editing?.foundedYear}/><Field label="Аймаг" name="aimag" value={editing?.aimag}/><Select label="Багийн ахлагч" name="captain" value={editing?.captain?._id||editing?.captain||""} options={(data?.archers||[]).map((a:any)=>[a._id,`${a.familyName} ${a.givenName}`])}/><Field label="Ивээн тэтгэгч компани" name="sponsorCompany" value={editing?.sponsorCompany}/><Field label="Тайлбар" name="description" value={editing?.description}/></>}
 {tab==="competition"&&<><Field label="Тэмцээний нэр" name="name" required value={editing?.name}/><Field label="Он" name="year" type="number" required value={editing?.year??new Date().getFullYear()}/><Field label="Огноо" name="date" type="date" value={editing?.date?new Date(editing.date).toISOString().slice(0,10):""}/><Field label="Байршил" name="location" value={editing?.location}/><Select label="Төрөл" name="format" value={editing?.format||"individual"} options={[["individual","Ганцаарчилсан"],["team","Багийн"],["mixed","Холимог"]]}/><Select label="Төлөв" name="status" value={editing?.status||"draft"} options={[["draft","Ноорог"],["published","Нийтэлсэн"],["archived","Архивласан"]]}/><Field label="Тайлбар" name="description" value={editing?.description}/></>}
 {tab==="result"&&<><Select label="Тэмцээн" name="competition" required value={editing?.competition?._id||editing?.competition||""} options={(data?.competitions||[]).map(c=>[c._id,`${c.name} (${c.year})`])}/><Select label="Ангилал" name="category" value={editing?.category||"individual"} options={[["individual","Харваач"],["team","Баг"]]}/><Select label="Харваач" name="archer" value={editing?.archer?._id||editing?.archer||""} options={(data?.archers||[]).map(a=>[a._id,`${a.familyName} ${a.givenName}`])}/><Select label="Баг" name="team" value={editing?.team?._id||editing?.team||""} options={(data?.teams||[]).map(t=>[t._id,t.name])}/><Field label="Эзэлсэн байр" name="placement" type="number" required value={editing?.placement??1}/><Field label="Оноо" name="points" type="number" value={editing?.points??0}/><Field label="Шагнал" name="award" value={editing?.award}/><Select label="Баталгаажуулалт" name="verificationStatus" value={editing?.verificationStatus||"pending"} options={[["pending","Хүлээгдэж буй"],["verified","Баталгаажсан"],["rejected","Татгалзсан"]]}/></>}
 {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}<div className="flex gap-2"><button className="btn" disabled={busy}>{busy?"Хадгалж байна...":editing?"Өөрчлөлт хадгалах":"Бүртгэх"}</button>{editing&&<button type="button" className="btn btn-secondary" onClick={()=>setEditing(null)}>Болих</button>}</div></form></div></>}

function Field({label,name,type="text",value,required=false}:{label:string;name:string;type?:string;value?:any;required?:boolean}){return <div className="field"><label>{label}</label><input name={name} type={type} defaultValue={value??""} required={required}/></div>}
function Select({label,name,value,options,required=false}:{label:string;name:string;value?:string;options:string[][];required?:boolean}){return <div className="field"><label>{label}</label><select name={name} defaultValue={value||""} required={required}><option value="">Сонгох</option>{options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></div>}
function ImageField({label,value}:{label:string;value?:string}){
 const [preview,setPreview]=useState(value||"");
 return <div className="field"><label>{label}</label>
  {preview&&<img src={preview} alt="" className="w-24 h-24 object-cover rounded-full border mb-2"/>}
  <input type="hidden" name="photo" defaultValue={value??""}/>
  <input name="photoFile" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0];if(f)setPreview(URL.createObjectURL(f))}}/>
 </div>}