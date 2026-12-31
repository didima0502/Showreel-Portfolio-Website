import { env } from "cloudflare:workers";
import type { ChatGPTUser } from "../app/chatgpt-auth";
export function isOwner(user:ChatGPTUser|null){
 return Boolean(user && env.PORTFOLIO_OWNER_EMAIL && user.email.trim().toLowerCase()===env.PORTFOLIO_OWNER_EMAIL.trim().toLowerCase());
}
