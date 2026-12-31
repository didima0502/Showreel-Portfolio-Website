import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../chatgpt-auth";
import { isOwner } from "../../../lib/owner";
export async function POST(req:Request){
 try{
  const user=await getChatGPTUser();
  if(!user || !isOwner(user))return Response.json({error:"로그인이 필요합니다."},{status:401});
  const record=await env.DB!.prepare("SELECT owner_id FROM portfolio WHERE id=?").bind("main").first<{owner_id:string}>();
  if(record&&record.owner_id!==user.userId)return Response.json({error:"수정 권한이 없습니다."},{status:403});
  const form=await req.formData(),file=form.get("file");
  if(!(file instanceof File)) return Response.json({error:"이미지 파일을 선택하세요."},{status:400});
  const ext:Record<string,string>={"image/png":"png","image/jpeg":"jpg","image/webp":"webp","image/gif":"gif"};
  if(!ext[file.type]||file.size>10*1024*1024)return Response.json({error:"PNG, JPG, WebP, GIF 파일을 10MB 이하로 올려주세요."},{status:400});
  const key=crypto.randomUUID()+"."+ext[file.type];
  await env.BUCKET!.put(key,await file.arrayBuffer(),{httpMetadata:{contentType:file.type}});
  return Response.json({url:"/api/image/"+key});
 }catch{return Response.json({error:"이미지 업로드에 실패했습니다."},{status:500});}
}
