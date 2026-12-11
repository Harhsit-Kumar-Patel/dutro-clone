/** The Prompts page: AI wording per flow, with the fields each prompt uses (structure from the live product). */

export interface PromptField { key: string; label: string; note: string; uses: [string, string][] }
export interface PromptDef { id: string; title: string; sub: string; fields: PromptField[] }
export interface PromptFlow { id: string; label: string; intro: string[]; requests: { title: string; body: string }[]; outro: string; prompts: PromptDef[] }

const GEMINI_REQ = (sys: string, user: string, extra = '') => `{
  "model": "<model resolved from the runtime profile>",
  "messages": [
    { "role": "system", "content": "<${sys}>" },
    { "role": "user", "content": "<${user}>${extra}" }
  ],
  "max_tokens": "<max tokens resolved from the runtime profile>",
  "temperature": "<temperature resolved from the runtime profile>"
}`;

export const PROMPT_FLOWS: PromptFlow[] = [
  {
    id: 'mapping',
    label: 'Control Mapping',
    intro: [
      '1. Jev — First, Jev decides whether each privacy control applies to this business process. It reads the business-process State and one Question for each control. Jev returns a probability from 0% to 100%; by default, controls at or above 50% continue.',
      '2. Gemini — Next, Gemini receives only the controls Jev kept. It uses the System instructions and User business context to write one short "Why mapped" explanation for each control. Gemini does not decide applicability or change the confidence.',
      'Result — The final control list contains the applicable controls, their confidence, and Gemini’s explanation. Regulation names and legal references are added from the company’s framework data.',
    ],
    requests: [
      { title: 'Jev Decisions API request', body: `{\n  "model": "typesafe/jev-1.13",\n  "state": "<filled State text from the Jev prompt>",\n  "questions": {\n    "control-uuid-123": { "type": "noul", "instructions": "<filled Question text for this control>" }\n  }\n}` },
      { title: 'Gemini OpenRouter request', body: GEMINI_REQ('full Gemini System field', 'full Gemini User field', '\\n\\nControls judged applicable:\\n\\nid: control-uuid-123\\ncontrol number: 1.1.1\\nconfidence: 0.82') },
    ],
    outro: 'This is the request sent to the chat model provider. The model and generation settings come from the runtime profile.',
    prompts: [
      {
        id: 'jev', title: 'Jev', sub: 'Decides which controls apply.',
        fields: [
          { key: 'question', label: 'Question', note: 'Asked once per control. That control’s fields are filled in at run time.', uses: [['{{CONTROL_NUMBER}}', 'ties the answer to the exact PCF row'], ['{{CATEGORY}}', 'identifies the control’s privacy domain'], ['{{SUB_CATEGORY}}', 'adds the specific control area'], ['{{BUSINESS_REQUIREMENT}}', 'states the outcome the company must meet'], ['{{LAW_MAPPINGS}}', 'provides the legal citations linked to the control']] },
          { key: 'state', label: 'State', note: 'Sent once. This is the business process Jev judges against.', uses: [['{{BUSINESS_PROCESS_NAME}}', 'identifies the activity being evaluated'], ['{{DEPARTMENT_NAME}}', 'keeps the judgment scoped to the owning department'], ['{{ROPA_PROFILE}}', 'supplies the processing details and evidence Jev evaluates']] },
        ],
      },
      {
        id: 'gemini', title: 'Gemini', sub: 'Writes the Why mapped sentence for the controls Jev kept.',
        fields: [
          { key: 'system', label: 'System', note: 'Instructions for that sentence. Jev does not read this.', uses: [['{{LAW_KEYS_LIST}}', 'sets the regulatory context for the rationale'], ['{{BP_NAME}}', 'identifies the business process being mapped'], ['{{DEPARTMENT_NAME}}', 'keeps the rationale within the owning department']] },
          { key: 'user', label: 'User', note: 'The business process profile sent with those controls.', uses: [['{{BP_NAME}}', 'identifies the business process being mapped'], ['{{DEPARTMENT_NAME}}', 'keeps the rationale within the owning department'], ['{{BP_PROFILE}}', 'provides the ROPA details and evidence used for the rationale']] },
        ],
      },
    ],
  },
  {
    id: 'gap',
    label: 'Gap Analysis',
    intro: ['Gap Analysis uses one AI assessment for the selected business process. The System field explains how to assess compliance. The User field supplies the ROPA record, relevant controls, and supporting evidence. The model compares them, identifies missing or weak safeguards, and returns the compliance gaps shown in the workspace.'],
    requests: [{ title: 'Gap Assessment OpenRouter request', body: GEMINI_REQ('full Gap Analysis System field', 'full Gap Analysis User field: ROPA record, controls, and evidence') }],
    outro: 'Gap Analysis uses the System and User fields as separate chat messages. The model and generation settings are resolved from the runtime profile.',
    prompts: [
      {
        id: 'gap', title: 'Gap analysis', sub: 'Finds compliance gaps for one business process.',
        fields: [
          { key: 'system', label: 'System', note: 'Instructions and company context.', uses: [['{{COMPANY_NAME}}', 'anchors findings to the correct organization'], ['{{COMPANY_INDUSTRY}}', 'provides sector context for the assessment'], ['{{COMPANY_HQ}}', 'identifies the organization’s primary jurisdiction context'], ['{{DEPARTMENT_NAME}}', 'scopes findings to the responsible department'], ['{{BP_NAME}}', 'identifies the processing activity under review'], ['{{BP_ID}}', 'links findings to the stored business-process record'], ['{{APPLICABLE_LAWS}}', 'defines the regulations used to assess the activity'], ['{{EVIDENCE}}', 'uploaded files with the retrieved text nested on each file']] },
          { key: 'user', label: 'User', note: 'The ROPA record, tagged controls, and evidence for this run.', uses: [['{{ROPA_JSON}}', 'contains the structured processing details being assessed'], ['{{DEPARTMENT_CONTROLS_JSON}}', 'provides the controls relevant to this department'], ['{{EVIDENCE}}', 'uploaded files with the retrieved text nested on each file'], ['{{GRAPH}}', 'facts extracted from the uploaded files: source, relation, target, and fileName']] },
        ],
      },
    ],
  },
  {
    id: 'org',
    label: 'Org-Wide Gap Assessment',
    intro: ['Org-Wide Gap Assessment runs a top-down, surface-level compliance analysis across all 4 assessment phases. The System template defines the fixed framework of domains, controls, and compliance rules. {{COMPANY_NAME}} is injected. The User skeleton holds the formatted answers and uploaded evidence across Core Governance, Technical TOMs, Advanced Processing, and Sector Track. {{QUESTIONNAIRE_RESPONSES}} is injected at run time.'],
    requests: [{ title: 'Org-Wide Gap Assessment OpenRouter request', body: `{\n  "model": "google/gemini-3.8-flash",\n  "messages": [\n    { "role": "system", "content": "<full Org-Wide Assessment System field: fixed domains & controls criteria>" },\n    { "role": "user", "content": "<full Org-Wide Assessment User field: questionnaire responses & evidence across 4 phases>" }\n  ],\n  "max_tokens": 40000,\n  "temperature": 0.1\n}` }],
    outro: 'The model evaluates evidence against each control and returns structured compliance findings tagged with Partially Compliant or Non-Compliant.',
    prompts: [
      {
        id: 'org', title: 'Org-Wide Gap Assessment', sub: 'Evaluates organization-wide compliance across all 4 questionnaire phases and evidence.',
        fields: [
          { key: 'system', label: 'System', note: 'Fixed assessment criteria, framework domains, controls, and compliance rules. {{COMPANY_NAME}} is replaced at run time.', uses: [['{{COMPANY_NAME}}', 'anchors findings to the organization being assessed']] },
          { key: 'user', label: 'User', note: 'Questionnaire responses and evidence documents supplied. {{QUESTIONNAIRE_RESPONSES}} is injected at run time.', uses: [['{{QUESTIONNAIRE_RESPONSES}}', 'contains responses and evidence across all 4 questionnaire phases']] },
        ],
      },
    ],
  },
  {
    id: 'mom',
    label: 'Minutes of Meeting',
    intro: ['Minutes of Meeting uses one AI call for the transcript. The System field explains how to write the minutes and the JSON shape to return. The User field is the transcript plus an optional attendee hint. {{TRANSCRIPT}} and {{ATTENDEES}} are replaced when the job is queued. The model returns the structured minutes used to build the Word document.'],
    requests: [{ title: 'Minutes of Meeting request', body: `{\n  "model": "<model resolved from the runtime profile>",\n  "messages": [\n    { "role": "system", "content": "<full Minutes of Meeting System field>" },\n    { "role": "user", "content": "<full Minutes of Meeting User field: attendee hint and transcript>" }\n  ]\n}` }],
    outro: 'The System and User fields are sent as separate messages. A meeting already queued keeps the wording it was enqueued with.',
    prompts: [
      {
        id: 'mom', title: 'Minutes of Meeting', sub: 'Turns a meeting transcript into structured minutes.',
        fields: [
          { key: 'system', label: 'System', note: 'Instructions and the JSON shape. Sent unchanged.', uses: [['{{ATTENDEES}}', 'user-provided attendee list (seed/hint); filled at enqueue']] },
          { key: 'user', label: 'User', note: 'The transcript and optional attendee hint. {{TRANSCRIPT}} and {{ATTENDEES}} are filled when the job is queued.', uses: [['{{TRANSCRIPT}}', 'the meeting transcript converted into minutes'], ['{{ATTENDEES}}', 'user-provided attendee list (seed/hint); filled at enqueue']] },
        ],
      },
    ],
  },
];

