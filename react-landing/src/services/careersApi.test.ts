import { describe, expect, it, vi } from 'vitest';
import seoPages from '../data/seo-pages.json';
import { fullMenu } from '../data/navigation';
import { jobOpenings } from '../data/careers';
import { ApiError } from './authApi';
import { MAX_CV_BYTES, MIN_DESCRIPTION_CHARS, charCount, cvFileError, formatFileSize, submitJobApplication } from './careersApi';

function fileOf(name: string, size: number, type = '') {
  const file = new File(['x'], name, { type });
  // Avoid allocating 10 MB in the test: only the reported size matters here.
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

describe('cvFileError', () => {
  it('requires a file', () => {
    expect(cvFileError(null)).toBe('Attach your CV.');
    expect(cvFileError(undefined)).toBe('Attach your CV.');
  });

  it('accepts PDF, DOC and DOCX up to exactly 10 MB, in any letter case', () => {
    expect(cvFileError(fileOf('cv.pdf', 1024))).toBeNull();
    expect(cvFileError(fileOf('CV.DOCX', 1024))).toBeNull();
    expect(cvFileError(fileOf('my.old.cv.doc', MAX_CV_BYTES))).toBeNull();
  });

  it('rejects every other format, whatever the browser reports as its type', () => {
    for (const name of ['photo.png', 'cv.txt', 'cv.rtf', 'cv.odt', 'cv.pdf.exe', 'cv', 'pdf']) {
      expect(cvFileError(fileOf(name, 1024, 'application/pdf'))).toMatch(/Only PDF or Word/);
    }
  });

  it('rejects empty files and files over 10 MB', () => {
    expect(cvFileError(fileOf('cv.pdf', 0))).toMatch(/empty/);
    expect(cvFileError(fileOf('cv.pdf', MAX_CV_BYTES + 1))).toMatch(/10 MB or smaller/);
  });
});

describe('charCount', () => {
  it('counts characters the way the API does, an emoji as one', () => {
    expect(MIN_DESCRIPTION_CHARS).toBe(100);
    expect(charCount('abc')).toBe(3);
    expect(charCount('👍👍')).toBe(2);
    expect(charCount('नमस्ते')).toBe(6);
  });
});

describe('formatFileSize', () => {
  it('shows KB below a megabyte and MB above', () => {
    expect(formatFileSize(10)).toBe('1 KB');
    expect(formatFileSize(860 * 1024)).toBe('860 KB');
    expect(formatFileSize(2.45 * 1024 * 1024)).toBe('2.5 MB');
  });
});

describe('submitJobApplication', () => {
  const input = {
    position: 'Site Engineer (Civil)',
    name: 'Ananya Sharma',
    email: 'ananya@example.com',
    phone: '+919876543210',
    description: 'About me',
    cv: new File(['%PDF-1.7'], 'cv.pdf', { type: 'application/pdf' }),
  };

  it('posts every field and the CV as multipart form data', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: 'received', submitted_date: '2026-12-24T10:00:00Z' }), { status: 201 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    try {
      await expect(submitJobApplication(input)).resolves.toMatchObject({ status: 'received' });
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toMatch(/\/careers\/apply$/);
      expect(init.method).toBe('POST');
      const body = init.body as FormData;
      expect(body.get('position')).toBe('Site Engineer (Civil)');
      expect(body.get('name')).toBe('Ananya Sharma');
      expect(body.get('email')).toBe('ananya@example.com');
      expect(body.get('phone')).toBe('+919876543210');
      expect(body.get('description')).toBe('About me');
      expect((body.get('cv') as File).name).toBe('cv.pdf');
      // The browser must set the multipart boundary itself.
      expect(init.headers).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it.each([
    [400, { detail: 'cv_invalid_type' }, /not a valid PDF or Word document/],
    [400, { detail: 'invalid_phone' }, /valid phone number/],
    [400, { detail: 'description_too_short' }, /at least 100 characters/],
    [429, { detail: 'rate_limited' }, /Too many attempts/],
    [502, { detail: 'application_email_failed' }, /could not send your application/],
    [500, null, /Something went wrong/],
  ])('turns a %i response into a readable ApiError', async (status, body, message) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body ? JSON.stringify(body) : 'oops', { status })));
    try {
      const error = await submitJobApplication(input).catch((e: unknown) => e);
      expect(error).toBeInstanceOf(ApiError);
      expect((error as ApiError).status).toBe(status);
      expect((error as ApiError).message).toMatch(message);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('reports a network failure as status 0', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    try {
      const error = await submitJobApplication(input).catch((e: unknown) => e);
      expect((error as ApiError).status).toBe(0);
      expect((error as ApiError).message).toMatch(/Could not reach the server/);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('job openings', () => {
  it('lists five jobs with unique ids and everything a card shows', () => {
    expect(jobOpenings).toHaveLength(5);
    expect(new Set(jobOpenings.map((job) => job.id)).size).toBe(jobOpenings.length);
    for (const job of jobOpenings) {
      expect(job.id).toMatch(/^[a-z0-9-]+$/);
      // The API accepts a position of 2 to 100 characters.
      expect(job.title.length).toBeGreaterThanOrEqual(2);
      expect(job.title.length).toBeLessThanOrEqual(100);
      for (const text of [job.department, job.location, job.type, job.experience, job.summary]) {
        expect(text.trim()).not.toBe('');
      }
      expect(job.responsibilities.length).toBeGreaterThan(0);
    }
  });
});

describe('careers page links', () => {
  it('has SEO metadata and a place in the menu', () => {
    expect(seoPages.some((page) => page.path === '/careers')).toBe(true);
    expect(fullMenu.some((item) => item.link && 'href' in item.link && item.link.href === '/careers')).toBe(true);
  });
});
