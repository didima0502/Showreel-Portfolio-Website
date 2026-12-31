export type Kind = "롱폼" | "숏폼" | "썸네일";
export type Work = { id: string; title: string; kind: Kind; description: string; url: string; image: string };
export type Group = { id: string; title: string; description: string; works: Work[] };
export type Portfolio = { name: string; headline: string; bio: string; photo: string; career: string; tools: string; contact: string; groups: Group[] };
export const initial: Portfolio = {
 name: "DIDIMA", headline: "장면에 리듬을, 이야기에 개성을.",
 bio: "콘텐츠의 매력을 살리는 영상 편집자 디디마입니다. 영상의 흐름과 타이밍, 자막과 연출을 고민하며 각 채널에 맞는 결과물을 만들어갑니다.",
 photo: "", career: "", tools: "Adobe Premiere Pro, Adobe Photoshop", contact: "", groups: []
};
// Carry the renamed brand through existing saved profiles without changing work data.
export function renameProfileBrand(profile:Portfolio):Portfolio {
 const replaceBrand=(value:string)=>value.replace(/투라인/g,"디디마").replace(/\bTWO[- ]?LINE\b/gi,"DIDIMA");
 const name=profile.name.trim();
 return {...profile,name:/^(?:TWO[- ]?LINE|투라인)$/i.test(name)?"DIDIMA":profile.name,
  headline:replaceBrand(profile.headline),bio:replaceBrand(profile.bio)};
}
export function youtubeId(url:string) {
 try {
  const u=new URL(url.trim());
  const host=u.hostname.toLowerCase();
  const parts=u.pathname.split("/").filter(Boolean);
  const vid=host==="youtu.be"?parts[0]:["www.youtube.com","youtube.com","m.youtube.com","www.youtube-nocookie.com","youtube-nocookie.com"].includes(host)?u.searchParams.get("v")||(["shorts","live","embed","v"].includes(parts[0])?parts[1]:""):"";
  return vid&&/^[a-zA-Z0-9_-]{11}$/.test(vid)?vid:"";
 } catch {return "";}
}
export function httpUrl(value:string) {
 try {const u=new URL(value.trim());return ["http:","https:"].includes(u.protocol)?u.href:"";}catch{return "";}
}
export function isShortLink(value:string) {
 try{return Boolean(youtubeId(value)&&new URL(value).pathname.startsWith("/shorts/"));}catch{return false;}
}
export function workTitle(w:Work) {
 return w.title.trim()||(w.kind==="썸네일"?"썸네일":youtubeId(w.url)?"YouTube "+(w.kind==="숏폼"?"Shorts":"영상"):"영상");
}

// Thumbnail-only groups can be published without a custom group name.
export function isThumbnailGroup(g:Group) {
 return g.works.length>0&&g.works.every(w=>w.kind==="썸네일");
}
export function groupTitleRequired(g:Group) {
 return !isThumbnailGroup(g);
}
export function titleForSave(w:Work) {
 return w.kind==="썸네일"?w.title.trim():workTitle(w);
}
