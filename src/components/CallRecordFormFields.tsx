import React, { useId } from "react";
import {
  GuidanceType,
  GUIDANCE_TYPES,
  GUIDANCE_AREAS_MAP,
  ContactType,
  CONTACT_TYPES,
  SubjectTarget,
  SUBJECT_TARGETS,
  Attachment,
  Specialist,
} from "../types";
import { Clock } from "lucide-react";
import { AttachmentsManager } from "./AttachmentsManager";
import { ReferralSelector } from "./ReferralSelector";
import { todayDateInputValue } from "../services/callDate";

interface CallRecordFormFieldsProps {
  dateInputId: string;
  guidanceType: GuidanceType;
  onGuidanceTypeChange: (type: GuidanceType) => void;
  guidanceAreas: string[];
  onToggleArea: (area: string) => void;
  contactTypes: ContactType[];
  onToggleContactType: (ct: ContactType) => void;
  subjectTargets: SubjectTarget[];
  onToggleSubjectTarget: (st: SubjectTarget) => void;
  adviceDescription: string;
  onAdviceDescriptionChange: (val: string) => void;
  notes: string;
  onNotesChange: (val: string) => void;
  specialists: Specialist[];
  currentSpecialist: Specialist;
  referredSpecialistId: string;
  onSelectSpecialist: (spec: Specialist | null) => void;
  referredNote: string;
  onChangeReferredNote: (val: string) => void;
  durationMinutes: number;
  onDurationChange: (mins: number) => void;
  callDate: string;
  onCallDateChange: (val: string) => void;
  attachments: Attachment[];
  onAttachmentsChange: (atts: Attachment[]) => void;
  attachmentsTitle: string;
}

