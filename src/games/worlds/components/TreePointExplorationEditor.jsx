/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import {
  getTreeHotspotAchievementFact,
  getTreeHotspotExplorationFact,
  TREE_HOTSPOT_EXPLORATION_TEXT_MAX_LENGTH,
  TREE_HOTSPOT_EXPLORATION_TITLE_MAX_LENGTH,
} from "../data/treeHotspotTasks";

function getDraft(point) {
  const achievementFact = getTreeHotspotAchievementFact(point.action_data);
  const explorationFact = getTreeHotspotExplorationFact(point.action_data);
  return {
    achievementEs: achievementFact?.es ?? "",
    achievementEn: achievementFact?.en ?? "",
    explorationTitle: explorationFact?.title ?? "",
    explorationEs: explorationFact?.es ?? "",
    explorationEn: explorationFact?.en ?? "",
  };
}

export function TreePointExplorationEditor({ point, disabled, onSave }) {
  const [draft, setDraft] = useState(() => getDraft(point));
  const [isOpen, setIsOpen] = useState(() =>
    Boolean(
      point.action_data?.achievementFact?.es
      || point.action_data?.achievementFact?.en
      || point.action_data?.explorationFact?.es
      || point.action_data?.explorationFact?.en
    )
  );
  const savedDraft = getDraft(point);
  const {
    achievementEs,
    achievementEn,
    explorationTitle,
    explorationEs,
    explorationEn,
  } = savedDraft;

  useEffect(() => {
    setDraft({
      achievementEs,
      achievementEn,
      explorationTitle,
      explorationEs,
      explorationEn,
    });
    setIsOpen(
      Boolean(
        achievementEs
        || achievementEn
        || explorationEs
        || explorationEn
      )
    );
  }, [
    point.id,
    achievementEs,
    achievementEn,
    explorationTitle,
    explorationEs,
    explorationEn,
  ]);

  const updateDraft = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  return (
    <details
      open={isOpen}
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
      className="col-span-full rounded-lg border border-white/10 bg-black/10 p-2"
    >
      <summary className="cursor-pointer text-[10px] font-semibold text-emerald-100/80">
        Textos del logro y de exploración
      </summary>
      <div className="mt-2 grid gap-2">
        <p className="text-[9px] leading-relaxed text-white/50">
          El texto del logro aparece al descubrirlo; el dato de exploración queda
          disponible al volver a abrir el punto. Máximo{" "}
          {TREE_HOTSPOT_EXPLORATION_TEXT_MAX_LENGTH} caracteres por campo.
        </p>
        <fieldset className="grid gap-2 rounded-lg border border-emerald-200/10 p-2">
          <legend className="px-1 text-[10px] font-semibold text-emerald-100/80">
            Característica del logro
          </legend>
          <label className="grid gap-1 text-[9px] text-white/65">
            Español
            <textarea
              value={draft.achievementEs}
              maxLength={TREE_HOTSPOT_EXPLORATION_TEXT_MAX_LENGTH}
              onChange={(event) =>
                updateDraft("achievementEs", event.target.value)
              }
              disabled={disabled}
              rows={2}
              className="resize-y rounded border border-white/10 bg-slate-900 px-2 py-1 text-xs leading-relaxed text-white"
            />
          </label>
          <label className="grid gap-1 text-[9px] text-white/65">
            English
            <textarea
              value={draft.achievementEn}
              maxLength={TREE_HOTSPOT_EXPLORATION_TEXT_MAX_LENGTH}
              onChange={(event) =>
                updateDraft("achievementEn", event.target.value)
              }
              disabled={disabled}
              rows={2}
              className="resize-y rounded border border-white/10 bg-slate-900 px-2 py-1 text-xs leading-relaxed text-white"
            />
          </label>
        </fieldset>
        <fieldset className="grid gap-2 rounded-lg border border-sky-200/10 p-2">
          <legend className="px-1 text-[10px] font-semibold text-sky-100/80">
            Dato de exploración
          </legend>
          <label className="grid gap-1 text-[9px] text-white/65">
            Título (opcional)
            <input
              type="text"
              value={draft.explorationTitle}
              maxLength={TREE_HOTSPOT_EXPLORATION_TITLE_MAX_LENGTH}
              onChange={(event) =>
                updateDraft("explorationTitle", event.target.value)
              }
              disabled={disabled}
              className="rounded border border-white/10 bg-slate-900 px-2 py-1 text-xs text-white"
            />
          </label>
          <label className="grid gap-1 text-[9px] text-white/65">
            Español
            <textarea
              value={draft.explorationEs}
              maxLength={TREE_HOTSPOT_EXPLORATION_TEXT_MAX_LENGTH}
              onChange={(event) =>
                updateDraft("explorationEs", event.target.value)
              }
              disabled={disabled}
              rows={2}
              className="resize-y rounded border border-white/10 bg-slate-900 px-2 py-1 text-xs leading-relaxed text-white"
            />
          </label>
          <label className="grid gap-1 text-[9px] text-white/65">
            English
            <textarea
              value={draft.explorationEn}
              maxLength={TREE_HOTSPOT_EXPLORATION_TEXT_MAX_LENGTH}
              onChange={(event) =>
                updateDraft("explorationEn", event.target.value)
              }
              disabled={disabled}
              rows={2}
              className="resize-y rounded border border-white/10 bg-slate-900 px-2 py-1 text-xs leading-relaxed text-white"
            />
          </label>
        </fieldset>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[9px] text-white/45">
            Logro {draft.achievementEs.length}/{TREE_HOTSPOT_EXPLORATION_TEXT_MAX_LENGTH} ·{" "}
            {draft.achievementEn.length}/{TREE_HOTSPOT_EXPLORATION_TEXT_MAX_LENGTH}
            <br />
            Exploración {draft.explorationEs.length}/{TREE_HOTSPOT_EXPLORATION_TEXT_MAX_LENGTH} ·{" "}
            {draft.explorationEn.length}/{TREE_HOTSPOT_EXPLORATION_TEXT_MAX_LENGTH}
          </span>
          <button
            type="button"
            onClick={() => onSave(point, draft)}
            disabled={disabled}
            className="rounded-md border border-emerald-200/20 bg-emerald-200/10 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-100 hover:bg-emerald-200/20 disabled:opacity-50"
          >
            Guardar textos
          </button>
        </div>
      </div>
    </details>
  );
}
