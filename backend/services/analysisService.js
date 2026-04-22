import { callClaude } from './llmService.js';
import { retrieveRelevantChunks } from './ragService.js';

const COMPLIANCE_MAP = {
  Healthcare: [
    { regulation: 'HIPAA', severity: 'High', relevance: 'All patient data handling, storage, and AI inference must comply with HIPAA Privacy and Security Rules.', recommendation: 'Implement BAAs with all AI vendors, ensure PHI never leaves your infrastructure, enable audit logging.' },
    { regulation: 'HITECH Act', severity: 'High', relevance: 'Breach notification requirements and enhanced HIPAA enforcement apply to AI systems handling ePHI.', recommendation: 'Establish incident response procedures with <60-day notification windows.' },
    { regulation: 'FDA 21 CFR Part 11', severity: 'Medium', relevance: 'AI-generated clinical decision support may require validation documentation.', recommendation: 'Maintain audit trails and software validation records for any AI in regulated clinical workflows.' },
    { regulation: 'HL7 FHIR R4', severity: 'Low', relevance: 'Interoperability standard for health data exchange; AI integrations should support FHIR APIs.', recommendation: 'Design AI data pipelines to consume and produce FHIR-compliant resources.' },
  ],
  FinTech: [
    { regulation: 'PCI-DSS v4.0', severity: 'High', relevance: 'Any AI system touching payment card data must meet PCI-DSS requirements including encryption and access controls.', recommendation: 'Scope AI systems to minimize cardholder data environment contact. Annual QSA assessment required.' },
    { regulation: 'SOX Section 404', severity: 'High', relevance: 'AI-assisted financial reporting and controls must be auditable. Model decisions affecting financial statements require documentation.', recommendation: 'Maintain model documentation, change logs, and control attestation records.' },
    { regulation: 'GDPR / CCPA', severity: 'High', relevance: 'AI profiling of customers triggers right-to-explanation requirements under GDPR Article 22.', recommendation: 'Implement explainability mechanisms and data subject request workflows for all customer-facing AI.' },
    { regulation: 'SR 11-7 (Model Risk)', severity: 'High', relevance: 'Federal Reserve guidance on model risk management applies to AI/ML models used in credit, fraud, and trading decisions.', recommendation: 'Establish model governance framework with validation, monitoring, and retirement procedures.' },
  ],
  Manufacturing: [
    { regulation: 'ISO 9001:2015', severity: 'High', relevance: 'Quality management system requirements apply to AI-assisted production and inspection processes.', recommendation: 'Document AI control processes within QMS framework; include in internal audit scope.' },
    { regulation: 'OSHA Standards', severity: 'High', relevance: 'AI in safety-critical production environments must not introduce new hazards or disable safety interlocks.', recommendation: 'Conduct HAZOP analysis for AI-controlled processes; maintain manual override capabilities.' },
    { regulation: 'ISO 14001', severity: 'Medium', relevance: 'Environmental management requirements for AI-optimized production processes.', recommendation: 'Include AI-driven process changes in environmental impact assessments.' },
  ],
  Retail: [
    { regulation: 'GDPR / CCPA', severity: 'High', relevance: 'Customer behavior profiling, recommendation engines, and personalization require consent management.', recommendation: 'Implement consent management platform; honor opt-out signals in AI personalization systems.' },
    { regulation: 'PCI-DSS', severity: 'High', relevance: 'AI fraud detection systems that process transaction data must be scoped appropriately.', recommendation: 'Tokenize card data before feeding to AI models; ensure vendor compliance.' },
    { regulation: 'FTC Act Section 5', severity: 'Medium', relevance: 'AI-driven pricing and promotions must not constitute deceptive practices.', recommendation: 'Audit AI pricing models for discriminatory or deceptive outcomes.' },
  ],
  Logistics: [
    { regulation: 'FMCSA Regulations', severity: 'High', relevance: 'AI route optimization and driver scheduling must comply with Hours of Service rules.', recommendation: 'Validate AI scheduling outputs against HOS regulations before dispatch.' },
    { regulation: 'DOT/PHMSA', severity: 'Medium', relevance: 'AI systems managing hazardous materials routing must incorporate regulatory constraints.', recommendation: 'Embed PHMSA routing restrictions as hard constraints in optimization models.' },
    { regulation: 'GDPR', severity: 'Medium', relevance: 'GPS tracking and driver behavior monitoring involves personal data processing.', recommendation: 'Implement data minimization and retention limits for driver tracking data.' },
  ],
  EdTech: [
    { regulation: 'FERPA', severity: 'High', relevance: 'Student educational records used in AI personalization require appropriate consent and access controls.', recommendation: 'Establish data governance for student records; limit AI vendor access to anonymized data.' },
    { regulation: 'COPPA', severity: 'High', relevance: 'AI systems collecting data from users under 13 require parental consent.', recommendation: 'Implement age verification and parental consent workflows; disable behavioral tracking for minors.' },
    { regulation: 'ADA / Section 508', severity: 'Medium', relevance: 'AI-generated content and interfaces must meet accessibility standards.', recommendation: 'Audit AI-generated content for WCAG 2.1 AA compliance; include accessibility in AI output requirements.' },
  ],
  'HR & Talent': [
    { regulation: 'EEOC / Title VII', severity: 'High', relevance: 'AI in hiring, promotion, and performance management must not create disparate impact on protected classes.', recommendation: 'Conduct regular adverse impact analyses on all AI-assisted HR decisions; document bias testing.' },
    { regulation: 'Illinois AEIA', severity: 'High', relevance: 'Illinois and similar state laws require disclosure and consent for AI in hiring video interviews.', recommendation: 'Audit compliance with all state AI hiring laws; implement consent workflows and data destruction policies.' },
    { regulation: 'GDPR / CCPA', severity: 'High', relevance: 'Employee personal data processed by AI systems requires a legal basis and retention limits.', recommendation: 'Establish data processing agreements with HR AI vendors; implement employee data rights workflows.' },
  ],
  Legal: [
    { regulation: 'Bar Ethics Rules (ABA Model)', severity: 'High', relevance: 'Attorneys using AI for legal research, drafting, and advice have competence and confidentiality obligations.', recommendation: 'Establish AI usage policy; require attorney review of all AI outputs; avoid sharing client confidential data with third-party AI.' },
    { regulation: 'GDPR', severity: 'High', relevance: 'eDiscovery and document review involving EU personal data requires GDPR-compliant processing.', recommendation: 'Use privacy-preserving processing techniques; establish Standard Contractual Clauses with AI vendors.' },
    { regulation: 'eDiscovery (FRCP)', severity: 'Medium', relevance: 'Technology-Assisted Review (TAR) using AI must be defensible in litigation.', recommendation: 'Document TAR methodology and quality control procedures; be prepared to disclose to opposing counsel.' },
  ],
  'Real Estate': [
    { regulation: 'Fair Housing Act', severity: 'High', relevance: 'AI-driven property recommendations and tenant screening must not discriminate on protected characteristics.', recommendation: 'Conduct disparate impact testing on all AI screening and recommendation models.' },
    { regulation: 'RESPA', severity: 'High', relevance: 'AI referral and kickback detection must not create or obscure RESPA violations.', recommendation: 'Audit AI-assisted referral workflows for compliance with Section 8 anti-kickback provisions.' },
    { regulation: 'SEC Regulations (REITs)', severity: 'Medium', relevance: 'AI-generated financial forecasts in investor reporting require appropriate disclaimers and audit trails.', recommendation: 'Implement governance controls for AI in investor communications; consult securities counsel.' },
  ],
  'SaaS/Tech': [
    { regulation: 'GDPR / CCPA', severity: 'High', relevance: 'AI processing of user data requires lawful basis, transparency, and data subject rights implementation.', recommendation: 'Implement privacy-by-design in AI features; conduct DPIAs for high-risk AI processing activities.' },
    { regulation: 'SOC 2 Type II', severity: 'High', relevance: 'AI systems handling customer data must meet trust service criteria for security, availability, and confidentiality.', recommendation: 'Include AI systems in SOC 2 scope; implement continuous monitoring and evidence collection.' },
    { regulation: 'EU AI Act', severity: 'High', relevance: 'High-risk AI systems require conformity assessments; general-purpose AI models have transparency obligations.', recommendation: 'Classify AI features by risk level; implement required documentation and human oversight mechanisms.' },
    { regulation: 'ISO 27001', severity: 'Medium', relevance: 'Information security management for AI training data and model artifacts.', recommendation: 'Extend ISMS controls to AI development lifecycle; classify model weights as sensitive assets.' },
  ],
};

