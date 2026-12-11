import { DEPARTMENTS } from './companies';
import { daysAgo } from '../lib/util';

export interface Channel {
  id: string;
  name: string;
  group: 'GENERAL' | 'DEPARTMENTS' | 'CUSTOM';
  unread: number;
}

export interface Message {
  id: string;
  channelId: string;
  author: string;
  handle: string;
  at: string;
  text: string;
  /** `id` points at the stored bytes for files attached in this browser. */
  attachment?: { name: string; size: string; type: string; id?: string };
}

export const CHANNELS: Channel[] = [
  { id: 'general', name: 'General', group: 'GENERAL', unread: 0 },
  ...DEPARTMENTS.slice(0, 5).map((d) => ({ id: d.id, name: d.name, group: 'DEPARTMENTS' as const, unread: d.unread })),
  { id: 'demo', name: 'Demo', group: 'CUSTOM', unread: 0 },
];

export const MESSAGES: Message[] = [
  { id: 'm1', channelId: 'general', author: 'Maya Fischer', handle: 'maya', at: daysAgo(2, 3), text: 'Kick-off notes for the Q1 privacy programme are in the evidence bank. @dana can you take a look before Friday?' },
  { id: 'm2', channelId: 'general', author: 'Dana Okafor', handle: 'dana', at: daysAgo(2, 1), text: 'Will do. I also want to walk through the HR questionnaire with @lena next week.' },
  { id: 'm3', channelId: 'general', author: 'Lena Lind', handle: 'lena', at: daysAgo(1, 5), text: 'Sharing the draft retention schedule for HR.', attachment: { name: 'hr-retention-draft.xlsx', size: '48 KB', type: 'Spreadsheet' } },
  { id: 'm4', channelId: 'general', author: 'Jonas Silva', handle: 'jonas', at: daysAgo(0, 2), text: 'Telemetry process is ready for review. Added the data elements to the inventory.' },
  { id: 'm5', channelId: 'engineering', author: 'Jonas Silva', handle: 'jonas', at: daysAgo(0, 4), text: 'Reminder: tag new controls to Engineering via Edit Controls in the Framework Library.' },
  { id: 'm6', channelId: 'hr', author: 'Lena Lind', handle: 'lena', at: daysAgo(0, 6), text: 'Questionnaire answers 1 to 4 are done.' },
  { id: 'm7', channelId: 'legal', author: 'Clara Rossi', handle: 'clara', at: daysAgo(1, 1), text: 'Updated the DPA template, see attached.', attachment: { name: 'dpa-template-v3.pdf', size: '212 KB', type: 'PDF' } },
];

export const MENTIONABLE = ['dana', 'maya', 'lena', 'jonas', 'clara', 'omar', 'alex'];
