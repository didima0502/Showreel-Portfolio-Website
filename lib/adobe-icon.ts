type AdobeIcon = {text:string;bg:string;fg:string;match:RegExp};
const appIcons:AdobeIcon[]=[
 {text:"Pr",bg:"#00005b",fg:"#b0aaff",match:/premiere\s*(?:pro)?|프리미어|^pr$/i},
 {text:"Ps",bg:"#001e36",fg:"#31a8ff",match:/photoshop|포토샵|^ps$/i},
 {text:"Ae",bg:"#00005b",fg:"#b0aaff",match:/after\s*effects|애프터\s*이펙트|에프터\s*이펙트|에펙|^ae$/i},
 {text:"Ai",bg:"#330000",fg:"#ff9a00",match:/illustrator|일러스트레이터|일러스트\s*레이터|^ai$/i},
 {text:"Au",bg:"#00005b",fg:"#9999ff",match:/audition|오디션|^au$/i},
 {text:"Me",bg:"#00005b",fg:"#9999ff",match:/media\s*encoder|미디어\s*인코더|^me$/i},
 {text:"LrC",bg:"#001e36",fg:"#31a8ff",match:/lightroom\s*classic|라이트룸\s*클래식|^lrc$/i},
 {text:"Lr",bg:"#001e36",fg:"#31a8ff",match:/lightroom|라이트룸|^lr$/i},
 {text:"Id",bg:"#49021f",fg:"#ff3366",match:/indesign|인디자인|^id$/i},
 {text:"An",bg:"#00005b",fg:"#9999ff",match:/animate|애니메이트|^an$/i},
 {text:"Br",bg:"#000000",fg:"#ffce52",match:/\bbridge\b|브리지|^br$/i},
 {text:"Ac",bg:"#d7272d",fg:"#fff",match:/acrobat|아크로뱃|아크로배트|^ac$/i}
];
export function adobeIconFor(program:string){
 const normalized=program.trim().replace(/^adobe\s+/i,"").replace(/^어도비\s+/,"").trim();
 return appIcons.find(icon=>icon.match.test(normalized))??null;
}
