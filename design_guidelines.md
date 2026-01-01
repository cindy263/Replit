# TriageAI - Clinical Decision Support Landing Page Design Guidelines

## Design Approach

**System-Based with Clinical Refinement**: Drawing from Carbon Design System (IBM) for enterprise healthcare applications, with influences from modern medical platforms like Epic, Cerner, and Stripe's trust-focused layouts. Prioritizing clarity, accessibility, and professional credibility while maintaining modern visual appeal.

**Core Principles**:
- Clinical precision meets modern web design
- Information hierarchy that mirrors medical decision-making
- Trust signals throughout (certifications, security, compliance)
- Generous whitespace for readability and focus
- Accessible to WCAG 2.1 AA standards minimum

## Typography

**Font Stack**: 
- Primary: Inter (via Google Fonts) - excellent legibility, professional
- Accent: System UI for data displays

**Hierarchy**:
- Hero headline: text-5xl/text-6xl, font-bold, tracking-tight
- Section headers: text-3xl/text-4xl, font-semibold
- Subsections: text-xl/text-2xl, font-medium
- Body: text-base/text-lg, font-normal, leading-relaxed
- Captions/metadata: text-sm, font-medium
- Data/stats: text-4xl, font-bold, tabular-nums

## Layout System

**Spacing Units**: Tailwind scale of 4, 6, 8, 12, 16, 20, 24 for consistent rhythm
- Section padding: py-16 md:py-24 lg:py-32
- Component spacing: gap-8 to gap-12
- Card padding: p-6 to p-8
- Container: max-w-7xl mx-auto px-4

**Grid System**: 12-column base, primarily using 2-3 column layouts for features, single column for focused content

## Component Library

**Navigation**: 
Fixed header with logo left, nav links center, dual CTAs right ("Request Demo" primary, "Sign In" secondary outline). Include trust badge ("HIPAA Compliant" or "SOC 2 Certified") in nav.

**Hero Section** (100vh):
Full-width background image with dark overlay (opacity-50). Centered content with headline, subheadline, dual CTAs (primary "Schedule Demo", secondary "Watch Overview"). Add floating trust metrics bar below fold (e.g., "50K+ Diagnoses Analyzed", "99.8% Accuracy", "24/7 Support"). Buttons with backdrop-blur-md bg-opacity backgrounds.

**Stats/Metrics Bar**:
4-column grid displaying key numbers with labels, clean sans-serif, centered alignment.

**Feature Showcase**:
Alternating 2-column layout (image-text, text-image pattern). Feature images showing dashboard screenshots or clinical workflows. Each feature includes icon, headline, description, and supporting bullet points.

**Clinical Workflow Section**:
Horizontal 3-step process with numbered badges, visual arrows between steps, showing AI integration points.

**Trust & Compliance**:
2-column grid showing certifications (HIPAA, SOC 2, FDA if applicable), security features, and integration partners with logo grid.

**Testimonials**:
2-column cards with hospital/clinician photos, quote, name, title, institution. Include institutional logos.

**Pricing/Plans** (if applicable):
3-column comparison table with feature checklist, clear tier differentiation, prominent CTA per tier.

**CTA Section**:
Full-width with subtle background, centered content: headline, subtext, demo request form (inline: name, email, institution, role dropdown, submit button) OR single prominent button to dedicated demo page.

**Footer**:
4-column layout - Product links, Resources, Company, Legal/Compliance. Include contact info, social proof statement, certification badges, newsletter signup.

## Images

**Hero Image**: Clinical setting showing healthcare provider using tablet/computer with modern interface visible. Professional, clean, well-lit environment. Image should convey trust and technology integration. Full-width, min-height viewport.

**Feature Screenshots**: 4-6 high-fidelity dashboard mockups showing:
- Patient triage interface with risk scoring
- Clinical decision pathways visualization  
- Alert/notification system
- Analytics dashboard with charts/metrics
- Integration with EHR systems
- Mobile responsive views

**Team/Clinical Photos**: 2-3 authentic images of healthcare professionals in modern clinical settings, diverse representation.

**Integration Logos**: Partner healthcare systems, EHR platforms (Epic, Cerner, etc.), certification bodies.

## Page Structure (7 sections)

1. **Hero** - Full viewport with image, headline, CTAs
2. **Trust Bar** - Metrics and credibility indicators
3. **Problem/Solution** - 2-column explaining clinical challenge and TriageAI's approach
4. **Feature Deep-Dive** - 4-6 alternating image-text sections
5. **Clinical Workflow** - Process visualization
6. **Social Proof** - Testimonials + certifications grid
7. **Demo CTA** - Conversion-focused section with form/button
8. **Footer** - Comprehensive navigation and compliance info

**Accessibility Mandates**: All interactive elements meet 44x44px touch targets, form labels always visible, sufficient contrast ratios, semantic HTML structure, keyboard navigation support, screen reader optimization.