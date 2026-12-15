import React, { useState } from "react";
import { useApp, useCurrentSpecialist } from "../context/AppContext";
import { ConfirmModal } from "./ConfirmModal";
import { GuidanceType, ContactType, SubjectTarget, Attachment, RecordEditLog, CallRecord } from "../types";
import { X, CheckCircle2, Trash2, ShieldCheck, Edit3, History, ChevronDown, AlertCircle } from "lucide-react";
import { CallRecordFormFields } from "./CallRecordFormFields";
import { todayDateInputValue, callDateToIso } from "../services/callDate";

function parseCallDateInput(raw?: string): string {
  if (!raw) return todayDateInputValue();
  try {
    return new Date(raw).toISOString().slice(0, 10);
  } catch {
    return todayDateInputValue();
  }
}

function toggleMinOne<T>(prev: T[], item: T): T[] {
  return prev.includes(item) ? (prev.length > 1 ? prev.filter((x) => x !== item) : prev) : [...prev, item];
}

const RecordEditHistorySection: React.FC<{
  editLogs: RecordEditLog[];
  showEditLogs: boolean;
  onToggle: () => void;
}> = ({ editLogs, showEditLogs, onToggle }) => (
  <div className="pt-2 border-t border-slate-100 dark:border-[#2C2927]">
    <button
      type="button"
      onClick={onToggle}
      className="w-full flex items-center justify-between p-2.5 bg-amber-50/70 dark:bg-[#1C1814] hover:bg-amber-100/60 dark:hover:bg-[#262018] border border-amber-200 dark:border-amber-700/40 rounded-2xl transition-colors cursor-pointer text-xs"
    >
      <div className="flex items-center space-x-2 font-bold text-amber-950 dark:text-[#FFDF06]">
        <History className="w-4 h-4 text-amber-700 dark:text-[#FFB200]" />
        <span>Historia poprzednich edycji ({editLogs.length})</span>
      </div>
      <div className="flex items-center space-x-1.5 text-[11px] text-amber-900 dark:text-amber-300 font-semibold">
        <span>{showEditLogs ? "Zwiń" : "Rozwiń historię"}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showEditLogs ? "rotate-180" : "rotate-0"}`} />
      </div>
    </button>

    {showEditLogs && (
      <div className="mt-2.5 space-y-2.5 max-h-56 overflow-y-auto pr-1 animate-in fade-in">
        {editLogs.map((log) => (
          <div key={log.id} className="bg-white dark:bg-[#141312] border border-slate-200 dark:border-[#2C2927] rounded-xl p-3 text-xs space-y-1.5">
            <div className="flex items-center justify-between text-[11px] border-b border-slate-100 dark:border-[#24211E] pb-1.5">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {log.editorName} ({log.editorRole})
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                {new Date(log.editedAt).toLocaleString("pl-PL", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
            <div className="text-amber-900 dark:text-amber-300 font-semibold text-[11px]">{log.summary}</div>
            <div className="space-y-1 pt-0.5">
              {log.changes.map((c) => (
                <div key={`${c.label}-${c.oldValue}-${c.newValue}`} className="text-[10px] text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-[#1B1917] p-1.5 rounded-lg">
                  <span className="font-bold text-slate-800 dark:text-slate-200">{c.label}:</span>{" "}
                  <span className="text-rose-600 dark:text-rose-400 line-through mr-1">{c.oldValue}</span>
                  <span>➔</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold ml-1">{c.newValue}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

function getCallRecordDefaults(editingRecord: CallRecord | null, currentSpecialistId: string) {
  return {
    guidanceType: (editingRecord?.guidanceType || "w zakresie psychologii i rehabilitacji społecznej") as GuidanceType,
    guidanceAreas: editingRecord?.guidanceAreas || [],
    contactTypes: editingRecord?.contactTypes || (["telefon"] as ContactType[]),
    subjectTargets: editingRecord?.subjectTargets || (["dziecko"] as SubjectTarget[]),
    adviceDescription: editingRecord?.adviceDescription || "",
    notes: editingRecord?.notes || "",
    referredTo: editingRecord?.referredTo || "",
    referredSpecialistId: editingRecord?.referredSpecialistId || "",
    referredNote: editingRecord?.referredNote || "",
    callDate: parseCallDateInput(editingRecord?.callDate),
    attachments: editingRecord?.attachments || [],
    durationMinutes: editingRecord?.durationMinutes || 45,
    specialistId: editingRecord?.specialistId || currentSpecialistId,
  };
}

function useEditCallRecordForm() {
  const { editingRecord, setEditingRecord, updateRecord, deleteRecord, specialists, callers } = useApp();
  const currentSpecialist = useCurrentSpecialist();
  const initial = getCallRecordDefaults(editingRecord, currentSpecialist.id);

  const [formError, setFormError] = useState<string | null>(null);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [guidanceType, setGuidanceType] = useState<GuidanceType>(initial.guidanceType);
  const [guidanceAreas, setGuidanceAreas] = useState<string[]>(initial.guidanceAreas);
  const [contactTypes, setContactTypes] = useState<ContactType[]>(initial.contactTypes);
  const [subjectTargets, setSubjectTargets] = useState<SubjectTarget[]>(initial.subjectTargets);
  const [adviceDescription, setAdviceDescription] = useState(initial.adviceDescription);
  const [notes, setNotes] = useState(initial.notes);
  const [referredTo, setReferredTo] = useState(initial.referredTo);
  const [referredSpecialistId, setReferredSpecialistId] = useState(initial.referredSpecialistId);
  const [referredNote, setReferredNote] = useState(initial.referredNote);
  const [callDate, setCallDate] = useState<string>(() => initial.callDate);
  const [attachments, setAttachments] = useState<Attachment[]>(initial.attachments);
  const [durationMinutes, setDurationMinutes] = useState(initial.durationMinutes);
  const [specialistId, setSpecialistId] = useState(initial.specialistId);
  const [showEditLogs, setShowEditLogs] = useState(false);

  const [prevRecordId, setPrevRecordId] = useState(editingRecord?.id);
  if (editingRecord && prevRecordId !== editingRecord.id) {
    const next = getCallRecordDefaults(editingRecord, currentSpecialist.id);
    setPrevRecordId(editingRecord.id);
    setGuidanceType(next.guidanceType);
    setGuidanceAreas(next.guidanceAreas);
    setContactTypes(next.contactTypes);
    setSubjectTargets(next.subjectTargets);
    setAdviceDescription(next.adviceDescription);
    setNotes(next.notes);
    setReferredTo(next.referredTo);
    setReferredSpecialistId(next.referredSpecialistId);
    setReferredNote(next.referredNote);
    setAttachments(next.attachments);
    setDurationMinutes(editingRecord.durationMinutes || 30);
    setSpecialistId(next.specialistId);
    setCallDate(next.callDate);
  }

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!editingRecord) return;
    if (!adviceDescription.trim()) {
      setFormError("Proszę wpisać krótki opis, czego dotyczyła porada.");
      return;
    }
    setFormError(null);
    const assignedSpec = specialists.find((s) => s.id === specialistId) || currentSpecialist;

    updateRecord({
      ...editingRecord,
      callDate: callDateToIso(callDate),
      specialistId: assignedSpec.id,
      specialistName: assignedSpec.name,
      specialistRole: assignedSpec.role,
      contactTypes,
      subjectTargets,
      guidanceType,
      guidanceAreas: guidanceAreas.length > 0 ? guidanceAreas : ["inne"],
      adviceDescription: adviceDescription.trim(),
      notes: notes.trim(),
      referredTo: referredTo.trim(),
      referredSpecialistId: referredSpecialistId || undefined,
      referredNote: referredNote.trim() || undefined,
      attachments,
      durationMinutes,
    });
    setEditingRecord(null);
  };

  return {
    editingRecord, setEditingRecord, deleteRecord, specialists, callers, currentSpecialist,
    formError, isConfirmDeleteOpen, setIsConfirmDeleteOpen,
    guidanceType, setGuidanceType, guidanceAreas, setGuidanceAreas,
    contactTypes, setContactTypes, subjectTargets, setSubjectTargets,
    adviceDescription, setAdviceDescription, notes, setNotes,
    referredTo, setReferredTo, referredSpecialistId, setReferredSpecialistId,
    referredNote, setReferredNote, callDate, setCallDate,
    attachments, setAttachments, durationMinutes, setDurationMinutes,
    specialistId, setSpecialistId, showEditLogs, setShowEditLogs, handleSubmit,
  };
}

export const EditCallRecordModal: React.FC = () => {
  const form = useEditCallRecordForm();
  const { editingRecord, currentSpecialist } = form;

  if (!editingRecord) return null;

  const caller = form.callers.find((c) => c.id === editingRecord.callerId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white dark:bg-[#1E1C1A] rounded-3xl shadow-2xl border border-slate-200 dark:border-[#383431] w-full max-w-3xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="bg-[#2D2A28] text-white p-5 flex items-center justify-between border-b border-[#3E3A37]">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs bg-amber-400/20 text-amber-300 font-bold px-2 py-0.5 rounded flex items-center gap-1 border border-amber-400/40">
                <Edit3 className="w-3 h-3" />
                <span>Edycja wpisu porady</span>
              </span>
              {currentSpecialist.isAdmin && (
                <span className="text-xs bg-rose-500/30 text-rose-300 font-bold px-2 py-0.5 rounded flex items-center gap-1 border border-rose-500/40">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Uprawnienia administratora</span>
                </span>
              )}
            </div>
            <h2 className="text-lg font-black text-white mt-1">
              {caller ? `${caller.firstName} ${caller.lastName} • ${caller.city} (${caller.voivodeship})` : "Edycja porady"}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => form.setEditingRecord(null)}
            aria-label="Zamknij edycję porady"
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-[#3E3A37] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={form.handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
          {form.formError && (
            <div className="flex items-center space-x-2 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 px-4 py-3 rounded-2xl text-xs font-semibold animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{form.formError}</span>
            </div>
          )}

          {currentSpecialist.isAdmin && (
            <div className="bg-amber-50/80 dark:bg-[#241E15] border border-amber-200 dark:border-amber-600/40 rounded-2xl p-3.5 space-y-2">
              <div>
                <span className="font-bold text-amber-950 dark:text-[#FFB200] block text-xs">Autor wpisu (przypisany specjalista):</span>
                <span className="text-[11px] text-amber-800 dark:text-amber-300">Jako administrator możesz zmienić autora tej konsultacji.</span>
              </div>
              <div className="relative">
                <select
                  value={form.specialistId}
                  onChange={(e) => form.setSpecialistId(e.target.value)}
                  aria-label="Autor wpisu (przypisany specjalista)"
                  className="w-full appearance-none bg-white dark:bg-[#1E1C1A] border border-amber-300 dark:border-amber-600/50 rounded-xl pl-3 pr-9 py-1.5 font-bold text-slate-800 dark:text-white focus:outline-none cursor-pointer"
                >
                  {form.specialists.map((s) => (
                    <option key={s.id} value={s.id} className="dark:bg-[#1E1C1A]">
                      {s.name} ({s.role})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-amber-600 dark:text-amber-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          )}

          <CallRecordFormFields
            dateInputId="edit-call-date"
            guidanceType={form.guidanceType}
            onGuidanceTypeChange={form.setGuidanceType}
            guidanceAreas={form.guidanceAreas}
            onToggleArea={(area) =>
              form.setGuidanceAreas((prev) => (prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]))
            }
            contactTypes={form.contactTypes}
            onToggleContactType={(ct) => form.setContactTypes((prev) => toggleMinOne(prev, ct))}
            subjectTargets={form.subjectTargets}
            onToggleSubjectTarget={(st) => form.setSubjectTargets((prev) => toggleMinOne(prev, st))}
            adviceDescription={form.adviceDescription}
            onAdviceDescriptionChange={form.setAdviceDescription}
            notes={form.notes}
            onNotesChange={form.setNotes}
            specialists={form.specialists}
            currentSpecialist={currentSpecialist}
            referredSpecialistId={form.referredSpecialistId}
            onSelectSpecialist={(spec) => {
              form.setReferredSpecialistId(spec ? spec.id : "");
              form.setReferredTo(spec ? spec.name : "");
            }}
            referredNote={form.referredNote}
            onChangeReferredNote={form.setReferredNote}
            durationMinutes={form.durationMinutes}
            onDurationChange={form.setDurationMinutes}
            callDate={form.callDate}
            onCallDateChange={form.setCallDate}
            attachments={form.attachments}
            onAttachmentsChange={form.setAttachments}
            attachmentsTitle="Załączniki do tej porady (PDF, obrazy, Excel, dokumenty)"
          />

          {editingRecord.editLogs && editingRecord.editLogs.length > 0 && (
            <RecordEditHistorySection
              editLogs={editingRecord.editLogs}
              showEditLogs={form.showEditLogs}
              onToggle={() => form.setShowEditLogs((v) => !v)}
            />
          )}

          <div className="pt-4 border-t border-slate-200 dark:border-[#2C2927] flex items-center justify-between">
            {currentSpecialist.isAdmin ? (
              <button
                type="button"
                onClick={() => form.setIsConfirmDeleteOpen(true)}
                className="flex items-center space-x-1.5 px-3 py-2 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 rounded-xl font-bold transition-colors cursor-pointer text-xs border border-rose-200 dark:border-rose-900/50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Usuń tę poradę z bazy</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center space-x-2.5">
              <button
                type="button"
                onClick={() => form.setEditingRecord(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-[#2C2927] hover:bg-slate-200 dark:hover:bg-[#383431] text-slate-700 dark:text-slate-300 rounded-xl font-semibold transition-colors cursor-pointer"
              >
                Anuluj
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-xl font-black shadow-md hover:shadow-lg transition-[background-color,box-shadow] flex items-center space-x-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Zapisz zmiany w poradzie</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {form.isConfirmDeleteOpen && (
        <ConfirmModal
          isOpen={form.isConfirmDeleteOpen}
          title="Usuwanie porady"
          variant="danger"
          confirmText="Usuń poradę"
          description="Czy na pewno chcesz bezpowrotnie usunąć ten wpis porady z bazy danych? Tej operacji nie można cofnąć."
          onConfirm={() => {
            form.setIsConfirmDeleteOpen(false);
            form.deleteRecord(editingRecord.id);
            form.setEditingRecord(null);
          }}
          onClose={() => form.setIsConfirmDeleteOpen(false)}
        />
      )}
    </div>
  );
};
