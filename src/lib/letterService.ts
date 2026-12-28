import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  type ApologyLetter,
  ID_PATTERN,
  LETTER_LIMITS,
  type ResponseChoice,
  sanitizeLetterDraft,
} from '../types';
import firebaseConfig from '../../firebase-applet-config.json';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

const COLLECTION_NAME = 'letters';
const LOCAL_MY_LETTERS_KEY = 'sorry_letter_created_ids_v1';
const LOCAL_LETTER_CACHE_PREFIX = 'sorry_letter_cache_v1_';

export function isOfflineError(error: unknown): boolean {
  if (!error) return false;
  const code = (error as { code?: string }).code;
  if (code === 'unavailable' || code === 'deadline-exceeded') return true;
  const message = error instanceof Error ? error.message : String(error);
  return (
    message.includes('the client is offline') ||
    message.includes('Could not reach Cloud Firestore') ||
    message.includes('unavailable') ||
    message.includes('Failed to get document because the client is offline')
  );
}

export class LetterOfflineError extends Error {
  constructor(message = 'Unable to reach the letter right now. Please check your connection and try again.') {
    super(message);
    this.name = 'LetterOfflineError';
  }
}

function cacheLetterLocally(letter: ApologyLetter): void {
  if (!letter.id) return;
  try {
    const safeCopy: ApologyLetter = {
      id: letter.id,
      ownerId: letter.ownerId,
      recipientName: letter.recipientName,
      senderName: letter.senderName,
      title: letter.title,
      openingLine: letter.openingLine,
      letterBody: letter.letterBody,
      promises: letter.promises,
      forgivenessQuestion: letter.forgivenessQuestion,
      theme: letter.theme,
      responseChoice: letter.responseChoice,
      responseNote: letter.responseNote,
    };
    localStorage.setItem(`${LOCAL_LETTER_CACHE_PREFIX}${letter.id}`, JSON.stringify(safeCopy));
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}

function readCachedLetter(letterId: string): ApologyLetter | null {
  try {
    const raw = localStorage.getItem(`${LOCAL_LETTER_CACHE_PREFIX}${letterId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ApologyLetter;
    if (!parsed || !parsed.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function generateLetterId(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = 'ltr_';
  for (let i = 0; i < bytes.length; i += 1) {
    id += alphabet[bytes[i] % alphabet.length];
  }
  return id;
}

export function isValidLetterId(id: string | null | undefined): id is string {
  return Boolean(id && id.length >= 6 && id.length <= 128 && ID_PATTERN.test(id));
}

export function buildShareUrl(letterId: string): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('letter', letterId);
  return url.toString();
}

export function getSavedLocalLetterIds(): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_MY_LETTERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string' && isValidLetterId(id)).slice(0, 20);
  } catch {
    return [];
  }
}

export function rememberLocalLetterId(letterId: string): void {
  try {
    const existing = getSavedLocalLetterIds().filter((id) => id !== letterId);
    const updated = [letterId, ...existing].slice(0, 20);
    localStorage.setItem(LOCAL_MY_LETTERS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors in private browsing
  }
}

export async function createShareableLetter(
  draft: Omit<ApologyLetter, 'id' | 'ownerId' | 'createdAt' | 'updatedAt' | 'respondedAt' | 'responseChoice' | 'responseNote'>
): Promise<ApologyLetter> {
  const letterId = generateLetterId();
  const ownerId = auth.currentUser?.uid ?? 'public';
  const clean = sanitizeLetterDraft({
    ...draft,
    ownerId,
    responseChoice: 'pending',
    responseNote: '',
  });

  const payload = {
    ...clean,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const path = `${COLLECTION_NAME}/${letterId}`;
  try {
    await setDoc(doc(db, COLLECTION_NAME, letterId), payload);
    const saved: ApologyLetter = {
      ...clean,
      id: letterId,
    };
    rememberLocalLetterId(letterId);
    cacheLetterLocally(saved);
    return saved;
  } catch (error) {
    if (isOfflineError(error)) {
      throw new LetterOfflineError('Could not save the shareable link while offline. Please check your internet connection and try again.');
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOwnedLetter(
  letterId: string,
  draft: Omit<ApologyLetter, 'id' | 'ownerId' | 'createdAt' | 'updatedAt' | 'respondedAt' | 'responseChoice' | 'responseNote'>
): Promise<void> {
  if (!isValidLetterId(letterId)) {
    throw new Error('Invalid letter link ID.');
  }
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Please sign in to edit an existing saved letter.');
  }
  const clean = sanitizeLetterDraft({
    ...draft,
    ownerId: uid,
    responseChoice: 'pending',
    responseNote: '',
  });

  const path = `${COLLECTION_NAME}/${letterId}`;
  try {
    await updateDoc(doc(db, COLLECTION_NAME, letterId), {
      recipientName: clean.recipientName,
      senderName: clean.senderName,
      title: clean.title,
      openingLine: clean.openingLine,
      letterBody: clean.letterBody,
      promises: clean.promises,
      forgivenessQuestion: clean.forgivenessQuestion,
      theme: clean.theme,
      updatedAt: serverTimestamp(),
    });
    const existingCached = readCachedLetter(letterId);
    cacheLetterLocally({
      ...clean,
      id: letterId,
      responseChoice: existingCached?.responseChoice ?? 'pending',
      responseNote: existingCached?.responseNote ?? '',
    });
  } catch (error) {
    if (isOfflineError(error)) {
      throw new LetterOfflineError('Could not update the letter while offline. Please check your connection and try again.');
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

interface RestFirestoreValue {
  stringValue?: string;
  arrayValue?: { values?: Array<{ stringValue?: string }> };
}

function parseRestString(val?: RestFirestoreValue, fallback = ''): string {
  return typeof val?.stringValue === 'string' ? val.stringValue : fallback;
}

async function fetchLetterViaRest(letterId: string): Promise<ApologyLetter | null> {
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    firebaseConfig.projectId
  )}/databases/${encodeURIComponent(
    firebaseConfig.firestoreDatabaseId
  )}/documents/${COLLECTION_NAME}/${encodeURIComponent(letterId)}?key=${encodeURIComponent(
    firebaseConfig.apiKey
  )}`;

  const res = await fetch(url, { method: 'GET', cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`REST fetch failed with status ${res.status}`);
  }
  const json = (await res.json()) as { fields?: Record<string, RestFirestoreValue> };
  const f = json.fields ?? {};
  const rawPromises = f.promises?.arrayValue?.values ?? [];
  const promises = rawPromises
    .map((item) => (typeof item.stringValue === 'string' ? item.stringValue : ''))
    .filter((item) => item.length > 0)
    .slice(0, LETTER_LIMITS.promisesMaxCount);

  const rawTheme = parseRestString(f.theme, 'lavender');
  const theme = (rawTheme === 'lavender' || rawTheme === 'blush' || rawTheme === 'cream'
    ? rawTheme
    : 'lavender') as ApologyLetter['theme'];

  const rawChoice = parseRestString(f.responseChoice, 'pending');
  const responseChoice = (
    ['pending', 'forgiven', 'hug', 'treat', 'thinking'].includes(rawChoice)
      ? rawChoice
      : 'pending'
  ) as ResponseChoice;

  const letter: ApologyLetter = {
    id: letterId,
    ownerId: parseRestString(f.ownerId, 'public'),
    recipientName: parseRestString(f.recipientName, 'Khyathi nanna'),
    senderName: parseRestString(f.senderName, 'Always yours'),
    title: parseRestString(f.title, 'I Have Something to Say'),
    openingLine: parseRestString(f.openingLine, ''),
    letterBody: parseRestString(f.letterBody, ''),
    promises,
    forgivenessQuestion: parseRestString(f.forgivenessQuestion, 'Will you forgive me?'),
    theme,
    responseChoice,
    responseNote: parseRestString(f.responseNote, ''),
  };
  cacheLetterLocally(letter);
  return letter;
}

export async function fetchLetterById(letterId: string): Promise<ApologyLetter | null> {
  if (!isValidLetterId(letterId)) return null;
  const path = `${COLLECTION_NAME}/${letterId}`;

  const tryGet = async () => {
    const snap = await getDoc(doc(db, COLLECTION_NAME, letterId));
    if (!snap.exists()) return null;
    const data = snap.data() as Omit<ApologyLetter, 'id'>;
    const letter: ApologyLetter = {
      ...data,
      id: snap.id,
      promises: Array.isArray(data.promises) ? data.promises.slice(0, LETTER_LIMITS.promisesMaxCount) : [],
      responseNote: typeof data.responseNote === 'string' ? data.responseNote : '',
      responseChoice: (data.responseChoice as ResponseChoice) || 'pending',
    };
    cacheLetterLocally(letter);
    return letter;
  };

  try {
    return await tryGet();
  } catch (firstError) {
    if (isOfflineError(firstError)) {
      // Fall back directly to HTTPS REST API when WebChannel/SDK stream is unavailable
      try {
        return await fetchLetterViaRest(letterId);
      } catch {
        const cached = readCachedLetter(letterId);
        if (cached) return cached;
        throw new LetterOfflineError();
      }
    }
    handleFirestoreError(firstError, OperationType.GET, path);
  }
}

export async function submitLetterResponse(
  letterId: string,
  responseChoice: ResponseChoice,
  responseNote: string
): Promise<void> {
  if (!isValidLetterId(letterId)) return;
  const cleanNote = responseNote.trim().slice(0, LETTER_LIMITS.responseNoteMax);
  const path = `${COLLECTION_NAME}/${letterId}`;
  try {
    await updateDoc(doc(db, COLLECTION_NAME, letterId), {
      responseChoice,
      responseNote: cleanNote,
      respondedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const cached = readCachedLetter(letterId);
    if (cached) {
      cacheLetterLocally({ ...cached, responseChoice, responseNote: cleanNote });
    }
  } catch (error) {
    if (isOfflineError(error)) {
      throw new LetterOfflineError('Could not send your reply while offline. Please try again in a moment.');
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchMySignedInLetters(): Promise<ApologyLetter[]> {
  const uid = auth.currentUser?.uid;
  if (!uid) return [];
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('ownerId', '==', uid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<ApologyLetter, 'id'>),
      id: d.id,
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
  }
}
