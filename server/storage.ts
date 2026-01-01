import { type User, type InsertUser, users, assetTransfers, equipmentItems, type AssetTransfer, type EquipmentItem, type TransferWithEquipment } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getTransfers(): Promise<TransferWithEquipment[]>;
  createTransfer(transfer: any, items: any[]): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getTransfers(): Promise<TransferWithEquipment[]> {
    const transfers = await db.select().from(assetTransfers);
    const result: TransferWithEquipment[] = [];
    
    for (const t of transfers) {
      const items = await db.select().from(equipmentItems).where(eq(equipmentItems.transferId, t.id));
      result.push({ ...t, equipment: items });
    }
    
    return result;
  }

  async createTransfer(transfer: any, items: any[]): Promise<void> {
    const [newTransfer] = await db.insert(assetTransfers).values(transfer).returning();
    for (const item of items) {
      await db.insert(equipmentItems).values({ ...item, transferId: newTransfer.id });
    }
  }
}

export const storage = new DatabaseStorage();
