import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

// Initialize OpenAI client - Replit AI integration handles the key automatically
const openai = new OpenAI({ 
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL
});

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
`;

import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";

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
      let summary = "AI processing failed";
      let riskAnalysis = "AI processing failed";
      let recommendedUrgency = "medium"; // Default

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
                "risk_analysis": "Identification of possible risk indicators based on protocols",
                "urgency": "one of [low, medium, high, critical]"
              }
              
              Do NOT diagnose. Do NOT recommend treatments. strictly strictly purely decision support.`
            },
            {
              role: "user",
              content: `Patient Name: ${input.patientName}\nComplaint: ${input.description}`
            }
          ],
          response_format: { type: "json_object" }
        });

        const content = response.choices[0].message.content;
        if (content) {
          const result = JSON.parse(content);
          summary = result.summary;
          riskAnalysis = result.risk_analysis;
          recommendedUrgency = result.urgency;
        }
      } catch (error) {
        console.error("OpenAI API Error:", error);
      }

      const complaint = await storage.createComplaint({
        ...input,
        summary,
        riskAnalysis,
        recommendedUrgency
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
      // Check for not found in storage if needed, but storage throws? or returns undefined?
      // Assuming storage updates existing, if not found handled there or we check first.
      // Simple implementation:
      res.status(500).json({ message: "Update failed" });
    }
  });

  return httpServer;
}
