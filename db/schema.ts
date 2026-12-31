import { sqliteTable, text } from "drizzle-orm/sqlite-core";
export const portfolio = sqliteTable("portfolio", {
  id: text("id").primaryKey(),
  ownerId: text("owner_id").notNull(),
  payload: text("payload").notNull()
});
