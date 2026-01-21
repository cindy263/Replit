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
    formattedSummary?: string,
    riskAnalysis?: string, 
    recommendedUrgency?: string,
    confidenceLevel?: string,
    triageReason?: string,
    symptoms?: string[],
    riskFlags?: string[],
    triageCategory?: "routine" | "priority" | "emergency",
    emergencyFlagsDetected?: string[]
  }): Promise<Complaint>;
  updateComplaint(id: number, updates: UpdateComplaint): Promise<Complaint>;
  getOperationsStats(): Promise<{
    totalPatients: number;
    patientsByStatus: Record<string, number>;
    patientsByTriage: Record<string, number>;
    averageWaitTimeToNurse: number;
    averageWaitTimeToDcotor: number;
    emergencyCount: number;
    priorityCount: number;
    routineCount: number;
  }>;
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
    formattedSummary?: string,
    riskAnalysis?: string, 
    recommendedUrgency?: string,
    confidenceLevel?: string,
    triageReason?: string,
    symptoms?: string[],
    riskFlags?: string[],
    triageCategory?: "routine" | "priority" | "emergency",
    emergencyFlagsDetected?: string[]
  }): Promise<Complaint> {
    const [lastComplaint] = await db.select().from(complaints).orderBy(desc(complaints.queueNumber)).limit(1);
    const queueNumber = (lastComplaint?.queueNumber || 0) + 1;
    const [newComplaint] = await db.insert(complaints).values({ ...complaint, queueNumber }).returning();
    return newComplaint;
  }

  async updateComplaint(id: number, updates: UpdateComplaint): Promise<Complaint> {
    const enrichedUpdates: any = { ...updates };
    
    if (updates.status === "reviewed") {
      enrichedUpdates.nurseReviewedAt = new Date();
    }
    if (updates.status === "finalized") {
      enrichedUpdates.doctorReviewedAt = new Date();
    }

    const [updated] = await db.update(complaints)
      .set(enrichedUpdates)
      .where(eq(complaints.id, id))
      .returning();
    return updated;
  }

  async getOperationsStats() {
    const allComplaints = await db.select().from(complaints);
    
    // Count by status
    const patientsByStatus: Record<string, number> = {
      pending: 0,
      reviewed: 0,
      finalized: 0
    };
    
    // Count by triage
    const patientsByTriage: Record<string, number> = {
      routine: 0,
      priority: 0,
      emergency: 0
    };

    let totalWaitTimeToNurse = 0;
    let completedNurseReviews = 0;
    let totalWaitTimeToDcotor = 0;
    let completedDoctorReviews = 0;

    allComplaints.forEach(complaint => {
      patientsByStatus[complaint.status]++;
      patientsByTriage[complaint.triageCategory || "routine"]++;

      // Calculate wait time to nurse
      if (complaint.nurseReviewedAt && complaint.createdAt) {
        totalWaitTimeToNurse += (complaint.nurseReviewedAt.getTime() - complaint.createdAt.getTime()) / (1000 * 60);
        completedNurseReviews++;
      }

      // Calculate wait time to doctor
      if (complaint.doctorReviewedAt && complaint.nurseReviewedAt) {
        totalWaitTimeToDcotor += (complaint.doctorReviewedAt.getTime() - complaint.nurseReviewedAt.getTime()) / (1000 * 60);
        completedDoctorReviews++;
      }
    });

    return {
      totalPatients: allComplaints.length,
      patientsByStatus,
      patientsByTriage,
      averageWaitTimeToNurse: completedNurseReviews > 0 ? Math.round(totalWaitTimeToNurse / completedNurseReviews) : 0,
      averageWaitTimeToDcotor: completedDoctorReviews > 0 ? Math.round(totalWaitTimeToDcotor / completedDoctorReviews) : 0,
      emergencyCount: patientsByTriage.emergency,
      priorityCount: patientsByTriage.priority,
      routineCount: patientsByTriage.routine,
    };
  }
}

export const storage = new DatabaseStorage();
