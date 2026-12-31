"use client";
import { useEffect, useRef, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { resolveTheme, THEME_KEY, type Theme } from "../lib/theme";

export function ThemeToggle(){
 const [theme,setTheme]=useState<Theme>("light");
 const preference=useRef<Theme|null>(null);
 function apply(next:Theme){
  document.documentElement.dataset.theme=next;
  setTheme(next);
 }
 useEffect(()=>{
  const media=window.matchMedia("(prefers-color-scheme: dark)");
  let saved:unknown;
  try{saved=localStorage.getItem(THEME_KEY)}catch{}
  preference.current=saved==="light"||saved==="dark"?saved:null;
  apply(resolveTheme(preference.current,media.matches));
  const syncSystem=()=>{if(!preference.current)apply(resolveTheme(null,media.matches))};
  const syncStorage=(event:StorageEvent)=>{
   if(event.key!==THEME_KEY&&event.key!==null)return;
   preference.current=event.newValue==="light"||event.newValue==="dark"?event.newValue:null;
   apply(resolveTheme(preference.current,media.matches));
  };
  media.addEventListener("change",syncSystem);
  window.addEventListener("storage",syncStorage);
  return ()=>{
   media.removeEventListener("change",syncSystem);
   window.removeEventListener("storage",syncStorage);
  };
 },[]);
 function toggle(){
  const next=document.documentElement.dataset.theme==="dark"?"light":"dark";
  preference.current=next;
  apply(next);
  try{localStorage.setItem(THEME_KEY,next)}catch{}
 }
 return <button type="button" className="theme-toggle" aria-label="다크 모드" aria-pressed={theme==="dark"} title={theme==="dark"?"라이트 모드로 전환":"다크 모드로 전환"} onClick={toggle}>
  {theme==="dark"?<Sun aria-hidden="true" size={20}/>:<Moon aria-hidden="true" size={20}/>}
 </button>
}
