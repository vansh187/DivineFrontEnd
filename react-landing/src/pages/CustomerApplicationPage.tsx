import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { useAuth } from '../hooks/useAuth';
import { useAccountCustomerDocs } from '../hooks/useAccountCustomerDocs';
import {
  BLOCKED_NEW_PLOT_MESSAGE,
  applyIdentityDocRefresh,
  applySubmissionResult,
  decideIncomingUnit,
  findUnusableIdentityDocs,
  hasCurrentAadhaarVerification,
  kycDocumentIdsFor,
  refreshStaleIdentityDocs,
  resetIdentityDocs,
  startNewPlotBooking,
} from '../services/bookingFlow';
import * as store from '../services/documentStore';
import type { BookingApplicationFormData, CustomerDocState, SignatureStatus } from '../services/documentStore';
import { applicationProjects } from '../data/applicationProjects';
import { contact } from '../data/contact';
import { townshipVideoByProject } from '../data/townshipVideos';
import type { InventoryUnit } from '../services/inventoryApi';
import { clearPendingUnit } from '../services/pendingUnit';
import { getDocument, uploadCancelledCheque, uploadGeneratedApplicationPdf } from '../services/documentsApi';
import { ApiError } from '../services/authApi';
import { blobToDataUrl, downloadPdfBlob, generateApplicationPdf, generatePaymentReceiptPdf, openDataUrl, openPdfBlob } from '../services/applicationPdf';
import { createPaymentOrder, ONLINE_PAYMENTS_ENABLED, recordCashPayment, verifyRazorpayPayment } from '../services/paymentsApi';
import type { PaymentRecord } from '../services/paymentsApi';
import { openRazorpayCheckout } from '../services/razorpayCheckout';
import { amountToIndianWords } from '../utils/currency';
import { formatAadhaarDob, mapAadhaarGender } from '../utils/aadhaar';
import { listMyBookings } from '../services/bookingsApi';
import type { BookingRecord } from '../services/bookingsApi';
import { usePaymentPlanPreview } from '../hooks/usePaymentPlanPreview';
import { PaymentPlanPicker, PlanScheduleTable } from '../components/PaymentPlanPicker';
import { planDisplayName } from '../services/paymentPlansApi';
import { applyPricingChange, CAM_DURATION_OPTIONS, camDurationLabel, camRateLabel, isCamDuration, MAX_PLC_PERCENT, pricingTotalFields, type PriceRowKind, type PricingChange, type PricingField } from '../services/pricingCalc';
import type { BookingPlanSelection, PaymentPlanPreview } from '../services/paymentPlansApi';
import { getCustomerProfileShared, profileBookings } from '../services/customerProfileApi';

function parseAmount(value: string): number {
  const cleaned = Number(value.replace(/,/g, '').trim());
  return Number.isFinite(cleaned) ? cleaned : 0;
}

/** Online (Razorpay) payments above this are refused by the server
 * (`amount_too_large`) — e.g. PP4 (100% on booking) on an expensive plot. */
const ONLINE_PAYMENT_LIMIT = 1_00_00_000;

/** The server rejects a Basic Sale Price whose implied rate falls outside this
 * band (`sale_price_out_of_range`); used only for an early, non-blocking hint. */
const RATE_PER_SQ_YD_HINT_RANGE = { min: 5_000, max: 5_00_000 };

/** Booking amount depends on the plan, so it comes only from the server
 * preview: cleared whenever the plan changes so a stale amount can never be
 * shown or charged. Never falls back to a fixed percentage. */
const BOOKING_AMOUNT_CLEARED: Partial<BookingApplicationFormData> = {
  bookingAmount: '',
  bookingAmountWords: '',
};

type FieldName = keyof BookingApplicationFormData;

function serializeFormData(
  formData: BookingApplicationFormData,
  includeCoApplicant: boolean,
  paidPlan: PaymentPlanPreview | null,
): Record<string, string | number> {
  const serialized = Object.fromEntries(
    Object.entries(formData)
      // Don't ship co-applicant PII (name/PAN/Aadhaar/addresses) to the backend
      // when the booking has no co-applicant - those fields share the form but
      // aren't part of this application.
      .filter(([key]) => includeCoApplicant || !key.startsWith('coApplicant'))
      // Local bookkeeping for the CAM rule, not part of the application.
      .filter(([key]) => key !== 'camRateBasis')
      .map(([key, value]) => [key, typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value]),
  ) as Record<string, string | number>;

  // The backend takes the plan and prices from the booking payment and refuses
  // the upload (`plan_mismatch`) if these disagree - so send the plan code and
  // the total from the very preview the booking was paid against.
  if (paidPlan) {
    serialized.payment_plan_code = paidPlan.plan.code;
    serialized.total_amount = paidPlan.total;
  } else {
    // Booking paid before payment plans existed: old behaviour, no plan.
    const totalAmount = parseAmount(formData.totalPlotAmount) || parseAmount(formData.totalAmount);
    if (totalAmount > 0) serialized.total_amount = totalAmount;
  }

  return serialized;
}

function blobToFile(blob: Blob, fileName: string): File {
  return new File([blob], fileName, { type: 'application/pdf' });
}

function dataUrlToFile(dataUrl: string, fileName: string): File {
  const [header, base64] = dataUrl.split(',');
  const contentType = header.match(/^data:(.*?);base64$/)?.[1] || 'application/octet-stream';
  const binary = atob(base64 ?? '');
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new File([bytes], fileName, { type: contentType });
}

/** Plot areas / rates are always positive — drop any minus sign that gets typed
 * or pasted so a negative value can never enter the form. */
function stripNegative(value: string): string {
  return value.replace(/-/g, '');
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  multiline = false,
  readOnly = false,
  hint,
  min,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  multiline?: boolean;
  readOnly?: boolean;
  hint?: string;
  min?: number;
}) {
  const className = 'mt-1 rounded-lg border border-hairline bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-green';
  return (
    <label className="block">
      <span className="text-xs font-semibold text-ink">{label}</span>
      {hint && <span className="mt-0.5 block text-[11px] font-normal text-ink-muted">{hint}</span>}
      {multiline ? (
        <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={3} className={`${className} w-full resize-none`} />
      ) : (
        <input
          type={type}
          value={value}
          readOnly={readOnly}
          min={min}
          onChange={(event) => onChange(event.target.value)}
          className={`${className} w-full${readOnly ? ' cursor-not-allowed text-ink-muted' : ''}`}
        />
      )}
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-ink">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full rounded-lg border border-hairline bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

const GENDER_OPTIONS = ['Male', 'Female', 'Prefer not to say'];
const RESIDENTIAL_STATUS_OPTIONS = ['Resident', 'Non Resident', 'Person of Indian Origin', 'Foreign National'];
const PAYMENT_MODE_OPTIONS = ['Cheque', 'Demand Draft', 'NEFT / RTGS / UTR', 'Cash', 'Online transfer', 'Other'];
/** Physical instruments with no backend-verifiable settlement — the backend has
 *  no payment method for these (see `CashPaymentMethod`), so there is no
 *  payment/booking record to run KYC review against. Entering the mode,
 *  reference no. and amount here is enough to generate the packet without an
 *  online/cash/NEFT transaction on the last page; the customer hands the
 *  physical instrument to the sales desk separately. */
const MANUAL_OFFLINE_PAYMENT_MODES = ['Demand Draft', 'Online transfer', 'Other'];
/** Backend-recognized label for the "NEFT / RTGS / UTR" payment mode — routed
 *  through `recordCashPayment(method: 'rtgs_neft')` so it gets a real payment
 *  record, an inventory lock, and the same KYC-gated packet release as cash. */
const RTGS_NEFT_PAYMENT_MODE = 'NEFT / RTGS / UTR';
/** Cheque is recorded through `recordCashPayment(method: 'cheque')` so the
 *  chosen payment plan reaches the server with the booking payment. */
const CHEQUE_PAYMENT_MODE = 'Cheque';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="relative overflow-hidden rounded-lg border border-hairline bg-surface p-5 shadow-[0_18px_44px_-32px_rgba(6,31,45,0.28)]">
      <h2 className="font-display text-xl font-bold text-ink">{title}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <path d="M4.5 3.5h2.4l1 3.2-1.6 1.3a9 9 0 0 0 4.2 4.2l1.3-1.6 3.2 1v2.4a1.5 1.5 0 0 1-1.6 1.5A12.5 12.5 0 0 1 3 4.5a1.5 1.5 0 0 1 1.5-1Z" />
    </svg>
  );
}

function MailIconOutline() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
      <rect x="3" y="4.5" width="14" height="11" rx="1.6" />
      <path d="m3.5 5.5 6.5 5 6.5-5" />
    </svg>
  );
}

/** Shown in place of the application form once OPS Divine Greens is picked.
 *  Every plot there is sold, but the copy never says so — framing it as
 *  by-invitation / high-demand keeps the customer engaged and pushes them
 *  to call or email instead of bouncing off a dead end, which is what
 *  actually captures the lead. */
function SoldOutProjectCard() {
  const videoSrc = townshipVideoByProject['ops-divine-greens'];

  return (
    <div className="sm:col-span-2 overflow-hidden rounded-2xl border border-hairline-dark bg-chrome shadow-[0_50px_120px_-40px_rgba(6,31,45,0.6)]">
      <div className="relative min-h-[420px] w-full overflow-hidden sm:min-h-[480px]">
        {videoSrc && (
          <video
            key={videoSrc}
            className="absolute inset-0 h-full w-full object-cover"
            src={videoSrc}
            poster="/townships/ops-entrance.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
          />
        )}
        {/* Darker, more even scrim than the hero video uses — this footage has
            its own on-screen signage burned in, and a lighter wash let that
            text fight with ours. Going darker mutes it to atmosphere. */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(6,20,30,0.72)_0%,rgba(6,20,30,0.6)_45%,rgba(6,20,30,0.94)_100%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_45%,rgba(6,20,30,0.28),rgba(6,20,30,0.72)_100%)]" />

        <div className="relative z-10 flex h-full min-h-[420px] flex-col items-center justify-center gap-5 px-6 py-12 text-center sm:min-h-[480px] sm:px-16">
          <span className="eyebrow-label text-white/60">OPS Divine Greens · Karnal</span>

          <span className="rounded-full border border-terracotta-light/60 bg-white/5 px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-terracotta-light backdrop-blur-sm">
            By invitation only
          </span>

          <h3 className="max-w-[18ch] font-display text-balance text-3xl font-bold leading-[1.1] text-white [text-shadow:0_4px_30px_rgba(0,0,0,0.55)] sm:text-[42px]">
            Now offered by private release.
          </h3>

          <span className="h-px w-14 bg-terracotta-light/70" />

          <p className="max-w-[50ch] text-[15px] leading-[1.8] text-white/80">
            Demand at OPS Divine Greens has outpaced the open inventory. Remaining plots are handled
            directly by our sales desk, not the online form — speak with a consultant to check
            availability and what&rsquo;s still open.
          </p>

          <div className="mt-3 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
            <a
              href={contact.phoneHref}
              className="inline-flex items-center justify-center gap-2 rounded-none border border-terracotta-light bg-terracotta-light px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.06em] text-chrome transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white sm:px-9"
            >
              <PhoneIcon />
              Call {contact.phone}
            </a>
            <a
              href={contact.emailHref}
              className="inline-flex items-center justify-center gap-2 rounded-none border border-white/45 px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.06em] text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white/10 sm:px-9"
            >
              <MailIconOutline />
              Email us
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function UndertakingCopy({ projectName }: { projectName: string }) {
  return (
    <div className="sm:col-span-2 rounded-lg border border-hairline bg-bg p-4 text-xs leading-relaxed text-ink-muted">
      <p className="font-semibold text-ink">Dear Sir,</p>
      <p className="mt-3">
        I/we have examined the tentative plan of Residential Township Project named as{' '}
        <span className="font-semibold text-ink">{projectName || 'the selected project'}</span> and understand that this application is for
        booking consideration subject to the terms, approvals, payment plan, allotment letter, buyer agreement, government levies,
        maintenance deposits, stamp duty, registration charges and other applicable charges.
      </p>
      <p className="mt-3">
        I/we understand this application does not constitute an agreement to sell and does not by itself create entitlement to provisional
        or final allotment. If I/we cancel this application or fail to sign/execute the required documents within the prescribed period,
        the company may treat the application as cancelled and the booking/earnest money may be forfeited as per the application terms.
      </p>
      <p className="mt-3">
        I/we agree to pay installments and additional charges as per the payment plan opted by me/us and understand that failure to pay
        may result in cancellation and forfeiture as per the project application terms.
      </p>
    </div>
  );
}

function SignatureUpload({
  label,
  status,
  onUpload,
  accept = 'image/jpeg,image/png',
  hint,
}: {
  label: string;
  status: SignatureStatus;
  onUpload: (file: File) => void;
  accept?: string;
  hint?: string;
}) {
  return (
    <label className="block sm:col-span-2">
      <span className="text-xs font-semibold text-ink">{label}</span>
      {hint && <span className="mt-1 block text-[11px] font-medium text-ink-muted">{hint}</span>}
      <input
        type="file"
        accept={accept}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void onUpload(file);
          event.target.value = '';
        }}
        className="mt-1 w-full rounded-lg border border-hairline bg-bg px-3 py-2.5 text-sm text-ink outline-none file:mr-3 file:rounded-full file:border-0 file:bg-green file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
      />
      {status.fileName && <span className="mt-2 block text-xs font-semibold text-green">Uploaded: {status.fileName}</span>}
      {status.error && <span className="mt-2 block text-xs text-red-700">{status.error}</span>}
    </label>
  );
}

