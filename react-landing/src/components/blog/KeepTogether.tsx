/** Terms a line must never split at their hyphen, e.g. "NH-" / "1". */
const UNBREAKABLE = /(NH-\d+)/;

/** Renders text with terms like "NH-1" kept on one line. */
export function KeepTogether({ text }: { text: string }) {
  return (
    <>
      {text.split(UNBREAKABLE).map((part, index) =>
        index % 2 === 1 ? (
          <span key={index} className="au-nowrap">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
