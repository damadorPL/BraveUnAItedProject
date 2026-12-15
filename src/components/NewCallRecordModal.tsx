import React, { useState, useRef } from "react";
import { useApp, useCurrentSpecialist } from "../context/AppContext";
import {
  GuidanceType,
  GUIDANCE_AREAS_MAP,
  ContactType,
  SubjectTarget,
  Attachment,
} from "../types";
import { CallRecordFormFields } from "./CallRecordFormFields";
import { todayDateInputValue, callDateToIso } from "../services/callDate";
import { X, CheckCircle2, AlertCircle } from "lucide-react";
import { useToast } from "../context/ToastContext";

function toggleMinOne<T>(prev: T[], item: T): T[] {
  return prev.includes(item) ? (prev.length > 1 ? prev.filter((x) => x !== item) : prev) : [...prev, item];
}

export const NewCallRecordModal: React.FC = () => {
  const { selectedCaller, isNewRecordModalOpen, setIsNewRecordModalOpen, addNewRecord, specialists } = useApp();
  const currentSpecialist = useCurrentSpecialist();
  const { toast } = useToast();

  const [formError, setFormError] = useState<string | null>(null);
  const [guidanceType, setGuidanceType] = useState<GuidanceType>(
    currentSpecialist.guidanceType || "w zakresie psychologii i rehabilitacji społecznej"
  );
  const [guidanceAreas, setGuidanceAreas] = useState<string[]>(() => {
    const areas = GUIDANCE_AREAS_MAP[currentSpecialist.guidanceType || "w zakresie psychologii i rehabilitacji społecznej"];
    return areas?.length ? [areas[0]] : [];
  });
  const [contactTypes, setContactTypes] = useState<ContactType[]>(["telefon"]);
  const [subjectTargets, setSubjectTargets] = useState<SubjectTarget[]>(["dziecko"]);
  const [adviceDescription, setAdviceDescription] = useState("");
  const [notes, setNotes] = useState("");
  const referredToRef = useRef("");
  const [referredSpecialistId, setReferredSpecialistId] = useState("");
  const [referredNote, setReferredNote] = useState("");
  const [callDate, setCallDate] = useState<string>(() => todayDateInputValue());
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleGuidanceTypeChange = (type: GuidanceType) => {
    setGuidanceType(type);
    const availableAreas = GUIDANCE_AREAS_MAP[type] || [];
    setGuidanceAreas(availableAreas.length > 0 ? [availableAreas[0]] : []);
  };

  if (!isNewRecordModalOpen || !selectedCaller) return null;

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!adviceDescription.trim()) {
      setFormError("Proszę wpisać krótki opis, czego dotyczyła porada.");
      return;
    }
    setFormError(null);
    setIsSubmitting(true);

    addNewRecord({
      callerId: selectedCaller.id,
      callDate: callDateToIso(callDate),
      specialistId: currentSpecialist.id,
      specialistName: currentSpecialist.name,
      specialistRole: currentSpecialist.role,
      contactTypes,
      subjectTargets,
      guidanceType,
      guidanceAreas: guidanceAreas.length > 0 ? guidanceAreas : ["inne"],
      adviceDescription: adviceDescription.trim(),
      notes: notes.trim(),
      referredTo: referredToRef.current.trim(),
      referredSpecialistId: referredSpecialistId || undefined,
      referredNote: referredNote.trim() || undefined,
      attachments,
      durationMinutes,
    });

    toast.success("Nowa porada została pomyślnie zarejestrowana.");
    setIsSubmitting(false);
    setIsNewRecordModalOpen(false);
    setAdviceDescription("");
    setNotes("");
    referredToRef.current = "";
    setReferredSpecialistId("");
    setReferredNote("");
    setCallDate(todayDateInputValue());
    setAttachments([]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white dark:bg-[#1E1C1A] rounded-3xl shadow-2xl border border-slate-200 dark:border-[#383431] w-full max-w-3xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="bg-[#2D2A28] text-white p-5 flex items-center justify-between border-b border-[#3E3A37]">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs bg-amber-400/20 text-amber-300 font-bold px-2 py-0.5 rounded border border-amber-400/40">
                Nowy wpis poradniczy
              </span>
              <span className="text-xs text-slate-300">
                Dyżurujący: <strong className="text-white">{currentSpecialist.name}</strong>
              </span>
            </div>
            <h2 className="text-lg font-black text-white mt-1">
              {selectedCaller.firstName} {selectedCaller.lastName} &bull; {selectedCaller.city} ({selectedCaller.voivodeship})
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setIsNewRecordModalOpen(false)}
            aria-label="Zamknij rejestrację nowej porady"
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-[#3E3A37] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
          {formError && (
            <div className="flex items-center space-x-2 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 px-4 py-3 rounded-2xl text-xs font-semibold animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <CallRecordFormFields
            dateInputId="new-call-date"
            guidanceType={guidanceType}
            onGuidanceTypeChange={handleGuidanceTypeChange}
            guidanceAreas={guidanceAreas}
            onToggleArea={(area) =>
              setGuidanceAreas((prev) => (prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]))
            }
            contactTypes={contactTypes}
            onToggleContactType={(ct) => setContactTypes((prev) => toggleMinOne(prev, ct))}
            subjectTargets={subjectTargets}
            onToggleSubjectTarget={(st) => setSubjectTargets((prev) => toggleMinOne(prev, st))}
            adviceDescription={adviceDescription}
            onAdviceDescriptionChange={setAdviceDescription}
            notes={notes}
            onNotesChange={setNotes}
            specialists={specialists}
            currentSpecialist={currentSpecialist}
            referredSpecialistId={referredSpecialistId}
            onSelectSpecialist={(spec) => {
              setReferredSpecialistId(spec ? spec.id : "");
              referredToRef.current = spec ? spec.name : "";
            }}
            referredNote={referredNote}
            onChangeReferredNote={setReferredNote}
            durationMinutes={durationMinutes}
            onDurationChange={setDurationMinutes}
            callDate={callDate}
            onCallDateChange={setCallDate}
            attachments={attachments}
            onAttachmentsChange={setAttachments}
            attachmentsTitle="Załączniki do tej porady (PDF, obrazy, Excel, dokumenty tekstowe)"
          />

          <div className="pt-3 border-t border-slate-200 dark:border-[#2C2927] flex items-center justify-end space-x-2.5">
            <button
              type="button"
              onClick={() => setIsNewRecordModalOpen(false)}
              className="px-4 py-2 bg-slate-100 dark:bg-[#2C2927] hover:bg-slate-200 dark:hover:bg-[#383431] text-slate-700 dark:text-slate-300 rounded-xl font-semibold transition-colors cursor-pointer"
            >
              Anuluj
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-xl font-black shadow-md hover:shadow-lg transition-[background-color,box-shadow] flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Zapisz poradę w kartotece</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