function CheckboxField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-3 rounded-lg border border-hairline bg-bg p-3 text-sm font-semibold text-ink sm:col-span-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-4 w-4 rounded border-hairline accent-[var(--color-green)]"
      />
      <span>{label}</span>
    </label>
  );
}

function LegalNote({ children }: { children: ReactNode }) {
  return <div className="sm:col-span-2 rounded-lg border border-hairline bg-bg p-4 text-sm leading-relaxed text-ink-muted">{children}</div>;
}

const applicantDeclarationItems = [
  'All cheque/drafts are to be made in favor of "K C G Resorts Pvt Ltd", payable at par only.',
  'Persons signing the application form on behalf of another person, firm, or company shall file proper authorization / power of attorney.',
  'I/we declare that the particulars given by me/us are true and correct and nothing has been concealed.',
  'I/we shall be liable and responsible for cancellation of the booked Residential Plot by the Company if the enclosed document/information is found to be forged or faked.',
  'Any allotment against this application is subject to the terms and conditions attached to this application form and the Allotment Letter / Buyer Agreement.',
  'The terms and conditions shall be applicable to my/our legal heir(s), successor(s), and nominee(s).',
  'I/we undertake to inform the Company of any change in my/our address or any other particulars/information given above until the booked property is registered in my/our name(s).',
  'If I/we fail to update the Company, the particulars shall be deemed correct and letters sent at the recorded address shall be deemed received by me/us.',
  'Where the booking is through a dealer/broker, I/we shall be liable and responsible for any action/inaction of the dealer in respect of the Residential Plot and shall not hold the Company responsible for the same.',
];

const termsAndConditions = [
  'I/we have applied for allotment of Residential Plot in the project named "OPS Divine Greens" to be developed and constructed under lawful arrangement by M/s KCG Resorts Pvt Ltd, situated at Village Gangar and Shamgarh, Tehsil Nilokheri, Sec-16 Taraori, Karnal, Haryana.',
  'The Applicant has applied for provisional allotment of the Plot with full knowledge of all laws, notifications, and rules applicable to this location and this Project.',
  'The Applicant has satisfied himself/herself about the right, interest, and title of the Owners/Company in the land and has understood the arrangements, limitations, and obligations in respect thereof.',
  'The Company shall have the exclusive right to accept or reject this application in its sole discretion.',
  'The provisional allotment is subject to the terms and conditions of this application form; in case of breach, the booking shall not be confirmed and the Applicant shall not be entitled to allotment.',
  'If the application is accepted, the Applicant(s) shall sign, execute, and register the Agreement for Sale. Stamp duty, registration fee, and related expenses shall be borne by the Applicant(s).',
  'If the Applicant(s) fail to sign and register the Agreement for Sale within 60 days from signing this application, the provisional allotment may be cancelled and Earnest Money/part thereof may be forfeited as per applicable RERA rules.',
  'The Total Price includes applicable taxes, GST if applicable, cess, fees, charges, and levies paid/payable by the Company up to 45 days from the date of offer of possession.',
  'If possession is offered and not taken within 45 days, the Plot shall be deemed handed over for liabilities towards taxes, charges, levies, maintenance, and similar dues.',
  'The Project is being developed/marketed on project land under license and other requisite sanctions from the concerned authorities; land and license details are in the Agreement for Sale.',
  'All provisions and obligations in respect of the Plot shall apply to occupiers, substitutes, tenants, licensees, subsequent purchasers, and assignees.',
  'External/peripheral services, government/local authority charges, or charges under any other head shall be payable additionally on proportionate basis by the Applicant.',
  'The Applicant shall use common areas and facilities harmoniously with other occupants and maintenance staff, subject to timely payment of maintenance and electricity charges.',
  'Earnest Money is paid to ensure fulfillment of these terms, and the Applicant authorizes the Company to forfeit Earnest Money/part thereof as per applicable RERA rules in case of breach.',
  'Timely payment of installments as per the opted Payment Plan is the essence of this application and the Agreement for Sale.',
  'The Applicant must make regular payments as per the Payment Plan without depending on demand notices, except in a Development Linked payment plan.',
  'Delay in payment shall attract interest at the rate specified in the concerned State RERA Rules.',
  'If default continues beyond 60 days after notice, the Company may cancel the provisional allotment and refund amounts after applicable forfeiture and interest liabilities, with prior intimation as required.',
  'If any cheque is dishonored, the Applicant shall deposit the cheque amount with dishonor charges and interest within 15 days of intimation; failure may lead to legal action and cancellation.',
  'The Applicant authorizes the Company to adjust all payments first towards interest and lawful outstanding dues against the Plot and shall not object to such adjustment.',
  'The Company shall hand over possession as declared under RERA, unless delayed by Force Majeure, court/tribunal/authority orders, government policy/guidelines, or decisions affecting project development.',
  'If implementation becomes impossible for reasons other than Force Majeure and stated conditions, allotment shall stand terminated and the Company shall refund amounts as per RERA Rules.',
  'On receiving offer of possession, the Applicant shall remit all balance dues, complete required formalities, sign declarations/undertakings and maintenance/electricity agreements if applicable, and pay maintenance security deposit and common maintenance charges before possession and sale deed.',
  'Maintenance Security Deposit shall be payable at the rate of Rs 250/- per sq. yd.',
  'A title deed shall be executed and registered after receipt of total sale consideration, other dues/charges, stamp duty, GST/service tax, registration fee, cesses, documentation charges, incidental expenses, NOC, and required declarations/undertakings.',
  'The title of the Plot shall pass only after execution of the title deed; until then the Plot remains the property of the Company.',
  'If the Applicant fails to take possession within 45 days from offer of possession or extended date, the Company will not be responsible for deterioration and possession will be handed over on an as-is-where-is basis.',
  'Stamp duty, registration charges, and all other incidental/legal expenses for execution and registration of agreements, deeds, or documents shall be borne by the Applicant.',
  'After taking physical possession, the Applicant shall comply with building laws, layout plans, building plans, and applicable state, municipal, and local laws.',
  'At possession, the Applicant shall enter into a maintenance agreement with the Company/nominee/association/authority/maintenance agency and pay maintenance, electricity consumption, and related charges as demanded.',
  'The Applicant shall plan and distribute electrical load in conformity with the electrical systems and shall be responsible for loss or damage from breach.',
  'The Applicant shall take possession by executing necessary indemnities, undertakings, and other documentation prescribed in the application/Agreement for Sale.',
  'Physical possession shall be given by the Sales Manager on the basis of Possession Letter and valid NOC after all dues and formalities are complete.',
  'The Plot shall be used for residential purposes only. Commercial activity is not permitted, and the Applicant shall not alter the Plot area or shape or cause damage/nuisance.',
  'The Applicant/Plot Owner shall ensure installation of Solar Water Heating Plant as per government policy and indemnify the Company for any penalty caused by non-compliance.',
  'The Applicant shall not install, operate, or use any generator set in open area.',
  'The Applicant shall not sink, drill, install, or commission any well, bore well, or tube well within or outside the Plot area.',
  'The Applicant shall keep postal address, email address, and mobile number updated with the Company. Communications sent to the recorded address shall be deemed received.',
  'For joint Applicants, communication sent to the first Applicant at the provided postal/email address shall be considered served on all Applicants unless separate addresses are provided in writing.',
  'The Applicant may avail loan from financial institutions/banks, but the Company is not responsible if finance is refused, delayed, or not disbursed.',
  'The Applicant agrees not to hold the Company liable for any refusal of loan/financial assistance by any bank or financial institution.',
  'Where a long-term payment plan with a financial institution/bank is opted, the sale deed shall be executed as per such institution/bank arrangements.',
  'The Applicant shall sign all papers/documents and do all acts necessary for safeguarding the interest of the Company and other applicants in the Project.',
  'The Applicant covenants to pay all amounts due and observe all conditions, and shall indemnify the Company against losses due to non-payment or non-performance.',
  'For non-resident/foreign national Applicants or payments in foreign currency, compliance with FEMA, RBI rules, and applicable laws is solely the Applicant responsibility.',
  'Any refund or transfer of security for such Applicant shall be made according to FEMA, RBI rules, and applicable law; the Company accepts no responsibility for Applicant non-compliance.',
  'The Company is not responsible for third-party payments/remittances made on behalf of Applicant(s), and receipts shall be issued in favor of Applicant(s) only.',
  'The Applicant agrees that the Company may join as an affected party in any suit/complaint where Company rights may be affected.',
  'The Applicant authorizes the Company to communicate by email and SMS for notices, reminders, and project information.',
  'If any phrase, sentence, clause, or paragraph is declared invalid by final order, the remaining terms shall remain valid and binding.',
  'Any delay, indulgence, forbearance, or time given by the Company shall not be treated as waiver of breach or non-compliance.',
  'This application becomes complete and binding only when signed by the Company through its Authorized Signatory at the Registered Office in Karnal after receiving copies duly signed by Applicant(s).',
  'For all intents and purposes, singular shall include plural.',
  'This application shall be construed, interpreted, governed, and applied according to the laws, rules, and regulations of India.',
  'I/we have fully read and understood the terms and conditions and agree to abide by them, including the terms of the Agreement for Sale.',
  'I/we understand the Company is not required to send reminders/notices for my/our obligations and I/we shall be liable for consequences of default.',
  'I/we confirm that explanations and clarifications have been sought and provided, and I/we sign this application fully conscious of liabilities, obligations, and possible forfeiture of Earnest Money or booking amount.',
  'In case of cancellation, forfeiture, refund, or any other termination, I/we shall have no right, title, interest, or lien on the Plot applied for or provisionally/finally allotted.',
];

