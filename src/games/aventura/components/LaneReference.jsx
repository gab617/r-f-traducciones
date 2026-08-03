/* eslint-disable react/prop-types */

function LaneReference({ lanes, selectedId }) {
  return (
    <div className="flex items-center gap-1.5">
      {lanes.map((lane) => {
        const active = lane.id === selectedId;
        return (
          <span
            key={lane.id}
            className={`flex items-center gap-1.5 rounded-full bg-black/40 backdrop-blur border px-2.5 py-1 text-[11px] font-semibold transition-opacity ${
              active ? "text-white opacity-100" : "text-white/60 opacity-80"
            }`}
            style={{ borderColor: active ? lane.color : lane.color + "44" }}
          >
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ background: lane.color }}
            />
            <span>{lane.emoji}</span>
            <span>{lane.short}</span>
          </span>
        );
      })}
    </div>
  );
}

export default LaneReference;
