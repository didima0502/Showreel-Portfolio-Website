"use client";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { GripVertical, ChevronUp, ChevronDown } from "lucide-react";

type Identified={id:string};
type Drag={id:string;pointerId:number;initialY:number;y:number;destination:number;started:boolean;handle:HTMLButtonElement};

export function SortableList<T extends Identified>({items,onReorder,children,label,className=""}:{
 items:readonly T[];onReorder:(id:string,destination:number)=>void;
 children:(item:T,index:number,controls:ReactNode)=>ReactNode;
 label:string;className?:string;
}){
 const listRef=useRef<HTMLDivElement>(null);
 const drag=useRef<Drag|null>(null);
 const frame=useRef<number|null>(null);
 const [visual,setVisual]=useState<{id:string;destination:number}|null>(null);
 const [announcement,setAnnouncement]=useState("");

 function destinationAt(y:number,id:string){
  const rows=Array.from(listRef.current?.children??[]).filter((r):r is HTMLElement=>r instanceof HTMLElement&&Boolean(r.dataset.sortId)&&r.dataset.sortId!==id);
  const target=rows.findIndex(row=>{const rect=row.getBoundingClientRect();return y<rect.top+rect.height/2;});
  return target===-1?rows.length:target;
 }
 function updateDestination(){
  const d=drag.current;
  if(!d?.started)return;
  d.destination=destinationAt(d.y,d.id);
  setVisual(v=>v?.id===d.id&&v.destination===d.destination?v:{id:d.id,destination:d.destination});
 }
 function scrollFrame(){
  const d=drag.current;if(!d?.started){frame.current=null;return;}
  const dialog=listRef.current?.closest("dialog");
  if(dialog){
   const box=dialog.getBoundingClientRect(),edge=75;
   const top=box.top+edge,bottom=box.bottom-edge;
   const amount=d.y<top?-Math.min(18,Math.max(0,(top-d.y)/4)):d.y>bottom?Math.min(18,Math.max(0,(d.y-bottom)/4)):0;
   if(amount){dialog.scrollTop+=amount;updateDestination();}
  }
  frame.current=requestAnimationFrame(scrollFrame);
 }
 function start(e:ReactPointerEvent<HTMLButtonElement>,id:string,index:number){
  if(items.length<2||e.button!==0||drag.current)return;
  e.preventDefault(); e.stopPropagation();
  const handle=e.currentTarget;
  handle.setPointerCapture(e.pointerId);
  drag.current={id,pointerId:e.pointerId,initialY:e.clientY,y:e.clientY,destination:index,started:false,handle};
 }
 function move(e:ReactPointerEvent<HTMLButtonElement>){
  const d=drag.current;
  if(!d||e.pointerId!==d.pointerId)return;
  d.y=e.clientY;
  if(!d.started&&Math.abs(d.y-d.initialY)>5){
   d.started=true;
   frame.current=requestAnimationFrame(scrollFrame);
  }
  updateDestination();
 }
 function moveTo(id:string,destination:number){
  onReorder(id,destination);
  setAnnouncement(`${label}을 ${destination+1}번째로 이동했습니다.`);
 }
 function finish(e:ReactPointerEvent<HTMLButtonElement>,commit:boolean){
  const d=drag.current;
  if(!d||d.pointerId!==e.pointerId)return;
  if(commit&&d.started){d.y=e.clientY;d.destination=destinationAt(d.y,d.id);moveTo(d.id,d.destination);}
  drag.current=null;
  if(frame.current!==null)cancelAnimationFrame(frame.current);
  frame.current=null;setVisual(null);
  if(d.handle.hasPointerCapture(e.pointerId))d.handle.releasePointerCapture(e.pointerId);
 }
 useEffect(()=>()=>{if(frame.current!==null)cancelAnimationFrame(frame.current);},[]);
 const rest=visual?items.filter(item=>item.id!==visual.id):[];
 const before=visual?rest[visual.destination]?.id:null;
 const after=visual&&visual.destination===rest.length?rest[rest.length-1]?.id:null;
 return <div className={"sort-list "+className} ref={listRef}>
  {items.map((item,index)=>{
   const controls=<div className="sort-controls">
    <button type="button" className="icon-button sort-grip" title="누른 채 위아래로 이동" aria-label={`${label} ${index+1} 순서 끌어서 이동`} disabled={items.length<2} onPointerDown={e=>start(e,item.id,index)} onPointerMove={move} onPointerUp={e=>finish(e,true)} onPointerCancel={e=>finish(e,false)} onLostPointerCapture={e=>finish(e,false)}><GripVertical size={20}/></button>
    <div className="sort-stepper"><button type="button" className="icon-button sort-step" title="위로 이동" aria-label={`${label} ${index+1} 위로 이동`} disabled={index===0} onClick={()=>moveTo(item.id,index-1)}><ChevronUp size={17}/></button><button type="button" className="icon-button sort-step" title="아래로 이동" aria-label={`${label} ${index+1} 아래로 이동`} disabled={index===items.length-1} onClick={()=>moveTo(item.id,index+1)}><ChevronDown size={17}/></button></div>
   </div>;
   return <div key={item.id} data-sort-id={item.id} className={["sort-row",visual?.id===item.id?"sort-dragging":"",before===item.id?"sort-before":"",after===item.id?"sort-after":""].filter(Boolean).join(" ")}>{children(item,index,controls)}</div>;
  })}
  <span className="sr-only" aria-live="polite">{announcement}</span>
 </div>;
}
