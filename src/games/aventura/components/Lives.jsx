/* eslint-disable react/prop-types */

function Lives({ lives, maxLives }) {
  return (
    <div className="flex items-center gap-0.5" title="Vidas">
      {Array.from({ length: maxLives }).map((_, i) => (
        <span
          key={i}
          className={`text-xs leading-none transition-all duration-300 ${
            i < lives ? "" : "opacity-25 grayscale scale-75"
          }`}
        >
          ❤️
        </span>
      ))}
    </div>
  );
}

export default Lives;
