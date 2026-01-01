import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const assetTransfers = pgTable("asset_transfers", {
  id: serial("id").primaryKey(),
  requestNumber: text("request_number").notNull().unique(), // 8-digit random unique number
  requester: text("requester").notNull(),
  handler: text("handler").notNull(),
  reason: text("reason").notNull(),
  date: timestamp("date").defaultNow().notNull(),
  assetCondition: text("asset_condition").notNull(), // bom estado, avariado, novo, inoperante
  isSigned: boolean("is_signed").default(false).notNull(),
  pdfUrl: text("pdf_url"),
});

export const equipmentItems = pgTable("equipment_items", {
  id: serial("id").primaryKey(),
  transferId: integer("transfer_id").references(() => assetTransfers.id).notNull(),
  assetNumber: text("asset_number").notNull(),
  description: text("description").notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertTransferSchema = createInsertSchema(assetTransfers).omit({ id: true, date: true });
export const insertEquipmentSchema = createInsertSchema(equipmentItems).omit({ id: true });

export type User = typeof users.$inferSelect;
export type AssetTransfer = typeof assetTransfers.$inferSelect;
export type EquipmentItem = typeof equipmentItems.$inferSelect;

export type TransferWithEquipment = AssetTransfer & {
  equipment: EquipmentItem[];
};

export const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export type LoginRequest = z.infer<typeof loginSchema>;

export const authResponseSchema = z.object({
  token: z.string(),
  user: z.object({
    id: z.number(),
    username: z.string(),
  }),
});

export type AuthResponse = z.infer<typeof authResponseSchema>;
