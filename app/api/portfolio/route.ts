import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../chatgpt-auth";
import { isOwner } from "../../../lib/owner";
import { initial, renameProfileBrand } from "../../../lib/portfolio";
export const dynamic = "force-dynamic";
async function row(){ return env.DB!.prepare("SELECT owner_id, payload FROM portfolio WHERE id = ?").bind("main").first<{owner_id:string,payload:string}>(); }
export async function GET(){
  try {
    const [user,record]=await Promise.all([getChatGPTUser(),row()]);
    return Response.json({ data: record ? renameProfileBrand(JSON.parse(record.payload)) : initial, canEdit: Boolean(isOwner(user) && user && (!record || record.owner_id===user.userId)) },{headers:{"Cache-Control":"no-store"}});
  } catch { return Response.json({error:"포트폴리오를 불러올 수 없습니다."},{status:500}); }
}
const str=(v:unknown,n:number)=>typeof v==="string"?v.slice(0,n):"";
const image=(v:unknown)=>typeof v==="string"&&(/^\/api\/image\/[a-z0-9-]+\.(png|jpg|webp|gif)$/.test(v))?v:"";
const url=(v:unknown)=>{if(typeof v!=="string"||v.length>2048)return "";try{const u=new URL(v);return u.protocol==="https:"||u.protocol==="http:"?u.href:"";}catch{return "";}};
function normalize(x:any){
  return {name:str(x.name,80)||"DIDIMA",headline:str(x.headline,180),bio:str(x.bio,3000),photo:image(x.photo),career:str(x.career,5000),tools:str(x.tools,500),contact:str(x.contact,500),groups:(Array.isArray(x.groups)?x.groups:[]).slice(0,80).map((g:any)=>({id:str(g.id,80),title:str(g.title,150),description:str(g.description,2000),works:(Array.isArray(g.works)?g.works:[]).slice(0,100).map((w:any)=>({id:str(w.id,80),title:str(w.title,150),kind:["롱폼","숏폼","썸네일"].includes(w.kind)?w.kind:"롱폼",description:str(w.description,2000),url:url(w.url),image:image(w.image)}))}))};
}
export async function PUT(req:Request){
 try{
  const user=await getChatGPTUser(); if(!user || !isOwner(user)) return Response.json({error:"로그인이 필요합니다."},{status:401});
  const existing=await row(); if(existing&&existing.owner_id!==user.userId)return Response.json({error:"수정 권한이 없습니다."},{status:403});
  const raw=await req.text(); if(raw.length>500000)return Response.json({error:"저장 용량을 초과했습니다."},{status:400});
  const data=renameProfileBrand(normalize(JSON.parse(raw)));
  const r=await env.DB!.prepare("INSERT INTO portfolio (id,owner_id,payload) VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload WHERE portfolio.owner_id=excluded.owner_id").bind("main",user.userId,JSON.stringify(data)).run();
  if(!r.meta.changes)return Response.json({error:"수정 권한이 없습니다."},{status:403});
  return Response.json({data,canEdit:true});
 }catch{return Response.json({error:"저장 중 오류가 발생했습니다."},{status:500});}
}
