/** The Divine Assist symbol: a slowly turning gold ring around a pulsing gold core. */
export function DivineAssistOrb({ size = 34 }: { size?: number }) {
  return (
    <span className="au-orb" style={{ width: size, height: size }} aria-hidden="true">
      <i />
    </span>
  );
}
