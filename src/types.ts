export type LetterTheme = 'lavender' | 'blush' | 'cream';

export type ResponseChoice = 'pending' | 'forgiven' | 'hug' | 'treat' | 'thinking';

export interface ApologyLetter {
  id?: string;
  ownerId: string;
  recipientName: string;
  senderName: string;
  title: string;
  openingLine: string;
  letterBody: string;
  promises: string[];
  forgivenessQuestion: string;
  theme: LetterTheme;
  responseChoice: ResponseChoice;
  responseNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  respondedAt?: unknown;
}

export const LETTER_LIMITS = {
  ownerIdMax: 128,
  recipientNameMax: 60,
  senderNameMax: 60,
  titleMax: 120,
  openingLineMax: 300,
  letterBodyMax: 1800,
  promisesMaxCount: 6,
  promiseMaxLength: 140,
  forgivenessQuestionMax: 160,
  responseNoteMax: 400,
} as const;

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export function sanitizeLetterDraft(draft: Omit<ApologyLetter, 'id' | 'createdAt' | 'updatedAt' | 'respondedAt'>) {
  const cleanPromises = draft.promises
    .map((p) => p.trim().slice(0, LETTER_LIMITS.promiseMaxLength))
    .filter((p) => p.length > 0)
    .slice(0, LETTER_LIMITS.promisesMaxCount);

  return {
    ownerId: ID_PATTERN.test(draft.ownerId) ? draft.ownerId.slice(0, LETTER_LIMITS.ownerIdMax) : 'public',
    recipientName: draft.recipientName.trim().slice(0, LETTER_LIMITS.recipientNameMax) || 'Khyathi nanna',
    senderName: draft.senderName.trim().slice(0, LETTER_LIMITS.senderNameMax) || 'Always yours',
    title: draft.title.trim().slice(0, LETTER_LIMITS.titleMax) || 'I Have Something to Say',
    openingLine:
      draft.openingLine.trim().slice(0, LETTER_LIMITS.openingLineMax) ||
      'I really messed up, and I hate that I made you feel hurt.',
    letterBody:
      draft.letterBody.trim().slice(0, LETTER_LIMITS.letterBodyMax) ||
      'I am truly sorry. You mean everything to me.',
    promises:
      cleanPromises.length > 0
        ? cleanPromises
        : ['I will listen with patience and love, always.'],
    forgivenessQuestion:
      draft.forgivenessQuestion.trim().slice(0, LETTER_LIMITS.forgivenessQuestionMax) ||
      'Will you forgive me, please?',
    theme: (['lavender', 'blush', 'cream'].includes(draft.theme) ? draft.theme : 'lavender') as LetterTheme,
    responseChoice: 'pending' as ResponseChoice,
    responseNote: '',
  };
}
