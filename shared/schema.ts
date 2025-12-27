import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const urgencyEnum = ["low", "medium", "high", "critical"] as const;
export const statusEnum = ["pending", "reviewed", "finalized"] as const;

export const complaints = pgTable("complaints", {
  id: serial("id").primaryKey(),
  patientName: text("patient_name").notNull(),
  description: text("description").notNull(), // Raw complaints
  
  // AI Analysis fields
  summary: text("summary"),
  riskAnalysis: text("risk_analysis"),
  recommendedUrgency: text("recommended_urgency", { enum: urgencyEnum }),
  
  // Nurse/Doctor Review fields
  assignedUrgency: text("assigned_urgency", { enum: urgencyEnum }),
  status: text("status", { enum: statusEnum }).default("pending").notNull(),
  nurseNotes: text("nurse_notes"),
  doctorNotes: text("doctor_notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertComplaintSchema = createInsertSchema(complaints).omit({ 
  id: true, 
  createdAt: true,
  summary: true,
  riskAnalysis: true,
  recommendedUrgency: true,
  assignedUrgency: true,
  status: true,
  nurseNotes: true,
  doctorNotes: true
});

export const updateComplaintSchema = createInsertSchema(complaints).pick({
  assignedUrgency: true,
  status: true,
  nurseNotes: true,
  doctorNotes: true,
  summary: true // Allow editing summary
}).partial();

export type Complaint = typeof complaints.$inferSelect;
export type InsertComplaint = z.infer<typeof insertComplaintSchema>;
export type UpdateComplaint = z.infer<typeof updateComplaintSchema>;

export * from "./models/chat";
