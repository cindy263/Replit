import { pgTable, text, serial, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const urgencyEnum = ["low", "medium", "high", "critical"] as const;
export const statusEnum = ["pending", "reviewed", "finalized"] as const;
export const triageCategoryEnum = ["routine", "priority", "emergency"] as const;
export const confidenceLevelEnum = ["low", "medium", "high"] as const;

export const complaints = pgTable("complaints", {
  id: serial("id").primaryKey(),
  patientName: text("patient_name").notNull(),
  description: text("description").notNull(), // Raw complaints
  
  // Required Health Information
  age: integer("age").notNull(), // Patient age in years
  sex: text("sex", { enum: ["male", "female", "prefer_not_to_say"] }).notNull(), // Patient sex/gender
  
  // Optional Administrative Information
  hospitalFolderNumber: text("hospital_folder_number"),
  healthInsuranceProvider: text("health_insurance_provider"),
  healthInsuranceNumber: text("health_insurance_number"),
  
  // Structured Intake Fields
  chiefComplaint: text("chief_complaint"),
  symptoms: jsonb("symptoms").default([]), // Array of symptoms
  symptomDuration: text("symptom_duration"), // e.g., "2 hours", "3 days"
  riskFlags: jsonb("risk_flags").default([]), // Array of detected risk flags
  
  // AI Analysis fields
  summary: text("summary"),
  riskAnalysis: text("risk_analysis"),
  recommendedUrgency: text("recommended_urgency", { enum: urgencyEnum }),
  confidenceLevel: text("confidence_level", { enum: confidenceLevelEnum }),
  
  // Deterministic Triage Output
  triageCategory: text("triage_category", { enum: triageCategoryEnum }),
  queueNumber: integer("queue_number"),
  triageReason: text("triage_reason"),
  emergencyFlagsDetected: jsonb("emergency_flags_detected").default([]), // Array of matched emergency flags
  formattedSummary: text("formatted_summary"), // E.G. Patient John Isaac, 35 year old male complained of...
  
  // Nurse-Captured Vitals (optional)
  temperature: text("temperature"), // in Celsius
  weight: text("weight"), // in kg
  height: text("height"), // in cm
  bloodPressureSystolic: integer("blood_pressure_systolic"), // mmHg
  bloodPressureDiastolic: integer("blood_pressure_diastolic"), // mmHg
  heartRate: integer("heart_rate"), // bpm
  respiratoryRate: integer("respiratory_rate"), // breaths/min
  oxygenSaturation: integer("oxygen_saturation"), // percentage (0-100)
  
  // Medical History (optional)
  medicalHistory: text("medical_history"), // free text or structured data
  
  // Nurse/Doctor Review fields
  assignedUrgency: text("assigned_urgency", { enum: urgencyEnum }),
  status: text("status", { enum: statusEnum }).default("pending").notNull(),
  nurseNotes: text("nurse_notes"),
  nurseOverride: boolean("nurse_override").default(false),
  doctorNotes: text("doctor_notes"),
  
  // Flow tracking timestamps
  createdAt: timestamp("created_at").defaultNow(),
  nurseReviewedAt: timestamp("nurse_reviewed_at"),
  doctorReviewedAt: timestamp("doctor_reviewed_at"),
});

export const insertComplaintSchema = createInsertSchema(complaints).omit({ 
  id: true, 
  createdAt: true,
  summary: true,
  riskAnalysis: true,
  recommendedUrgency: true,
  confidenceLevel: true,
  triageCategory: true,
  emergencyFlagsDetected: true,
  assignedUrgency: true,
  status: true,
  nurseNotes: true,
  nurseOverride: true,
  doctorNotes: true,
  chiefComplaint: true,
  symptoms: true,
  symptomDuration: true,
  riskFlags: true,
  nurseReviewedAt: true,
  doctorReviewedAt: true
}).extend({
  age: z.coerce.number().int().min(1).max(150)
});

export const updateComplaintSchema = createInsertSchema(complaints).pick({
  assignedUrgency: true,
  status: true,
  nurseNotes: true,
  nurseOverride: true,
  doctorNotes: true,
  summary: true,
  triageCategory: true,
  temperature: true,
  weight: true,
  height: true,
  bloodPressureSystolic: true,
  bloodPressureDiastolic: true,
  heartRate: true,
  respiratoryRate: true,
  oxygenSaturation: true,
  medicalHistory: true,
  queueNumber: true
}).partial();

export type Complaint = typeof complaints.$inferSelect;
export type InsertComplaint = z.infer<typeof insertComplaintSchema>;
export type UpdateComplaint = z.infer<typeof updateComplaintSchema>;

// Operations Statistics Type
export type OperationsStats = {
  totalPatients: number;
  patientsByStatus: Record<string, number>;
  patientsByTriage: Record<string, number>;
  averageWaitTimeToNurse: number; // minutes
  averageWaitTimeToDcotor: number; // minutes
  emergencyCount: number;
  priorityCount: number;
  routineCount: number;
};

export * from "./models/chat";
