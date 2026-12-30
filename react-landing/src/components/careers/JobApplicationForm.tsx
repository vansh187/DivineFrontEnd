import { useId, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent, FormEvent } from 'react';
import { COUNTRY_CODES_SORTED, flagEmoji } from '../../data/countryCodes';
import { jobOpenings, openApplication } from '../../data/careers';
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

type Field = 'position' | 'name' | 'email' | 'phone' | 'description' | 'cv';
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

/** The roles the form offers: every opening, then an open application. */
const roles = [...jobOpenings, openApplication];

/** Every rule for every field; the first broken rule per field is shown. */
function validate(values: FormValues, position: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!roles.some((role) => role.title === position)) errors.position = 'Choose the role you are applying for.';

  const name = values.name.trim();
  if (!name) errors.name = 'Enter your full name.';
  else if (name.length < 2) errors.name = 'Enter your full name.';

  const email = values.email.trim();
  if (!email) errors.email = 'Enter your email address.';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email address.';

  if (!values.phone) errors.phone = 'Enter your phone number.';
  else if (values.countryIso === 'IN' && values.phone.length !== 10)
    errors.phone = 'Enter your 10-digit mobile number.';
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
  if (detail === 'position_required' || detail === 'invalid_position') return 'position';
  const field = detail.replace(/^invalid_/, '').replace(/_(required|too_short)$/, '');
  return field === 'name' || field === 'email' || field === 'phone' || field === 'description' ? field : null;
}

function UploadIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15" />
    </svg>
  );
}

function FileIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="28"
      height="28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

interface JobApplicationFormProps {
  /** The title of the role chosen, or '' before one is chosen. */
  position: string;
  onPositionChange: (position: string) => void;
}

/**
 * The application form, on the Careers page below the openings. Each
 * opening's "Apply now" chooses its role here; the visitor can also choose
 * an open application. Cleared once an application has been sent.
 */
export function JobApplicationForm({ position, onPositionChange }: JobApplicationFormProps) {
  const uid = useId();
  const formRef = useRef<HTMLDivElement>(null);
  const ids = {
    position: `${uid}-position`,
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
  // The role of the application just sent, for the thank-you message.
  const [submittedFor, setSubmittedFor] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const chosen = roles.find((role) => role.title === position);
  const country = countryFor(values.countryIso);
  const descriptionChars = charCount(values.description.trim());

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

  const choosePosition = (value: string) => {
    onPositionChange(value);
    setErrors((current) => (current.position ? { ...current, position: undefined } : current));
  };

  const focusFirstError = (fieldErrors: FieldErrors) => {
    const order: Field[] = ['position', 'name', 'email', 'phone', 'description', 'cv'];
    const first = order.find((field) => fieldErrors[field]);
    if (first) document.getElementById(ids[first])?.focus();
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setFormError('');
    const fieldErrors = validate(values, position);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0 || !values.cv) {
      focusFirstError(fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      await submitJobApplication({
        position,
        name: values.name.trim().replace(/\s+/g, ' '),
        email: values.email.trim(),
        phone: `${country.code}${values.phone}`,
        description: values.description.trim(),
        cv: values.cv,
      });
      setSubmittedFor(position);
      setValues(emptyForm);
      setErrors({});
      onPositionChange('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      formRef.current?.scrollIntoView({ block: 'nearest' });
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Something went wrong sending your application. Please try again.';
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
    <div ref={formRef} className="au-cr-card">
      {submittedFor !== null ? (
        <div className="au-cr-done" role="status">
          <span className="au-cr-done-icon">
            <CheckIcon />
          </span>
          <h3 className="au-item">Thank you, your application has been sent.</h3>
          <p>
            {submittedFor === openApplication.title
              ? 'We have received your application.'
              : `We have received your application for ${submittedFor}.`}{' '}
            Our HR team will review it and get in touch if your profile is a good fit.
          </p>
          <button type="button" className="au-btn au-btn-line" onClick={() => setSubmittedFor(null)}>
            Send another application
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate aria-busy={submitting}>
          <p className="au-cr-note">
            Fields marked <span className="au-cr-req">*</span> are required.
          </p>

          <div className="au-cr-field">
            <label htmlFor={ids.position}>
              Role you are applying for
              <span className="au-cr-req" aria-hidden="true">
                *
              </span>
            </label>
            <select
              id={ids.position}
              required
              value={position}
              onChange={(event) => choosePosition(event.target.value)}
              disabled={submitting}
              aria-invalid={Boolean(errors.position)}
              aria-describedby={describedBy('position')}
            >
              <option value="" disabled>
                Choose a role
              </option>
              {roles.map((role) => (
                <option key={role.id} value={role.title}>
                  {role.id === openApplication.id ? 'Open application (any role)' : role.title}
                </option>
              ))}
            </select>
            {fieldError('position')}
            {chosen && chosen.responsibilities.length > 0 && (
              <div className="au-cr-role">
                <p className="au-cr-role-meta">
                  {chosen.department} · {chosen.location} · {chosen.experience}
                </p>
                <ul aria-label={`What you will do as ${chosen.title}`}>
                  {chosen.responsibilities.map((duty) => (
                    <li key={duty}>{duty}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="au-cr-field">
            <label htmlFor={ids.name}>
              Full name
              <span className="au-cr-req" aria-hidden="true">
                *
              </span>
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
                Email
                <span className="au-cr-req" aria-hidden="true">
                  *
                </span>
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
                Phone number
                <span className="au-cr-req" aria-hidden="true">
                  *
                </span>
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
              About you
              <span className="au-cr-req" aria-hidden="true">
                *
              </span>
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
              CV / Resume
              <span className="au-cr-req" aria-hidden="true">
                *
              </span>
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
  );
}
