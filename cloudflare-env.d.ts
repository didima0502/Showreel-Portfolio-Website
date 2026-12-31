declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    PORTFOLIO_OWNER_EMAIL?: string;
    BUCKET?: R2Bucket;
  }
}
