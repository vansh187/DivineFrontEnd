import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClickOutside } from '../hooks/useClickOutside';
import { useAuth, getDisplayName } from '../hooks/useAuth';
import { loadBrokerDocs, loadCustomerProfilePhoto, saveBrokerDocs, saveCustomerProfilePhoto } from '../services/documentStore';
import { getLatestDocumentByType } from '../services/documentsApi';

function IconWrap({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-4.5 w-4.5">
      {children}
    </svg>
  );
}

const SignInIcon = () => (
  <IconWrap>
    <path d="M8 3.5H5a1.5 1.5 0 0 0-1.5 1.5v10A1.5 1.5 0 0 0 5 16.5h3M13 13.5l3.5-3.5-3.5-3.5M16.2 10H8" />
  </IconWrap>
);
const UserPlusIcon = () => (
  <IconWrap>
    <circle cx="8" cy="6.8" r="3.1" />
    <path d="M2.8 16.2c.9-2.8 3.2-4.2 5.9-4.2M14.8 7v5M12.3 9.5h5" />
  </IconWrap>
);
const LogoutIcon = () => (
  <IconWrap>
    <path d="M12 3.5h3.5A1.5 1.5 0 0 1 17 5v10a1.5 1.5 0 0 1-1.5 1.5H12M7.5 13.5 4 10l3.5-3.5M4.2 10H12" />
  </IconWrap>
);
const ProfileIcon = () => (
  <IconWrap>
    <circle cx="10" cy="6.6" r="3.1" />
    <path d="M4.2 16.4c1-2.8 3.2-4.2 5.8-4.2s4.8 1.4 5.8 4.2" />
  </IconWrap>
);
const ChevronRightIcon = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true" className="h-3.5 w-3.5 text-ink-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-chrome">
    <path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function freshSignedUrl(url: string | null, expiresAt: number | null): string | null {
  if (!url) return null;
  if (expiresAt && expiresAt <= Date.now() + 60_000) return null;
  return url;
}

function cachedProfilePhoto(session: NonNullable<ReturnType<typeof useAuth>['session']>) {
  const photo = session.role === 'broker'
    ? loadBrokerDocs(session.email).profilePhoto
    : loadCustomerProfilePhoto(session.email);
  return photo.dataUrl || freshSignedUrl(photo.signedUrl, photo.signedUrlExpiresAt);
}

function cacheProfilePhoto(session: NonNullable<ReturnType<typeof useAuth>['session']>, doc: Awaited<ReturnType<typeof getLatestDocumentByType>>) {
  if (session.role === 'broker') {
    const docs = loadBrokerDocs(session.email);
    saveBrokerDocs(session.email, {
      ...docs,
      profilePhoto: {
        ...docs.profilePhoto,
        dataUrl: docs.profilePhoto.documentId === doc.id ? docs.profilePhoto.dataUrl : null,
        uploadedAt: doc.created_date,
        documentId: doc.id,
        signedUrl: doc.signed_url,
        signedUrlExpiresAt: Date.now() + doc.signed_url_expires_in * 1000,
        error: null,
      },
    });
    return;
  }

  // Avatar only — never written into the booking's applicantPhoto, so a past
  // booking's photo can't be reused as KYC for a new plot.
  const photo = loadCustomerProfilePhoto(session.email);
  saveCustomerProfilePhoto(session.email, {
    ...photo,
    dataUrl: photo.documentId === doc.id ? photo.dataUrl : null,
    uploadedAt: doc.created_date,
    documentId: doc.id,
    signedUrl: doc.signed_url,
    signedUrlExpiresAt: Date.now() + doc.signed_url_expires_in * 1000,
    error: null,
  });
}

