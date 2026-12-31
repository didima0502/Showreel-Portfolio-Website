export type Theme = "light" | "dark";
export const THEME_KEY = "didima-portfolio-theme";
export function resolveTheme(saved:unknown, prefersDark:boolean):Theme {
 return saved==="light"||saved==="dark"?saved:prefersDark?"dark":"light";
}
export const themeBootstrapScript = `(()=>{let saved;try{saved=localStorage.getItem(${JSON.stringify(THEME_KEY)})}catch{}document.documentElement.dataset.theme=saved==="light"||saved==="dark"?saved:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"})()`;
