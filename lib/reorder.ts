export function reorderById<T extends {id:string}>(items:readonly T[], id:string, destination:number):T[] {
 const from=items.findIndex(item=>item.id===id);
 if(from<0)return [...items];
 const to=Math.max(0,Math.min(items.length-1,Math.trunc(destination)));
 if(from===to)return [...items];
 const next=[...items];
 const [item]=next.splice(from,1);
 next.splice(to,0,item);
 return next;
}
