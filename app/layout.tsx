import type { Metadata } from "next";
import "./globals.css";
import { themeBootstrapScript } from "../lib/theme";
export const metadata: Metadata = {title: "DIDIMA | 영상 편집 포트폴리오", description: "영상 편집자 디디마의 포트폴리오", icons:{icon:"/favicon.svg"}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ko" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:themeBootstrapScript}}/></head><body>{children}</body></html>}
