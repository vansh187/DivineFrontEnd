import { DivineAssistOrb } from './DivineAssistOrb';

export function ChatLauncher({ onOpen }: { onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} aria-label="Ask Divine Assist" className="au-da-fab">
      <DivineAssistOrb />
      <span>Ask Divine Assist</span>
    </button>
  );
}
