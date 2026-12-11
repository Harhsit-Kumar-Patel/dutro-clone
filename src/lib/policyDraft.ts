import type { Policy } from '../mock/records';

/**
 * Drafts a policy from its details, regulations, tone and extra context. Built from templates in the
 * browser (no AI service): the draft is a starting point the DPO edits before review.
 */
export function draftPolicy(p: Policy, company: string, tone: string, context: string): string {
  const regs = (p.regulations?.length ? p.regulations : ['GDPR', 'DPDPA']).join(', ');
  const formal = tone.startsWith('Formal');
  const simple = tone.startsWith('Simplified');
  const we = formal ? `${company} (the "Company")` : company;
  const audience = p.audience === 'External' ? (simple ? 'customers and website visitors' : 'customers, prospects and visitors to our websites and apps') : 'employees, contractors, interns and job applicants';
  const say = (plain: string, legal: string, easy: string) => (formal ? legal : simple ? easy : plain);
  const sections: [string, string][] = [
    ['1. Purpose', say(`This ${p.name} explains how ${we} handles personal data and how we meet our obligations under ${regs}.`, `This ${p.name} sets out the principles and obligations by which ${we} processes personal data in compliance with ${regs}.`, `This document tells you how ${company} looks after personal data.`)],
    ['2. Scope', `${p.scope ? p.scope + '. ' : ''}It applies to ${audience}, and to all systems, vendors and departments that process personal data on our behalf.`],
    ['3. Definitions', say('Personal data means any information about an identified or identifiable person. Processing means anything done with personal data, such as collecting, storing, using, sharing or deleting it.', '"Personal Data" means any information relating to an identified or identifiable natural person; "Processing" means any operation performed on Personal Data, whether or not by automated means.', 'Personal data is information about a person. Processing is anything we do with it.')],
    ['4. What we collect and why', `We collect only the personal data we need for clear, specified purposes. Each department records its processing activities, the data categories involved and the reason for each in the Records of Processing (ROPA).`],
    ['5. Lawful basis and consent', say(`Every processing activity has a recorded lawful basis. Where we rely on consent, it is specific, informed and as easy to withdraw as to give.`, `The Company shall identify and document a lawful basis for each processing activity prior to its commencement. Where consent is relied upon, it shall be freely given, specific, informed and unambiguous, and capable of withdrawal at any time.`, `We always have a legal reason to use your data. If we ask for your consent, you can take it back at any time.`)],
    ['6. Retention and deletion', `Personal data is kept only as long as needed for its purpose or as required by law, as set out in the retention schedule. When it is no longer needed it is deleted or anonymised, including in backups and at our vendors.`],
    ['7. Individuals’ rights', `People can ask to access, correct or erase their data, withdraw consent, nominate someone to act for them, and complain. Requests are logged, verified and answered within the time the law allows.`],
    ['8. Security', `We protect personal data with role-based access, encryption, access logging and monitoring, and we require our vendors to do the same by contract.`],
    ['9. Breaches', `Suspected personal data breaches are reported to the privacy team immediately, recorded in the breach register, and notified to regulators and affected people where the law requires.`],
    ['10. Roles and responsibilities', `${p.owner ? `${p.owner} owns this policy. ` : ''}The Data Protection Officer oversees compliance. Department owners make sure their teams follow it.`],
    ['11. Review', `This policy is reviewed at least once a year${p.nextReview ? ` (next review: ${p.nextReview})` : ''} and whenever the law or our processing changes.`],
  ];
  if (context.trim()) sections.splice(4, 0, ['Additional considerations', context.trim()]);
  return [`${p.name}`, `${company} · ${p.version} · ${p.audience === 'External' ? 'External-facing' : 'Internal'}`, '', ...sections.flatMap(([h, t]) => [h, t, ''])].join('\n').trim();
}
