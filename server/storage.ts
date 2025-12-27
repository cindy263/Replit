import { db } from "./db";
import {
  complaints,
  type Complaint,
  type InsertComplaint,
  type UpdateComplaint
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getComplaints(status?: string): Promise<Complaint[]>;
  getComplaint(id: number): Promise<Complaint | undefined>;
  createComplaint(complaint: InsertComplaint & { 
    summary?: string, 
    riskAnalysis?: string, 
    recommendedUrgency?: string 
  }): Promise<Complaint>;
  updateComplaint(id: number, updates: UpdateComplaint): Promise<Complaint>;
}

export class DatabaseStorage implements IStorage {
  async getComplaints(status?: string): Promise<Complaint[]> {
    if (status) {
      return await db.select().from(complaints).where(eq(complaints.status, status as any)).orderBy(desc(complaints.createdAt));
    }
    return await db.select().from(complaints).orderBy(desc(complaints.createdAt));
  }

  async getComplaint(id: number): Promise<Complaint | undefined> {
    const [complaint] = await db.select().from(complaints).where(eq(complaints.id, id));
    return complaint;
  }

  async createComplaint(complaint: InsertComplaint & { 
    summary?: string, 
    riskAnalysis?: string, 
    recommendedUrgency?: string 
  }): Promise<Complaint> {
    const [newComplaint] = await db.insert(complaints).values(complaint).returning();
    return newComplaint;
  }

  async updateComplaint(id: number, updates: UpdateComplaint): Promise<Complaint> {
    const [updated] = await db.update(complaints)
      .set(updates)
      .where(eq(complaints.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