/** Shipped default wording (written for the prototype). */
export const DEFAULT_WORDING: Record<string, Record<string, string>> = {
  jev: {
    question: 'Does control {{CONTROL_NUMBER}} ({{CATEGORY}} › {{SUB_CATEGORY}}) apply to this business process?\nRequirement: {{BUSINESS_REQUIREMENT}}\nLinked law: {{LAW_MAPPINGS}}\nAnswer with the probability that the control applies.',
    state: 'Business process: {{BUSINESS_PROCESS_NAME}}\nDepartment: {{DEPARTMENT_NAME}}\nProcessing details and evidence:\n{{ROPA_PROFILE}}',
  },
  gemini: {
    system: 'You are a privacy compliance analyst. For each control below, write one sentence (max 30 words) explaining why it applies to {{BP_NAME}} in {{DEPARTMENT_NAME}}, citing the relevant obligation from {{LAW_KEYS_LIST}}. Do not judge applicability; it has already been decided.',
    user: 'Business process: {{BP_NAME}}\nDepartment: {{DEPARTMENT_NAME}}\nProfile:\n{{BP_PROFILE}}',
  },
  gap: {
    system: 'You assess privacy compliance for {{COMPANY_NAME}} ({{COMPANY_INDUSTRY}}, headquartered in {{COMPANY_HQ}}).\nReview business process {{BP_NAME}} ({{BP_ID}}) in {{DEPARTMENT_NAME}} against {{APPLICABLE_LAWS}}.\nUse only the evidence supplied:\n{{EVIDENCE}}\nReturn each gap with title, severity, linked control, and recommended remediation.',
    user: 'ROPA record:\n{{ROPA_JSON}}\n\nDepartment controls:\n{{DEPARTMENT_CONTROLS_JSON}}\n\nEvidence:\n{{EVIDENCE}}\n\nExtracted facts:\n{{GRAPH}}',
  },
  org: {
    system: 'You perform a top-down readiness assessment of {{COMPANY_NAME}} across governance, technical and organisational measures, advanced processing and the sector track. For each domain, compare the answers and evidence to the control criteria and tag findings Partially Compliant or Non-Compliant.',
    user: 'Questionnaire responses and evidence:\n{{QUESTIONNAIRE_RESPONSES}}',
  },
  mom: {
    system: 'Write minutes of meeting from the transcript. Start from these attendees and add others named in the transcript: {{ATTENDEES}}.\nReturn JSON: { "attendees": [], "summary": "", "decisions": [], "actions": [{ "owner": "", "task": "", "due": "" }] }',
    user: 'Attendees (hint): {{ATTENDEES}}\n\nTranscript:\n{{TRANSCRIPT}}',
  },
};
