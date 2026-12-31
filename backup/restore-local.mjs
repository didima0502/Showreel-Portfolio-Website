// Restore the public portfolio snapshot to an empty, local-only Wrangler environment.
import { readFileSync, existsSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const backup = join(root, "backup");
const config = join(root, "dist", "server", "wrangler.json");
const persist = join(root, ".wrangler", "state");
const wrangler = join(root, "node_modules", "wrangler", "bin", "wrangler.js");
const envScript = join(root, "scripts", "sites-env.mjs");
const data = JSON.parse(readFileSync(join(backup, "portfolio.json"), "utf8"));
if (!existsSync(config) || !existsSync(wrangler)) {
  throw new Error("먼저 npm ci 및 npm run build를 실행하세요.");
}
const parsed = JSON.parse(readFileSync(config, "utf8"));
const bucket = parsed.r2_buckets?.find((b) => b.binding === "BUCKET")?.bucket_name;
if (!bucket || !parsed.d1_databases?.some((d) => d.binding === "DB")) {
  throw new Error("로컬 DB/R2 바인딩이 없습니다.");
}
const imagePaths = new Set([data.photo, ...data.groups.flatMap((g) => g.works.map((w) => w.image))].filter(Boolean));
const mime = { png: "image/png", jpg: "image/jpeg", webp: "image/webp", gif: "image/gif" };
const images = [...imagePaths].map((path) => {
  if (!/^\/api\/image\/[a-z0-9-]+\.(png|jpg|webp|gif)$/.test(path)) throw new Error("잘못된 이미지 경로: " + path);
  const key = basename(path);
  const file = join(backup, "images", key);
  if (!existsSync(file)) throw new Error("누락된 이미지: " + key);
  return { key, file, type: mime[key.split(".").pop()] };
});
function run(args, capture = false) {
  const result = spawnSync(process.execPath, ["--import", envScript, wrangler, ...args, "--local", "--config", config, "--persist-to", persist], {
    cwd: root, encoding: "utf8", stdio: capture ? ["ignore","pipe","inherit"] : "inherit"
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error("Wrangler 로컬 명령 실패: " + args.slice(0, 3).join(" "));
  return result.stdout;
}
run(["d1","execute","DB","--command","CREATE TABLE IF NOT EXISTS portfolio (id TEXT PRIMARY KEY NOT NULL, owner_id TEXT NOT NULL, payload TEXT NOT NULL);"]);
const existing = JSON.parse(run(["d1","execute","DB","--command","SELECT id FROM portfolio WHERE id='main';","--json"], true));
if (existing.some((query) => query.results?.length)) {
  throw new Error("기존 로컬 포트폴리오가 있어 중단합니다. 기존 데이터를 보존합니다.");
}
for (const { key, file, type } of images) {
  run(["r2","object","put",bucket+"/"+key,"--file",file,"--content-type",type]);
}
const tmp = mkdtempSync(join(tmpdir(), "didima-restore-"));
try {
  const sql = join(tmp, "seed.sql");
  const literal = (str) => "'" + str.replaceAll("'", "''") + "'";
  writeFileSync(sql, "INSERT INTO portfolio (id, owner_id, payload) VALUES ('main', 'local_seedy', "+literal(JSON.stringify(data))+");\n", "utf8");
  run(["d1","execute","DB","--file",sql]);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
console.log("Local portfolio restored:", data.groups.reduce((n,g)=>n+g.works.length,0), "works,", images.length, "images");
