import React, { useState, useMemo } from "react";
import { useApp } from "../context/AppContext";
import { Caller } from "../types";
import { GitMerge, Edit3, Check, Sparkles, Info } from "lucide-react";
import { pluralizePorady, pluralizeZalaczniki } from "../utils/pluralization";

export interface ConfirmModalConfig {
  isOpen: boolean;
  title: string;
  description: React.ReactNode;
  confirmText?: string;
  variant?: "danger" | "warning" | "primary";
  onConfirm: () => void;
}

export interface DuplicatePair {
  c1: Caller;
  c2: Caller;
  reason: string;
}

export function findPotentialDuplicates(callers: Caller[]): DuplicatePair[] {
  const pairs: DuplicatePair[] = [];
  for (let i = 0; i < callers.length; i++) {
    for (let j = i + 1; j < callers.length; j++) {
      const c1 = callers[i];
      const c2 = callers[j];
      const sameLastName =
        c1.lastName &&
        c2.lastName &&
        c1.lastName.toLowerCase().trim() === c2.lastName.toLowerCase().trim();
      const samePhone =
        c1.phoneNumber &&
        c2.phoneNumber &&
        c1.phoneNumber.replace(/\s+/g, "") === c2.phoneNumber.replace(/\s+/g, "");

      if (samePhone && sameLastName) {
        pairs.push({ c1, c2, reason: "Identyczny numer telefonu oraz nazwisko" });
      } else if (samePhone) {
        pairs.push({ c1, c2, reason: "Identyczny numer telefonu" });
      } else if (
        sameLastName &&
        c1.firstName &&
        c2.firstName &&
        c1.firstName.toLowerCase().trim() === c2.firstName.toLowerCase().trim()
      ) {
        pairs.push({ c1, c2, reason: "Identyczne imię i nazwisko" });
      }
    }
  }
  return pairs;
}

function filterMergeCallers(callers: Caller[], query: string, excludeId?: string): Caller[] {
  const pool = excludeId ? callers.filter((c) => c.id !== excludeId) : callers;
  const trimmed = query.toLowerCase().trim();
  if (!trimmed) return pool.slice(0, 8);
  return pool.filter(
    (c) =>
      c.firstName.toLowerCase().includes(trimmed) ||
      c.lastName.toLowerCase().includes(trimmed) ||
      c.phoneNumber.includes(trimmed) ||
      c.city.toLowerCase().includes(trimmed)
  );
}

interface MergeCallerPickerProps {
  variant: "target" | "source";
  title: string;
  searchPlaceholder: string;
  searchValue: string;
  onSearchChange: (val: string) => void;
  filteredCallers: Caller[];
  selectedId: string;
  selectedCaller: Caller | undefined;
  selectedRecordCount: number;
  onSelect: (id: string) => void;
  onEditCaller: (caller: Caller) => void;
  countRecordsForCaller: (id: string) => number;
}

const PICKER_STYLES = {
  target: {
    border: "border-emerald-300 dark:border-emerald-700/60",
    heading: "text-emerald-900 dark:text-emerald-300",
    badge: "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300",
    focusRing: "focus:ring-emerald-500",
    activeItem: "bg-emerald-700 text-white border-emerald-700 font-bold shadow-xs",
    inactiveItem: "bg-white dark:bg-[#1E1C1A] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-[#2C2927] hover:border-emerald-300",
    summaryBox: "border-emerald-200 dark:border-emerald-800/50 text-emerald-950 dark:text-emerald-200 bg-emerald-100/60 dark:bg-emerald-950/30",
    summarySub: "text-emerald-900 dark:text-emerald-300 font-medium",
    editBtn: "text-emerald-900 dark:text-emerald-300 hover:bg-emerald-50 border-emerald-300 dark:border-emerald-700",
    countWeight: "font-bold",
    selectedLabel: "Wybrany:",
    containsLabel: "Posiada",
  },
  source: {
    border: "border-amber-300 dark:border-amber-600/50",
    heading: "text-amber-900 dark:text-amber-300",
    badge: "bg-amber-100 dark:bg-amber-950/60 text-amber-950 dark:text-amber-300",
    focusRing: "focus:ring-amber-500",
    activeItem: "bg-amber-600 text-white border-amber-600 font-bold shadow-xs",
    inactiveItem: "bg-white dark:bg-[#1E1C1A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#2C2927] hover:border-amber-300",
    summaryBox: "border-amber-200 dark:border-amber-700/50 text-amber-950 dark:text-amber-200 bg-amber-100/60 dark:bg-amber-950/30",
    summarySub: "text-amber-800 dark:text-amber-300",
    editBtn: "text-amber-800 dark:text-amber-300 hover:bg-amber-50 border-amber-300 dark:border-amber-700",
    countWeight: "",
    selectedLabel: "Do wchłonięcia:",
    containsLabel: "Zawiera",
  },
} as const;

