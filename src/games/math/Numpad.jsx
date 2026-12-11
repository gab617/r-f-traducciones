const KEYS = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
  ["⌫", 0, "✓"],
];

export function Numpad({ value, onInput, onSubmit, disabled }) {
  const maxDigits = 5;

  const handlePress = (key) => {
    if (disabled) return;
    if (key === "⌫") {
      onInput(value.slice(0, -1));
    } else if (key === "✓") {
      if (value.length > 0) onSubmit(parseInt(value, 10));
    } else {
      if (value.length >= maxDigits) return;
      if (value === "0") {
        onInput(String(key));
      } else {
        onInput(value + key);
      }
    }
  };

  return (
    <div data-math-numpad className="mx-auto w-full max-w-[300px]">
      <div className="grid grid-cols-3 gap-2">
        {KEYS.flat().map((key) => {
          const isSubmit = key === "✓";
          const isDelete = key === "⌫";

          let cls =
            "min-h-11 py-2.5 sm:py-3.5 text-xl font-bold rounded-xl transition-all duration-100 active:scale-95 ";

          if (isSubmit) {
            cls +=
              "bg-gradient-to-br from-green-600 to-emerald-500 text-white hover:from-green-500 hover:to-emerald-400";
          } else if (isDelete) {
            cls += "bg-white/10 text-white/70 hover:bg-white/20";
          } else {
            cls += "bg-white/15 text-white hover:bg-white/25";
          }

          if (disabled) cls += " opacity-45 cursor-not-allowed";

          const label = isSubmit ? "✓" : isDelete ? "⌫" : String(key);
          const accessibleLabel = isSubmit
            ? "Enviar respuesta"
            : isDelete
              ? "Borrar último dígito"
              : `Ingresar ${key}`;

          return (
            <button
              type="button"
              key={`numpad-${key}`}
              onClick={() => handlePress(key)}
              disabled={disabled}
              aria-label={accessibleLabel}
              className={cls}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
