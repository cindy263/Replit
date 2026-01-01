# TriageAI - Clinical Decision Support System

## Overview

TriageAI is a healthcare clinical decision support system that uses AI to standardize patient intake and triage workflows. The application enables patients to describe their symptoms in natural language, which are then analyzed by AI to generate structured summaries, risk assessments, and triage recommendations for nurses and doctors.

The system implements a three-stage workflow:
1. **Patient Intake** - Patients submit symptoms and demographic information
2. **Nurse Review** - Nurses review AI-generated analysis and assign final triage categories
3. **Doctor Review** - Physicians access finalized patient summaries

Key features include:
- AI-powered symptom analysis using OpenAI integration
- Deterministic triage rules that override AI when emergency red flags are detected
- Multi-language support (English and Pidgin)
- Operations dashboard for hospital management metrics
- Audit trail for nurse decisions

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack React Query for server state and caching
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Animations**: Framer Motion for page transitions and micro-interactions
- **Form Handling**: React Hook Form with Zod validation

The frontend follows a page-based architecture with shared components. Role-based views (Patient, Nurse, Doctor, Operations) are separate pages with distinct UIs optimized for each user type.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints defined in `shared/routes.ts` with Zod schemas for type-safe request/response handling
- **Database ORM**: Drizzle ORM with PostgreSQL
- **AI Integration**: OpenAI API via Replit AI Integrations for symptom analysis

The backend implements a storage abstraction layer (`IStorage` interface) that separates business logic from database operations.

### AI Triage System
The triage system combines AI analysis with deterministic rules:
1. AI generates symptom summaries, risk analysis, and urgency recommendations
2. Deterministic rules check for emergency red flags and override AI when necessary
3. Nurses make final decisions with full override capability

Emergency red flags (thunderclap headache, altered mental status, severe chest pain, etc.) are defined in a knowledge base and trigger automatic emergency triage.

### Data Model
Core entity is `complaints` table containing:
- Patient demographics (name, age, sex)
- Symptom data (description, parsed symptoms, duration)
- AI analysis (summary, risk flags, recommended urgency, confidence level)
- Triage results (category, reason, emergency flags)
- Nurse-captured vitals (temperature, blood pressure, heart rate, etc.)
- Medical history and workflow status

### Authentication
- Operations dashboard uses password-based authentication
- Password stored in `OPERATIONS_PASSWORD` environment variable
- Session persisted in localStorage

## External Dependencies

### Database
- **PostgreSQL** - Primary data store, configured via `DATABASE_URL` environment variable
- **Drizzle ORM** - Schema defined in `shared/schema.ts`, migrations in `./migrations`

### AI Services
- **OpenAI API** - Accessed via Replit AI Integrations
  - API key: `AI_INTEGRATIONS_OPENAI_API_KEY`
  - Base URL: `AI_INTEGRATIONS_OPENAI_BASE_URL`
- Used for symptom analysis, structured intake generation, and triage recommendations

### UI Component Libraries
- **Radix UI** - Accessible primitive components
- **shadcn/ui** - Pre-built component system (configured in `components.json`)
- **Lucide React** - Icon library

### Build Tools
- **Vite** - Frontend bundling and development server
- **esbuild** - Server-side bundling for production
- **TSX** - TypeScript execution for development

### Key NPM Packages
- `@tanstack/react-query` - Server state management
- `drizzle-orm` / `drizzle-zod` - Database ORM with Zod integration
- `react-hook-form` / `@hookform/resolvers` - Form management
- `framer-motion` - Animations
- `date-fns` - Date formatting