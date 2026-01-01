import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

// Operations password from environment variable
const OPERATIONS_PASSWORD = process.env.OPERATIONS_PASSWORD || "changeme";
import OpenAI from "openai";

// Initialize OpenAI client - Replit AI integration handles the key automatically
const openai = new OpenAI({ 
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL
});

// Emergency Red Flags Knowledge Base (RAG)
const EMERGENCY_RED_FLAGS = [
  "altered mental status",
  "difficulty breathing",
  "severe chest pain",
  "loss of consciousness",
  "severe allergic reaction",
  "uncontrolled bleeding",
  "acute stroke symptoms",
  "severe abdominal pain",
  "severe shock",
  "poisoning or overdose",
  "severe trauma",
  "thunderclap headache"
];

// Clinical protocols for context (Small-scale RAG / Context Injection)
const CLINICAL_PROTOCOLS = `
TRIAGE PROTOCOLS:

1. CHEST PAIN
   - CRITICAL: Radiating pain to left arm/jaw, sweating, history of cardiac issues.
   - HIGH: Sharp pain, worsens with breathing, no cardiac history.
   - MEDIUM: Dull ache, reproducible with palpation.
   - LOW: Fleeting discomfort, non-specific.

2. HEADACHE
   - CRITICAL: "Thunderclap" onset, visual changes, neurological deficits.
   - HIGH: Severe, fever, neck stiffness.
   - MEDIUM: History of migraines, moderate pain.
   - LOW: Mild tension, relieved by OTC meds.

3. ABDOMINAL PAIN
   - CRITICAL: Rigid abdomen, vomiting blood, unstable vitals.
   - HIGH: RLQ pain (appendicitis risk), fever.
   - MEDIUM: Generalized discomfort, nausea.
   - LOW: Mild cramping, normal appetite.

4. FEVER
   - CRITICAL: >40C, altered mental status, rash.
   - HIGH: >39C, immunocompromised.
   - MEDIUM: >38C, flu-like symptoms.
   - LOW: <38C, otherwise well.

GENERAL RULE: Any altered mental status or difficulty breathing is CRITICAL.

EMERGENCY RED FLAGS:
${EMERGENCY_RED_FLAGS.map(flag => `- ${flag}`).join('\n')}
`;

import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";

