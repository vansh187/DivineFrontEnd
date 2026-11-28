import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { API_BASE_URL } from '../services/authApi';
import { AuthProvider, useAuth } from './useAuth';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const STORAGE_KEY = 'dvi_auth_session';

function token(claims: Record<string, unknown>) {
  const part = (value: object) => btoa(JSON.stringify(value)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `${part({ alg: 'HS256', typ: 'JWT' })}.${part(claims)}.signature`;
}

function seedSession(role: 'customer' | 'broker') {
  const jwt = token({ sub: 'C04217', role, exp: Math.floor(Date.now() / 1000) + 3600 });
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    token: jwt, role, userId: 'C04217', email: 'rahul@example.com', firstName: null, lastName: null,
  }));
  return jwt;
}

let auth: ReturnType<typeof useAuth>;
function Probe() {
  auth = useAuth();
  return null;
}

let root: Root;
let fetchMock: ReturnType<typeof vi.fn>;

function mount() {
  root = createRoot(document.createElement('div'));
  act(() => root.render(<AuthProvider><Probe /></AuthProvider>));
}

beforeEach(() => {
  localStorage.clear();
  fetchMock = vi.fn(() => new Promise<Response>(() => {}));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  act(() => root.unmount());
  vi.unstubAllGlobals();
});

describe('logout', () => {
  it("records a customer's own logout, and deletes the token without waiting for the answer", () => {
    const jwt = seedSession('customer');
    mount();

    act(() => auth.logout({ clearDocsCache: true, userInitiated: true }));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${API_BASE_URL}/customer/logout`);
    expect(init.method).toBe('POST');
    expect(init.headers).toEqual({ Authorization: `Bearer ${jwt}` });
    expect(init.keepalive).toBe(true);
    // The request above never settles, yet the visitor is already signed out.
    expect(auth.session).toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('still signs out when the call fails', async () => {
    seedSession('customer');
    fetchMock.mockImplementation(() => Promise.reject(new TypeError('Failed to fetch')));
    mount();

    act(() => auth.logout({ userInitiated: true }));
    await act(async () => {});

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(auth.session).toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('records nothing for an automatic sign-out (after a 401)', () => {
    seedSession('customer');
    mount();

    act(() => auth.logout());

    expect(fetchMock).not.toHaveBeenCalled();
    expect(auth.session).toBeNull();
  });

  it("doesn't call the customer endpoint for a broker", () => {
    seedSession('broker');
    mount();

    act(() => auth.logout({ clearDocsCache: true, userInitiated: true }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(auth.session).toBeNull();
  });
});