const MergeCallerPicker: React.FC<MergeCallerPickerProps> = ({
  variant,
  title,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  filteredCallers,
  selectedId,
  selectedCaller,
  selectedRecordCount,
  onSelect,
  onEditCaller,
  countRecordsForCaller,
}) => {
  const styles = PICKER_STYLES[variant];

  return (
    <div className={`bg-slate-50 dark:bg-[#141312] border-2 ${styles.border} rounded-2xl p-4 flex flex-col justify-between`}>
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className={`text-xs font-black ${styles.heading} flex items-center gap-1.5`}>
            {variant === "target" ? (
              <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            ) : (
              <GitMerge className="w-4 h-4 text-amber-700 dark:text-amber-400" />
            )}
            {title}
          </span>
          {selectedCaller && (
            <span className={`text-[10px] ${styles.badge} font-bold px-2 py-0.5 rounded-full`}>Wybrano</span>
          )}
        </div>
        <input
          type="text"
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className={`w-full px-3 py-1.5 bg-white dark:bg-[#1E1C1A] border border-slate-300 dark:border-[#4A4542] rounded-xl text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 mb-2 focus:outline-none focus:ring-2 ${styles.focusRing}`}
        />
        <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
          {filteredCallers.map((c) => (
            <div
              key={c.id}
              onClick={() => onSelect(c.id)}
              className={`p-2 rounded-xl text-xs transition-all cursor-pointer flex items-center justify-between border ${
                selectedId === c.id ? styles.activeItem : styles.inactiveItem
              }`}
            >
              <div>
                <div className="font-bold">
                  {c.firstName} {c.lastName}
                </div>
                <div className="text-[10px] opacity-80">
                  {c.phoneNumber} • {c.city || c.voivodeship}
                </div>
              </div>
              <span className={`text-[10px] px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 ${styles.countWeight}`}>
                {pluralizePorady(countRecordsForCaller(c.id))}
              </span>
            </div>
          ))}
        </div>
      </div>
      {selectedCaller && (
        <div className={`mt-3 pt-3 border-t text-xs p-2.5 rounded-xl flex items-center justify-between ${styles.summaryBox}`}>
          <div>
            <strong>{styles.selectedLabel}</strong> {selectedCaller.firstName} {selectedCaller.lastName} (
            {selectedCaller.phoneNumber})
            <div className={`text-[11px] mt-0.5 ${styles.summarySub}`}>
              {styles.containsLabel} {pluralizePorady(selectedRecordCount)} i{" "}
              {pluralizeZalaczniki((selectedCaller.attachments || []).length)}.
            </div>
          </div>
          <button
            type="button"
            onClick={() => onEditCaller(selectedCaller)}
            className={`px-2.5 py-1 bg-white dark:bg-[#1E1C1A] rounded-lg text-xs font-bold border shadow-2xs flex items-center gap-1 cursor-pointer shrink-0 ml-2 ${styles.editBtn}`}
            title="Edytuj dane tego kontaktu"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edytuj</span>
          </button>
        </div>
      )}
    </div>
  );
};

