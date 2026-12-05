import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { API_BASE_URL } from './authApi';
import {
  ALLOTMENT_LETTER_NOT_SHARED_MESSAGE,
  DEMAND_LETTER_NOT_SHARED_MESSAGE,
  fetchAllotmentLetterPdf,
  fetchDemandLetterPdf,
} from './documentsApi';

let fetchMock: ReturnType<typeof vi.fn>;

function pdf() {
  return new Response('%PDF-1.3', {
    status: 200,
    headers: { 'content-type': 'application/pdf' },
  });
}

function refused(status: number, detail: string) {
  return new Response(JSON.stringify({ detail }), { status, headers: { 'content-type': 'application/json' } });
}

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchAllotmentLetterPdf', () => {
  it("downloads the plot's letter from the server", async () => {
    fetchMock.mockResolvedValue(pdf());
    const blob = await fetchAllotmentLetterPdf('jwt', 'DOC 1');
    expect(blob.type).toBe('application/pdf');
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${API_BASE_URL}/documents/DOC%201/allotment-letter`);
    expect(init.headers).toMatchObject({ Authorization: 'Bearer jwt' });
  });

  it("says when our team hasn't shown it yet", async () => {
    fetchMock.mockResolvedValue(refused(403, 'allotment_letter_not_shared'));
    await expect(fetchAllotmentLetterPdf('jwt', 'DOC-1')).rejects.toMatchObject({
      status: 403,
      detail: 'allotment_letter_not_shared',
      message: ALLOTMENT_LETTER_NOT_SHARED_MESSAGE,
    });
  });

  it.each([
    [400, 'not_a_booking_application', 'An allotment letter is only available for a booking application document.'],
    [404, 'not_found', 'The allotment letter for this plot could not be found. Please contact our team.'],
    [500, 'allotment_letter_failed', 'The allotment letter could not be prepared right now. Please try again shortly.'],
    [502, 'bad_gateway', 'The allotment letter could not be prepared right now. Please try again shortly.'],
  ])('words a %i (%s) for the allotment letter', async (status, detail, message) => {
    fetchMock.mockResolvedValue(refused(status, detail));
    await expect(fetchAllotmentLetterPdf('jwt', 'DOC-1')).rejects.toMatchObject({ status, detail, message });
  });

  it('is never asked for without a document', async () => {
    await expect(fetchAllotmentLetterPdf('jwt', '  ')).rejects.toMatchObject({ detail: 'document_id_required' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refuses an empty answer', async () => {
    fetchMock.mockResolvedValue(new Response('', { status: 200, headers: { 'content-type': 'application/pdf' } }));
    await expect(fetchAllotmentLetterPdf('jwt', 'DOC-1')).rejects.toMatchObject({
      detail: 'empty_pdf',
      message: 'The allotment letter came back empty. Please try again in a moment.',
    });
  });
});

describe('fetchDemandLetterPdf', () => {
  it('still asks for the demand letter, with its own message', async () => {
    fetchMock.mockResolvedValue(refused(403, 'demand_letter_not_shared'));
    await expect(fetchDemandLetterPdf('jwt', 'DOC-1')).rejects.toMatchObject({ message: DEMAND_LETTER_NOT_SHARED_MESSAGE });
    expect(fetchMock.mock.calls[0][0]).toBe(`${API_BASE_URL}/documents/DOC-1/demand-letter`);
  });
});
