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

const schemas = {
  archer: z.object({ familyName:z.string().trim().min(1).max(100), givenName:z.string().trim().min(1).max(100), title:z.string().max(100).optional(), titleAwardedAt:z.union([z.string(),z.null()]).optional(), aimag:z.string().max(100).optional(), sum:z.string().max(100).optional(), yearsShooting:z.coerce.number().min(0).max(100).optional(), bio:z.string().max(3000).optional(), team:z.string().optional(), photo:z.string().url().max(500).refine(u=>u.startsWith("https://res.cloudinary.com/"),"Зөвхөн Cloudinary зураг зөвшөөрнө.").optional() }),
  team: z.object({ name:z.string().trim().min(2).max(150), foundedYear:z.coerce.number().min(1900).max(2100).optional(), captain:z.string().optional(), sponsorCompany:z.string().max(200).optional(), aimag:z.string().max(100).optional(), description:z.string().max(3000).optional() }),
  competition: z.object({ name:z.string().trim().min(2).max(200), year:z.coerce.number().min(1900).max(2100), date:z.string().optional(), location:z.string().max(200).optional(), format:z.enum(["individual","team","mixed"]), description:z.string().max(3000).optional(), status:z.enum(["draft","published","archived"]).optional() }),
  title: z.object({ name:z.string().trim().min(1).max(100), rankOrder:z.coerce.number().int().min(1).max(999), description:z.string().max(1000).optional(), isActive:z.preprocess(v=>v===true||v==="true",z.boolean()).optional() }),
  result: z.object({ competition:z.string().min(1), category:z.enum(["individual","team"]), archer:z.string().optional(), team:z.string().optional(), placement:z.coerce.number().int().min(1), award:z.string().max(150).optional(), points:z.coerce.number().min(0).optional(), verificationStatus:z.enum(["pending","verified","rejected"]).optional() }),
};
type Kind = keyof typeof schemas;
const models = { archer:Archer, team:Team, competition:Competition, result:Result, title:Title };
function kindOf(value:string): Kind | null { return value in models ? value as Kind : null; }

export async function GET() {
  const actor = await getActiveUser();
  if (!actor) return NextResponse.json({error:"Нэвтрэх шаардлагатай."},{status:401});
  await connectDB();
  const [archers,teams,competitions,results,titles,admins] = await Promise.all([
    Archer.find().populate("team","name").sort({createdAt:-1}).limit(500).lean(),
    Team.find().populate("captain","familyName givenName").sort({createdAt:-1}).limit(300).lean(),
    Competition.find().sort({date:-1,createdAt:-1}).limit(300).lean(),
    Result.find().populate("competition","name year").populate("archer","familyName givenName").populate("team","name").sort({createdAt:-1}).limit(500).lean(),
    Title.find().sort({rankOrder:1,name:1}).lean(),
    (await import("@/models/User")).User.countDocuments({isActive:true}),
  ]);
  return NextResponse.json({stats:{archers:await Archer.countDocuments(),teams:await Team.countDocuments(),competitions:await Competition.countDocuments(),publishedCompetitions:await Competition.countDocuments({status:"published"}),results:await Result.countDocuments(),admins},archers,teams,competitions,results,titles});
}

export async function POST(req:NextRequest) {
  const actor = await getActiveUser();
  if (!actor) return NextResponse.json({error:"Нэвтрэх шаардлагатай."},{status:401});
  try {
    const body = await req.json(); const kind = kindOf(String(body.type));
    if (!kind) return NextResponse.json({error:"Төрөл буруу байна."},{status:400});
    const data:any = schemas[kind].parse(body.data);
    await connectDB();
    const payload:Record<string,unknown> = {...data};
    if (kind === "archer" && !payload.team) delete payload.team;
    if (kind === "archer" && payload.title) {
      const titleExists = await Title.exists({ name: String(payload.title), isActive: true });
      if (!titleExists) return NextResponse.json({ error: "Идэвхтэй цолны жагсаалтаас сонгоно уу." }, { status: 400 });
    }
    if (kind === "competition" && payload.date) payload.date = new Date(String(payload.date));
    if (kind === "archer" && payload.titleAwardedAt) payload.titleAwardedAt = new Date(String(payload.titleAwardedAt));
    if (kind === "result") {
      if (data.category === "individual" && !data.archer) return NextResponse.json({error:"Харваач сонгоно уу."},{status:400});
      if (data.category === "team" && !data.team) return NextResponse.json({error:"Баг сонгоно уу."},{status:400});
      if (data.verificationStatus === "verified") { payload.verifiedBy=actor.id; payload.verifiedAt=new Date(); }
    }
    const Model = models[kind] as any;
    const created = await Model.create(payload);
    await AuditLog.create({actor:actor.id,actorEmail:actor.email,action:`${kind}.created`,entityType:kind,entityId:String(created._id),summary:`${kind} бүртгэв: ${String((created as any).name || (created as any).givenName || created._id)}`});
    return NextResponse.json({ok:true,id:String(created._id)},{status:201});
  } catch (e) { return NextResponse.json({error:e instanceof z.ZodError?e.issues[0]?.message:"Мэдээлэл хадгалахад алдаа гарлаа. Давхардсан нэр эсвэл буруу ID байж болно."},{status:400}); }
}