export function CustomerApplicationPage() {
  const { session, logout, openModal } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const email = session?.email ?? '';
  const [docs, setDocs] = useAccountCustomerDocs(email, session?.userId);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Wizard-level message shown above every page (e.g. why a new plot was refused). */
  const [notice, setNotice] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageDirection, setPageDirection] = useState<'forward' | 'back'>('forward');
  const [paying, setPaying] = useState(false);
  const [payingCash, setPayingCash] = useState(false);
  const [payingRtgsNeft, setPayingRtgsNeft] = useState(false);
  const [downloadingReceipt, setDownloadingReceipt] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);

  const persist = (next: CustomerDocState) => {
    setDocs(next);
    store.saveCustomerDocs(email, next);
  };

  const updateForm = <T extends FieldName>(field: T, value: BookingApplicationFormData[T]) => {
    persist({
      ...docs,
      bookingApplication: {
        ...docs.bookingApplication,
        formData: { ...docs.bookingApplication.formData, [field]: value },
        error: null,
      },
    });
  };

  const applyFormUpdates = (updates: Partial<BookingApplicationFormData>) => {
    persist({
      ...docs,
      bookingApplication: {
        ...docs.bookingApplication,
        formData: { ...docs.bookingApplication.formData, ...updates },
        error: null,
      },
    });
  };

  // "Book Plot" on the Available Plots listing hands off the chosen unit via
  // navigation state so the form opens pre-filled instead of asking the
  // customer to retype what they already picked. Runs once on arrival only —
  // it must not keep re-applying and clobber edits if the customer navigates
  // back to this page later. The unit's inventory id is stashed into
  // bookingApplication (persisted wizard state) here so the booking payment can
  // lock the plot even after a reload — bookingApplication is itself persisted,
  // so once captured it survives without needing the navigation state again.
  useEffect(() => {
    const unit = (location.state as { unit?: InventoryUnit } | null)?.unit;
    if (!unit) return;

    const booking = docs.bookingApplication;

    // The wizard holds one booking at a time (single per-customer record). When
    // the customer deliberately picks a *different* plot, start a completely
    // clean booking: nothing from the previous one carries over, so Aadhaar is
    // verified again, every document re-uploaded and the details re-entered.
    // A paid booking that was never submitted is protected instead.
    const decision = decideIncomingUnit(docs, unit);
    if (decision === 'blocked') {
      setNotice(BLOCKED_NEW_PLOT_MESSAGE);
      navigate(location.pathname, { replace: true, state: {} });
      return;
    }
    if (decision === 'new-booking') {
      persist(startNewPlotBooking(docs, unit));
      setCurrentPage(0);
      navigate(location.pathname, { replace: true, state: {} });
      return;
    }

    let nextFormData = booking.formData;
    if (!booking.formData.projectId) {
      const matchedProject = applicationProjects.find(
        (project) => unit.project_name && project.label.toLowerCase().includes(unit.project_name.toLowerCase()),
      );
      nextFormData = {
        ...booking.formData,
        ...(matchedProject ? { projectId: matchedProject.id } : {}),
        unitNo: unit.unit_number ?? booking.formData.unitNo,
        plotAreaSqYd: unit.area_sqyd != null ? String(unit.area_sqyd) : booking.formData.plotAreaSqYd,
        plotAreaSqMtr: unit.area_sqmt != null ? String(unit.area_sqmt) : booking.formData.plotAreaSqMtr,
        unitType: unit.unit_type ?? booking.formData.unitType,
      };
    }
    // Only bind the inventory id on a fresh application — never overwrite one the
    // customer has already progressed with, and don't attach a stale unit to a
    // booking that's already underway for a different plot.
    const bindInventory = !booking.inventoryId && !booking.formData.projectId && !!unit.id;
    const nextInventoryId = bindInventory ? unit.id : booking.inventoryId;

    if (nextFormData !== booking.formData || nextInventoryId !== booking.inventoryId) {
      persist({
        ...docs,
        bookingApplication: {
          ...booking,
          formData: nextFormData,
          inventoryId: nextInventoryId,
          inventoryUnitNumber: bindInventory ? unit.unit_number ?? null : booking.inventoryUnitNumber,
          error: null,
        },
      });
    }

    navigate(location.pathname, { replace: true, state: {} });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Uploads stored on this device lose their base64 copy once synced, and their
  // signed URLs expire — refresh only those links on entry (ownership and type
  // are re-checked for each), so the PDF can still embed the real images. Every
  // upload is verified again with the server right before submission.
  useEffect(() => {
    if (!session) return;
    const { token, email, userId } = session;
    let cancelled = false;

    void (async () => {
      const refreshes = await refreshStaleIdentityDocs(
        store.loadCustomerDocs(email),
        userId,
        (documentId) => getDocument(token, documentId),
        Date.now(),
      );
      if (cancelled || !refreshes.length) return;
      const next = applyIdentityDocRefresh(store.loadCustomerDocs(email), refreshes);
      if (!next) return;
      store.saveCustomerDocs(email, next);
      setDocs(next);
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  useEffect(() => {
    if (!session || docs.cancelledCheque.documentId || !docs.cancelledCheque.dataUrl) return;
    const { token, email } = session;
    let cancelled = false;

    void (async () => {
      try {
        const file = dataUrlToFile(docs.cancelledCheque.dataUrl as string, docs.cancelledCheque.fileName || 'cancelled-cheque.png');
        const uploaded = await uploadCancelledCheque(token, file);
        if (cancelled) return;
        const latest = store.loadCustomerDocs(email);
        store.saveCustomerDocs(email, {
          ...latest,
          cancelledCheque: {
            ...latest.cancelledCheque,
            documentId: uploaded.id,
            signedUrl: uploaded.signed_url,
            signedUrlExpiresAt: Date.now() + uploaded.signed_url_expires_in * 1000,
            error: null,
          },
        });
        setDocs(store.loadCustomerDocs(email));
      } catch (err) {
        if (cancelled) return;
        const latest = store.loadCustomerDocs(email);
        store.saveCustomerDocs(email, {
          ...latest,
          cancelledCheque: {
            ...latest.cancelledCheque,
            error: err instanceof Error ? err.message : 'Could not upload cancelled cheque.',
          },
        });
        setDocs(store.loadCustomerDocs(email));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [docs.cancelledCheque.dataUrl, docs.cancelledCheque.documentId, docs.cancelledCheque.fileName, session, setDocs]);

  useEffect(() => {
    if (!session) {
      setBookings([]);
      return;
    }
    let cancelled = false;
    listMyBookings(session.token)
      .then((records) => {
        if (!cancelled) setBookings(records);
      })
      .catch(() => {
        if (!cancelled) setBookings([]);
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  // OPS Divine Greens is sold out (see isSoldOut below) — keep the wizard on the
  // project page. Declared before the early return so the hook order is stable.
  const soldOutProjectSelected = docs.bookingApplication.formData.projectId === 'ops-divine-greens';
  useEffect(() => {
    if (soldOutProjectSelected && currentPage !== 0) {
      setCurrentPage(0);
    }
  }, [soldOutProjectSelected, currentPage]);

  // Payment plan: the list for this project and a live server preview of the
  // chosen plan for the prices entered. The booking amount is that preview's
  // first instalment. Once the booking payment is made the plan and prices are
  // locked to the snapshot it was paid against, so nothing is re-previewed.
  /** Pricing fields whose value was auto-filled (vs typed) - auto-calculation
   * may replace those, never a value the customer typed. */
  const autoFilledPricing = useRef<Set<PricingField>>(new Set());
  const planForm = docs.bookingApplication.formData;
  const planLocked = store.isBookingPaymentComplete(docs.payment);
  const plan = usePaymentPlanPreview({
    projectId: planForm.projectId || null,
    planCode: planForm.paymentPlanCode,
    prices: {
      salePrice: parseAmount(planForm.basicSalePrice),
      plcAmount: parseAmount(planForm.plcPrice),
      ifmsAmount: parseAmount(planForm.ifmsAmount),
      camAmount: parseAmount(planForm.camAmount),
    },
    enabled: !planLocked,
  });

  // Copy the preview's total and booking amount into the form (they're printed
  // on the application and shown on page 2). Only ever from a preview that
  // matches the current inputs - see BOOKING_AMOUNT_CLEARED / pricingCalc.ts.
  useEffect(() => {
    const preview = plan.preview;
    if (planLocked || !preview) return;
    const current = docs.bookingApplication.formData;
    const updates: Partial<BookingApplicationFormData> = {
      totalAmount: String(preview.total),
      amountInFigure: String(preview.total),
      totalAmountWords: amountToIndianWords(preview.total),
      totalPlotAmount: String(preview.total),
      bookingAmount: String(preview.booking_amount),
      bookingAmountWords: amountToIndianWords(preview.booking_amount),
    };
    const changed = (Object.keys(updates) as Array<keyof BookingApplicationFormData>).some(
      (key) => current[key] !== updates[key],
    );
    if (changed) applyFormUpdates(updates);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan.preview, planLocked]);

  // Keep Total (A+B+C+D) / amount in figure / words in step with the prices
  // even when nothing is being typed - e.g. a saved draft opened again, or the
  // plan preview service being unavailable. Edits recompute them directly.
  const localTotals = pricingTotalFields(planForm);
  useEffect(() => {
    if (planLocked) return;
    const current = docs.bookingApplication.formData;
    if (current.totalAmount !== localTotals.totalAmount || current.totalAmountWords !== localTotals.totalAmountWords) {
      applyFormUpdates(localTotals);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localTotals.totalAmount, planLocked]);

  if (!session) return <Navigate to="/" replace />;

  // Aadhaar QR verification (Documents page) already extracts name/DOB/gender/guardian/
  // address - autofill from that cached result instead of asking the customer to retype
  // it here. Only overwrites a field when the QR actually had a value for it.
  const handleAutofillFromAadhaar = () => {
    const a = docs.aadhar;
    if (!a.name && !a.dob && !a.maskedAadhaar) {
      setError('Verify the Aadhaar QR on the Documents page first, then come back and autofill.');
      return;
    }
    const updates: Partial<BookingApplicationFormData> = {};
    if (a.name) updates.applicantName = a.name;
    if (a.careOf) updates.guardianName = a.careOf;
    if (a.dob) updates.dob = formatAadhaarDob(a.dob);
    if (a.gender) updates.gender = mapAadhaarGender(a.gender);
    if (a.maskedAadhaar) updates.aadhaar = a.maskedAadhaar;
    if (a.address) updates.permanentAddress = a.address;
    applyFormUpdates(updates);
    setError(null);
  };

  // Pricing inputs - every field stays free to type in; see pricingCalc.ts for
  // the auto-calculation rules (rate × area → price, totals, and never
  // overwriting a value the customer typed themselves).
  const changePricing = (change: PricingChange) => {
    if (planLocked) return;
    const { updates, autoFilled } = applyPricingChange(
      docs.bookingApplication.formData,
      change,
      autoFilledPricing.current,
    );
    autoFilledPricing.current = autoFilled;
    applyFormUpdates(updates);
  };
  const updateRate = (row: PriceRowKind, value: string) => changePricing({ field: 'rate', row, value });
  const updatePrice = (row: PriceRowKind, value: string) => changePricing({ field: 'price', row, value });
  const updatePlotAreaSqYd = (value: string) => changePricing({ field: 'area', value });
  const updateCamDuration = (value: string) => changePricing({ field: 'camDuration', value });
  const updatePaymentPlan = (code: string) => {
    if (planLocked) return;
    applyFormUpdates({ paymentPlanCode: code, ...BOOKING_AMOUNT_CLEARED });
  };

  const handleSignatureUpload = async (
    kind: 'applicant' | 'coApplicant' | 'cancelledCheque' | 'paymentProof',
    file: File,
  ) => {
    const key =
      kind === 'applicant'
        ? 'applicantSignature'
        : kind === 'coApplicant'
          ? 'coApplicantSignature'
          : kind === 'paymentProof'
            ? 'paymentProof'
            : 'cancelledCheque';
    try {
      const dataUrl = await blobToDataUrl(file);
      const uploaded = kind === 'cancelledCheque' ? await uploadCancelledCheque(session.token, file) : null;
      persist({
        ...docs,
        [key]: {
          fileName: file.name,
          fileSize: file.size,
          uploadedAt: new Date().toISOString(),
          dataUrl,
          documentId: uploaded?.id ?? null,
          signedUrl: uploaded?.signed_url ?? null,
          signedUrlExpiresAt: uploaded ? Date.now() + uploaded.signed_url_expires_in * 1000 : null,
          error: null,
        },
      });
    } catch (err) {
      persist({
        ...docs,
        [key]: {
          ...docs[key],
          error: err instanceof Error ? err.message : 'Could not read signature image.',
        },
      });
    }
  };

  // A confirmed payment for less than the plan's booking instalment is not
  // acceptable - reject it rather than marking the booking paid.
  const isShortPayment = (paidAmount: number) => bookingDueAmount > 0 && paidAmount + 1 < bookingDueAmount;

  const describePaymentError = (err: unknown): string => {
    if (err instanceof ApiError) {
      if (err.status === 401) {
        logout();
        openModal('signin', 'customer');
      }
      // The plan was retired between preview and payment: reload the list so
      // the customer can choose again.
      if (err.detail === 'payment_plan_not_found') plan.reloadPlans();
      return err.message;
    }
    return err instanceof Error ? err.message : 'Something went wrong. Please try again.';
  };

  /** Saves a settled booking payment together with the plan snapshot it was
   * made against (locks the plan; feeds the PDF and the upload's total). */
  const persistBookingPayment = (record: PaymentRecord, paidPlan: PaymentPlanPreview, verified: boolean, extra?: Partial<CustomerDocState['payment']>) => {
    persist({
      ...docs,
      bookingApplication: { ...docs.bookingApplication, planPreview: paidPlan },
      payment: {
        paymentId: record.id,
        amount: record.amount,
        status: verified ? 'paid' : 'failed',
        method: record.method,
        razorpayOrderId: record.razorpay_order_id ?? null,
        razorpayPaymentId: record.razorpay_payment_id ?? null,
        paidAt: verified ? new Date().toISOString() : null,
        inventoryStatus: record.inventory_status ?? null,
        inventoryConflictReason: record.inventory_conflict_reason ?? null,
        error: verified ? null : 'Payment could not be verified. Please try again or contact support.',
        ...extra,
      },
    });
  };

  const handlePayNow = async () => {
    if (!ONLINE_PAYMENTS_ENABLED) {
      setPaymentError('Online payments are temporarily unavailable while Razorpay is being configured. Please use cash or bank transfer.');
      return;
    }
    if (typeof bookingPlan === 'string') {
      setPaymentError(bookingPlan);
      return;
    }
    const { amount, selection, snapshot, inventoryId } = bookingPlan;
    setPaying(true);
    setPaymentError(null);
    try {
      const order = await createPaymentOrder(session.token, amount, {
        purpose: 'plot_booking',
        inventoryId,
        plan: selection,
      });
      if (!order.razorpay_key_id || !order.razorpay_order_id || !Number.isSafeInteger(order.amount_paise) || order.amount_paise <= 0) {
        throw new Error('Razorpay is not configured on the payment server yet.');
      }
      const result = await openRazorpayCheckout({
        keyId: order.razorpay_key_id,
        amountPaise: order.amount_paise,
        currency: order.currency,
        orderId: order.razorpay_order_id,
        name: 'Divine Vision Infratech',
        description: 'Plot booking payment',
        prefillEmail: session.email,
        prefillName: docs.bookingApplication.formData.applicantName,
      });
      const record = await verifyRazorpayPayment(session.token, result);
      if (isShortPayment(record.amount)) {
        setPaymentError('Please correct the amount.');
        return;
      }
      persistBookingPayment(record, snapshot, record.verified, {
        razorpayOrderId: record.razorpay_order_id ?? result.razorpay_order_id,
        razorpayPaymentId: record.razorpay_payment_id ?? result.razorpay_payment_id,
      });
      if (record.verified) clearPendingUnit(session.email);
      else setPaymentError('Payment could not be verified. Please try again or contact support.');
    } catch (err) {
      setPaymentError(describePaymentError(err));
    } finally {
      setPaying(false);
    }
  };

  const handlePayByCash = async () => {
    if (typeof bookingPlan === 'string') {
      setPaymentError(bookingPlan);
      return;
    }
    const { amount, selection, snapshot, inventoryId } = bookingPlan;
    setPayingCash(true);
    setPaymentError(null);
    try {
      const record = await recordCashPayment(
        session.token,
        amount,
        'Cash recorded from booking application final page.',
        { purpose: 'plot_booking', inventoryId, plan: selection },
      );
      if (isShortPayment(record.amount)) {
        setPaymentError('Please correct the amount.');
        return;
      }
      persistBookingPayment(record, snapshot, true);
      // Booking is on record — drop the "pending unit" (see handlePayNow).
      clearPendingUnit(session.email);
    } catch (err) {
      setPaymentError(describePaymentError(err));
    } finally {
      setPayingCash(false);
    }
  };

  // Confirms an already-completed NEFT/RTGS transfer (UTR number) or a cheque
  // (cheque number), both entered as "Cheque / DD / UTR / reference no." on the
  // "Fill application form" page. Each creates a payment + inventory-lock
  // record exactly like cash, carrying the chosen payment plan, so the
  // generated packet is held for KYC review the same way.
  const handleConfirmBankPayment = async (method: 'rtgs_neft' | 'cheque') => {
    if (typeof bookingPlan === 'string') {
      setPaymentError(bookingPlan);
      return;
    }
    const reference = form.chequeNo.trim();
    if (!reference) {
      setPaymentError(
        method === 'cheque'
          ? 'Enter the cheque number on the "Fill application form" page before confirming.'
          : 'Enter the NEFT / RTGS UTR number on the "Fill application form" page before confirming.',
      );
      return;
    }
    const { amount, selection, snapshot, inventoryId } = bookingPlan;
    setPayingRtgsNeft(true);
    setPaymentError(null);
    try {
      const record = await recordCashPayment(
        session.token,
        amount,
        method === 'cheque'
          ? 'Cheque recorded from booking application final page.'
          : 'NEFT/RTGS transfer recorded from booking application final page.',
        { purpose: 'plot_booking', inventoryId, plan: selection },
        method,
        reference,
      );
      if (isShortPayment(record.amount)) {
        setPaymentError('Please correct the amount.');
        return;
      }
      persistBookingPayment(record, snapshot, true);
      // Booking is on record — drop the "pending unit" (see handlePayNow).
      clearPendingUnit(session.email);
    } catch (err) {
      setPaymentError(describePaymentError(err));
    } finally {
      setPayingRtgsNeft(false);
    }
  };

  const handleDownloadPaymentReceipt = async () => {
    if (docs.payment.status !== 'paid') {
      setPaymentError('Complete payment before downloading the receipt.');
      return;
    }
    setDownloadingReceipt(true);
    setPaymentError(null);
    try {
      const blob = await generatePaymentReceiptPdf({
        formData: docs.bookingApplication.formData,
        paymentInfo: docs.payment,
      });
      const projectId = docs.bookingApplication.formData.projectId || 'project';
      const paymentId = docs.payment.paymentId || Date.now();
      downloadPdfBlob(blob, `${projectId}-payment-receipt-${paymentId}.pdf`);
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : 'Could not download the payment receipt.');
    } finally {
      setDownloadingReceipt(false);
    }
  };

  /** Upload answered 409 `booking_application_exists`: the application for this
   * booking payment is already on the server. Find its document id on the
   * profile and record the submission as done. */
  const adoptExistingApplication = async (fileName: string, pdfDataUrl: string) => {
    let documentId: string | null = null;
    let bookingId: string | null = null;
    try {
      const profileData = await getCustomerProfileShared(session.token, true);
      const match = profileBookings(profileData).find(
        (booking) =>
          (!!docs.payment.paymentId &&
            (booking.payment_id === docs.payment.paymentId || booking.booking_payment_id === docs.payment.paymentId)) ||
          (!!docs.bookingApplication.inventoryId && booking.inventory_id === docs.bookingApplication.inventoryId),
      );
      documentId = match?.backend_document_id ?? match?.document_id ?? null;
      bookingId = match?.booking_id ?? null;
    } catch {
      // Profile unavailable - fall through to the message below.
    }
    if (!documentId) {
      setError('Your application for this booking was already submitted. You can find it on your profile.');
      return;
    }
    const next: CustomerDocState = {
      ...docs,
      bookingApplication: {
        ...docs.bookingApplication,
        generatedAt: new Date().toISOString(),
        pdfFileName: fileName,
        pdfDataUrl,
        backendDocumentId: documentId,
        bookingId: bookingId ?? docs.bookingApplication.bookingId,
        error: null,
      },
    };
    persist(next);
    store.saveApplicantContactSnapshot(session.email, next);
  };

  const handleGenerate = async () => {
    const applicantSignature = docs.applicantSignature.dataUrl;
    // Whether a co-applicant exists is set via the checkbox on the PAN card & signatures
    // tile (Documents page) - the single source of truth for whether their signature/photo
    // are required, not whatever happens to be typed into the name field below.
    const hasCoApplicant = docs.hasCoApplicant;
    // Either a backend-tracked payment (online, cash, or a confirmed NEFT/RTGS
    // transfer) is complete, or a manual offline instrument (cheque / DD /
    // online transfer / other) has been captured on the "Fill application
    // form" page.
    const onlinePaymentComplete = store.isBookingPaymentComplete(docs.payment);
    // Once the payment side is done, the checklist below is still required —
    // it's what gets submitted for KYC review, not a signal that KYC is
    // somehow blocking the submission. Say so on every checklist error while
    // the booking is paid-but-unverified and no packet exists yet, so the
    // customer doesn't read a routine "accept this checkbox" prompt as a
    // KYC-related failure.
    const kycReminder =
      onlinePaymentComplete && !applicationSubmitted
        ? ' This step is required to submit your application for KYC review — the filled PDF stays locked for download until our team verifies your KYC, even after you submit it.'
        : '';
    const fail = (message: string) => setError(message + kycReminder);
    if (!session || !hasCurrentAadhaarVerification(docs, session.userId)) {
      fail('Verify Aadhaar for this plot booking using the currently signed-in account before submitting the application.');
      return;
    }
    if (!onlinePaymentComplete && !offlinePaymentEntered) {
      fail(
        'Complete the plot booking payment (online, cash, or a confirmed cheque or NEFT/RTGS payment), or enter the demand draft / other payment mode, reference number and amount on the "Fill application form" page, before generating the application PDF.',
      );
      return;
    }
    if (!docs.bookingApplication.formData.projectId) {
      fail('Select the project before generating the application PDF.');
      return;
    }
    if (!docs.aadharFront.documentId || (!docs.aadharFront.dataUrl && !docs.aadharFront.signedUrl)) {
      fail('Upload the Aadhaar front photo before generating the application PDF.');
      return;
    }
    if (!docs.aadharBack.documentId || (!docs.aadharBack.dataUrl && !docs.aadharBack.signedUrl)) {
      fail('Upload the Aadhaar back photo before generating the application PDF.');
      return;
    }
    if (!docs.pan.documentId || (!docs.pan.dataUrl && !docs.pan.signedUrl)) {
      fail('Upload the PAN card photo before generating the application PDF.');
      return;
    }
    if (!docs.applicantPhoto.documentId || (!docs.applicantPhoto.dataUrl && !docs.applicantPhoto.signedUrl)) {
      fail('Upload the applicant photo before generating the application PDF.');
      return;
    }
    if (hasCoApplicant && (!docs.coApplicantPhoto.documentId || (!docs.coApplicantPhoto.dataUrl && !docs.coApplicantPhoto.signedUrl))) {
      fail('Upload the co-applicant photo before generating the application PDF.');
      return;
    }
    if (!applicantSignature) {
      fail('Upload the first applicant signature before generating the application PDF.');
      return;
    }
    if (hasCoApplicant && !docs.coApplicantSignature.dataUrl) {
      fail('Upload the co-applicant signature before generating the application PDF.');
      return;
    }
    if (!docs.cancelledCheque.documentId || (!docs.cancelledCheque.dataUrl && !docs.cancelledCheque.signedUrl)) {
      fail('Upload a cancelled cheque before generating the application PDF.');
      return;
    }
    if (!docs.bookingApplication.formData.pricingNotesAccepted) {
      fail('Accept the pricing notes before generating the application PDF.');
      return;
    }
    if (!docs.bookingApplication.formData.applicantDeclarationAccepted) {
      fail('Accept the applicant declaration before generating the application PDF.');
      return;
    }
    if (!docs.bookingApplication.formData.termsAccepted) {
      fail('Accept the terms and conditions before generating the application PDF.');
      return;
    }
    if (!docs.bookingApplication.formData.paymentPlanAccepted) {
      fail('Accept the payment plan before generating the application PDF.');
      return;
    }
    if (!docs.bookingApplication.formData.checklistAccepted) {
      fail('Confirm the application checklist before generating the application PDF.');
      return;
    }
    setGenerating(true);
    setError(null);
    try {
      const unusable = await findUnusableIdentityDocs(docs, hasCoApplicant, session.userId, (documentId) =>
        getDocument(session.token, documentId),
      );
      if (unusable.length) {
        persist(resetIdentityDocs(docs, unusable.map(({ key }) => key)));
        setError(`These uploads are no longer available on this account: ${unusable.map(({ label }) => label).join(', ')}. Upload them again before submitting for KYC review.`);
        return;
      }

      const blob = await generateApplicationPdf({
        formData: docs.bookingApplication.formData,
        applicantSignatureDataUrl: applicantSignature,
        coApplicantSignatureDataUrl: docs.coApplicantSignature.dataUrl,
        applicantPhotoSource: docs.applicantPhoto.dataUrl || docs.applicantPhoto.signedUrl,
        coApplicantPhotoSource: docs.coApplicantPhoto.dataUrl || docs.coApplicantPhoto.signedUrl,
        hasCoApplicant,
        paymentInfo: docs.payment,
        planPreview: activePlan,
        identityAttachments: [
          {
            title: 'Aadhaar Card - Front',
            fileName: docs.aadharFront.fileName,
            dataUrl: docs.aadharFront.dataUrl,
            signedUrl: docs.aadharFront.signedUrl,
          },
          {
            title: 'Aadhaar Card - Back',
            fileName: docs.aadharBack.fileName,
            dataUrl: docs.aadharBack.dataUrl,
            signedUrl: docs.aadharBack.signedUrl,
          },
          {
            title: 'PAN Card',
            fileName: docs.pan.fileName,
            dataUrl: docs.pan.dataUrl,
            signedUrl: docs.pan.signedUrl,
          },
          {
            title: 'Cancelled Cheque',
            fileName: docs.cancelledCheque.fileName,
            dataUrl: docs.cancelledCheque.dataUrl,
            signedUrl: docs.cancelledCheque.signedUrl,
          },
          ...(docs.paymentProof.dataUrl
            ? [
                {
                  title: 'Payment Proof - Cheque / DD / UTR',
                  fileName: docs.paymentProof.fileName,
                  dataUrl: docs.paymentProof.dataUrl,
                },
              ]
            : []),
        ],
      });
      const fileName = `${docs.bookingApplication.formData.projectId || 'project'}-booking-application-${Date.now()}.pdf`;
      const pdfFile = blobToFile(blob, fileName);
      const pdfDataUrl = await blobToDataUrl(blob);

      // Offline payment (cheque / DD / UTR) has no payment reference for the
      // backend's document endpoint — keep the packet local so the customer
      // still gets it, and submit the physical instrument to the sales desk.
      if (!onlinePaymentComplete) {
        persist({
          ...docs,
          bookingApplication: {
            ...docs.bookingApplication,
            generatedAt: new Date().toISOString(),
            pdfFileName: fileName,
            pdfDataUrl,
            backendDocumentId: null,
            signedUrl: null,
            signedUrlExpiresAt: null,
            error: null,
          },
        });
        store.saveApplicantContactSnapshot(session.email, docs);
        openPdfBlob(blob);
        return;
      }

      if (!docs.payment.paymentId) {
        setError('Payment reference is missing. Please complete payment again before generating the application PDF.');
        return;
      }

      const paidPlan = docs.bookingApplication.planPreview;
      const totalForPlan = paidPlan?.total ?? (parseAmount(form.totalPlotAmount) || parseAmount(form.totalAmount));
      if (totalForPlan <= 0) {
        setError('Enter the Total Plot Amount on the Pricing page before generating the application PDF.');
        return;
      }
      if (docs.payment.amount && totalForPlan < docs.payment.amount) {
        setError('The Total Plot Amount is less than the booking amount already paid. Please correct it on the Pricing page.');
        return;
      }

      try {
        const backendDoc = await uploadGeneratedApplicationPdf(session.token, {
          file: pdfFile,
          projectId: docs.bookingApplication.formData.projectId,
          paymentId: docs.payment.paymentId,
          inventoryId: docs.bookingApplication.inventoryId,
          razorpayOrderId: docs.payment.razorpayOrderId,
          razorpayPaymentId: docs.payment.razorpayPaymentId,
          aadhaarVerificationId: docs.aadhar.verificationId as string,
          kycDocumentIds: kycDocumentIdsFor(docs, hasCoApplicant),
          formData: serializeFormData(docs.bookingApplication.formData, hasCoApplicant, paidPlan),
        });
        // Always record the accepted submission, even if the KYC links failed,
        // so the same payment is never uploaded twice. The uploads stay on
        // this booking until the customer starts a different plot.
        const { state: submittedState, warning } = applySubmissionResult(docs, backendDoc, {
          fileName,
          pdfDataUrl,
          now: Date.now(),
        });
        persist(submittedState);
        store.saveApplicantContactSnapshot(session.email, submittedState);
        if (warning) setError(warning);
        // The plot booking (online/cash payment) is held for admin KYC review —
        // don't hand the customer their own copy of the filled application
        // packet until that booking shows up verified in `bookings`. The
        // "Open generated PDF" control enforces the same rule once persisted.
        if (approvedBooking) {
          openPdfBlob(blob);
        }
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          logout();
          openModal('signin', 'customer');
          return;
        }
        // This booking payment already has an application on the server (e.g. a
        // retry after a network error): it succeeded - pick up its id from the
        // profile instead of reporting a failure.
        if (err instanceof ApiError && err.status === 409 && err.detail === 'booking_application_exists') {
          await adoptExistingApplication(fileName, pdfDataUrl);
          return;
        }
        throw err;
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        openModal('signin', 'customer');
        return;
      }
      const message = err instanceof Error ? err.message : 'Could not generate the application PDF.';
      setError(message);
      persist({ ...docs, bookingApplication: { ...docs.bookingApplication, error: message } });
    } finally {
      setGenerating(false);
    }
  };

  const form = docs.bookingApplication.formData;
  // A payment is only "complete" for this flow once it carries a paymentId — the
  // backend needs that reference to attach the generated PDF. A record marked
  // paid but without an id (e.g. paid under an older build before the field
  // existed) is treated as still pending so the payment controls stay available
  // and the customer has a way to record it again rather than hitting a dead end.
  const paymentComplete = store.isBookingPaymentComplete(docs.payment);
  const paymentNeedsReference = docs.payment.status === 'paid' && !docs.payment.paymentId;
  // The plan schedule in force: the snapshot the booking was paid against once
  // paid, otherwise the live preview for the current plan + prices. The booking
  // amount is that plan's first instalment - never a fixed percentage.
  const activePlan: PaymentPlanPreview | null = planLocked ? docs.bookingApplication.planPreview : plan.preview;
  const bookingDueAmount = activePlan?.booking_amount ?? 0;
  /** What a booking payment needs, or why it can't be made yet. */
  const bookingPlan: string | { amount: number; selection: BookingPlanSelection; snapshot: PaymentPlanPreview; inventoryId: string } = (() => {
    if (!form.paymentPlanCode) return 'Choose a payment plan on the Pricing page first.';
    if (!plan.selection) return 'Enter the Basic Sale Price on the Pricing page first.';
    if (plan.previewError) return plan.previewError;
    if (!plan.ready || !plan.preview) return 'The instalments are still being calculated. Please wait a moment.';
    if (!docs.bookingApplication.inventoryId) {
      return 'We could not identify the plot for this booking. Please start the booking from Available Plots ("Book Plot").';
    }
    return {
      amount: plan.preview.booking_amount,
      selection: plan.selection,
      snapshot: plan.preview,
      inventoryId: docs.bookingApplication.inventoryId,
    };
  })();
  const bookingPlanReady = typeof bookingPlan !== 'string';
  const bookingPlanBlocker = typeof bookingPlan === 'string' ? bookingPlan : null;
  const onlineAmountTooLarge = bookingDueAmount > ONLINE_PAYMENT_LIMIT;
  const bankPaymentMode =
    form.paymentMode.trim() === CHEQUE_PAYMENT_MODE ? 'cheque' : form.paymentMode.trim() === RTGS_NEFT_PAYMENT_MODE ? 'rtgs_neft' : null;
  const impliedRatePerSqYd =
    parseAmount(form.plotAreaSqYd) > 0 && parseAmount(form.basicSalePrice) > 0
      ? parseAmount(form.basicSalePrice) / parseAmount(form.plotAreaSqYd)
      : null;
  const rateLooksOff =
    impliedRatePerSqYd != null &&
    (impliedRatePerSqYd < RATE_PER_SQ_YD_HINT_RANGE.min || impliedRatePerSqYd > RATE_PER_SQ_YD_HINT_RANGE.max);
  // Manual offline instrument (cheque / DD / online transfer / other) captured
  // on Page 2: mode + a reference no. + a positive amount. This unlocks PDF
  // generation without a backend-tracked payment — see MANUAL_OFFLINE_PAYMENT_MODES.
  // NEFT/RTGS is deliberately excluded: it's confirmed via handleConfirmRtgsNeft
  // instead, which creates a real payment record and keeps the packet KYC-gated
  // like cash/online, rather than releasing it the moment the fields are typed.
  const offlinePaymentEntered =
    MANUAL_OFFLINE_PAYMENT_MODES.includes(form.paymentMode.trim()) &&
    form.chequeNo.trim() !== '' &&
    bookingDueAmount > 0;
  const canGeneratePdf = paymentComplete || offlinePaymentEntered;
  const selectedProject = applicationProjects.find((project) => project.id === form.projectId);
  const currentBookedUnit = docs.bookingApplication.inventoryUnitNumber || form.unitNo;
  const approvedBooking =
    bookings.find(
      (booking) =>
        booking.status === 'booked' &&
        booking.kyc_status === 'verified' &&
        (currentBookedUnit ? booking.unit_number === currentBookedUnit : true),
    ) ?? null;
  // A packet generated after an online/cash booking payment (tracked via
  // backendDocumentId) is held until the plot's KYC review clears — the
  // application form is a KYC artifact, not just a payment receipt. A packet
  // generated from the offline cheque/DD/UTR path (no backendDocumentId, never
  // uploaded to the backend) isn't part of that review and stays unaffected.
  const pdfHeldForKyc = !!docs.bookingApplication.backendDocumentId && !approvedBooking;
  // Accepted by the server for this payment — resubmitting would upload a
  // duplicate application, so Generate is disabled from here on.
  const applicationSubmitted = !!docs.bookingApplication.backendDocumentId;
  // OPS Divine Greens is fully sold — block the form past project selection
  // and surface the sold-out card instead, rather than let a signed-in
  // customer fill out an application for a plot that no longer exists.
  const isSoldOut = form.projectId === 'ops-divine-greens';
  const pageLabels = [
    'Project',
    'Fill application form',
    'First applicant',
    'Co-applicant',
    'Plot',
    'Pricing',
    'Pricing notes',
    'Channel partner',
    'Applicant declaration',
    'Terms',
    'Payment plan',
    'Form 60',
    'Generate',
  ];
  const lastPage = pageLabels.length - 1;
  const goToPage = (nextPage: number) => {
    const bounded = Math.min(Math.max(nextPage, 0), lastPage);
    setPageDirection(bounded >= currentPage ? 'forward' : 'back');
    setCurrentPage(bounded);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <DashboardLayout
      eyebrow="Customer application"
      heading="Project booking application"
      subheading="Select the project, fill the applicant and co-applicant details, upload the required signatures, and generate the project-specific application packet."
      contentLayout="full"
    >
      <div className="mb-5 rounded-lg border border-hairline bg-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 0}
            className="rounded-full border border-hairline px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-green hover:text-green disabled:cursor-not-allowed disabled:opacity-45"
          >
            ← Previous
          </button>
          <div className="text-center">
            <span className="eyebrow-label block text-terracotta">
              Page {currentPage + 1} of {pageLabels.length}
            </span>
            <span className="text-sm font-semibold text-ink">{pageLabels[currentPage]}</span>
          </div>
          <button
            type="button"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === lastPage || isSoldOut}
            title={isSoldOut ? 'OPS Divine Greens is on private release — call or email our sales desk to continue.' : undefined}
            className="rounded-full bg-green px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-green-soft disabled:cursor-not-allowed disabled:opacity-45"
          >
            Next →
          </button>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-bg">
          <div
            className="h-full rounded-full bg-green transition-all duration-300"
            style={{ width: `${((currentPage + 1) / pageLabels.length) * 100}%` }}
          />
        </div>
      </div>

      {notice && (
        <div role="alert" className="mb-5 flex items-start justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <p>{notice}</p>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="shrink-0 text-xs font-semibold underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className={`application-notebook notebook-${pageDirection}`} data-page={currentPage}>
        <Section title="Project">
          <label className="block sm:col-span-2">
            <span className="text-xs font-semibold text-ink">Application form project</span>
            <select
              value={form.projectId}
              onChange={(event) => updateForm('projectId', event.target.value as BookingApplicationFormData['projectId'])}
              className="mt-1 w-full rounded-lg border border-hairline bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
            >
              <option value="">Select project</option>
              {applicationProjects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.label} - {project.location}
                </option>
              ))}
            </select>
          </label>
          {isSoldOut && <SoldOutProjectCard />}
        </Section>

        <Section title="Fill application form">
          <UndertakingCopy projectName={selectedProject?.label ?? ''} />
          <Field
            label="Booking amount remitted (Rs.)"
            type="number"
            value={bookingDueAmount > 0 ? String(bookingDueAmount) : ''}
            onChange={() => {}}
            readOnly
            hint="Auto-calculated: the first instalment of the payment plan chosen on the Pricing page."
          />
          <Field
            label="Amount in words"
            value={bookingDueAmount > 0 ? amountToIndianWords(bookingDueAmount) : ''}
            onChange={() => {}}
            readOnly
          />
          <SelectField
            label="Payment mode"
            value={form.paymentMode}
            onChange={(value) => updateForm('paymentMode', value)}
            options={PAYMENT_MODE_OPTIONS}
            placeholder="Select payment mode"
          />
          <Field
            label="Cheque / DD / UTR / reference no."
            value={form.chequeNo}
            onChange={(value) => updateForm('chequeNo', value)}
          />
          <Field label="Dated" type="date" value={form.chequeDate} onChange={(value) => updateForm('chequeDate', value)} />
          <Field label="Drawn on bank" value={form.bankName} onChange={(value) => updateForm('bankName', value)} />
          {bankPaymentMode ? (
            <div className="sm:col-span-2 rounded-lg border border-hairline bg-bg p-3 text-xs leading-relaxed text-ink-muted">
              Paying by {bankPaymentMode === 'cheque' ? 'cheque' : 'NEFT/RTGS'}? Enter the{' '}
              {bankPaymentMode === 'cheque' ? 'cheque number' : 'UTR number'} above and attach a copy below, then confirm
              the payment on the last (Generate) page. Like an online or cash payment, the application packet stays
              locked until our team verifies your KYC.
            </div>
          ) : (
            <div className="sm:col-span-2 rounded-lg border border-hairline bg-bg p-3 text-xs leading-relaxed text-ink-muted">
              Paying by demand draft or another bank transfer? Enter the mode and reference number above, then attach
              the instrument below. That is enough to generate the application packet on the last page — an online or
              cash transaction is not required.
            </div>
          )}
          <SignatureUpload
            label="First applicant signature for undertaking"
            status={docs.applicantSignature}
            onUpload={(file) => void handleSignatureUpload('applicant', file)}
          />
          <SignatureUpload
            label="Cancelled cheque (mandatory)"
            status={docs.cancelledCheque}
            onUpload={(file) => void handleSignatureUpload('cancelledCheque', file)}
          />
          <SignatureUpload
            label="Payment proof - cheque / DD / NEFT / RTGS / UTR receipt (optional)"
            hint="Image (JPG/PNG) or PDF. Attached to the generated application PDF."
            accept="image/jpeg,image/png,application/pdf"
            status={docs.paymentProof}
            onUpload={(file) => void handleSignatureUpload('paymentProof', file)}
          />
        </Section>

        <Section title="Sole / first applicant">
          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-hairline bg-bg px-4 py-3">
            <p className="text-xs text-ink-muted">
              Already verified Aadhaar via QR on the Documents page? Autofill name, DOB, gender, guardian, and address from it.
            </p>
            <button
              type="button"
              onClick={handleAutofillFromAadhaar}
              className="shrink-0 rounded-full border border-hairline px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-green hover:text-green"
            >
              Autofill from Aadhaar
            </button>
          </div>
          <Field label="Customer name" value={form.applicantName} onChange={(value) => updateForm('applicantName', value)} />
          <Field label="S/o, W/o, D/o, C/o" value={form.guardianName} onChange={(value) => updateForm('guardianName', value)} />
          <Field label="DOB / DOI" type="date" value={form.dob} onChange={(value) => updateForm('dob', value)} />
          <SelectField label="Gender" value={form.gender} onChange={(value) => updateForm('gender', value)} options={GENDER_OPTIONS} />
          <Field label="PAN" value={form.pan} onChange={(value) => updateForm('pan', value.toUpperCase())} />
          <Field label="Aadhaar no." value={form.aadhaar} onChange={(value) => updateForm('aadhaar', value)} />
          <Field label="Email ID" type="email" value={form.email} onChange={(value) => updateForm('email', value)} />
          <Field label="Mobile no." value={form.mobile} onChange={(value) => updateForm('mobile', value)} />
          <Field label="Residence phone" value={form.phone} onChange={(value) => updateForm('phone', value)} />
          <SelectField
            label="Residential status"
            value={form.residentialStatus}
            onChange={(value) => updateForm('residentialStatus', value)}
            options={RESIDENTIAL_STATUS_OPTIONS}
            placeholder="Select residential status"
          />
          <Field
            label="Permanent address"
            value={form.permanentAddress}
            onChange={(value) =>
              applyFormUpdates(
                form.correspondenceSameAsPermanent
                  ? { permanentAddress: value, correspondenceAddress: value }
                  : { permanentAddress: value },
              )
            }
            multiline
          />
          <CheckboxField
            label="Correspondence address is the same as permanent address"
            checked={form.correspondenceSameAsPermanent}
            onChange={(checked) =>
              applyFormUpdates(
                checked
                  ? { correspondenceSameAsPermanent: true, correspondenceAddress: form.permanentAddress }
                  : { correspondenceSameAsPermanent: false },
              )
            }
          />
          {!form.correspondenceSameAsPermanent && (
            <Field
              label="Correspondence address"
              value={form.correspondenceAddress}
              onChange={(value) => updateForm('correspondenceAddress', value)}
              multiline
            />
          )}
        </Section>

        <Section title="Co-applicant details">
          <p className="sm:col-span-2 text-xs font-semibold italic text-ink-muted">
            To be filled in block letters. Leave a space blank between two consecutive words.
          </p>
          <Field label="Customer name" value={form.coApplicantName} onChange={(value) => updateForm('coApplicantName', value)} />
          <Field label="S/o, W/o, D/o, C/o" value={form.coApplicantGuardianName} onChange={(value) => updateForm('coApplicantGuardianName', value)} />
          <Field label="DOB / DOI" type="date" value={form.coApplicantDob} onChange={(value) => updateForm('coApplicantDob', value)} />
          <SelectField label="Gender" value={form.coApplicantGender} onChange={(value) => updateForm('coApplicantGender', value)} options={GENDER_OPTIONS} />
          <Field label="PAN" value={form.coApplicantPan} onChange={(value) => updateForm('coApplicantPan', value.toUpperCase())} />
          <Field label="Aadhaar no." value={form.coApplicantAadhaar} onChange={(value) => updateForm('coApplicantAadhaar', value)} />
          <Field label="Phone no. (residence)" value={form.coApplicantPhone} onChange={(value) => updateForm('coApplicantPhone', value)} />
          <Field label="Mobile no." value={form.coApplicantMobile} onChange={(value) => updateForm('coApplicantMobile', value)} />
          <Field label="Email ID" type="email" value={form.coApplicantEmail} onChange={(value) => updateForm('coApplicantEmail', value)} />
          <SelectField
            label="Residential status"
            value={form.coApplicantResidentialStatus}
            onChange={(value) => updateForm('coApplicantResidentialStatus', value)}
            options={RESIDENTIAL_STATUS_OPTIONS}
            placeholder="Select residential status"
          />
          <Field
            label="Permanent address"
            value={form.coApplicantPermanentAddress}
            onChange={(value) =>
              applyFormUpdates(
                form.coApplicantCorrespondenceSameAsPermanent
                  ? { coApplicantPermanentAddress: value, coApplicantCorrespondenceAddress: value }
                  : { coApplicantPermanentAddress: value },
              )
            }
            multiline
          />
          <CheckboxField
            label="Correspondence address is the same as permanent address"
            checked={form.coApplicantCorrespondenceSameAsPermanent}
            onChange={(checked) =>
              applyFormUpdates(
                checked
                  ? {
                      coApplicantCorrespondenceSameAsPermanent: true,
                      coApplicantCorrespondenceAddress: form.coApplicantPermanentAddress,
                    }
                  : { coApplicantCorrespondenceSameAsPermanent: false },
              )
            }
          />
          {!form.coApplicantCorrespondenceSameAsPermanent && (
            <Field
              label="Correspondence address"
              value={form.coApplicantCorrespondenceAddress}
              onChange={(value) => updateForm('coApplicantCorrespondenceAddress', value)}
              multiline
            />
          )}
          <SignatureUpload
            label="Co-applicant signature image"
            status={docs.coApplicantSignature}
            onUpload={(file) => void handleSignatureUpload('coApplicant', file)}
          />
        </Section>

        <Section title="Details of residential plot">
          <Field label="Unit no." value={form.unitNo} onChange={(value) => updateForm('unitNo', value)} />
          <Field
            label="In sq yd."
            type="number"
            min={0}
            value={form.plotAreaSqYd}
            onChange={updatePlotAreaSqYd}
            readOnly={planLocked}
          />
          <Field
            label="In sq mtr."
            type="number"
            min={0}
            value={form.plotAreaSqMtr}
            onChange={(value) => updateForm('plotAreaSqMtr', stripNegative(value))}
          />
          <Field label="Unit type" value={form.unitType} onChange={(value) => updateForm('unitType', value)} />
        </Section>

        <Section title="Details of pricing">
          <p className="sm:col-span-2 text-xs text-ink-muted">
            Enter the plot area and the rate per sq yard; the price fills in automatically (rate × area). PLC is a
            percentage of the Basic Sale Price, and CAM is area × monthly rate × duration in months (1 year = 12 months). You can also type a price
            directly and the rate is worked out for you.
          </p>
          <div className="sm:col-span-2 overflow-hidden rounded-lg border border-hairline">
            <div className="grid grid-cols-[1.3fr_1fr_1fr] bg-green px-3 py-2 text-xs font-bold text-white">
              <span>Basic Cost Of The Residential Plot</span>
              <span>Rate per Sq Yard / %</span>
              <span>Price</span>
            </div>
            <div className="grid gap-px bg-hairline text-sm">
              <div className="grid grid-cols-[1.3fr_1fr_1fr] items-start bg-surface p-3">
                <span className="font-semibold text-ink">
                  Plot area (sq yd)
                  <span className="mt-0.5 block text-[11px] font-normal text-ink-muted">Same as on the Plot page.</span>
                </span>
                <input inputMode="decimal" aria-label="Plot area in sq yd" value={form.plotAreaSqYd} readOnly={planLocked} onChange={(event) => updatePlotAreaSqYd(event.target.value)} placeholder="Area in sq yd" className="mx-2 h-10 self-start rounded-md border border-ink/25 bg-white px-3 py-1.5 text-ink shadow-sm outline-none placeholder:text-ink-muted/60 focus:border-green focus:ring-2 focus:ring-green/20 read-only:cursor-not-allowed read-only:bg-bg read-only:text-ink-muted read-only:shadow-none" />
                <span />
              </div>
              <div className="grid grid-cols-[1.3fr_1fr_1fr] items-start bg-surface p-3">
                <span className="font-semibold text-ink">
                  A. Basic Sale Price (BSP)
                </span>
                <input inputMode="decimal" aria-label="A. Basic Sale Price (BSP) - rate per sq yd" value={form.ratePerSqYd} readOnly={planLocked} onChange={(event) => updateRate('bsp', event.target.value)} placeholder="Rate per sq yd" className="mx-2 h-10 self-start rounded-md border border-ink/25 bg-white px-3 py-1.5 text-ink shadow-sm outline-none placeholder:text-ink-muted/60 focus:border-green focus:ring-2 focus:ring-green/20 read-only:cursor-not-allowed read-only:bg-bg read-only:text-ink-muted read-only:shadow-none" />
                <input inputMode="decimal" aria-label="A. Basic Sale Price (BSP) - price" value={form.basicSalePrice} readOnly={planLocked} onChange={(event) => updatePrice('bsp', event.target.value)} placeholder="Amount" className="mx-2 h-10 self-start rounded-md border border-ink/25 bg-white px-3 py-1.5 text-ink shadow-sm outline-none placeholder:text-ink-muted/60 focus:border-green focus:ring-2 focus:ring-green/20 read-only:cursor-not-allowed read-only:bg-bg read-only:text-ink-muted read-only:shadow-none" />
              </div>
              <div className="grid grid-cols-[1.3fr_1fr_1fr] items-start bg-surface p-3">
                <span className="font-semibold text-ink">
                  B. PLC Applicable
                  <span className="mt-0.5 block text-[11px] font-normal text-ink-muted">Preferential Location Charges</span>
                </span>
                <div className="mx-2 self-start">
                  <div className="relative">
                    <input inputMode="decimal" aria-label="B. PLC Applicable - percentage of Basic Sale Price" value={form.plcPercent} readOnly={planLocked} onChange={(event) => updateRate('plc', event.target.value)} placeholder="PLC %" className="h-10 w-full rounded-md border border-ink/25 bg-white py-1.5 pl-3 pr-8 text-ink shadow-sm outline-none placeholder:text-ink-muted/60 focus:border-green focus:ring-2 focus:ring-green/20 read-only:cursor-not-allowed read-only:bg-bg read-only:text-ink-muted read-only:shadow-none" />
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-ink-muted">%</span>
                  </div>
                  <span className="mt-1 block text-[11px] text-ink-muted">of Basic Sale Price (0-{MAX_PLC_PERCENT}%)</span>
                </div>
                <input inputMode="decimal" aria-label="B. PLC Applicable - price" value={form.plcPrice} readOnly={planLocked} onChange={(event) => updatePrice('plc', event.target.value)} placeholder="0" className="mx-2 h-10 self-start rounded-md border border-ink/25 bg-white px-3 py-1.5 text-ink shadow-sm outline-none placeholder:text-ink-muted/60 focus:border-green focus:ring-2 focus:ring-green/20 read-only:cursor-not-allowed read-only:bg-bg read-only:text-ink-muted read-only:shadow-none" />
              </div>
              <div className="grid grid-cols-[1.3fr_1fr_1fr] items-start bg-surface p-3">
                <span className="font-semibold text-ink">
                  C. IFMS
                  <span className="mt-0.5 block text-[11px] font-normal text-ink-muted">Interest-Free Maintenance Security</span>
                </span>
                <input inputMode="decimal" aria-label="C. IFMS - rate per sq yd" value={form.ifmsRatePerSqYd} readOnly={planLocked} onChange={(event) => updateRate('ifms', event.target.value)} placeholder="Rate per sq yd" className="mx-2 h-10 self-start rounded-md border border-ink/25 bg-white px-3 py-1.5 text-ink shadow-sm outline-none placeholder:text-ink-muted/60 focus:border-green focus:ring-2 focus:ring-green/20 read-only:cursor-not-allowed read-only:bg-bg read-only:text-ink-muted read-only:shadow-none" />
                <input inputMode="decimal" aria-label="C. IFMS - price" value={form.ifmsAmount} readOnly={planLocked} onChange={(event) => updatePrice('ifms', event.target.value)} placeholder="0" className="mx-2 h-10 self-start rounded-md border border-ink/25 bg-white px-3 py-1.5 text-ink shadow-sm outline-none placeholder:text-ink-muted/60 focus:border-green focus:ring-2 focus:ring-green/20 read-only:cursor-not-allowed read-only:bg-bg read-only:text-ink-muted read-only:shadow-none" />
              </div>
              <div className="grid grid-cols-[1.3fr_1fr_1fr] items-start bg-surface p-3">
                <span className="font-semibold text-ink">
                  D. CAM
                  <span className="mt-0.5 block text-[11px] font-normal text-ink-muted">Common Area Maintenance</span>
                  <span className="mt-0.5 block text-[11px] font-normal text-ink-muted">{form.camRateBasis === 'legacy' ? 'Area × rate × years' : 'Area × rate per month × months'}</span>
                </span>
                <div className="mx-2 flex flex-col gap-2 self-start">
                  <input inputMode="decimal" aria-label={`D. CAM - ${camRateLabel(form.camRateBasis)}`} value={form.camRatePerSqYd} readOnly={planLocked} onChange={(event) => updateRate('cam', event.target.value)} placeholder={form.camRateBasis === 'legacy' ? 'Rate per sq yd' : 'Rate per sq yd / month'} className="h-10 w-full rounded-md border border-ink/25 bg-white px-3 py-1.5 text-ink shadow-sm outline-none placeholder:text-ink-muted/60 focus:border-green focus:ring-2 focus:ring-green/20 read-only:cursor-not-allowed read-only:bg-bg read-only:text-ink-muted read-only:shadow-none" />
                  <select aria-label="D. CAM - duration in years" value={form.camDurationYears} disabled={planLocked} onChange={(event) => updateCamDuration(event.target.value)} className="h-10 w-full rounded-md border border-ink/25 bg-white px-3 py-1.5 text-ink shadow-sm outline-none focus:border-green focus:ring-2 focus:ring-green/20 disabled:cursor-not-allowed disabled:bg-bg disabled:text-ink-muted disabled:shadow-none">
                    {!isCamDuration(form.camDurationYears) && <option value="">Select duration</option>}
                    {CAM_DURATION_OPTIONS.map((years) => (
                      <option key={years} value={years}>{camDurationLabel(years, form.camRateBasis)}</option>
                    ))}
                  </select>
                </div>
                <input inputMode="decimal" aria-label="D. CAM - price" value={form.camAmount} readOnly={planLocked} onChange={(event) => updatePrice('cam', event.target.value)} placeholder="0" className="mx-2 h-10 self-start rounded-md border border-ink/25 bg-white px-3 py-1.5 text-ink shadow-sm outline-none placeholder:text-ink-muted/60 focus:border-green focus:ring-2 focus:ring-green/20 read-only:cursor-not-allowed read-only:bg-bg read-only:text-ink-muted read-only:shadow-none" />
              </div>
              <div className="grid grid-cols-[1.3fr_1fr_1fr] items-start bg-surface p-3">
                <span className="font-semibold text-ink">
                  Total Amount (A+B+C+D)
                  <span className="mt-0.5 block text-[11px] font-normal text-ink-muted">Adds up automatically as you type.</span>
                </span>
                <span />
                <input value={form.totalAmount} readOnly className="mx-2 h-10 self-start cursor-not-allowed rounded-md border border-hairline bg-bg px-3 py-1.5 text-ink-muted outline-none" />
              </div>
              <div className="grid grid-cols-[1.3fr_1fr_1fr] items-start bg-surface p-3">
                <span className="font-semibold text-ink">Amount in Figure</span>
                <span />
                <input value={form.amountInFigure} readOnly className="mx-2 h-10 self-start cursor-not-allowed rounded-md border border-hairline bg-bg px-3 py-1.5 text-ink-muted outline-none" />
              </div>
              <div className="grid grid-cols-[1.3fr_2fr] items-start bg-surface p-3">
                <span className="font-semibold text-ink">Amount in Words</span>
                <input value={form.totalAmountWords} readOnly className="mx-2 h-10 self-start cursor-not-allowed rounded-md border border-hairline bg-bg px-3 py-1.5 text-ink-muted outline-none" />
              </div>
            </div>
          </div>
          {!planLocked && rateLooksOff && (
            <p className="sm:col-span-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              The Basic Sale Price works out to Rs. {Math.round(impliedRatePerSqYd ?? 0).toLocaleString('en-IN')} per sq yd.
              Please check the Basic Sale Price for this plot.
            </p>
          )}
          <div className="sm:col-span-2 rounded-lg border border-hairline bg-surface p-4">
            <p className="mb-3 font-display text-lg font-bold uppercase tracking-wide text-ink">Payment plan</p>
            <PaymentPlanPicker
              state={plan}
              value={form.paymentPlanCode}
              onChange={updatePaymentPlan}
              locked={planLocked}
              snapshot={docs.bookingApplication.planPreview}
            />
          </div>
          <label className="block">
            <span className="text-xs font-semibold text-ink">Mode of booking</span>
            <select value={form.bookingMode} onChange={(event) => updateForm('bookingMode', event.target.value)} className="mt-1 w-full rounded-lg border border-hairline bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-green">
              <option value="">Select mode</option>
              <option value="Direct">Direct</option>
              <option value="Channel Partners">Channel Partners</option>
              <option value="Employee Referral">Employee Referral</option>
            </select>
          </label>
          <Field label="Employee name" value={form.employeeName} onChange={(value) => updateForm('employeeName', value)} />
          <Field label="Employee code" value={form.employeeCode} onChange={(value) => updateForm('employeeCode', value)} />
        </Section>

        <Section title="Pricing notes">
          <LegalNote>
            <p className="font-semibold text-ink">NOTE:</p>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>Price of plot per sq. meter = Total Price Amount / Area of Plots in Sq. meter.</li>
              <li>Price of plot per sq. yard = Total Price Amount / Area in Sq. yard.</li>
              <li>Conversion of unit of Measurement: 1 Sq. meter = 1.1959 square yd.</li>
              <li>Breakup of the amount i.e. towards charges mentioned above, if any, is calculated on Plot area.</li>
              <li>
                EDC has been included in above price as per rates for EDC applicable on the date of grant of License No. 68 of 2024.
                Any upward/downward revision by the concerned Authority shall be payable/refundable as per the terms and conditions
                of the Agreement for Sale.
              </li>
              <li>
                The cost of Electricity Meter connection and actual electricity consumption is not included in the above price and
                the Applicant shall apply to the competent Authority to get the same at his/her own additional cost.
              </li>
              <li>
                The above mentioned Total Price includes cost of maintenance charges up to the period of 45 days from the date of
                offer of possession. Thereafter, the maintenance security deposit and maintenance charges shall be charged as per the
                terms and conditions of agreement for sale. The Stamp duty, sale/conveyance deed registration charges, retrospective
                revision in currently applicable and/or introduction of new taxes/cess/government charges shall be payable additionally
                as per the terms and conditions of Agreement for Sale.
              </li>
              <li>
                The standard Agreement for Sale format is available on Haryana RERA and Company's web site and the applicant is
                requested to read the same.
              </li>
            </ul>
          </LegalNote>
          <CheckboxField
            label="I/we have read and accept the pricing notes and additional charge conditions."
            checked={form.pricingNotesAccepted}
            onChange={(checked) => updateForm('pricingNotesAccepted', checked)}
          />
        </Section>

        <Section title="Channel partner declaration">
          <Field label="Channel partner name" value={form.channelPartnerName} onChange={(value) => updateForm('channelPartnerName', value)} />
          <Field label="CP code" value={form.channelPartnerCode} onChange={(value) => updateForm('channelPartnerCode', value)} />
          <Field label="CP address" value={form.channelPartnerAddress} onChange={(value) => updateForm('channelPartnerAddress', value)} multiline />
          <Field label="CP contact no." value={form.channelPartnerMobile} onChange={(value) => updateForm('channelPartnerMobile', value)} />
          <Field
            label="Authorized signatory"
            value={form.channelPartnerAuthorizedSignatory}
            onChange={(value) => updateForm('channelPartnerAuthorizedSignatory', value)}
          />
          <Field label="Dealer / firm name" value={form.channelPartnerFirmName} onChange={(value) => updateForm('channelPartnerFirmName', value)} />
          <LegalNote>
            <p className="font-semibold text-ink">CHANNEL PARTNERS DECLARATION:</p>
            <p className="mt-3">
              I, the authorized signatory of the dealer/channel partner, do hereby declare that all particulars filled by the
              Applicant(s) herein and documents/ID proof supplied by the Applicant(s) are personally verified by me and found to be
              genuine. The signatures of the Applicant(s) appended herein are subscribed in my presence.
            </p>
            <p className="mt-3">
              I shall be liable and responsible if the enclosed document/information is found to be forged or faked and results in
              cancellation of the booked Residential Plot by the Company. I shall provide NOC in case of surrender, transfer, or
              assignment of allotment right by the Applicant(s).
            </p>
          </LegalNote>
          <CheckboxField
            label="I confirm the channel partner declaration where this booking is through a channel partner."
            checked={form.channelPartnerDeclarationAccepted}
            onChange={(checked) => updateForm('channelPartnerDeclarationAccepted', checked)}
          />
        </Section>

        <Section title="Applicant declaration">
          <Field label="Application date" type="date" value={form.applicationDate} onChange={(value) => updateForm('applicationDate', value)} />
          <Field label="Place" value={form.place} onChange={(value) => updateForm('place', value)} />
          <LegalNote>
            <p className="font-semibold text-ink">DECLARATION:</p>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              {applicantDeclarationItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </LegalNote>
          <CheckboxField
            label="I/we accept the applicant declaration."
            checked={form.applicantDeclarationAccepted}
            onChange={(checked) => updateForm('applicantDeclarationAccepted', checked)}
          />
        </Section>

        <Section title="Terms and conditions">
          <LegalNote>
            <p className="font-semibold text-ink">TERMS & CONDITIONS:</p>
            <p className="mt-1 text-xs text-ink-muted">Scroll within the box below to review all {termsAndConditions.length} terms.</p>
            <ol className="mt-3 max-h-72 space-y-2 overflow-y-auto rounded-lg border border-hairline bg-surface p-4 pl-8 list-decimal">
              {termsAndConditions.map((term) => (
                <li key={term}>{term}</li>
              ))}
            </ol>
          </LegalNote>
          <CheckboxField
            label="I/we accept the terms and conditions."
            checked={form.termsAccepted}
            onChange={(checked) => updateForm('termsAccepted', checked)}
          />
        </Section>

        <Section title="Payment plan">
          <LegalNote>
            <p>
              Cost of stamp duty, registration, documentation charges, government taxes, and other applicable charges are payable by
              the allottee as actuals. The allotment letter is signed separately and overrides conditions mentioned in this note.
              Delayed or missed installments may lead to cancellation or regularization with interest.
            </p>
            {activePlan ? (
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold text-ink">{planDisplayName(activePlan.plan)}</p>
                <PlanScheduleTable rows={activePlan.rows} total={activePlan.total} />
                <p className="mt-2 text-[11px] text-ink-muted">
                  Due dates run from the date of booking. The instalment on Offer of Possession falls due when possession is offered.
                </p>
              </div>
            ) : (
              <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                Choose a payment plan and enter the prices on the Pricing page to see your instalments here.
              </p>
            )}
          </LegalNote>
          <CheckboxField
            label={
              activePlan
                ? `I/we accept the ${activePlan.plan.short_code || 'selected'} payment plan and related notes.`
                : 'I/we accept the selected payment plan and related notes.'
            }
            checked={form.paymentPlanAccepted}
            onChange={(checked) => updateForm('paymentPlanAccepted', checked)}
          />
        </Section>

        <Section title="Annexure - Form 60">
          <LegalNote>
            <p>
              Form 60 is to be filled by a person who does not have PAN/GIR and makes payment in cash for applicable transactions.
            </p>
          </LegalNote>
          <Field
            label="Full name and address of declarant"
            value={form.form60FullNameAddress}
            onChange={(value) => updateForm('form60FullNameAddress', value)}
            multiline
          />
          <Field
            label="Particulars of transaction"
            value={form.form60TransactionParticulars}
            onChange={(value) => updateForm('form60TransactionParticulars', value)}
          />
          <Field
            label="Amount of transaction"
            value={form.form60TransactionAmount}
            onChange={(value) => updateForm('form60TransactionAmount', value)}
          />
          <label className="block">
            <span className="text-xs font-semibold text-ink">Are you assessed to tax?</span>
            <select
              value={form.form60AssessedToTax}
              onChange={(event) => updateForm('form60AssessedToTax', event.target.value)}
              className="mt-1 w-full rounded-lg border border-hairline bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-green"
            >
              <option value="">Select</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </label>
          <Field
            label="Ward / circle / range"
            value={form.form60WardCircleRange}
            onChange={(value) => updateForm('form60WardCircleRange', value)}
          />
          <Field
            label="Reason for not having PAN / GIR"
            value={form.form60NoPanReason}
            onChange={(value) => updateForm('form60NoPanReason', value)}
            multiline
          />
          <Field
            label="Address proof document produced"
            value={form.form60AddressProofDocument}
            onChange={(value) => updateForm('form60AddressProofDocument', value)}
          />
          <Field
            label="Verification name"
            value={form.form60VerificationName}
            onChange={(value) => updateForm('form60VerificationName', value)}
          />
          <Field
            label="Verified date"
            type="date"
            value={form.form60VerificationDate}
            onChange={(value) => updateForm('form60VerificationDate', value)}
          />
          <Field
            label="Verified day"
            value={form.form60VerificationDay}
            onChange={(value) => updateForm('form60VerificationDay', value)}
          />
          <Field
            label="Place"
            value={form.form60VerificationPlace}
            onChange={(value) => updateForm('form60VerificationPlace', value)}
          />
          <CheckboxField
            label="I declare that the Form 60 information stated above is true to the best of my knowledge and belief."
            checked={form.form60Accepted}
            onChange={(checked) => updateForm('form60Accepted', checked)}
          />
        </Section>

        <div className="relative flex flex-wrap items-center gap-3 overflow-hidden rounded-lg border border-hairline bg-surface p-5">
          <div className="basis-full rounded-lg border border-hairline bg-bg p-4 text-sm text-ink-muted">
            <p className="font-semibold text-ink">Checklist confirmation</p>
            <p className="mt-2">
              Confirm that the application is complete, signatures are uploaded, booking payment details are entered, and PAN/address
              proof or applicable Form 60 details are ready for submission.
            </p>
          </div>
          <CheckboxField
            label="I confirm the application checklist is complete."
            checked={form.checklistAccepted}
            onChange={(checked) => updateForm('checklistAccepted', checked)}
          />
          <div className="basis-full rounded-lg border border-hairline bg-bg p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-ink">Plot booking payment</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  The booking amount is the first instalment of the payment plan chosen on the Pricing page.{' '}
                  {ONLINE_PAYMENTS_ENABLED
                    ? 'Pay online with Razorpay, record cash here, confirm a cheque or NEFT / RTGS payment,'
                    : 'Online payment is temporarily unavailable while the payment gateway dashboard is being confirmed. Record cash here, confirm a cheque or NEFT / RTGS payment,'}{' '}
                  or enter demand draft details on the &ldquo;Fill application form&rdquo; page. PDF generation unlocks
                  once any of these is done.
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  paymentComplete
                    ? 'bg-green text-white'
                    : offlinePaymentEntered
                      ? 'bg-terracotta text-white'
                      : 'bg-hairline text-ink-muted'
                }`}
              >
                {paymentComplete ? 'Paid' : offlinePaymentEntered ? 'Offline payment entered' : 'Payment pending'}
              </span>
            </div>
            {!paymentComplete && offlinePaymentEntered && (
              <p className="mt-4 rounded-lg border border-terracotta-light bg-terracotta/5 px-3 py-2 text-xs leading-relaxed text-ink-muted">
                <span className="font-semibold text-ink">
                  {form.paymentMode} · Ref {form.chequeNo} · Rs. {bookingDueAmount.toLocaleString('en-IN')}
                </span>{' '}
                captured on the application form. You can generate the packet now; hand the physical draft to the
                sales desk. An online / cash transaction below is optional.
              </p>
            )}
            {paymentComplete ? (
              <>
                <p className="mt-4 text-sm text-ink-muted">
                  <span className="font-semibold text-ink">Rs. {docs.payment.amount?.toLocaleString('en-IN')}</span> paid
                  {docs.payment.method === 'cash'
                    ? ' in cash'
                    : docs.payment.method === 'rtgs_neft'
                      ? ' via NEFT / RTGS'
                      : docs.payment.method === 'cheque'
                        ? ' by cheque'
                        : ' online'}
                  {docs.bookingApplication.planPreview ? ` against ${planDisplayName(docs.bookingApplication.planPreview.plan)}` : ''}
                  {docs.payment.paidAt ? ` on ${new Date(docs.payment.paidAt).toLocaleDateString('en-IN')}` : ''}.
                </p>
                {approvedBooking ? (
                  <p className="mt-3 rounded-lg border border-green/30 bg-green/10 px-3 py-2 text-xs leading-relaxed text-green">
                    <span className="font-semibold text-ink">Booking confirmed.</span> Plot{' '}
                    {approvedBooking.unit_number || currentBookedUnit}
                    {approvedBooking.project_name ? ` in ${approvedBooking.project_name}` : ''} is booked and KYC verified.
                    Your booking receipt is available on your profile.
                  </p>
                ) : docs.payment.inventoryStatus === 'pending_kyc_review' && (
                  <p className="mt-3 rounded-lg border border-hairline bg-bg px-3 py-2 text-xs leading-relaxed text-ink-muted">
                    <span className="font-semibold text-ink">Payment received — we&rsquo;re verifying your documents.</span>{' '}
                    Your plot is held for you while our team reviews your KYC. You&rsquo;ll be notified once your
                    booking is confirmed, and the booking receipt and your filled application PDF unlock at that point.
                  </p>
                )}
                {!approvedBooking && docs.payment.inventoryStatus === 'conflict' && (
                  <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
                    <span className="font-semibold">Your payment went through.</span> Plot{' '}
                    {docs.bookingApplication.inventoryUnitNumber
                      ? `${docs.bookingApplication.inventoryUnitNumber} `
                      : ''}
                    was just booked by another customer, so it could not be locked to you. Our team will call you
                    shortly to re-assign a plot or arrange a refund — you don&rsquo;t need to pay again.
                  </p>
                )}
              </>
            ) : (
              <div className="mt-4">
                {paymentNeedsReference && (
                  <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
                    A booking payment is already recorded, but without a payment reference it can't be attached to the
                    application PDF. Please make or record the payment again below to get a valid reference.
                  </p>
                )}
                <div className="mb-4 rounded-lg border border-hairline bg-bg px-3 py-3">
                  <p className="text-xs font-semibold text-ink-muted">
                    Booking instalment
                    {activePlan ? ` (first instalment of ${activePlan.plan.short_code || planDisplayName(activePlan.plan)})` : ''}
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-ink">
                    {bookingPlanReady && bookingDueAmount > 0 ? `Rs. ${bookingDueAmount.toLocaleString('en-IN')}` : '—'}
                  </p>
                  {activePlan && bookingPlanReady && (
                    <p className="mt-1 text-xs text-ink-muted">
                      Total plot amount Rs. {activePlan.total.toLocaleString('en-IN')}
                    </p>
                  )}
                  {bookingPlanBlocker && <p className="mt-1 text-xs text-amber-800">{bookingPlanBlocker}</p>}
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-lg border border-hairline bg-surface p-4">
                    <p className="text-xs font-semibold text-ink">
                      {ONLINE_PAYMENTS_ENABLED ? 'Online payment' : 'Online payment temporarily unavailable'}
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      {onlineAmountTooLarge
                        ? 'Online payments are limited to Rs. 1 crore. Please pay this booking amount by cash, cheque or NEFT / RTGS.'
                        : ONLINE_PAYMENTS_ENABLED
                          ? 'Pay securely by UPI, debit / credit card or net banking through Razorpay.'
                          : 'Available again once the payment gateway dashboard is confirmed.'}
                    </p>
                    <button
                      type="button"
                      onClick={handlePayNow}
                      disabled={!ONLINE_PAYMENTS_ENABLED || paying || !bookingPlanReady || onlineAmountTooLarge}
                      className="mt-3 rounded-full bg-green px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-soft disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {ONLINE_PAYMENTS_ENABLED ? (paying ? 'Processing...' : 'Pay with Razorpay') : 'Razorpay temporarily unavailable'}
                    </button>
                  </div>
                  <div className="rounded-lg border border-hairline bg-surface p-4">
                    <p className="text-xs font-semibold text-ink">Cash transaction</p>
                    <p className="mt-1 text-xs text-ink-muted">Records the booking instalment above as cash received.</p>
                    <button
                      type="button"
                      onClick={handlePayByCash}
                      disabled={payingCash || !bookingPlanReady}
                      className="mt-3 rounded-full border border-hairline px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-green hover:text-green disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {payingCash ? 'Recording...' : 'Record Cash Payment'}
                    </button>
                  </div>
                  <div className="rounded-lg border border-hairline bg-surface p-4">
                    <p className="text-xs font-semibold text-ink">Cheque or NEFT / RTGS</p>
                    <p className="mt-1 text-xs text-ink-muted">
                      Select &ldquo;Cheque&rdquo; or &ldquo;NEFT / RTGS / UTR&rdquo; and enter the cheque or UTR number on
                      the &ldquo;Fill application form&rdquo; page, then confirm it here.
                    </p>
                    <button
                      type="button"
                      onClick={() => bankPaymentMode && void handleConfirmBankPayment(bankPaymentMode)}
                      disabled={payingRtgsNeft || !bookingPlanReady || !bankPaymentMode || !form.chequeNo.trim()}
                      title={
                        !bankPaymentMode || !form.chequeNo.trim()
                          ? 'Select "Cheque" or "NEFT / RTGS / UTR" as the payment mode and enter the cheque / UTR number on the "Fill application form" page first.'
                          : undefined
                      }
                      className="mt-3 rounded-full border border-hairline px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-green hover:text-green disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {payingRtgsNeft
                        ? 'Confirming...'
                        : bankPaymentMode === 'cheque'
                          ? 'Confirm Cheque Payment'
                          : 'Confirm NEFT / RTGS Payment'}
                    </button>
                  </div>
                </div>
              </div>
            )}
            {(paymentError || docs.payment.error) && (
              <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {paymentError ?? docs.payment.error}
              </p>
            )}
          </div>
          <div className="basis-full pt-8">
            {!canGeneratePdf && (
              <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
                Complete the plot booking payment, or enter the demand draft / other payment mode and reference number
                on the &ldquo;Fill application form&rdquo; page, to enable PDF generation.
              </p>
            )}
            {paymentComplete && !applicationSubmitted && (
              <p className="mb-3 rounded-lg border border-hairline bg-bg px-3 py-2 text-xs leading-relaxed text-ink-muted">
                <span className="font-semibold text-ink">Your payment is confirmed and awaiting KYC verification.</span>{' '}
                &ldquo;Generate application PDF&rdquo; still needs every checklist item above completed (signatures,
                declarations, terms) — that submits your application for KYC review. The filled PDF itself stays
                locked for download until our team verifies your KYC, even after you submit it.
              </p>
            )}
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating || !canGeneratePdf || applicationSubmitted}
              className="rounded-full bg-green px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-soft disabled:cursor-not-allowed disabled:opacity-60"
            >
              {generating ? 'Generating...' : applicationSubmitted ? 'Application submitted' : 'Generate application PDF'}
            </button>
            {paymentComplete && (
              <button
                type="button"
                onClick={handleDownloadPaymentReceipt}
                disabled={downloadingReceipt}
                className="ml-3 rounded-full border border-hairline px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-green hover:text-green disabled:cursor-not-allowed disabled:opacity-60"
              >
                {downloadingReceipt ? 'Downloading...' : 'Download payment receipt'}
              </button>
            )}
            {docs.bookingApplication.pdfDataUrl && !pdfHeldForKyc && (
              <button
                type="button"
                onClick={() => openDataUrl(docs.bookingApplication.pdfDataUrl as string)}
                className="ml-3 rounded-full border border-hairline px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-green hover:text-green"
              >
                Open generated PDF
              </button>
            )}
            {pdfHeldForKyc && (
              <span
                title="The filled application packet unlocks for download once our team verifies your KYC documents."
                className="ml-3 inline-block cursor-not-allowed rounded-full border border-hairline px-5 py-3 text-sm font-semibold text-ink-muted"
              >
                Locked until KYC verified
              </span>
            )}
          </div>
          {pdfHeldForKyc && (
            <p className="basis-full text-xs leading-relaxed text-ink-muted">
              Your application has been submitted for review. The filled application PDF unlocks for download once our
              team verifies your KYC documents.
            </p>
          )}
          {docs.bookingApplication.generatedAt && (
            <span className="text-xs text-ink-muted">
              Generated on {new Date(docs.bookingApplication.generatedAt).toLocaleString('en-IN')}
              {docs.bookingApplication.backendDocumentId ? ' and submitted to backend document generation.' : '.'}
            </span>
          )}
          {(error || docs.bookingApplication.error) && (
            <p role="alert" className="basis-full rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error ?? docs.bookingApplication.error}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 rounded-lg border border-hairline bg-surface p-4">
        <button
          type="button"
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage === 0}
          className="rounded-full border border-hairline px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-green hover:text-green disabled:cursor-not-allowed disabled:opacity-45"
        >
          Previous
        </button>
        <div className="hidden min-w-0 flex-1 justify-center gap-1 sm:flex">
          {pageLabels.map((label, index) => (
            <button
              key={label}
              type="button"
              onClick={() => goToPage(index)}
              disabled={isSoldOut && index !== 0}
              aria-label={`Go to ${label}`}
              className={`h-2.5 w-8 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${index === currentPage ? 'bg-green' : 'bg-hairline hover:bg-terracotta-light'}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage === lastPage || isSoldOut}
          title={isSoldOut ? 'OPS Divine Greens is on private release — call or email our sales desk to continue.' : undefined}
          className="rounded-full bg-green px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-soft disabled:cursor-not-allowed disabled:opacity-45"
        >
          Next
        </button>
      </div>
    </DashboardLayout>
  );
}
