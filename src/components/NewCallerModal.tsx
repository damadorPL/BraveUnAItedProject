import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useApp, useCurrentSpecialist } from "../context/AppContext";
import {
  Voivodeship,
  VOIVODESHIPS,
  BeneficiaryType,
  BENEFICIARY_TYPES,
  DisabilityCertificateStatus,
  DisabilityDegree,
  DISABILITY_DEGREES,
  GuidanceType,
  GUIDANCE_TYPES,
  GUIDANCE_AREAS_MAP,
  ContactType,
  CONTACT_TYPES,
  SubjectTarget,
  SUBJECT_TARGETS,
  Attachment,
} from "../types";
import { AttachmentsManager } from "./AttachmentsManager";
import { ReferralSelector } from "./ReferralSelector";
import { todayDateInputValue, callDateToIso } from "../services/callDate";
import {
  X,
  UserPlus,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useToast } from "../context/ToastContext";

interface NewCallerRecordSectionProps {
  callDate: string;
  onCallDateChange: (val: string) => void;
  guidanceType: GuidanceType;
  onGuidanceTypeChange: (val: GuidanceType) => void;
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
  specialists: ReturnType<typeof useApp>["specialists"];
  currentSpecialist: ReturnType<typeof useCurrentSpecialist>;
  referredSpecialistId: string;
  onSelectSpecialist: (spec: { id: string; name: string } | null) => void;
  referredNote: string;
  onChangeReferredNote: (val: string) => void;
  attachments: Attachment[];
  onChangeAttachments: (atts: Attachment[]) => void;
}

