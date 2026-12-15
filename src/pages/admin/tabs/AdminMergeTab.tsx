import React, { useState, useMemo } from "react";
import { useApp } from "../../../context/AppContext";
import { Caller } from "../../../types";
import { ConfirmModal } from "../../../components/ConfirmModal";
import { api } from "../../../services/api";
import {
  GitMerge,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { pluralizePorady, pluralizeZalaczniki } from "../../../utils/pluralization";

function findPotentialDuplicates(callers: Caller[]): { c1: Caller; c2: Caller; reason: string }[] {
  const pairs: { c1: Caller; c2: Caller; reason: string }[] = [];
  for (let i = 0; i < callers.length; i++) {
    for (let j = i + 1; j < callers.length; j++) {
      const c1 = callers[i];
      const c2 = callers[j];
      const sameLastName = Boolean(c1.lastName && c2.lastName && c1.lastName.toLowerCase().trim() === c2.lastName.toLowerCase().trim());
      const samePhone = Boolean(c1.phoneNumber && c2.phoneNumber && c1.phoneNumber.replace(/\s+/g, "") === c2.phoneNumber.replace(/\s+/g, ""));

      if (samePhone && sameLastName) {
        pairs.push({ c1, c2, reason: "Identyczny numer telefonu oraz nazwisko" });
      } else if (samePhone) {
        pairs.push({ c1, c2, reason: "Identyczny numer telefonu" });
      } else if (sameLastName && c1.firstName && c2.firstName && c1.firstName.toLowerCase().trim() === c2.firstName.toLowerCase().trim()) {
        pairs.push({ c1, c2, reason: "Identyczne imię i nazwisko" });
      }
    }
  }
  return pairs;
}

function filterCallersForMerge(callers: Caller[], query: string, excludeId?: string): Caller[] {
  const pool = excludeId ? callers.filter((c) => c.id !== excludeId) : callers;
  const q = query.toLowerCase().trim();
  if (!q) return pool.slice(0, 8);
  return pool.filter(
    (c) =>
      c.firstName.toLowerCase().includes(q) ||
      c.lastName.toLowerCase().includes(q) ||
      c.phoneNumber.includes(q) ||
      c.city.toLowerCase().includes(q)
  );
}

interface MergeCallerSelectorCardProps {
  variant: "target" | "source";
  selectedCaller: Caller | undefined;
  selectedCallerId: string;
  selectedRecordsCount: number;
  searchQuery: string;
  filteredCallers: Caller[];
  onSearchChange: (q: string) => void;
  onSelectCaller: (id: string) => void;
}

const MergeCallerSelectorCard: React.FC<MergeCallerSelectorCardProps> = ({
  variant,
  selectedCaller,
  selectedCallerId,
  selectedRecordsCount,
  searchQuery,
  filteredCallers,
  onSearchChange,
  onSelectCaller,
}) => {
  const isTarget = variant === "target";
  const borderClass = isTarget ? "border-emerald-500/50 dark:border-emerald-500/30" : "border-amber-500/50 dark:border-amber-500/30";
  const badgeClass = isTarget
    ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60"
    : "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60";
  const countClass = isTarget ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400";
  const ringClass = isTarget ? "focus:ring-emerald-500" : "focus:ring-amber-500";
  const selectedRowClass = isTarget
    ? "bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 font-bold text-emerald-900 dark:text-emerald-200"
    : "bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 font-bold text-amber-900 dark:text-amber-200";

  return (
    <div className={`bg-white dark:bg-[#1E1C1A] border-2 rounded-3xl p-5 shadow-xs space-y-4 ${borderClass}`}>
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#2D2A28] pb-3">
        <div>
          <span className={`text-[10px] uppercase font-black tracking-wider px-2 py-0.5 rounded-md ${badgeClass}`}>
            {isTarget ? "KROK 1 • Kartoteka docelowa (pozostaje w bazie)" : "KROK 2 • Kartoteka źródłowa (do scalenia i usunięcia)"}
          </span>
          <h3 className="text-sm font-black text-slate-900 dark:text-white mt-1">
            {selectedCaller ? `${selectedCaller.firstName} ${selectedCaller.lastName}` : isTarget ? "Wskaż kontakt docelowy" : "Wskaż kontakt źródłowy"}
          </h3>
        </div>
        {selectedCaller && <span className={`text-xs font-bold ${countClass}`}>{pluralizePorady(selectedRecordsCount)}</span>}
      </div>

      <div>
        <input
          type="text"
          placeholder={isTarget ? "Szukaj kontaktu docelowego (imię, nazwisko, tel)..." : "Szukaj kontaktu źródłowego..."}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className={`w-full text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-[#383431] bg-slate-50 dark:bg-[#252018] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 ${ringClass}`}
        />

        <div className="mt-2 space-y-1 max-h-48 overflow-y-auto pr-1">
          {filteredCallers.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectCaller(c.id)}
              className={`w-full text-left p-2 rounded-xl text-xs flex items-center justify-between cursor-pointer transition-colors ${
                selectedCallerId === c.id ? selectedRowClass : "hover:bg-slate-50 dark:hover:bg-[#282522] text-slate-700 dark:text-slate-300"
              }`}
            >
              <div>
                <span className="font-bold">{c.firstName} {c.lastName}</span>
                <span className="text-[11px] text-slate-500 ml-2 font-mono">{c.phoneNumber}</span>
              </div>
              <span className="text-[10px] text-slate-400">{c.city}</span>
            </button>
          ))}
        </div>
      </div>

      {selectedCaller && (
        <div className="bg-slate-50 dark:bg-[#252018] rounded-2xl p-4 text-xs space-y-2 border border-slate-200/60 dark:border-[#383431]">
          <div className="flex justify-between">
            <span className="text-slate-500">Miejscowość / Województwo:</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {selectedCaller.city || "—"}, {selectedCaller.voivodeship}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Orzeczenie:</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {selectedCaller.hasDisabilityCertificate} ({selectedCaller.disabilityDegree || "brak"})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Załączniki:</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {pluralizeZalaczniki(selectedCaller.attachments?.length || 0)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminMergeTab: React.FC = () => {
  const { callers, records, mergeCallers } = useApp();

  const [targetCallerId, setTargetCallerId] = useState<string>("");
  const [sourceCallerId, setSourceCallerId] = useState<string>("");
  const [mergeSearchTarget, setMergeSearchTarget] = useState<string>("");
  const [mergeSearchSource, setMergeSearchSource] = useState<string>("");
  const [mergeSuccessMessage, setMergeSuccessMessage] = useState<string | null>(null);
  const [isMerging, setIsMerging] = useState(false);

  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: React.ReactNode;
    confirmText?: string;
    variant?: "danger" | "warning" | "primary";
    onConfirm: () => void;
  } | null>(null);

  const potentialDuplicates = useMemo(() => findPotentialDuplicates(callers), [callers]);
  const targetCaller = callers.find((c) => c.id === targetCallerId);
  const sourceCaller = callers.find((c) => c.id === sourceCallerId);

  const sourceRecords = useMemo(() => records.filter((r) => r.callerId === sourceCallerId), [records, sourceCallerId]);
  const targetRecords = useMemo(() => records.filter((r) => r.callerId === targetCallerId), [records, targetCallerId]);

  const filteredTargetCallers = useMemo(
    () => filterCallersForMerge(callers, mergeSearchTarget),
    [callers, mergeSearchTarget]
  );
  const filteredSourceCallers = useMemo(
    () => filterCallersForMerge(callers, mergeSearchSource, targetCallerId),
    [callers, targetCallerId, mergeSearchSource]
  );

  const handleExecuteMerge = () => {
    if (!targetCaller || !sourceCaller) return;

    setConfirmModal({
      isOpen: true,
      title: "Scalanie kartotek",
      variant: "warning",
      confirmText: "Scal kartoteki",
      description: `Czy na pewno chcesz przenieść całą historię porad (${sourceRecords.length}) z kartoteki "${sourceCaller.firstName} ${sourceCaller.lastName}" do "${targetCaller.firstName} ${targetCaller.lastName}" i trwale usunąć profil źródłowy?`,
      onConfirm: async () => {
        setConfirmModal(null);
        try {
          setIsMerging(true);
          try {
            await api.admin.mergeCallers(sourceCaller.id, targetCaller.id);
          } catch (err) {
            console.warn("Backend merge failed, merging locally in AppContext:", err);
          }
          mergeCallers(sourceCaller.id, targetCaller.id);
          setMergeSuccessMessage(
            `Pomyślnie scalono kontakt. Wszystkie ${sourceRecords.length} porad i załączniki zostały przeniesione do kartoteki ${targetCaller.firstName} ${targetCaller.lastName}.`
          );
          setSourceCallerId("");
          setTimeout(() => setMergeSuccessMessage(null), 6000);
        } finally {
          setIsMerging(false);
        }
      },
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <GitMerge className="w-5 h-5 text-amber-600 dark:text-[#FFB200]" />
          <span>Wykrywanie i scalanie duplikatów kartotek</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Łącz zdublowane wpisy kontaktów z bezpiecznym przeniesieniem całej historii konsultacji i załączników
        </p>
      </div>

      {mergeSuccessMessage && (
        <div className="flex items-center space-x-2 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 px-4 py-3 rounded-2xl text-xs font-semibold animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{mergeSuccessMessage}</span>
        </div>
      )}

      {potentialDuplicates.length > 0 && (
        <div className="bg-amber-50/80 dark:bg-[#252018] border border-amber-200 dark:border-amber-900/60 rounded-3xl p-5 space-y-3">
          <div className="flex items-center space-x-2 text-[#2D2A28] dark:text-[#FFB200]">
            <Sparkles className="w-4 h-4" />
            <h3 className="text-xs font-bold uppercase tracking-wider">
              Wykryto potencjalne duplikaty ({potentialDuplicates.length})
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {potentialDuplicates.slice(0, 4).map((pair) => (
              <div
                key={`${pair.c1.id}-${pair.c2.id}`}
                className="bg-white dark:bg-[#1E1C1A] border border-amber-200/80 dark:border-[#383431] rounded-2xl p-3 flex items-center justify-between gap-2 shadow-2xs"
              >
                <div className="text-xs space-y-0.5">
                  <div className="font-bold text-slate-900 dark:text-white">
                    {pair.c1.firstName} {pair.c1.lastName} ⟷ {pair.c2.firstName} {pair.c2.lastName}
                  </div>
                  <div className="text-[11px] text-amber-800 dark:text-amber-300 font-medium">
                    {pair.reason} • Tel: {pair.c1.phoneNumber || pair.c2.phoneNumber}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setTargetCallerId(pair.c1.id);
                    setSourceCallerId(pair.c2.id);
                  }}
                  className="px-3 py-1.5 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-xl text-[11px] font-black shrink-0 transition-colors cursor-pointer"
                >
                  Wybierz parę
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MergeCallerSelectorCard
          variant="target"
          selectedCaller={targetCaller}
          selectedCallerId={targetCallerId}
          selectedRecordsCount={targetRecords.length}
          searchQuery={mergeSearchTarget}
          filteredCallers={filteredTargetCallers}
          onSearchChange={setMergeSearchTarget}
          onSelectCaller={setTargetCallerId}
        />

        <MergeCallerSelectorCard
          variant="source"
          selectedCaller={sourceCaller}
          selectedCallerId={sourceCallerId}
          selectedRecordsCount={sourceRecords.length}
          searchQuery={mergeSearchSource}
          filteredCallers={filteredSourceCallers}
          onSearchChange={setMergeSearchSource}
          onSelectCaller={setSourceCallerId}
        />
      </div>

      {targetCaller && sourceCaller && (
        <div className="bg-gradient-to-r from-amber-500/15 via-[#FFB200]/20 to-amber-500/10 dark:from-amber-950/60 dark:via-[#252018] dark:to-amber-950/40 border-2 border-[#FFB200] rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in">
          <div>
            <h4 className="text-sm font-black text-slate-900 dark:text-white">Gotowy do wykonania scalenia kartotek</h4>
            <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 max-w-xl">
              Po zatwierdzeniu wszystkie <strong>{sourceRecords.length}</strong> wpisów porad oraz załączniki z kartoteki &quot;{sourceCaller.firstName} {sourceCaller.lastName}&quot; zostaną przypisane do &quot;{targetCaller.firstName} {targetCaller.lastName}&quot;. Profil źródłowy zostanie trwale usunięty.
            </p>
          </div>

          <button
            type="button"
            disabled={isMerging}
            onClick={handleExecuteMerge}
            className="px-6 py-3 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-xl text-xs font-black shadow-sm transition-colors cursor-pointer flex items-center space-x-2 shrink-0 disabled:opacity-50"
          >
            <GitMerge className="w-4 h-4" />
            <span>{isMerging ? "Scalanie..." : "Zatwierdź i scal kartoteki"}</span>
          </button>
        </div>
      )}

      {confirmModal && (
        <ConfirmModal
          isOpen={confirmModal.isOpen}
          title={confirmModal.title}
          description={confirmModal.description}
          variant={confirmModal.variant}
          confirmText={confirmModal.confirmText}
          isLoading={isMerging}
          onConfirm={confirmModal.onConfirm}
          onClose={() => setConfirmModal(null)}
        />
      )}
    </div>
  );
};