export const CallRecordFormFields: React.FC<CallRecordFormFieldsProps> = ({
  dateInputId,
  guidanceType,
  onGuidanceTypeChange,
  guidanceAreas,
  onToggleArea,
  contactTypes,
  onToggleContactType,
  subjectTargets,
  onToggleSubjectTarget,
  adviceDescription,
  onAdviceDescriptionChange,
  notes,
  onNotesChange,
  specialists,
  currentSpecialist,
  referredSpecialistId,
  onSelectSpecialist,
  referredNote,
  onChangeReferredNote,
  durationMinutes,
  onDurationChange,
  callDate,
  onCallDateChange,
  attachments,
  onAttachmentsChange,
  attachmentsTitle,
}) => {
  const availableAreas = GUIDANCE_AREAS_MAP[guidanceType] || [];
  const selectedAreasSet = new Set(guidanceAreas);
  const baseId = useId();
  const guidanceTypeLabelId = `${baseId}-guidance-type`;
  const guidanceAreaLabelId = `${baseId}-guidance-area`;
  const contactTypeLabelId = `${baseId}-contact-type`;
  const subjectTargetLabelId = `${baseId}-subject-target`;
  const adviceDescId = `${baseId}-advice-desc`;
  const notesId = `${baseId}-notes`;
  const durationLabelId = `${baseId}-duration`;

  return (
    <>
      <div>
        <span id={guidanceTypeLabelId} className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
          1. Rodzaj poradnictwa (wybór jednokrotny):
        </span>
        <div role="group" aria-labelledby={guidanceTypeLabelId} className="flex flex-wrap gap-2">
          {GUIDANCE_TYPES.map((type) => (
            <button
              type="button"
              key={type}
              onClick={() => onGuidanceTypeChange(type)}
              className={`py-2 px-3 rounded-xl font-bold text-xs border whitespace-nowrap transition-all cursor-pointer ${
                guidanceType === type
                  ? "bg-[#2D2A28] dark:bg-[#FFB200] text-[#FFB200] dark:text-[#2D2A28] border-[#2D2A28] dark:border-[#FFB200] shadow-sm"
                  : "bg-slate-50 dark:bg-[#141312] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#383431] hover:bg-slate-100 dark:hover:bg-[#2A2724]"
              }`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-amber-50/60 dark:bg-[#241E15] border border-amber-200/80 dark:border-amber-600/40 rounded-2xl p-3.5">
        <span id={guidanceAreaLabelId} className="block text-xs font-bold text-[#2D2A28] dark:text-[#FFB200] mb-2">
          2. Obszar, którego dotyczy porada (wybór wielokrotny powiązany z &quot;{guidanceType}&quot;):
        </span>
        <div role="group" aria-labelledby={guidanceAreaLabelId} className="flex flex-wrap gap-2">
          {availableAreas.map((area) => {
            const isSelected = selectedAreasSet.has(area);
            return (
              <button
                type="button"
                key={area}
                onClick={() => onToggleArea(area)}
                className={`px-3 py-1.5 rounded-xl font-semibold text-xs border transition-all text-left flex items-center space-x-1.5 cursor-pointer ${
                  isSelected
                    ? "bg-[#2D2A28] dark:bg-[#FFB200] text-[#FFB200] dark:text-[#2D2A28] border-[#2D2A28] dark:border-[#FFB200] shadow-xs font-bold"
                    : "bg-white dark:bg-[#1C1A19] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#383431] hover:bg-amber-50 dark:hover:bg-[#2F271B]"
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isSelected ? "bg-[#FFB200] dark:bg-[#2D2A28]" : "bg-slate-300 dark:bg-slate-600"}`} />
                <span>{area}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <span id={contactTypeLabelId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5 text-[11px]">
            3. Rodzaj kontaktu (wielokrotny):
          </span>
          <div role="group" aria-labelledby={contactTypeLabelId} className="flex flex-wrap gap-1.5">
            {CONTACT_TYPES.map((ct) => {
              const sel = contactTypes.includes(ct);
              return (
                <button
                  type="button"
                  key={ct}
                  onClick={() => onToggleContactType(ct)}
                  className={`px-3 py-1.5 rounded-xl font-bold text-xs border transition-colors cursor-pointer ${
                    sel
                      ? "bg-slate-900 dark:bg-[#FFB200] text-white dark:text-[#2D2A28] border-slate-900 dark:border-[#FFB200]"
                      : "bg-slate-50 dark:bg-[#141312] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#383431] hover:bg-slate-100 dark:hover:bg-[#2A2724]"
                  }`}
                >
                  {ct === "telefon" ? "📞 Telefon" : ct === "e-mail" ? "✉️ E-mail" : ct === "osobisty" ? "👤 Osobisty" : "Inne"}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span id={subjectTargetLabelId} className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5 text-[11px]">
            4. Kogo dotyczy porada (wielokrotny):
          </span>
          <div role="group" aria-labelledby={subjectTargetLabelId} className="flex flex-wrap gap-1.5">
            {SUBJECT_TARGETS.map((st) => {
              const sel = subjectTargets.includes(st);
              return (
                <button
                  type="button"
                  key={st}
                  onClick={() => onToggleSubjectTarget(st)}
                  className={`px-3 py-1.5 rounded-xl font-bold text-xs border transition-colors cursor-pointer ${
                    sel
                      ? "bg-purple-700 dark:bg-purple-600 text-white border-purple-700 dark:border-purple-600"
                      : "bg-slate-50 dark:bg-[#141312] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#383431] hover:bg-slate-100 dark:hover:bg-[#2A2724]"
                  }`}
                >
                  {st === "dziecko" ? "👶 Dziecko" : st === "osoba dorosła" ? "🧑 Osoba dorosła" : "Inne"}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        <label htmlFor={adviceDescId} className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
          5. Rodzaj porady (krótki opis, czego dotyczyła) <span className="text-red-500">*</span>:
        </label>
        <textarea
          id={adviceDescId}
          required
          rows={3}
          value={adviceDescription}
          onChange={(e) => onAdviceDescriptionChange(e.target.value)}
          placeholder="Wpisz treść i zagadnienie zgłoszone podczas kontaktu..."
          className="w-full bg-slate-50 dark:bg-[#141312] border border-slate-300 dark:border-[#4A4542] rounded-xl p-3 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none placeholder-slate-500 dark:placeholder-slate-400 font-medium"
        />
      </div>

      <div>
        <label htmlFor={notesId} className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
          6. Uwagi (udzielone zalecenia, wskazówki, notatka):
        </label>
        <textarea
          id={notesId}
          rows={2}
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="Jakie kroki zalecono, jakie informacje przekazano, wskazówki dla kolejnego dyżuru..."
          className="w-full bg-slate-50 dark:bg-[#141312] border border-slate-300 dark:border-[#4A4542] rounded-xl p-3 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none placeholder-slate-500 dark:placeholder-slate-400"
        />
      </div>

      <div className="space-y-3">
        <ReferralSelector
          specialists={specialists}
          currentSpecialist={currentSpecialist}
          selectedSpecialistId={referredSpecialistId}
          onSelectSpecialist={onSelectSpecialist}
          referralNote={referredNote}
          onChangeNote={onChangeReferredNote}
        />

        <div>
          <span id={durationLabelId} className="block font-bold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            Czas trwania rozmowy:
          </span>
          <div role="group" aria-labelledby={durationLabelId} className="grid grid-cols-4 gap-1.5 max-w-xs">
            {[15, 30, 45, 60].map((mins) => (
              <button
                type="button"
                key={mins}
                onClick={() => onDurationChange(mins)}
                className={`py-2 rounded-lg font-bold border transition-colors text-center cursor-pointer ${
                  durationMinutes === mins
                    ? "bg-[#2D2A28] dark:bg-[#FFB200] text-[#FFB200] dark:text-[#2D2A28] border-[#2D2A28] dark:border-[#FFB200]"
                    : "bg-slate-50 dark:bg-[#141312] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#383431] hover:bg-slate-100 dark:hover:bg-[#2A2724]"
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <label htmlFor={dateInputId} className="block font-bold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
          8. Kiedy udzielono porady:
        </label>
        <input
          id={dateInputId}
          type="date"
          value={callDate}
          max={todayDateInputValue()}
          onChange={(e) => onCallDateChange(e.target.value)}
          className="w-full bg-slate-50 dark:bg-[#141312] border border-slate-200 dark:border-[#383431] rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none"
        />
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-[#2C2927]">
        <AttachmentsManager
          attachments={attachments}
          onChange={onAttachmentsChange}
          specialistName={currentSpecialist.name}
          title={attachmentsTitle}
        />
      </div>
    </>
  );
};