const NewCallerRecordSection: React.FC<NewCallerRecordSectionProps> = ({
  callDate,
  onCallDateChange,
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
  attachments,
  onChangeAttachments,
}) => {
  const selectedAreasSet = new Set(guidanceAreas);
  return (
  <div className="bg-indigo-50/40 dark:bg-[#161514] p-4 rounded-2xl border border-indigo-100 dark:border-[#2C2927] space-y-3">
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      <div>
        <label htmlFor="new-caller-call-date" className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
          Kiedy udzielono porady:
        </label>
        <input
          id="new-caller-call-date"
          type="date"
          value={callDate}
          max={todayDateInputValue()}
          onChange={(e) => onCallDateChange(e.target.value)}
          className="w-full bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] rounded-xl p-2 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="new-caller-guidance-type" className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
          Rodzaj poradnictwa:
        </label>
        <select
          id="new-caller-guidance-type"
          value={guidanceType}
          onChange={(e) => onGuidanceTypeChange(e.target.value as GuidanceType)}
          className="w-full bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] rounded-xl p-2 text-xs font-bold text-[#2D2A28] dark:text-[#FFB200]"
        >
          {GUIDANCE_TYPES.map((t) => (
            <option key={t} value={t} className="dark:bg-[#1E1C1A]">
              {t}
            </option>
          ))}
        </select>
      </div>
    </div>

    <div>
      <span id="new-caller-guidance-area-label" className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
        Obszar, którego dotyczy porada (wybór wielokrotny):
      </span>
      <div role="group" aria-labelledby="new-caller-guidance-area-label" className="flex flex-wrap gap-1.5">
        {(GUIDANCE_AREAS_MAP[guidanceType] || []).map((area) => {
          const isSel = selectedAreasSet.has(area);
          return (
            <button
              type="button"
              key={area}
              onClick={() => onToggleArea(area)}
              className={`px-3 py-1.5 rounded-xl font-semibold text-xs border transition-colors text-left cursor-pointer ${
                isSel
                  ? "bg-[#2D2A28] dark:bg-[#FFB200] text-[#FFB200] dark:text-[#2D2A28] border-[#2D2A28] dark:border-[#FFB200] shadow-xs"
                  : "bg-white dark:bg-[#1E1C1A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#383431] hover:bg-amber-50 dark:hover:bg-[#2F271B]"
              }`}
            >
              {area}
            </button>
          );
        })}
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      <div>
        <span id="new-caller-contact-type-label" className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
          Rodzaj kontaktu (wielokrotny):
        </span>
        <div role="group" aria-labelledby="new-caller-contact-type-label" className="flex flex-wrap gap-1.5">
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
                    : "bg-white dark:bg-[#1E1C1A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#383431] hover:bg-slate-100 dark:hover:bg-[#2A2724]"
                }`}
              >
                {ct === "telefon" ? "📞 Telefon" : ct === "e-mail" ? "✉️ E-mail" : ct === "osobisty" ? "👤 Osobisty" : "Inne"}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <span id="new-caller-subject-target-label" className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
          Kogo dotyczy porada (wielokrotny):
        </span>
        <div role="group" aria-labelledby="new-caller-subject-target-label" className="flex flex-wrap gap-1.5">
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
                    : "bg-white dark:bg-[#1E1C1A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#383431] hover:bg-slate-100 dark:hover:bg-[#2A2724]"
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
      <label htmlFor="new-caller-advice-description" className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
        Rodzaj porady (krótki opis, czego dotyczyła):
      </label>
      <textarea
        id="new-caller-advice-description"
        rows={2}
        value={adviceDescription}
        onChange={(e) => onAdviceDescriptionChange(e.target.value)}
        placeholder="Opis sprawy zgłoszonej przez osobę..."
        className="w-full bg-white dark:bg-[#1E1C1A] border border-slate-300 dark:border-[#4A4542] rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none placeholder-slate-500 dark:placeholder-slate-400"
      />
    </div>

    <div>
      <label htmlFor="new-caller-notes" className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Uwagi i zalecenia:</label>
      <textarea
        id="new-caller-notes"
        rows={2}
        value={notes}
        onChange={(e) => onNotesChange(e.target.value)}
        placeholder="Wskazówki, udzielona pomoc..."
        className="w-full bg-white dark:bg-[#1E1C1A] border border-slate-300 dark:border-[#4A4542] rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none placeholder-slate-500 dark:placeholder-slate-400"
      />
    </div>

    <ReferralSelector
      specialists={specialists}
      currentSpecialist={currentSpecialist}
      selectedSpecialistId={referredSpecialistId}
      onSelectSpecialist={onSelectSpecialist}
      referralNote={referredNote}
      onChangeNote={onChangeReferredNote}
    />

    <div className="mt-2 pt-2 border-t border-slate-100 dark:border-[#2C2927]">
      <AttachmentsManager
        attachments={attachments}
        onChange={onChangeAttachments}
        specialistName={currentSpecialist.name}
        title="Załączniki (PDF, Excel, obrazy, DOCX)"
      />
    </div>
  </div>
  );
};

interface NewCallerIdentityFieldsProps {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  voivodeship: Voivodeship;
  city: string;
  beneficiaryTypes: BeneficiaryType[];
  hasDisabilityCertificate: DisabilityCertificateStatus;
  disabilityDegree: DisabilityDegree;
  tagInput: string;
  onFirstNameChange: (v: string) => void;
  onLastNameChange: (v: string) => void;
  onPhoneNumberChange: (v: string) => void;
  onVoivodeshipChange: (v: Voivodeship) => void;
  onCityChange: (v: string) => void;
  onToggleBeneficiary: (b: BeneficiaryType) => void;
  onHasDisabilityCertificateChange: (v: DisabilityCertificateStatus) => void;
  onDisabilityDegreeChange: (v: DisabilityDegree) => void;
  onTagInputChange: (v: string) => void;
}

const NewCallerIdentityFields: React.FC<NewCallerIdentityFieldsProps> = ({
  firstName,
  lastName,
  phoneNumber,
  voivodeship,
  city,
  beneficiaryTypes,
  hasDisabilityCertificate,
  disabilityDegree,
  tagInput,
  onFirstNameChange,
  onLastNameChange,
  onPhoneNumberChange,
  onVoivodeshipChange,
  onCityChange,
  onToggleBeneficiary,
  onHasDisabilityCertificateChange,
  onDisabilityDegreeChange,
  onTagInputChange,
}) => (
  <>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      <div>
        <label htmlFor="new-caller-first-name" className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Imię (opcjonalnie):</label>
        <input
          id="new-caller-first-name"
          type="text"
          value={firstName}
          onChange={(e) => onFirstNameChange(e.target.value)}
          placeholder="Np. Katarzyna"
          className="w-full bg-slate-50 dark:bg-[#141312] border border-slate-300 dark:border-[#4A4542] rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none placeholder-slate-500 dark:placeholder-slate-400"
        />
      </div>

      <div>
        <label htmlFor="new-caller-last-name" className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
          Nazwisko lub pseudonim <span className="text-red-500">*</span>:
        </label>
        <input
          id="new-caller-last-name"
          required
          type="text"
          value={lastName}
          onChange={(e) => onLastNameChange(e.target.value)}
          placeholder="Np. Kowalska"
          className="w-full bg-slate-50 dark:bg-[#141312] border border-slate-300 dark:border-[#4A4542] rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none font-semibold placeholder-slate-500 dark:placeholder-slate-400"
        />
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
      <div>
        <label htmlFor="new-caller-phone" className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Numer telefonu:</label>
        <input
          id="new-caller-phone"
          type="text"
          value={phoneNumber}
          onChange={(e) => onPhoneNumberChange(e.target.value)}
          placeholder="Np. 601 234 567"
          className="w-full bg-slate-50 dark:bg-[#141312] border border-slate-300 dark:border-[#4A4542] rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none font-mono placeholder-slate-500 dark:placeholder-slate-400"
        />
      </div>

      <div>
        <label htmlFor="new-caller-voivodeship" className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
          Województwo:
        </label>
        <select
          id="new-caller-voivodeship"
          value={voivodeship}
          onChange={(e) => onVoivodeshipChange(e.target.value as Voivodeship)}
          className="w-full bg-slate-50 dark:bg-[#141312] border border-slate-300 dark:border-[#4A4542] rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none"
        >
          {VOIVODESHIPS.map((v) => (
            <option key={v} value={v} className="dark:bg-[#1E1C1A]">
              {v}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="new-caller-city" className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Miejscowość:</label>
        <input
          id="new-caller-city"
          type="text"
          value={city}
          onChange={(e) => onCityChange(e.target.value)}
          placeholder="Np. Warszawa"
          className="w-full bg-slate-50 dark:bg-[#141312] border border-slate-300 dark:border-[#4A4542] rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none placeholder-slate-500 dark:placeholder-slate-400"
        />
      </div>
    </div>

    <div>
      <span id="new-caller-beneficiary-label" className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5 text-[11px]">
        Kim jest beneficjent (wybór wielokrotny):
      </span>
      <div role="group" aria-labelledby="new-caller-beneficiary-label" className="flex flex-wrap gap-2">
        {BENEFICIARY_TYPES.map((b) => {
          const isSel = beneficiaryTypes.includes(b);
          return (
            <button
              type="button"
              key={b}
              onClick={() => onToggleBeneficiary(b)}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs border transition-colors cursor-pointer ${
                isSel
                  ? "bg-[#2D2A28] dark:bg-[#FFB200] text-[#FFB200] dark:text-[#2D2A28] border-[#2D2A28] dark:border-[#FFB200] shadow-xs"
                  : "bg-slate-50 dark:bg-[#141312] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#383431] hover:bg-slate-100 dark:hover:bg-[#2A2724]"
              }`}
            >
              {b === "rodzic"
                ? "👨‍👩‍👧 Rodzic"
                : b === "opiekun"
                ? "🛡️ Opiekun"
                : b === "osoba dorosła w spektrum"
                ? "🧠 Osoba dorosła w spektrum"
                : "Inne"}
            </button>
          );
        })}
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-slate-50 dark:bg-[#161514] p-3.5 rounded-2xl border border-slate-200 dark:border-[#2C2927]">
      <div>
        <label htmlFor="new-caller-has-cert" className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
          Posiadanie orzeczenia o niepełnosprawności:
        </label>
        <select
          id="new-caller-has-cert"
          value={hasDisabilityCertificate}
          onChange={(e) => onHasDisabilityCertificateChange(e.target.value as DisabilityCertificateStatus)}
          className="w-full bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none font-semibold"
        >
          <option value="tak" className="dark:bg-[#1E1C1A]">Tak (posiada)</option>
          <option value="nie" className="dark:bg-[#1E1C1A]">Nie (brak)</option>
          <option value="w trakcie" className="dark:bg-[#1E1C1A]">W trakcie diagnozy / procedury</option>
        </select>
      </div>

      <div>
        <label htmlFor="new-caller-disability-degree" className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
          Stopień niepełnosprawności:
        </label>
        <select
          id="new-caller-disability-degree"
          value={disabilityDegree}
          disabled={hasDisabilityCertificate === "nie"}
          onChange={(e) => onDisabilityDegreeChange(e.target.value as DisabilityDegree)}
          className="w-full bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none disabled:opacity-40"
        >
          {DISABILITY_DEGREES.map((d) => (
            <option key={d} value={d} className="dark:bg-[#1E1C1A]">
              {d}
            </option>
          ))}
        </select>
      </div>
    </div>

    <div>
      <label htmlFor="new-caller-tags" className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
        Tagi / słowa kluczowe (po przecinku):
      </label>
      <input
        id="new-caller-tags"
        type="text"
        value={tagInput}
        onChange={(e) => onTagInputChange(e.target.value)}
        placeholder="np. Przedszkole, Szkoła podstawowa, Diagnoza (po przecinku)"
        className="w-full bg-slate-50 dark:bg-[#141312] border border-slate-200 dark:border-[#383431] rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none placeholder-slate-400 dark:placeholder-slate-500"
      />
    </div>
  </>
);