export function LoginMenu({ light = false }: { light?: boolean }) {
  const [open, setOpen] = useState(false);
  const [entered, setEntered] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { session, logout, openModal } = useAuth();

  useClickOutside(rootRef, () => setOpen(false), open);

  useEffect(() => {
    if (!open) {
      setEntered(false);
      return;
    }
    const raf = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(raf);
  }, [open]);

  const label = session ? getDisplayName(session, 14) : 'Login';
  const initial = session ? getDisplayName(session).charAt(0).toUpperCase() : '?';

  useEffect(() => {
    if (!session) {
      setProfilePhoto(null);
      return;
    }

    const refreshPhoto = () => {
      setProfilePhoto(cachedProfilePhoto(session));
    };
    refreshPhoto();
    getLatestDocumentByType(session.token, 'applicant_photo')
      .then((doc) => {
        cacheProfilePhoto(session, doc);
        window.dispatchEvent(new Event('dvi-profile-photo-changed'));
      })
      .catch(() => {
        /* No stored profile photo yet, or storage temporarily unavailable. */
      });
    window.addEventListener('storage', refreshPhoto);
    window.addEventListener('dvi-profile-photo-changed', refreshPhoto);
    return () => {
      window.removeEventListener('storage', refreshPhoto);
      window.removeEventListener('dvi-profile-photo-changed', refreshPhoto);
    };
  }, [session]);

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        className={`au-gh-pill ${light ? '!border-white/40 !bg-white/10 !text-white' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={session ? `Account menu for ${getDisplayName(session)}` : 'Login menu'}
        onClick={() => setOpen((prev) => !prev)}
      >
        {session ? (
          <span className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-chrome text-[11px] font-bold text-white">
            {profilePhoto ? <img src={profilePhoto} alt="" className="h-full w-full object-cover" /> : initial}
          </span>
        ) : (
          <ProfileIcon />
        )}
        <span className="max-w-[110px] truncate max-[420px]:hidden">{label}</span>
        <svg
          viewBox="0 0 10 6"
          aria-hidden="true"
          className={`h-2 w-2 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        >
          <path
            d="M1 1l4 4 4-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          // Below `sm`, this is fixed to the viewport (inset-x-4) instead of
          // anchored to the trigger button's right edge - the trigger sits
          // well left of the true screen edge on mobile (a "Visit" button and
          // the hamburger icon are to its right), so a fixed-width panel
          // anchored via `right-0` to the trigger ran off the left edge of
          // the screen. From `sm` up there's enough room for the original,
          // trigger-anchored positioning.
          className={`fixed inset-x-4 top-[72px] z-20 overflow-hidden rounded-2xl border border-hairline bg-surface shadow-[0_30px_70px_-20px_rgba(19,21,17,0.35)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+16px)] sm:w-[280px] ${
            entered ? 'translate-y-0 scale-100 opacity-100' : '-translate-y-1 scale-[0.97] opacity-0'
          }`}
        >
          {session ? (
            <>
              <div className="flex items-center gap-3 border-b border-hairline bg-bg px-4 py-4">
                {profilePhoto ? (
                  <img
                    src={profilePhoto}
                    alt={getDisplayName(session)}
                    className="h-10 w-10 shrink-0 rounded-full border border-hairline object-cover"
                  />
                ) : (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-chrome font-display text-base font-bold text-white">
                    {initial}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{getDisplayName(session)}</p>
                  <p className="eyebrow-label mt-0.5 text-terracotta">{session.role}</p>
                </div>
              </div>

              <div className="p-2">
                {(session.role === 'customer' || session.role === 'broker') && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      navigate(session.role === 'broker' ? '/broker/profile' : '/customer/profile');
                      setOpen(false);
                    }}
                    className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-ink transition-colors hover:bg-bg"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bg text-ink-muted transition-colors group-hover:bg-white group-hover:text-chrome">
                      <ProfileIcon />
                    </span>
                    My profile
                  </button>
                )}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    logout({ clearDocsCache: true });
                    setOpen(false);
                    // Always land on the public home page after signing out,
                    // whatever page the menu was opened from.
                    navigate('/', { replace: true });
                  }}
                  className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-ink transition-colors hover:bg-bg"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bg text-ink-muted transition-colors group-hover:bg-white group-hover:text-chrome">
                    <LogoutIcon />
                  </span>
                  Log out
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="border-b border-hairline px-4 pb-3.5 pt-4">
                <p className="eyebrow-label text-terracotta">Divine Vision account</p>
                <p className="mt-1 text-sm text-ink-muted">Sign in to save your shortlist and book visits.</p>
              </div>

              <div className="p-2">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    openModal('signin');
                    setOpen(false);
                  }}
                  className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors hover:bg-bg"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bg text-chrome transition-colors group-hover:bg-white">
                    <SignInIcon />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink">Sign in</span>
                    <span className="block text-xs text-ink-muted">Already have an account</span>
                  </span>
                  <ChevronRightIcon />
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    openModal('signup');
                    setOpen(false);
                  }}
                  className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors hover:bg-bg"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bg text-green transition-colors group-hover:bg-white">
                    <UserPlusIcon />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink">Create account</span>
                    <span className="block text-xs text-ink-muted">Customer or broker</span>
                  </span>
                  <ChevronRightIcon />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