export async function generateDiagnostic(sessionId, { industry, department, subDepartment, strategicGoal, painPoints }) {
  const searchQuery = `${strategicGoal} ${painPoints} ${industry} ${department}`;
  const chunks = await retrieveRelevantChunks(sessionId, searchQuery, 12);

  const sopContext = chunks.length > 0
    ? chunks.map((c, i) => `[Source: ${c.metadata.filename}, Chunk ${c.metadata.chunkIndex}]\n${c.document}`).join('\n\n---\n\n')
    : 'No SOP documents uploaded. Recommendations will be based on industry best practices.';

  const systemPrompt = `You are StratosAI, an elite enterprise AI diagnostic system built to analyze business operations and generate precise, actionable AI transformation roadmaps. You have deep expertise in ${industry} operations, AI/ML architecture, and enterprise change management.

Your output must be grounded in the provided SOP documentation when available, and every recommendation must be specific, measurable, and tied to the business context provided.`;

  const stage1Prompt = `BUSINESS CONTEXT:
- Industry: ${industry}
- Department: ${department}
- Sub-Department: ${subDepartment || 'General'}
- Strategic Goal: ${strategicGoal}
- Current Pain Points: ${painPoints}

RETRIEVED SOP DOCUMENTATION (${chunks.length} sections from uploaded documents):
${sopContext}

Generate a comprehensive AI diagnostic report as a JSON object with EXACTLY this structure:

{
  "executiveSummary": "A precise 3-sentence executive summary: (1) what was analyzed and the business context, (2) the primary AI opportunity identified, (3) the expected transformation outcome",

  "useCases": [
    {
      "name": "Specific use case name (not generic)",
      "priority": "Quick Win",
      "problemSolved": "Specific pain point from their stated list that this addresses",
      "sopReference": { "filename": "${chunks[0]?.metadata?.filename || 'N/A'}", "section": "Relevant section description", "chunkIndex": 0 },
      "effort": "Low",
      "roiSignal": "Specific, quantified ROI signal (e.g., '40% reduction in manual review time')",
      "description": "2-3 sentence detailed description of how this AI capability works and integrates"
    }
  ],

  "architectureOverview": {
    "ascii": "Multi-line ASCII diagram showing: Data Sources → Ingestion Layer → Vector DB → LLM Layer → Output Layer. Use box-drawing characters and arrows (→, ←, ↓). Make it detailed and specific to ${industry}.",
    "description": "2-sentence description of the architecture's key design decisions"
  },

  "modelStack": [
    { "component": "LLM", "recommendation": "Claude Sonnet 4.6", "rationale": "Industry-specific reason why this model is optimal for ${industry} ${department} use cases" },
    { "component": "Embeddings", "recommendation": "text-embedding-ada-002", "rationale": "Specific reason for this embedding model" },
    { "component": "Vector DB", "recommendation": "ChromaDB (local) / Pinecone (scale)", "rationale": "Architecture rationale" },
    { "component": "Orchestration", "recommendation": "LangChain.js", "rationale": "Why LangChain for this use case" },
    { "component": "Document Processing", "recommendation": "Unstructured.io + pdf-parse", "rationale": "Specific to document types in ${industry}" },
    { "component": "Integration Layer", "recommendation": "Industry-specific system (e.g., EHR / ERP / CRM)", "rationale": "Specific to ${industry} ${department}" }
  ],

  "roadmap": {
    "phase1": {
      "title": "Foundation & Quick Wins",
      "duration": "Days 1–30",
      "focus": "One-sentence phase focus",
      "items": ["Specific deliverable 1", "Specific deliverable 2", "Specific deliverable 3", "Specific deliverable 4"]
    },
    "phase2": {
      "title": "Automation & Integration",
      "duration": "Days 31–60",
      "focus": "One-sentence phase focus",
      "items": ["Specific deliverable 1", "Specific deliverable 2", "Specific deliverable 3", "Specific deliverable 4"]
    },
    "phase3": {
      "title": "Scale & Optimize",
      "duration": "Days 61–90",
      "focus": "One-sentence phase focus",
      "items": ["Specific deliverable 1", "Specific deliverable 2", "Specific deliverable 3", "Specific deliverable 4"]
    }
  }
}

REQUIREMENTS:
- Generate exactly 6 use cases: 2 Quick Wins, 3 Strategic, 1 Transformational
- Every use case MUST be specific to ${industry} ${department}, not generic
- If SOP documents were provided, EVERY use case must cite the specific source filename and section
- ROI signals must be quantified (%, time, $ where possible)
- The ASCII diagram must be detailed and specific to ${industry} data flows
- The model stack rationale must reference ${industry}-specific requirements
- Return ONLY valid JSON`;

  const report = await callClaude({
    system: systemPrompt,
    prompt: stage1Prompt,
    maxTokens: 8000,
    jsonMode: true,
  });

  // Attach compliance flags from static map + any industry-specific from Claude
  const baseCompliance = COMPLIANCE_MAP[industry] || COMPLIANCE_MAP['SaaS/Tech'];
  report.complianceFlags = baseCompliance;

  // Ensure use cases have proper sopReference when no docs uploaded
  if (chunks.length === 0) {
    report.useCases = report.useCases?.map(uc => ({
      ...uc,
      sopReference: { filename: 'No documents uploaded', section: 'Recommendation based on industry best practices', chunkIndex: -1 },
    }));
  }

  return { report, retrievedChunks: chunks.length };
}
