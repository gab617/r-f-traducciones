export function Row({ label, value, accent, small, multiline, labelColor }) {
  if (multiline) {
    return (
      <div className="space-y-0.5">
        <span className={`text-xs ${labelColor || "text-gray-500"}`}>{label}</span>
        <p className={`text-gray-200 text-xs leading-relaxed ${small ? "text-gray-400" : ""}`}>{value}</p>
      </div>
    );
  }
  return (
    <div className="flex justify-between items-start gap-2">
      <span className={`shrink-0 ${labelColor || "text-gray-500"}`}>{label}</span>
      <span className={`text-right ${accent ? "text-yellow-400 font-semibold" : "text-gray-200"} ${small ? "text-gray-400 text-xs" : ""}`}>
        {value}
      </span>
    </div>
  );
}
