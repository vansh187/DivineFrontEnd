import { useId, useState } from 'react';
import { CloseIcon } from './icons/ChatIcons';

/**
 * Client-side conversation openers, shown only before the visitor has said
 * anything. They guarantee the common entry points (finance, pricing, a visit,
 * plot availability) are always one tap away on first open, regardless of which
 * buttons the backend greeting happens to return. Each tap is sent to the
 * backend as if the visitor had typed it.
 *
 * The visitor can collapse the list to a single slim row so the conversation
 * gets the room; tapping the row brings the questions back.
 */
const STARTERS = [
  'Home loan / finance enquiry',
  'Pricing & payment plan',
  'Book a site visit',
  'Show available plots',
  'Talk to a sales advisor',
];

function ChevronDown({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function StarterPrompts({ onPick, disabled }: { onPick: (text: string) => void; disabled?: boolean }) {
  const [open, setOpen] = useState(true);
  const listId = useId();

  if (!open) {
    return (
      <div className="border-b border-hairline bg-surface px-4 py-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={false}
          aria-controls={listId}
          className="flex w-full items-center justify-between rounded-md text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted transition-colors hover:text-ink"
        >
          Popular questions
          <span className="flex items-center gap-1 normal-case tracking-normal">
            Show
            <ChevronDown className="h-3.5 w-3.5" />
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="border-b border-hairline bg-surface px-4 pb-3 pt-1">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">Popular questions</p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Hide popular questions"
          aria-expanded
          aria-controls={listId}
          className="-mr-1.5 flex h-6 w-6 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-ink/5 hover:text-ink"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      </div>
      <div id={listId} className="flex flex-wrap gap-1.5">
        {STARTERS.map((starter) => (
          <button
            key={starter}
            type="button"
            disabled={disabled}
            onClick={() => onPick(starter)}
            className="rounded-full border border-hairline bg-bg px-3 py-1.5 text-[12.5px] font-medium text-ink transition-colors enabled:hover:border-terracotta enabled:hover:bg-terracotta/8 disabled:opacity-50"
          >
            {starter}
          </button>
        ))}
      </div>
    </div>
  );
}
