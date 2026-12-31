import type { Portfolio } from "./portfolio";
export type DeleteTarget={groupId:string;workId?:string};
export function deleteWorkOrGroup(draft:Portfolio,target:DeleteTarget):Portfolio{
 if(target.workId===undefined)return {...draft,groups:draft.groups.filter(g=>g.id!==target.groupId)};
 return {...draft,groups:draft.groups.map(g=>g.id===target.groupId?{...g,works:g.works.filter(w=>w.id!==target.workId)}:g)};
}