// Deterministic Triage Function
function determineTriage(
  aiUrgency: string,
  riskFlags: string[],
  symptoms: string[],
  confidenceLevel: string,
  emergencyFlagsDetected: string[]
): {
  triageCategory: "routine" | "priority" | "emergency";
  reason: string;
} {
  // Rule 1: If any Emergency Red Flag is detected → Emergency
  if (emergencyFlagsDetected.length > 0) {
    return {
      triageCategory: "emergency",
      reason: `Emergency red flags detected: ${emergencyFlagsDetected.join(", ")}`
    };
  }

  // Rule 2: If multiple Priority symptoms exist → Priority
  const prioritySymptoms = symptoms.filter(s => 
    ["severe", "acute", "high fever", "difficulty breathing", "chest pain", "abdominal pain"].some(p => s.toLowerCase().includes(p))
  );
  if (prioritySymptoms.length >= 2) {
    return {
      triageCategory: "priority",
      reason: "Multiple priority symptoms detected"
    };
  }

  // Rule 3: If symptoms are mild and long-standing → Routine
  const isMild = symptoms.every(s => !["severe", "acute", "emergency"].some(p => s.toLowerCase().includes(p)));
  const isLongStanding = riskFlags.length === 0 || aiUrgency === "low";
  if (isMild && isLongStanding) {
    return {
      triageCategory: "routine",
      reason: "Mild symptoms, long-standing complaint"
    };
  }

  // Rule 4: If confidence_level is Low → Default to Priority for safety
  if (confidenceLevel === "low") {
    return {
      triageCategory: "priority",
      reason: "Low AI confidence - escalating for nurse review"
    };
  }

  // Default based on AI urgency
  if (aiUrgency === "critical" || aiUrgency === "high") {
    return {
      triageCategory: "priority",
      reason: "AI assessment suggests priority triage"
    };
  }

  return {
    triageCategory: "routine",
    reason: "Standard triage assessment"
  };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  registerChatRoutes(app);
  registerImageRoutes(app);

  app.get(api.complaints.list.path, async (req, res) => {
    const status = req.query.status as string | undefined;
    const complaints = await storage.getComplaints(status);
    res.json(complaints);
  });

  app.get(api.complaints.get.path, async (req, res) => {
    const complaint = await storage.getComplaint(Number(req.params.id));
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    res.json(complaint);
  });

  app.post(api.complaints.create.path, async (req, res) => {
    try {
      const input = api.complaints.create.input.parse(req.body);
      
      // AI Processing
      let summary = "Unable to process";
      let formattedSummary = "Unable to process";
      let riskAnalysis = "Unable to process";
      let recommendedUrgency = "medium"; // Default
      let confidenceLevel = "medium";
      let extractedSymptoms: string[] = [];
      let extractedRiskFlags: string[] = [];
      let emergencyFlagsDetected: string[] = [];

      try {
        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content: `You are a clinical decision support AI. Your job is to analyze patient complaints and provide structured output based on the following protocols:
              ${CLINICAL_PROTOCOLS}
              
              OUTPUT FORMAT (JSON):
              {
                "summary": "Concise clinical summary of the patient's complaint",
                "formatted_summary": "A descriptive summary starting with 'Patient [Name], [Age] year old [Sex] complained of [Symptoms/Description]...'",
                "risk_analysis": "Identification of possible risk indicators based on protocols",
                "urgency": "one of [low, medium, high, critical]",
                "confidence_level": "one of [low, medium, high]",
                "symptoms": ["symptom1", "symptom2"],
                "risk_flags": ["flag1", "flag2"],
                "emergency_flags": ["flag1"] or empty array
              }`
            },
            {
              role: "user",
              content: `Patient Name: ${input.patientName}\nAge: ${input.age}\nSex: ${input.sex}\nComplaint: ${input.description}`
            }
          ],
          response_format: { type: "json_object" }
        });

        const content = response.choices[0].message.content;
        if (content) {
          const result = JSON.parse(content);
          summary = result.summary;
          formattedSummary = result.formatted_summary;
          riskAnalysis = result.risk_analysis;
          recommendedUrgency = result.urgency || "medium";
          confidenceLevel = result.confidence_level || "medium";
          extractedSymptoms = result.symptoms || [];
          extractedRiskFlags = result.risk_flags || [];
          emergencyFlagsDetected = result.emergency_flags || [];
        }
      } catch (error) {
        console.error("OpenAI API Error:", error);
      }

      // Apply Deterministic Triage Rules
      const triageDecision = determineTriage(
        recommendedUrgency,
        extractedRiskFlags,
        extractedSymptoms,
        confidenceLevel,
        emergencyFlagsDetected
      );

      const complaint = await storage.createComplaint({
        ...input,
        summary,
        formattedSummary,
        riskAnalysis,
        recommendedUrgency,
        confidenceLevel,
        symptoms: extractedSymptoms,
        riskFlags: extractedRiskFlags,
        triageCategory: triageDecision.triageCategory,
        triageReason: triageDecision.reason,
        emergencyFlagsDetected
      });
      
      res.status(201).json(complaint);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.complaints.update.path, async (req, res) => {
    try {
      const updates = api.complaints.update.input.parse(req.body);
      const updated = await storage.updateComplaint(Number(req.params.id), updates);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Update failed" });
    }
  });

  // Operations Authentication
  app.post("/api/auth/login", (req, res) => {
    const { password } = req.body;
    if (password === OPERATIONS_PASSWORD) {
      res.json({ success: true });
    } else {
      res.status(401).json({ success: false, message: "Invalid password" });
    }
  });

  // Operations Manager API
  app.get(api.operations.stats.path, async (req, res) => {
    try {
      const stats = await storage.getOperationsStats();
      res.json(stats);
    } catch (error) {
      console.error("Operations stats error:", error);
      res.status(500).json({ message: "Failed to fetch operations stats" });
    }
  });

  return httpServer;
}
