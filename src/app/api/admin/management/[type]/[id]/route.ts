import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { getActiveUser } from "@/lib/auth";
import { Archer } from "@/models/Archer";
import { Team } from "@/models/Team";
import { Competition } from "@/models/Competition";
import { Result } from "@/models/Result";
import { AuditLog } from "@/models/AuditLog";
import { Title } from "@/models/Title";
const models={archer:Archer,team:Team,competition:Competition,result:Result,title:Title};
export async function PATCH(req:NextRequest,ctx:{params:Promise<{type:string;id:string}>}) {
 const actor=await getActiveUser(); if(!actor)return NextResponse.json({error:"Нэвтрэх шаардлагатай."},{status:401});
 const {type,id}=await ctx.params; if(!(type in models))return NextResponse.json({error:"Төрөл буруу."},{status:400});
 try { const body=await req.json();
 const allowed:Record<string,string[]>={archer:["photo","familyName","givenName","title","titleAwardedAt","aimag","sum","yearsShooting","bio","team","isPublished"],team:["name","foundedYear","captain","sponsorCompany","aimag","description","isPublished"],competition:["name","year","date","location","format","description","status"],result:["competition","category","archer","team","placement","award","points","verificationStatus"],title:["name","rankOrder","description","isActive"]};
 const update=Object.fromEntries(Object.entries(body).filter(([key])=>allowed[type].includes(key)));
 if(type==="archer"&&update.photo!==undefined&&update.photo!==null){if(typeof update.photo!=="string"||!update.photo.startsWith("https://res.cloudinary.com/")||update.photo.length>500)return NextResponse.json({error:"Зөвхөн Cloudinary зураг зөвшөөрнө."},{status:400});}
 if(type==="archer"&&update.title){const titleExists=await Title.exists({name:String(update.title),isActive:true});if(!titleExists)return NextResponse.json({error:"Идэвхтэй цолны жагсаалтаас сонгоно уу."},{status:400});}
 if(type==="competition"&&update.date)update.date=new Date(String(update.date)); if(type==="archer"&&update.titleAwardedAt)update.titleAwardedAt=new Date(String(update.titleAwardedAt)); if(type==="result"&&update.verificationStatus==="verified"){update.verifiedBy=actor.id;update.verifiedAt=new Date();}
 await connectDB(); const Model=models[type as keyof typeof models] as any; const previous:any=type==="title"?await Title.findById(id).lean():null; const doc=await Model.findByIdAndUpdate(id,{$set:update},{new:true,runValidators:true}); if(!doc)return NextResponse.json({error:"Бичлэг олдсонгүй."},{status:404}); if(type==="title"&&previous&&update.name&&String(previous.name)!==String(update.name)){await Archer.updateMany({title:String(previous.name)},{$set:{title:String(update.name)}});}
 await AuditLog.create({actor:actor.id,actorEmail:actor.email,action:`${type}.updated`,entityType:type,entityId:id,summary:`${type} мэдээлэл шинэчлэв`}); return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:"Шинэчлэхэд алдаа гарлаа."},{status:400});}
}
export async function DELETE(_req:NextRequest,ctx:{params:Promise<{type:string;id:string}>}) {
 const actor=await getActiveUser(); if(!actor)return NextResponse.json({error:"Нэвтрэх шаардлагатай."},{status:401});
 const {type,id}=await ctx.params; if(!(type in models))return NextResponse.json({error:"Төрөл буруу."},{status:400});
 try{await connectDB();
 if(type==="competition" && await Result.exists({competition:id}))return NextResponse.json({error:"Үр дүн бүртгэгдсэн тэмцээнийг эхлээд үр дүнг нь устгаж байж устгана."},{status:409});
 if(type==="team" && await Archer.exists({team:id}))return NextResponse.json({error:"Энэ багт харваач бүртгэлтэй байна. Эхлээд харваачдын багийг өөрчилнө үү."},{status:409});
 if(type==="title"){const title:any=await Title.findById(id);if(title&&await Archer.exists({title:title.name}))return NextResponse.json({error:"Энэ цол харваачдад оноогдсон байна. Эхлээд харваачдын цолыг өөрчилнө үү."},{status:409});}
 const Model=models[type as keyof typeof models] as any;const doc=await Model.findByIdAndDelete(id);if(!doc)return NextResponse.json({error:"Бичлэг олдсонгүй."},{status:404});await AuditLog.create({actor:actor.id,actorEmail:actor.email,action:`${type}.deleted`,entityType:type,entityId:id,summary:`${type} устгав`});return NextResponse.json({ok:true});}catch{return NextResponse.json({error:"Устгахад алдаа гарлаа."},{status:400});}
}