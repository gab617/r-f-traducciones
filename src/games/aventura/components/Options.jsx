/* eslint-disable react/prop-types */

function OptionButton({ label, state, onClick, disabled }) {
  const base =
    "w-full rounded-xl px-3.5 py-3 text-sm font-semibold text-left flex items-center gap-2.5 border transition-all duration-200";
  let cls = `${base} border-white/10 bg-white/5 text-white hover:bg-white/10 active:scale-[0.98]`;
  if (state === "correct") cls = `${base} border-emerald-400 bg-emerald-500/20 text-emerald-100`;
  if (state === "wrong") cls = `${base} border-rose-400 bg-rose-500/20 text-rose-100`;
  if (state === "dim") cls = `${base} border-white/5 bg-white/[0.03] text-white/30`;

  return (
    <button onClick={() => onClick()} disabled={disabled} className={cls}>
      <span className="w-6 h-6 shrink-0 grid place-items-center rounded-full text-[11px] font-bold bg-white/10">
        {state === "correct" ? "✓" : state === "wrong" ? "✗" : ""}
      </span>
      <span className="leading-snug">{label}</span>
    </button>
  );
}

function Options({ options, disabled, selectedAnswer, correctIdx, onSelect }) {
  const stateFor = (idx) => {
    if (selectedAnswer === null) return null;
    if (idx === correctIdx) return "correct";
    if (idx === selectedAnswer) return "wrong";
    return "dim";
  };

  return (
    <div className="grid gap-2.5">
      {options.map((opt, idx) => (
        <OptionButton
          key={idx}
          label={opt}
          state={stateFor(idx)}
          disabled={disabled}
          onClick={() => onSelect(idx)}
        />
      ))}
    </div>
  );
}

export default Options;
