import { ApiError, API_BASE_URL } from './authApi';

/** The CV limit the Careers page states; the API enforces the same one. */
export const MAX_CV_BYTES = 10 * 1024 * 1024;

/** "About you" must be at least this many characters (after trimming) and at
 *  most the maximum; the API enforces the same limits. */
export const MIN_DESCRIPTION_CHARS = 100;
export const MAX_DESCRIPTION_CHARS = 3000;

/** Length in characters, counted as the API counts them (an emoji is one
 *  character, not the two UTF-16 units `string.length` reports). */
export function charCount(text: string): number {
  return Array.from(text).length;
}

/** The only CV formats accepted: PDF and Word (.doc / .docx). */
export const CV_EXTENSIONS = ['pdf', 'doc', 'docx'] as const;

/** For the file input's `accept`: extensions plus their MIME types, so the
 *  picker offers only these files on every platform. */
export const CV_ACCEPT = [
  '.pdf',
  '.doc',
  '.docx',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
].join(',');

/** Why this file can't be sent as a CV, or null when it can. `accept` only
 *  filters the picker (a file can still be dropped or "All files" chosen), so
 *  every file is checked here; the API also checks the file's contents. */
export function cvFileError(file: File | null | undefined): string | null {
  if (!file) return 'Attach your CV.';
  const dot = file.name.lastIndexOf('.');
  const extension = dot >= 0 ? file.name.slice(dot + 1).toLowerCase() : '';
  if (!(CV_EXTENSIONS as readonly string[]).includes(extension)) {
    return 'Only PDF or Word (.doc, .docx) files can be attached.';
  }
  if (file.size === 0) return 'This file is empty. Choose another file.';
  if (file.size > MAX_CV_BYTES) return 'Your CV must be 10 MB or smaller.';
  return null;
}

/** "2.4 MB" / "860 KB", for showing the chosen file. */
export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export interface JobApplicationInput {
  /** The job's title, as listed on the Careers page. */
  position: string;
  name: string;
  email: string;
  /** With the country code, e.g. +919876543210. */
  phone: string;
  description: string;
  cv: File;
}

export interface JobApplicationResponse {
  status: 'received';
  submitted_date: string;
}

const errorMessages: Record<string, string> = {
  position_required: 'Choose a job to apply for.',
  invalid_position: 'Choose a job to apply for.',
  name_required: 'Enter your full name.',
  invalid_name: 'Enter your full name (2 to 100 characters).',
  email_required: 'Enter your email address.',
  invalid_email: 'Enter a valid email address.',
  phone_required: 'Enter your phone number.',
  invalid_phone: 'Enter a valid phone number.',
  description_required: 'Tell us a little about yourself.',
  description_too_short: 'Please write at least 100 characters about yourself.',
  invalid_description: 'Keep the description under 3000 characters.',
  cv_required: 'Attach your CV.',
  cv_too_large: 'Your CV must be 10 MB or smaller.',
  cv_invalid_type: 'This file is not a valid PDF or Word document. Please attach your CV as a PDF, DOC or DOCX.',
};

function messageForCareersError(status: number, detail: unknown): string {
  if (status === 0) return 'Could not reach the server. Check your connection and try again.';
  if (status === 408) return 'The upload took too long. Check your connection and try again.';
  if (status === 413) return 'Your CV must be 10 MB or smaller.';
  if (status === 429) return 'Too many attempts. Please wait a minute and try again.';
  if (status === 400 && typeof detail === 'string' && errorMessages[detail]) return errorMessages[detail];
  if (status === 502) return 'We could not send your application just now. Please try again in a few minutes.';
  return 'Something went wrong sending your application. Please try again.';
}

// Generous: a 10 MB upload on a slow mobile link, plus a server cold start.
const REQUEST_TIMEOUT_MS = 3 * 60 * 1000;

/** Public Careers form: emails the application, CV attached, to HR. No sign-in.
 *  Resolves only once the server reports the email was sent. */
export async function submitJobApplication(input: JobApplicationInput): Promise<JobApplicationResponse> {
  const body = new FormData();
  body.append('position', input.position);
  body.append('name', input.name);
  body.append('email', input.email);
  body.append('phone', input.phone);
  body.append('description', input.description);
  body.append('cv', input.cv, input.cv.name);

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let res: Response;
  try {
    // No Content-Type header: the browser sets multipart/form-data with its boundary.
    res = await fetch(`${API_BASE_URL}/careers/apply`, { method: 'POST', body, signal: controller.signal });
  } catch {
    const status = controller.signal.aborted ? 408 : 0;
    throw new ApiError(status, null, messageForCareersError(status, null));
  } finally {
    window.clearTimeout(timer);
  }

  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const detail = (data as { detail?: unknown } | null)?.detail;
    throw new ApiError(res.status, detail, messageForCareersError(res.status, detail));
  }
  return data as JobApplicationResponse;
}