interface AdminMergeContactsTabProps {
  potentialDuplicates: DuplicatePair[];
  onRequestConfirm: (config: ConfirmModalConfig) => void;
}

export const AdminMergeContactsTab: React.FC<AdminMergeContactsTabProps> = ({
  potentialDuplicates,
  onRequestConfirm,
}) => {
  const { callers, records, mergeCallers, setEditingCaller } = useApp();

  const [targetCallerId, setTargetCallerId] = useState<string>("");
  const [sourceCallerId, setSourceCallerId] = useState<string>("");
  const [mergeSearchTarget, setMergeSearchTarget] = useState<string>("");
  const [mergeSearchSource, setMergeSearchSource] = useState<string>("");
  const [mergeSuccessMessage, setMergeSuccessMessage] = useState<string | null>(null);

  const targetCaller = callers.find((c) => c.id === targetCallerId);
  const sourceCaller = callers.find((c) => c.id === sourceCallerId);

  const sourceRecords = useMemo(
    () => (sourceCallerId ? records.filter((r) => r.callerId === sourceCallerId) : []),
    [records, sourceCallerId]
  );
  const targetRecords = useMemo(
    () => (targetCallerId ? records.filter((r) => r.callerId === targetCallerId) : []),
    [records, targetCallerId]
  );

  const filteredTargetCallers = useMemo(
    () => filterMergeCallers(callers, mergeSearchTarget),
    [callers, mergeSearchTarget]
  );
  const filteredSourceCallers = useMemo(
    () => filterMergeCallers(callers, mergeSearchSource, targetCallerId),
    [callers, mergeSearchSource, targetCallerId]
  );

  const countRecordsForCaller = (id: string) => records.filter((r) => r.callerId === id).length;

  const handleMergeSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!targetCaller || !sourceCaller || targetCallerId === sourceCallerId) return;

    onRequestConfirm({
      isOpen: true,
      title: "Scalanie kartotek",
      variant: "warning",
      confirmText: "Scal kartoteki",
      description: `Czy na pewno chcesz scalić kontakt "${sourceCaller.firstName} ${sourceCaller.lastName}" z kontaktem głównym "${targetCaller.firstName} ${targetCaller.lastName}"?\n\nPrzeniesionych zostanie ${pluralizePorady(sourceRecords.length)}. Kontakt zdublowany zostanie trwale usunięty.`,
      onConfirm: () => {
        mergeCallers(sourceCallerId, targetCallerId);
        setMergeSuccessMessage(
          `Pomyślnie scalono kartotekę. Przeniesiono ${pluralizePorady(sourceRecords.length)} do kontaktu głównego: ${targetCaller.firstName} ${targetCaller.lastName}.`
        );
        setSourceCallerId("");
        setTimeout(() => setMergeSuccessMessage(null), 4000);
      },
    });
  };

  return (
    <div className="p-6 overflow-y-auto space-y-6 flex-1">
      {mergeSuccessMessage && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 text-emerald-900 dark:text-emerald-300 px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{mergeSuccessMessage}</span>
        </div>
      )}

      {potentialDuplicates.length > 0 && (
        <div className="bg-gradient-to-r from-amber-50/90 via-slate-50 to-teal-50/50 dark:from-[#262015] dark:via-[#1D1B19] dark:to-[#162728] border border-amber-200 dark:border-amber-500/30 rounded-2xl p-4">
          <div className="flex items-center space-x-2 mb-3">
            <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <h3 className="text-xs font-bold text-[#2D2A28] dark:text-white">
              Wykryto {potentialDuplicates.length} potencjalnych zdublowanych kartotek:
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {potentialDuplicates.map((pair) => (
              <div
                key={`${pair.c1.id}-${pair.c2.id}`}
                className="bg-white dark:bg-[#141312] border border-amber-200/80 dark:border-[#383431] rounded-xl p-2.5 flex items-center justify-between shadow-2xs text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {pair.c1.firstName} {pair.c1.lastName} ↔ {pair.c2.firstName} {pair.c2.lastName}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                    {pair.reason} • tel: {pair.c1.phoneNumber || pair.c2.phoneNumber}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTargetCallerId(pair.c1.id);
                    setSourceCallerId(pair.c2.id);
                  }}
                  className="px-2.5 py-1 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-lg text-[11px] font-bold transition-colors cursor-pointer shrink-0 ml-2"
                >
                  Wybierz do scalenia
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleMergeSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <MergeCallerPicker
            variant="target"
            title="1. Kontakt Główny (Zostanie zachowany)"
            searchPlaceholder="Szukaj kontaktu głównego..."
            searchValue={mergeSearchTarget}
            onSearchChange={setMergeSearchTarget}
            filteredCallers={filteredTargetCallers}
            selectedId={targetCallerId}
            selectedCaller={targetCaller}
            selectedRecordCount={targetRecords.length}
            onSelect={setTargetCallerId}
            onEditCaller={setEditingCaller}
            countRecordsForCaller={countRecordsForCaller}
          />

          <MergeCallerPicker
            variant="source"
            title="2. Kontakt do scalenia (Zostanie wchłonięty)"
            searchPlaceholder="Szukaj zdublowanego kontaktu..."
            searchValue={mergeSearchSource}
            onSearchChange={setMergeSearchSource}
            filteredCallers={filteredSourceCallers}
            selectedId={sourceCallerId}
            selectedCaller={sourceCaller}
            selectedRecordCount={sourceRecords.length}
            onSelect={setSourceCallerId}
            onEditCaller={setEditingCaller}
            countRecordsForCaller={countRecordsForCaller}
          />
        </div>

        {targetCaller && sourceCaller && (
          <div className="bg-blue-50/80 dark:bg-[#181E2C] border border-blue-200 dark:border-blue-900/50 rounded-2xl p-4 text-xs space-y-2.5">
            <div className="font-bold text-blue-950 dark:text-blue-300 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>Podsumowanie operacji scalania:</span>
            </div>
            <ul className="space-y-1 text-slate-700 dark:text-slate-300 list-disc pl-5">
              <li>
                <strong>{pluralizePorady(sourceRecords.length)}</strong> z kartoteki &quot;{sourceCaller.firstName}{" "}
                {sourceCaller.lastName}&quot; zostanie przepisanych do &quot;{targetCaller.firstName}{" "}
                {targetCaller.lastName}&quot;.
              </li>
              <li>
                Łączna liczba porad kontaktu głównego po scaleniu:{" "}
                <strong>{targetRecords.length + sourceRecords.length}</strong>.
              </li>
              <li>Wszystkie pliki i załączniki z obu kartotek zostaną bezpiecznie złączone w jedną dokumentację.</li>
              <li>
                Konto &quot;{sourceCaller.firstName} {sourceCaller.lastName}&quot; zostanie usunięte, aby wyeliminować
                duplikat w rejestrze.
              </li>
            </ul>
          </div>
        )}

        <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200 dark:border-[#2C2927]">
          <button
            type="button"
            onClick={() => {
              setTargetCallerId("");
              setSourceCallerId("");
            }}
            className="px-4 py-2 bg-slate-100 dark:bg-[#2C2927] hover:bg-slate-200 dark:hover:bg-[#383431] text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Wyczyść wybór
          </button>
          <button
            type="submit"
            disabled={!targetCaller || !sourceCaller || targetCallerId === sourceCallerId}
            className="px-5 py-2.5 bg-[#FFB200] hover:bg-[#E5A000] disabled:opacity-40 disabled:hover:bg-[#FFB200] text-[#2D2A28] rounded-xl text-xs font-black shadow-md transition-all flex items-center space-x-2 cursor-pointer disabled:cursor-not-allowed"
          >
            <GitMerge className="w-4 h-4" />
            <span>Scal wybrane kartoteki i zaktualizuj historię</span>
          </button>
        </div>
      </form>
    </div>
  );
};
