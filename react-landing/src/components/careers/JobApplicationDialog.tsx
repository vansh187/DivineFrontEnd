import { useEffect, useId, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent, FormEvent } from 'react';
import { COUNTRY_CODES_SORTED, flagEmoji } from '../../data/countryCodes';
import type { JobOpening } from '../../data/careers';
import { ApiError } from '../../services/authApi';
import {
  CV_ACCEPT,
  MAX_DESCRIPTION_CHARS,
  MIN_DESCRIPTION_CHARS,
  charCount,
  cvFileError,
  formatFileSize,
  submitJobApplication,
} from '../../services/careersApi';

const MAX_NAME = 100;
// Same simple shape check the sign-up form relies on; the API validates properly.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Field = 'name' | 'email' | 'phone' | 'description' | 'cv';
type FieldErrors = Partial<Record<Field, string>>;

interface FormValues {
  name: string;
  email: string;
  countryIso: string;
  phone: string;
  description: string;
  cv: File | null;
}

const emptyForm: FormValues = { name: '', email: '', countryIso: 'IN', phone: '', description: '', cv: null };

function countryFor(iso: string) {
  return COUNTRY_CODES_SORTED.find((entry) => entry.iso === iso) ?? COUNTRY_CODES_SORTED[0];
}

/** Every rule for every field; the first broken rule per field is shown. */
function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  const name = values.name.trim();
  if (!name) errors.name = 'Enter your full name.';
  else if (name.length < 2) errors.name = 'Enter your full name.';

  const email = values.email.trim();
  if (!email) errors.email = 'Enter your email address.';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email address.';

  if (!values.phone) errors.phone = 'Enter your phone number.';
  else if (values.countryIso === 'IN' && values.phone.length !== 10) errors.phone = 'Enter your 10-digit mobile number.';
  else if (values.phone.length < 6) errors.phone = 'Enter a valid phone number.';

  const description = values.description.trim();
  if (!description) errors.description = 'Tell us a little about yourself.';
  else if (charCount(description) < MIN_DESCRIPTION_CHARS) {
    errors.description = `Please write at least ${MIN_DESCRIPTION_CHARS} characters about yourself.`;
  }

  const cvError = cvFileError(values.cv);
  if (cvError) errors.cv = cvError;
  return errors;
}

/** Which field a server-side error code belongs to, so it shows beside that field. */
function fieldForErrorCode(detail: unknown): Field | null {
  if (typeof detail !== 'string') return null;
  if (detail.startsWith('cv_')) return 'cv';
  const field = detail.replace(/^invalid_/, '').replace(/_(required|too_short)$/, '');
  return field === 'name' || field === 'email' || field === 'phone' || field === 'description' ? field : null;
}

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15" />
    </svg>
  );
}

function FileIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M5 5l10 10M15 5 5 15" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

interface JobApplicationDialogProps {
  /** The job being applied for; null keeps the dialog closed. */
  job: JobOpening | null;
  onClose: () => void;
}

/**
 * The application form for one job, in a modal dialog. What the visitor has
 * typed is kept if they close it and open another job, so nothing is lost;
 * it is cleared once an application has been sent.
 */