export const NewCallerModal: React.FC = () => {
  const {
    isNewCallerModalOpen,
    setIsNewCallerModalOpen,
    addNewCaller,
    addNewRecord,
    setSelectedCaller,
    searchQuery,
    specialists,
  } = useApp();
  const currentSpecialist = useCurrentSpecialist();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [formError, setFormError] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState(() => searchQuery || "");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [voivodeship, setVoivodeship] = useState<Voivodeship>("mazowieckie");
  const [city, setCity] = useState("");
  const [beneficiaryTypes, setBeneficiaryTypes] = useState<BeneficiaryType[]>(["rodzic"]);
  const [hasDisabilityCertificate, setHasDisabilityCertificate] = useState<DisabilityCertificateStatus>("tak");
  const [disabilityDegree, setDisabilityDegree] = useState<DisabilityDegree>("orzeczenie o niepełnosprawności");
  const [tagInput, setTagInput] = useState("Syn 7 lat, Wczesna diagnoza");

  const [addRecordNow, setAddRecordNow] = useState(true);
  const [guidanceType, setGuidanceType] = useState<GuidanceType>(
    currentSpecialist.guidanceType || "w zakresie psychologii i rehabilitacji społecznej"
  );
  const [guidanceAreas, setGuidanceAreas] = useState<string[]>(() => {
    const areas =
      GUIDANCE_AREAS_MAP[currentSpecialist.guidanceType || "w zakresie psychologii i rehabilitacji społecznej"];
    return areas ? [areas[0]] : [];
  });
  const [callDate, setCallDate] = useState<string>(() => todayDateInputValue());
  const [contactTypes, setContactTypes] = useState<ContactType[]>(["telefon"]);
  const [subjectTargets, setSubjectTargets] = useState<SubjectTarget[]>(["dziecko"]);
  const referredToRef = useRef("");
  const [referredSpecialistId, setReferredSpecialistId] = useState("");
  const [referredNote, setReferredNote] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [adviceDescription, setAdviceDescription] = useState("");
  const [notes, setNotes] = useState("");

  if (!isNewCallerModalOpen) return null;

  const toggleBeneficiary = (b: BeneficiaryType) => {
    setBeneficiaryTypes((prev) =>
      prev.includes(b) ? (prev.length > 1 ? prev.filter((item) => item !== b) : prev) : [...prev, b]
    );
  };

  const toggleContactType = (type: ContactType) => {
    setContactTypes((prev) =>
      prev.includes(type) ? (prev.length > 1 ? prev.filter((t) => t !== type) : prev) : [...prev, type]
    );
  };

  const toggleSubjectTarget = (target: SubjectTarget) => {
    setSubjectTargets((prev) =>
      prev.includes(target) ? (prev.length > 1 ? prev.filter((t) => t !== target) : prev) : [...prev, target]
    );
  };

  const toggleArea = (area: string) => {
    setGuidanceAreas((prev) => (prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]));
  };

  const handleGuidanceTypeChange = (type: GuidanceType) => {
    setGuidanceType(type);
    const areas = GUIDANCE_AREAS_MAP[type] || [];
    setGuidanceAreas(areas.length > 0 ? [areas[0]] : []);
  };

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!lastName.trim()) {
      setFormError("Proszę podać nazwisko lub identyfikator kontaktu.");
      return;
    }
    setFormError(null);

    const tags = tagInput.split(",").map((t) => t.trim()).filter(Boolean);

    const createdCaller = addNewCaller({
      firstName: firstName.trim() || "Anonim",
      lastName: lastName.trim(),
      phoneNumber: phoneNumber.trim(),
      voivodeship,
      city: city.trim() || "Nie podano",
      beneficiaryTypes,
      hasDisabilityCertificate,
      disabilityDegree: hasDisabilityCertificate === "tak" ? disabilityDegree : "brak / nie dotyczy",
      tags,
    });

    if (addRecordNow && adviceDescription.trim()) {
      const defaultAreas = GUIDANCE_AREAS_MAP[guidanceType] || ["inne"];
      addNewRecord({
        callerId: createdCaller.id,
        callDate: callDateToIso(callDate),
        specialistId: currentSpecialist.id,
        specialistName: currentSpecialist.name,
        specialistRole: currentSpecialist.role,
        contactTypes,
        subjectTargets,
        guidanceType,
        guidanceAreas: guidanceAreas.length > 0 ? guidanceAreas : [defaultAreas[0]],
        adviceDescription: adviceDescription.trim(),
        notes: notes.trim(),
        referredTo: referredToRef.current.trim(),
        referredSpecialistId: referredSpecialistId || undefined,
        referredNote: referredNote.trim() || undefined,
        attachments,
        durationMinutes: 30,
      });
    }

    toast.success("Nowa kartoteka kontaktu została pomyślnie utworzona.");
    setSelectedCaller(createdCaller);
    setIsNewCallerModalOpen(false);
    void navigate(`/callers/${createdCaller.id}`);

    setFirstName("");
    setLastName("");
    setPhoneNumber("");
    setCity("");
    setAdviceDescription("");
    setNotes("");
    setCallDate(todayDateInputValue());
    setContactTypes(["telefon"]);
    setSubjectTargets(["dziecko"]);
    referredToRef.current = "";
    setReferredSpecialistId("");
    setReferredNote("");
    setAttachments([]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white dark:bg-[#1E1C1A] rounded-3xl shadow-2xl border border-slate-200 dark:border-[#383431] w-full max-w-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="bg-[#2D2A28] text-white p-5 flex items-center justify-between border-b border-[#3E3A37]">
          <div className="flex items-center space-x-2.5">
            <div className="bg-[#FFB200] text-[#2D2A28] p-2 rounded-xl font-bold shadow-sm">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white">Nowy kontakt</h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsNewCallerModalOpen(false)}
            aria-label="Zamknij formularz nowego kontaktu"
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

          <NewCallerIdentityFields
            firstName={firstName}
            lastName={lastName}
            phoneNumber={phoneNumber}
            voivodeship={voivodeship}
            city={city}
            beneficiaryTypes={beneficiaryTypes}
            hasDisabilityCertificate={hasDisabilityCertificate}
            disabilityDegree={disabilityDegree}
            tagInput={tagInput}
            onFirstNameChange={setFirstName}
            onLastNameChange={setLastName}
            onPhoneNumberChange={setPhoneNumber}
            onVoivodeshipChange={setVoivodeship}
            onCityChange={setCity}
            onToggleBeneficiary={toggleBeneficiary}
            onHasDisabilityCertificateChange={setHasDisabilityCertificate}
            onDisabilityDegreeChange={setDisabilityDegree}
            onTagInputChange={setTagInput}
          />

          <div className="pt-3 border-t border-slate-200 dark:border-[#2C2927]">
            <div className="flex items-center justify-between mb-3">
              <label className="flex items-center space-x-2 font-bold text-[#2D2A28] dark:text-[#FFB200] cursor-pointer">
                <input
                  type="checkbox"
                  checked={addRecordNow}
                  onChange={(e) => setAddRecordNow(e.target.checked)}
                  className="rounded text-[#FFB200] focus:ring-[#FFB200] w-4 h-4 cursor-pointer"
                />
                <span>Zarejestruj od razu treść trwającej porady</span>
              </label>
            </div>

            {addRecordNow && (
              <NewCallerRecordSection
                callDate={callDate}
                onCallDateChange={setCallDate}
                guidanceType={guidanceType}
                onGuidanceTypeChange={handleGuidanceTypeChange}
                guidanceAreas={guidanceAreas}
                onToggleArea={toggleArea}
                contactTypes={contactTypes}
                onToggleContactType={toggleContactType}
                subjectTargets={subjectTargets}
                onToggleSubjectTarget={toggleSubjectTarget}
                adviceDescription={adviceDescription}
                onAdviceDescriptionChange={setAdviceDescription}
                notes={notes}
                onNotesChange={setNotes}
                specialists={specialists}
                currentSpecialist={currentSpecialist}
                referredSpecialistId={referredSpecialistId}
                onSelectSpecialist={(spec) => {
                  if (spec) {
                    setReferredSpecialistId(spec.id);
                    referredToRef.current = spec.name;
                  } else {
                    setReferredSpecialistId("");
                    referredToRef.current = "";
                  }
                }}
                referredNote={referredNote}
                onChangeReferredNote={setReferredNote}
                attachments={attachments}
                onChangeAttachments={setAttachments}
              />
            )}
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-[#2C2927] flex items-center justify-end space-x-2.5">
            <button
              type="button"
              onClick={() => setIsNewCallerModalOpen(false)}
              className="px-4 py-2 bg-slate-100 dark:bg-[#2C2927] hover:bg-slate-200 dark:hover:bg-[#383431] text-slate-700 dark:text-slate-300 rounded-xl font-semibold transition-colors cursor-pointer"
            >
              Anuluj
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-xl font-black shadow-md hover:shadow-lg transition-[background-color,box-shadow] flex items-center space-x-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Utwórz kartotekę</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
