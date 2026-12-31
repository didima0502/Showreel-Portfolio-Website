"use client";
import { useEffect, useState, useRef, type ChangeEvent } from "react";
import { SortableList } from "../components/sortable-list";
import { ThemeToggle } from "../components/theme-toggle";
import { reorderById } from "../lib/reorder";
import { adobeIconFor } from "../lib/adobe-icon";
import { deleteWorkOrGroup, type DeleteTarget } from "../lib/delete-work";
import { initial, youtubeId, httpUrl, isShortLink, workTitle, isThumbnailGroup, groupTitleRequired, titleForSave, type Portfolio, type Group, type Kind, type Work } from "../lib/portfolio";

const kinds:Kind[]=["롱폼","숏폼","썸네일"];
function uid(){return crypto.randomUUID();}
function Icon({name,size=20}:{name:string,size?:number}) {
 const d:Record<string,React.ReactNode> = {
 play:<path d="m9 5 12 7-12 7z"/>, film:<><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4m-4 8h4m10-8h4m-4 8h4"/></>,
 short:<><rect x="7" y="2" width="10" height="20" rx="2"/><path d="m11 9 4 3-4 3z"/></>, image:<><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m3 17 5-5 4 4 4-6 5 7"/></>, edit:<><path d="m14 5 5 5M4 20l4-1L20 7l-4-4L4 15z"/></>, plus:<path d="M12 5v14M5 12h14"/>, close:<path d="m6 6 12 12M18 6 6 18"/>, folder:<path d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9H3z"/>, mail:<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></>, trash:<><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6m4-6v6"/></>, check:<path d="m4 12 5 5L20 6"/>, user:<><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></>, external:<><path d="M14 3h7v7M21 3l-10 10M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/></>
 };
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d[name]}</svg>
}
function kindIcon(k:Kind){return k==="롱폼"?"film":k==="숏폼"?"short":"image"}
function cover(w:Work){const vid=youtubeId(w.url);return w.image||(vid?"https://i.ytimg.com/vi/"+vid+"/hqdefault.jpg":w.kind==="썸네일"?httpUrl(w.url):"");}
function HeroArt({featured,onOpen}:{featured?:{group:Group;work:Work};onOpen:(g:Group)=>void}){
 return <div className={"hero-art"+(featured?" has-feature":"")}>
  <div className="hero-art-mark" aria-hidden="true">
   <span className="hero-mark-line line-first"/><span className="hero-mark-line line-second"/>
   <span className="hero-mark-outline outline-first"/><span className="hero-mark-outline outline-second"/>
  </div>
  {featured&&<button type="button" className="featured-work" onClick={()=>onOpen({...featured.group,works:[featured.work]})} aria-label={workTitle(featured.work)+" 보기"}>
   <Thumb work={featured.work}/><div className="featured-caption"><span className="featured-label">대표 작업</span><strong>{workTitle(featured.work)}</strong><span className="featured-kind">{featured.work.kind}</span></div>
  </button>}
 </div>
}
function Thumb({work}:{work:Work}){
 const image=cover(work);
 const [failed,setFailed]=useState(false);
 useEffect(()=>setFailed(false),[image]);
 return <div className={"thumb "+(work.kind==="숏폼"?"vertical":"")}>
  <span className="thumb-placeholder"><Icon name={kindIcon(work.kind)} size={37}/></span>
  {image&&!failed&&<img src={image} alt={workTitle(work)} loading="lazy" onError={()=>setFailed(true)}/>}
  {work.kind!=="썸네일"&&<span className="thumb-play"><Icon name="play" size={16}/></span>}
 </div>
}
function WorkPlayer({work}:{work:Work}){
 const [playing,setPlaying]=useState(false);
 const vid=youtubeId(work.url);
 const valid=Boolean(httpUrl(work.url));
 if(work.kind==="썸네일")return cover(work)?<a href={cover(work)} target="_blank" rel="noreferrer"><Thumb work={work}/></a>:<Thumb work={work}/>;
 if(vid&&playing)return <div className={"video-player "+(work.kind==="숏폼"?"short-player":"")}><iframe src={"https://www.youtube-nocookie.com/embed/"+vid+"?autoplay=1&rel=0&playsinline=1"} title={workTitle(work)} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/></div>;
 if(vid)return <button type="button" className="play-preview" aria-label={workTitle(work)+" 재생"} onClick={()=>setPlaying(true)}><Thumb work={work}/></button>;
 return valid?<a href={work.url} target="_blank" rel="noreferrer"><Thumb work={work}/></a>:<Thumb work={work}/>;
}
function Modal({title,children,onClose,wide=false}:{title:string,children:React.ReactNode,onClose:()=>void,wide?:boolean}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{ref.current?.showModal();return()=>{ref.current?.close()}},[]);
 return <dialog ref={ref} className={"dialog "+(wide?"wide":"")} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===ref.current)onClose()}}>
   <div className="dialog-head"><h2>{title}</h2><button className="icon-button" aria-label="닫기" onClick={onClose}><Icon name="close"/></button></div>{children}
 </dialog>
}
function DeleteConfirm({label,onConfirm,onCancel}:{label:string,onConfirm:()=>void,onCancel:()=>void}){
 return <div className="delete-confirm" role="alert">
  <div><strong>{label}</strong><p>변경사항을 저장하면 포트폴리오에서도 삭제돼요.</p></div>
  <div className="delete-confirm-actions"><button className="outline-button small" type="button" onClick={onCancel}>취소</button><button className="delete-confirm-button" type="button" onClick={onConfirm}>삭제</button></div>
 </div>
}
function FileField({value,onChange,label}:{value:string,onChange:(s:string)=>void,label:string}){
 const [busy,setBusy]=useState(false),[error,setError]=useState("");
 async function upload(e:ChangeEvent<HTMLInputElement>){
  const f=e.target.files?.[0];if(!f)return;setBusy(true);setError("");
  try{const form=new FormData();form.append("file",f);const r=await fetch("/api/upload",{method:"POST",body:form});const j=await r.json() as {error?:string;url:string;data:Portfolio;canEdit:boolean};if(!r.ok)throw new Error(j.error);onChange(j.url)}catch(e){setError(e instanceof Error?e.message:"업로드 실패")}finally{setBusy(false);e.target.value=""}
 }
 return <div className="field"><label>{label}</label><div className="file-input">{value&&<img src={value} alt="업로드 이미지 미리보기"/>}<div><label className="small-button">{busy?"업로드 중…":"이미지 선택"}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={busy} onChange={upload}/></label>{value&&<button className="text-button" type="button" onClick={()=>onChange("")}>제거</button>}<div className="hint">PNG, JPG, WebP, GIF · 최대 10MB</div></div></div>{error&&<p className="error">{error}</p>}</div>
}
export default function Home(){
 const [data,setData]=useState<Portfolio>(initial),[canEdit,setCanEdit]=useState(false),[loading,setLoading]=useState(true),[filter,setFilter]=useState<Kind|"전체">("전체"),[selected,setSelected]=useState<Group|null>(null),[editing,setEditing]=useState(false),[draft,setDraft]=useState<Portfolio>(initial),[tab,setTab]=useState<"profile"|"works">("profile"),[expanded,setExpanded]=useState<string>(""),[expandedWork,setExpandedWork]=useState<string>(""),[deleteTarget,setDeleteTarget]=useState<DeleteTarget|null>(null),[saving,setSaving]=useState(false),[message,setMessage]=useState(""),[loadError,setLoadError]=useState("");
 useEffect(()=>{fetch("/api/portfolio").then(async r=>{const j=await r.json() as {error?:string;url:string;data:Portfolio;canEdit:boolean};if(!r.ok)throw new Error(j.error);setData(j.data);setCanEdit(j.canEdit)}).catch(e=>setLoadError(e.message)).finally(()=>setLoading(false))},[]);
 const all = data.groups.flatMap(g=>g.works);
 const featuring=data.groups.flatMap(group=>group.works.filter(work=>work.kind!=="썸네일"&&httpUrl(work.url)&&cover(work)).map(work=>({group,work})));
 const featured=featuring.find(f=>f.work.kind==="롱폼")||featuring[0];
 const filtered=data.groups.filter(g=>filter==="전체"?g.works.length>0:g.works.some(w=>w.kind===filter));
 const openEditor=(t:"profile"|"works")=>{setDraft(structuredClone(data));setTab(t);setExpanded("");setExpandedWork("");setDeleteTarget(null);setMessage("");setEditing(true)};
 const update=(p:Partial<Portfolio>)=>setDraft(d=>({...d,...p}));
 const changeGroup=(id:string,p:Partial<Group>)=>setDraft(d=>({...d,groups:d.groups.map(g=>g.id===id?{...g,...p}:g)}));
 const changeWork=(gid:string,wid:string,p:Partial<Work>)=>setDraft(d=>({...d,groups:d.groups.map(g=>g.id===gid?{...g,works:g.works.map(w=>w.id===wid?{...w,...p}:w)}:g)}));
 const addGroup=()=>{const id=uid();setDraft(d=>({...d,groups:[...d.groups,{id,title:"",description:"",works:[]}]}));setExpanded(id)};
 const addWork=(gid:string)=>{const id=uid();setDraft(d=>({...d,groups:d.groups.map(g=>g.id===gid?{...g,works:[...g.works,{id,title:"",kind:"롱폼",description:"",url:"",image:""}]}:g)}));setExpandedWork(id);};
 const reorderGroups=(id:string,index:number)=>setDraft(d=>({...d,groups:reorderById(d.groups,id,index)}));
 const reorderWorks=(gid:string,id:string,index:number)=>setDraft(d=>({...d,groups:d.groups.map(g=>g.id===gid?{...g,works:reorderById(g.works,id,index)}:g)}));
 const confirmDelete=()=>{
  if(!deleteTarget)return;
  const target=deleteTarget;
  setDraft(d=>deleteWorkOrGroup(d,target));
  if(target.workId===undefined&&expanded===target.groupId){setExpanded("");setExpandedWork("")}
  if(target.workId===expandedWork)setExpandedWork("");
  setDeleteTarget(null);setMessage("");
 };

 async function save(){
  if(deleteTarget)return;
  if(draft.groups.some(g=>(groupTitleRequired(g)&&!g.title.trim())||g.works.some(w=>w.kind==="썸네일"?!(w.image||httpUrl(w.url)):!httpUrl(w.url)))){setMessage("영상이 포함된 그룹의 이름과 유효한 영상 또는 이미지 링크를 입력해 주세요.");return}
  if(draft.groups.some(g=>g.works.some(w=>w.url&&!httpUrl(w.url)))){setMessage("영상 링크는 http:// 또는 https://로 시작해야 합니다.");return}
  setSaving(true);setMessage("");
  try{const r=await fetch("/api/portfolio",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({...draft,groups:draft.groups.map(g=>({...g,works:g.works.map(w=>({...w,title:titleForSave(w),url:httpUrl(w.url)}))}))})}),j=await r.json() as {error?:string;data:Portfolio;canEdit:boolean};if(!r.ok)throw new Error(j.error);setData(j.data);setEditing(false);setMessage("저장되었습니다.")}catch(e){setMessage(e instanceof Error?e.message:"저장 실패")}finally{setSaving(false)}
 }
 const openGroup=(g:Group)=>setSelected(g);
 return <>
 <header className="nav"><div className="nav-inner"><a className="brand" href="#top"><span className="brand-mark"><i/><i/></span><span>{data.name}<small>VIDEO EDITOR</small></span></a><nav><a href="#about">소개</a><a href="#work">작업물</a><a href="#contact">문의</a></nav><div className="nav-actions"><ThemeToggle/>{canEdit&&<button className="manage-button" onClick={()=>openEditor("profile")}><Icon name="edit" size={16}/> 관리</button>}</div></div></header>
 <main id="top" className="container">
  <section className="hero"><div className="hero-copy"><p className="eyebrow"><span/>VIDEO EDITOR & PORTFOLIO</p><h1>{data.name}<span className="hero-dot">.</span></h1><h2>{data.headline}</h2><p className="hero-desc">영상 편집 · 유튜브 롱폼 · 숏폼 · 썸네일</p><div className="hero-actions"><a className="primary-button" href="#work">작업물 보기</a><a className="outline-button" href="#about">편집자 소개</a></div></div><HeroArt featured={featured} onOpen={openGroup}/></section>
  <div className="section-divider"/>
  <section className="about section" id="about">
   <div className="section-head"><div><p className="eyebrow">ABOUT</p><h2>편집자 소개</h2></div>{canEdit&&<button className="ghost" onClick={()=>openEditor("profile")}><Icon name="edit" size={15}/> 소개 수정</button>}</div>
   <div className="about-grid"><div className="profile-card"><div className="avatar">{data.photo?<img src={data.photo} alt={data.name+" 프로필"}/>:<span className="avatar-mark"><i/><i/></span>}</div><div><h3>{data.name}</h3><p>영상 편집자</p></div></div><div className="bio"><p>{data.bio}</p>{data.career?<div className="career"><h3>경력</h3><p>{data.career}</p></div>:canEdit&&<button className="text-button" onClick={()=>openEditor("profile")}>경력 추가하기</button>}<div className="programs"><h3>사용 프로그램</h3><div className="tool-list">{data.tools.split(",").filter(t=>t.trim()).map((t,i)=>{const appIcon=adobeIconFor(t);return <span className="tool-chip" key={i}>{appIcon&&<span className="program-icon" aria-hidden="true" style={{backgroundColor:appIcon.bg,color:appIcon.fg}}>{appIcon.text}</span>}{t.trim()}</span>})}</div></div></div></div>
  </section>
  <div className="section-divider"/>
  <section className="section" id="work">
   <div className="section-head"><div><p className="eyebrow">SELECTED WORKS</p><h2>작업 포트폴리오</h2></div>{canEdit&&<button className="outline-button small" onClick={()=>openEditor("works")}><Icon name="plus" size={17}/> 작업물 관리</button>}</div>
   <div className="filters">{(["전체",...kinds] as const).map(k=><button key={k} className={filter===k?"active":""} onClick={()=>setFilter(k)}>{k}<span>{k==="전체"?all.length:all.filter(w=>w.kind===k).length}</span></button>)}</div>
   {loading?<div className="empty">작업물을 불러오는 중…</div>:loadError?<div className="empty"><p>{loadError}</p><button className="outline-button small" onClick={()=>location.reload()}>다시 불러오기</button></div>:filtered.length?<div className="work-grid">{filtered.map(g=>{const visible=filter==="전체"?g.works:g.works.filter(w=>w.kind===filter);return <button className="work-card" key={g.id} onClick={()=>openGroup({...g,works:visible})}><Thumb work={visible[0]}/><div className="work-card-info"><div>{g.title.trim()&&<h3>{g.title}</h3>}<p>{g.description||visible.map(w=>w.kind).filter((v,i,a)=>a.indexOf(v)===i).join(" · ")}</p></div><span className="work-count">{visible.length}개</span></div></button>})}</div>:<div className="empty"><div className="empty-icon"><Icon name="folder" size={29}/></div><h3>{filter==="전체"?"등록된 작업물이 없습니다.":filter+" 작업물이 없습니다."}</h3><p>{canEdit?"채널별로 묶어 영상 링크를 추가하세요.":"작업물이 등록되면 이곳에서 확인할 수 있습니다."}</p>{canEdit&&<button className="primary-button small" onClick={()=>openEditor("works")}><Icon name="plus" size={17}/> 작업물 추가</button>}</div>}
  </section>
  <section id="contact" className="contact"><div><p className="eyebrow">CONTACT</p><h2>작업을 요청할까요?</h2><p>영상 편집 및 작업 문의</p></div>{data.contact?<div className="contact-value"><Icon name="mail"/><span>{data.contact}</span></div>:canEdit?<button className="outline-button" onClick={()=>openEditor("profile")}><Icon name="mail"/> 연락처 등록</button>:<span className="muted">연락처 등록 준비 중</span>}</section>
  <footer><a className="brand footer-brand" href="#top"><span className="brand-mark"><i/><i/></span>{data.name}</a><span>© {new Date().getFullYear()} {data.name}</span></footer>
 </main>
 {message&&!editing&&<div className="toast" role="status"><Icon name="check"/>{message}<button className="icon-button" onClick={()=>setMessage("")} aria-label="닫기"><Icon name="close" size={16}/></button></div>}
 {selected&&<Modal title={selected.title.trim()||"썸네일"} onClose={()=>setSelected(null)} wide>{selected.description&&<p className="muted modal-desc">{selected.description}</p>}<div className="detail-grid">{selected.works.map(w=><article className="detail-card" key={w.id}><WorkPlayer work={w}/><div className="detail-copy"><span className="kind-label">{w.kind}</span>{(w.kind!=="썸네일"||w.title.trim())&&<h3>{workTitle(w)}</h3>}{w.description&&<p>{w.description}</p>}{w.url&&w.kind!=="썸네일"&&<a className="text-button" href={w.url} target="_blank" rel="noreferrer">{youtubeId(w.url)?"YouTube에서 열기":"원본 영상 열기"} <Icon name="external" size={14}/></a>}</div></article>)}</div></Modal>}
 {editing&&<Modal title="포트폴리오 관리" onClose={()=>{if(!saving)setEditing(false)}} wide>
  <div className="editor-tabs"><button className={tab==="profile"?"active":""} onClick={()=>{setTab("profile");setDeleteTarget(null);setMessage("")}}>소개 · 경력 · 연락처</button><button className={tab==="works"?"active":""} onClick={()=>{setTab("works");setDeleteTarget(null);setMessage("")}}>작업 그룹 · 작업물</button></div>
  <div className="editor-body">{tab==="profile"?<div className="form-grid"><div className="field"><label htmlFor="name">활동명</label><input id="name" value={draft.name} onChange={e=>update({name:e.target.value})}/></div><div className="field"><label htmlFor="headline">한 줄 소개</label><input id="headline" value={draft.headline} onChange={e=>update({headline:e.target.value})}/></div><div className="full"><FileField label="프로필 이미지" value={draft.photo} onChange={photo=>update({photo})}/></div><div className="field full"><label htmlFor="bio">자기소개</label><textarea id="bio" rows={4} value={draft.bio} onChange={e=>update({bio:e.target.value})}/></div><div className="field full"><label htmlFor="career">경력 / 작업 경험</label><textarea id="career" rows={4} placeholder="편집 경력, 담당 작업 등을 입력하세요." value={draft.career} onChange={e=>update({career:e.target.value})}/></div><div className="field full"><label htmlFor="tools">사용 프로그램 (쉼표로 구분)</label><input id="tools" value={draft.tools} onChange={e=>update({tools:e.target.value})}/></div><div className="field full"><label htmlFor="contact">연락처</label><input id="contact" placeholder="이메일, 디스코드 등" value={draft.contact} onChange={e=>update({contact:e.target.value})}/></div></div>:<>
   <div className="editor-intro"><p>작업 그룹을 만들고 영상 링크를 붙여 넣으세요. 이동 손잡이를 누른 채 위아래로 끌거나 화살표로 순서를 바꿀 수 있습니다.</p><button className="primary-button small" onClick={addGroup}><Icon name="plus" size={17}/> 그룹 추가</button></div>
   {draft.groups.length===0&&<div className="empty mini">아직 그룹이 없습니다.</div>}
   <SortableList items={draft.groups} onReorder={reorderGroups} label="그룹" className="group-sort-list">{(g,i,controls)=><div className="group-editor"><div className="group-editor-head">{controls}<button className="group-toggle" aria-expanded={expanded===g.id} onClick={()=>{setExpanded(expanded===g.id?"":g.id);setExpandedWork("");setDeleteTarget(null)}}><Icon name="folder" size={18}/>{g.title.trim()||(isThumbnailGroup(g)?"썸네일":"새 작업 그룹")}<span>{g.works.length}개</span><span className="sort-expand">{expanded===g.id?"접기":"열기"}</span></button><button type="button" className="icon-button danger" title="그룹 삭제" aria-label="그룹 삭제" onClick={()=>setDeleteTarget({groupId:g.id})}><Icon name="trash" size={17}/></button></div>{deleteTarget?.groupId===g.id&&deleteTarget.workId===undefined&&<DeleteConfirm label={`이 그룹과 작업물 ${g.works.length}개를 삭제할까요?`} onConfirm={confirmDelete} onCancel={()=>setDeleteTarget(null)}/>}{expanded===g.id&&<div className="group-body"><div className="field"><label htmlFor={"g"+g.id}>그룹 이름 (썸네일만 등록 시 선택)</label><input id={"g"+g.id} placeholder="채널명 또는 프로젝트명" value={g.title} onChange={e=>changeGroup(g.id,{title:e.target.value})}/></div><div className="field"><label>그룹 설명</label><textarea rows={2} value={g.description} onChange={e=>changeGroup(g.id,{description:e.target.value})}/></div>{g.works.length>0&&<div className="sort-list-label"><strong>작업물 순서</strong><span>위에서부터 표시되는 순서</span></div>}<SortableList items={g.works} onReorder={(id,index)=>reorderWorks(g.id,id,index)} label="작업물" className="work-sort-list">{(w,j,workControls)=><div className="work-editor"><div className="work-editor-head">{workControls}<button type="button" className="work-editor-toggle" aria-expanded={expandedWork===w.id} onClick={()=>setExpandedWork(expandedWork===w.id?"":w.id)}>{cover(w)&&<div className="sort-thumb"><Thumb work={w}/></div>}<span className="work-editor-title"><strong>{w.title.trim()||(w.kind==="썸네일"?"썸네일":"새 작업물")}</strong><small>{w.kind}</small></span><span className="sort-expand">{expandedWork===w.id?"접기":"수정"}</span></button><button type="button" className="icon-button danger" title="작업물 삭제" aria-label="작업물 삭제" onClick={()=>setDeleteTarget({groupId:g.id,workId:w.id})}><Icon name="trash" size={17}/></button></div>{deleteTarget?.groupId===g.id&&deleteTarget.workId===w.id&&<DeleteConfirm label="이 작업물을 삭제할까요?" onConfirm={confirmDelete} onCancel={()=>setDeleteTarget(null)}/>}{expandedWork===w.id&&<div className="form-grid work-editor-fields"><div className="field"><label>제목 (선택)</label><input placeholder={w.kind==="썸네일"?"비워 두어도 됩니다":"영상 제목"} value={w.title} onChange={e=>changeWork(g.id,w.id,{title:e.target.value})}/></div><div className="field"><label>유형</label><select value={w.kind} onChange={e=>changeWork(g.id,w.id,{kind:e.target.value as Kind})}>{kinds.map(k=><option key={k}>{k}</option>)}</select></div><div className="field full"><label>{w.kind==="썸네일"?"이미지 링크":"영상 링크"}</label><input type="url" placeholder={w.kind==="썸네일"?"https://…/image.png":"https://youtu.be/… 또는 YouTube Shorts"} value={w.url} onChange={e=>{const url=e.target.value;changeWork(g.id,w.id,{url,...(w.kind!=="썸네일"&&isShortLink(url)?{kind:"숏폼" as Kind}:{})})}}/><p className="hint">{w.kind==="썸네일"?"이미지 주소를 입력하거나 아래에서 파일을 선택하세요.":"유튜브 링크를 입력하면 썸네일을 자동으로 가져옵니다."}</p></div>{cover(w)&&<div className="full editor-link-preview"><p className="hint">썸네일 미리보기</p><Thumb work={w}/></div>}<div className="field full"><label>작업 설명</label><textarea rows={2} placeholder="편집 범위 및 연출 포인트" value={w.description} onChange={e=>changeWork(g.id,w.id,{description:e.target.value})}/></div><div className="full"><FileField label={w.kind==="썸네일"?"썸네일 이미지 직접 업로드 (선택)":"썸네일 직접 변경 (선택)"} value={w.image} onChange={image=>changeWork(g.id,w.id,{image})}/></div></div>}</div>}</SortableList><button className="outline-button small" onClick={()=>addWork(g.id)}><Icon name="plus" size={17}/> 작업물 추가</button></div>}</div>}</SortableList>
  </>}</div><div className="editor-footer">{message&&<p className="error" role="alert">{message}</p>}<button className="outline-button small" onClick={()=>setEditing(false)} disabled={saving}>취소</button><button className="primary-button small" onClick={save} disabled={saving||deleteTarget!==null}>{saving?"저장 중…":"변경사항 저장"}</button></div>
 </Modal>}
 </>
}