export function JobApplicationDialog({ job, onClose }: JobApplicationDialogProps) {
  const uid = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const ids = {
    name: `${uid}-name`,
    email: `${uid}-email`,
    phone: `${uid}-phone`,
    description: `${uid}-description`,
    cv: `${uid}-cv`,
  };
  const [values, setValues] = useState<FormValues>(emptyForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const country = countryFor(values.countryIso);
  const descriptionChars = charCount(values.description.trim());

  // Open/close the native dialog with `job`, and lock the page behind it.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!job) {
      if (dialog.open) dialog.close();
      return;
    }
    setSubmitted(false);
    setFormError('');
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('au-lock');
    return () => document.body.classList.remove('au-lock');
  }, [job]);

  // Never close mid-upload: the result would land on a form nobody can see.
  const requestClose = () => {
    if (!submitting) onClose();
  };

  const update = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    // Editing a field clears its error; it is checked again on submit.
    const field = (key === 'countryIso' ? 'phone' : key) as Field;
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  const chooseFile = (file: File | null) => {
    update('cv', file);
    if (file) {
      const error = cvFileError(file);
      if (error) setErrors((current) => ({ ...current, cv: error }));
    }
  };

  const onFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    chooseFile(event.target.files?.[0] ?? null);
  };

  const removeFile = () => {
    chooseFile(null);
    // Clearing the input lets the same file be chosen again straight away.
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (submitting) return;
    const file = event.dataTransfer.files?.[0];
    if (file) chooseFile(file);
  };

  const focusFirstError = (fieldErrors: FieldErrors) => {
    const order: Field[] = ['name', 'email', 'phone', 'description', 'cv'];
    const first = order.find((field) => fieldErrors[field]);
    if (first) document.getElementById(ids[first])?.focus();
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || !job) return;
    setFormError('');
    const fieldErrors = validate(values);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0 || !values.cv) {
      focusFirstError(fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      await submitJobApplication({
        position: job.title,
        name: values.name.trim().replace(/\s+/g, ' '),
        email: values.email.trim(),
        phone: `${country.code}${values.phone}`,
        description: values.description.trim(),
        cv: values.cv,
      });
      setSubmitted(true);
      setValues(emptyForm);
      setErrors({});
      dialogRef.current?.scrollTo({ top: 0 });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Something went wrong sending your application. Please try again.';
      const field = err instanceof ApiError ? fieldForErrorCode(err.detail) : null;
      if (field) {
        const next = { [field]: message } as FieldErrors;
        setErrors(next);
        focusFirstError(next);
      } else {
        setFormError(message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const describedBy = (field: Field, hint?: string) =>
    [hint, errors[field] ? `${ids[field]}-error` : null].filter(Boolean).join(' ') || undefined;

  const fieldError = (field: Field) =>
    errors[field] ? (
      <p id={`${ids[field]}-error`} className="au-cr-error">
        {errors[field]}
      </p>
    ) : null;

  return (
    <dialog
      ref={dialogRef}
      className="au-cr-dialog"
      aria-labelledby={`${uid}-title`}
      data-lenis-prevent
      onClose={onClose}
      onCancel={(event) => {
        // Esc: ignored while sending, otherwise closes like the X button.
        event.preventDefault();
        requestClose();
      }}
    >
      {job && (
        <div className="au-cr-card">
          <div className="au-cr-dialog-head">
            <div>
              <span className="au-eyebrow">Apply now</span>
              <h2 id={`${uid}-title`} className="au-cr-dialog-title">
                {job.title}
              </h2>
              <p className="au-cr-dialog-meta">
                {job.department} · {job.location} · {job.type} · {job.experience}
              </p>
            </div>
            <button type="button" className="au-cr-close" onClick={requestClose} disabled={submitting} aria-label="Close">
              <CloseIcon />
            </button>
          </div>
          {!submitted && (
            <ul className="au-cr-dialog-duties" aria-label="What you will do">
              {job.responsibilities.map((duty) => (
                <li key={duty}>{duty}</li>
              ))}
            </ul>
          )}

          {submitted ? (
            <div className="au-cr-done" role="status">
              <span className="au-cr-done-icon">
                <CheckIcon />
              </span>
              <h3 className="au-item">Thank you, your application has been sent.</h3>
              <p>
                We have received your application for {job.title}. Our HR team will review it and get in touch if
                your profile is a good fit.
              </p>
              <button type="button" className="au-btn au-btn-line" onClick={onClose}>
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate aria-busy={submitting}>
              <p className="au-cr-note">
                Fields marked <span className="au-cr-req">*</span> are required.
              </p>

              <div className="au-cr-field">
                <label htmlFor={ids.name}>
                  Full name<span className="au-cr-req" aria-hidden="true">*</span>
                </label>
                <input
                  id={ids.name}
                  type="text"
                  autoComplete="name"
                  maxLength={MAX_NAME}
                  required
                  value={values.name}
                  onChange={(event) => update('name', event.target.value)}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={describedBy('name')}
                />
                {fieldError('name')}
              </div>

              <div className="au-cr-row">
                <div className="au-cr-field">
                  <label htmlFor={ids.email}>
                    Email<span className="au-cr-req" aria-hidden="true">*</span>
                  </label>
                  <input
                    id={ids.email}
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    maxLength={254}
                    required
                    value={values.email}
                    onChange={(event) => update('email', event.target.value)}
                    disabled={submitting}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={describedBy('email')}
                  />
                  {fieldError('email')}
                </div>

                <div className="au-cr-field">
                  <label htmlFor={ids.phone}>
                    Phone number<span className="au-cr-req" aria-hidden="true">*</span>
                  </label>
                  <div className="au-cr-phone">
                    <select
                      value={values.countryIso}
                      onChange={(event) => update('countryIso', event.target.value)}
                      disabled={submitting}
                      aria-label="Country code"
                    >
                      {COUNTRY_CODES_SORTED.map((entry) => (
                        <option key={entry.iso} value={entry.iso}>
                          {flagEmoji(entry.iso)} {entry.code}
                        </option>
                      ))}
                    </select>
                    <input
                      id={ids.phone}
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      maxLength={12}
                      required
                      value={values.phone}
                      onChange={(event) => update('phone', event.target.value.replace(/\D/g, '').slice(0, 12))}
                      disabled={submitting}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={describedBy('phone')}
                    />
                  </div>
                  {fieldError('phone')}
                </div>
              </div>

              <div className="au-cr-field">
                <label htmlFor={ids.description}>
                  About you<span className="au-cr-req" aria-hidden="true">*</span>
                </label>
                <textarea
                  id={ids.description}
                  rows={6}
                  maxLength={MAX_DESCRIPTION_CHARS}
                  required
                  placeholder="Your experience, the role you are interested in, and anything else you would like us to know (at least 100 characters)."
                  value={values.description}
                  onChange={(event) => update('description', event.target.value)}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={describedBy('description', `${ids.description}-count`)}
                />
                <div className="au-cr-meta">
                  {fieldError('description') ?? <span />}
                  <span
                    id={`${ids.description}-count`}
                    className={`au-cr-count${descriptionChars >= MIN_DESCRIPTION_CHARS ? ' is-met' : ''}`}
                  >
                    {descriptionChars < MIN_DESCRIPTION_CHARS
                      ? `${descriptionChars} / ${MIN_DESCRIPTION_CHARS} characters minimum`
                      : `${descriptionChars} / ${MAX_DESCRIPTION_CHARS} characters`}
                  </span>
                </div>
              </div>

              <div className="au-cr-field">
                <span className="au-cr-label" id={`${ids.cv}-label`}>
                  CV / Resume<span className="au-cr-req" aria-hidden="true">*</span>
                </span>
                {values.cv && !errors.cv ? (
                  <div className="au-cr-file">
                    <FileIcon />
                    <span className="au-cr-file-name">
                      <b>{values.cv.name}</b>
                      <small>{formatFileSize(values.cv.size)}</small>
                    </span>
                    <button type="button" onClick={removeFile} disabled={submitting}>
                      Remove
                    </button>
                  </div>
                ) : null}
                <label
                  htmlFor={ids.cv}
                  className={`au-cr-drop${dragging ? ' is-drag' : ''}${errors.cv ? ' is-error' : ''}${
                    values.cv && !errors.cv ? ' is-hidden' : ''
                  }`}
                  onDragOver={(event) => {
                    event.preventDefault();
                    if (!submitting) setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={onDrop}
                >
                  <UploadIcon />
                  <span>
                    <b>Choose a file</b> or drag it here
                  </span>
                  <small id={`${ids.cv}-hint`}>PDF, DOC or DOCX · up to 10 MB</small>
                </label>
                <input
                  ref={fileInputRef}
                  id={ids.cv}
                  className="au-cr-file-input"
                  type="file"
                  accept={CV_ACCEPT}
                  required
                  onChange={onFileInput}
                  disabled={submitting}
                  aria-labelledby={`${ids.cv}-label`}
                  aria-invalid={Boolean(errors.cv)}
                  aria-describedby={describedBy('cv', `${ids.cv}-hint`)}
                />
                {fieldError('cv')}
              </div>

              {formError && (
                <p role="alert" className="au-cr-alert">
                  {formError}
                </p>
              )}

              <button type="submit" className="au-btn au-btn-primary au-cr-submit" disabled={submitting}>
                {submitting ? 'Sending application…' : 'Submit application'}
              </button>
            </form>
          )}
        </div>
      )}
    </dialog>
  );
}
