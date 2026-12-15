import React, { useState } from "react";
import { useApp, useCurrentSpecialist } from "../context/AppContext";
import { ConfirmModal } from "./ConfirmModal";
import {
  Attachment,
  Caller,
  Voivodeship,
  VOIVODESHIPS,
  BeneficiaryType,
  BENEFICIARY_TYPES,
  DisabilityCertificateStatus,
  DisabilityDegree,
  DISABILITY_DEGREES,
} from "../types";
import { AttachmentsManager } from "./AttachmentsManager";
import {
  X,
  Phone,
  MapPin,
  Tag,
  CheckCircle2,
  Trash2,
  Award,
  Users,
  ShieldCheck,
  Edit3,
  AlertCircle,
} from "lucide-react";
import { useToast } from "../context/ToastContext";

function toggleMultiSelection<T>(prev: T[], item: T): T[] {
  if (prev.includes(item)) {
    return prev.length > 1 ? prev.filter((x) => x !== item) : prev;
  }
  return [...prev, item];
}

interface EditCallerDisabilitySectionProps {
  hasDisabilityCertificate: DisabilityCertificateStatus;
  disabilityDegree: DisabilityDegree;
  onStatusChange: (status: DisabilityCertificateStatus) => void;
  onDegreeChange: (degree: DisabilityDegree) => void;
}

const EditCallerDisabilitySection: React.FC<EditCallerDisabilitySectionProps> = ({
  hasDisabilityCertificate,
  disabilityDegree,
  onStatusChange,
  onDegreeChange,
}) => (
  <div className="bg-slate-50 dark:bg-[#141312] border border-slate-200 dark:border-[#383431] rounded-2xl p-4 space-y-3">
    <div>
      <span id="edit-caller-disability-label" className="block font-bold text-slate-700 dark:text-slate-200 mb-1.5 flex items-center gap-1">
        <Award className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
        <span>Posiadanie orzeczenia o niepełnosprawności:</span>
      </span>
      <div role="group" aria-labelledby="edit-caller-disability-label" className="grid grid-cols-3 gap-2">
        {[
          { value: "tak", label: "Tak (posiada)" },
          { value: "nie", label: "Nie posiada" },
          { value: "w trakcie", label: "W trakcie procedury" },
        ].map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onStatusChange(opt.value as DisabilityCertificateStatus)}
            className={`py-2 px-2.5 rounded-xl font-bold border transition-colors text-center text-xs cursor-pointer ${
              hasDisabilityCertificate === opt.value
                ? "bg-[#2D2A28] dark:bg-[#FFB200] text-[#FFB200] dark:text-[#2D2A28] border-[#2D2A28] dark:border-[#FFB200]"
                : "bg-white dark:bg-[#1E1C1A] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#383431] hover:bg-slate-100 dark:hover:bg-[#2A2724]"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>

    {hasDisabilityCertificate === "tak" && (
      <div className="pt-2 border-t border-slate-200 dark:border-[#2C2927] animate-in fade-in">
        <label htmlFor="edit-caller-disability-degree" className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
          Stopień niepełnosprawności (dla osób powyżej 16 r.ż. lub dzieci):
        </label>
        <select
          id="edit-caller-disability-degree"
          value={disabilityDegree}
          onChange={(e) => onDegreeChange(e.target.value as DisabilityDegree)}
          className="w-full bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none cursor-pointer"
        >
          {DISABILITY_DEGREES.map((deg) => (
            <option key={deg} value={deg} className="dark:bg-[#1E1C1A]">
              {deg}
            </option>
          ))}
        </select>
      </div>
    )}
  </div>
);

function getCallerDefaults(editingCaller: Caller | null) {
  return {
    firstName: editingCaller?.firstName || "",
    lastName: editingCaller?.lastName || "",
    phoneNumber: editingCaller?.phoneNumber || "",
    voivodeship: (editingCaller?.voivodeship || "mazowieckie") as Voivodeship,
    city: editingCaller?.city || "",
    beneficiaryTypes: (editingCaller?.beneficiaryTypes?.length ? editingCaller.beneficiaryTypes : ["rodzic"]) as BeneficiaryType[],
    hasDisabilityCertificate: (editingCaller?.hasDisabilityCertificate || "tak") as DisabilityCertificateStatus,
    disabilityDegree: (editingCaller?.disabilityDegree || "orzeczenie o niepełnosprawności") as DisabilityDegree,
    tagInput: (editingCaller?.tags || []).join(", "),
    attachments: editingCaller?.attachments || [],
  };
}

function useEditCallerForm() {
  const {
    editingCaller,
    setEditingCaller,
    updateCaller,
    deleteCaller,
    selectedCaller,
    setSelectedCaller,
  } = useApp();
  const { toast } = useToast();
  const initial = getCallerDefaults(editingCaller);

  const [formError, setFormError] = useState<string | null>(null);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [firstName, setFirstName] = useState(initial.firstName);
  const [lastName, setLastName] = useState(initial.lastName);
  const [phoneNumber, setPhoneNumber] = useState(initial.phoneNumber);
  const [voivodeship, setVoivodeship] = useState<Voivodeship>(initial.voivodeship);
  const [city, setCity] = useState(initial.city);
  const [beneficiaryTypes, setBeneficiaryTypes] = useState<BeneficiaryType[]>(initial.beneficiaryTypes);
  const [hasDisabilityCertificate, setHasDisabilityCertificate] = useState<DisabilityCertificateStatus>(
    initial.hasDisabilityCertificate
  );
  const [disabilityDegree, setDisabilityDegree] = useState<DisabilityDegree>(initial.disabilityDegree);
  const [tagInput, setTagInput] = useState(initial.tagInput);
  const [attachments, setAttachments] = useState<Attachment[]>(initial.attachments);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [prevCallerId, setPrevCallerId] = useState(editingCaller?.id);
  if (editingCaller && prevCallerId !== editingCaller.id) {
    const next = getCallerDefaults(editingCaller);
    setPrevCallerId(editingCaller.id);
    setFirstName(next.firstName);
    setLastName(next.lastName);
    setPhoneNumber(next.phoneNumber);
    setVoivodeship(next.voivodeship);
    setCity(next.city);
    setBeneficiaryTypes(next.beneficiaryTypes);
    setHasDisabilityCertificate(next.hasDisabilityCertificate);
    setDisabilityDegree(next.disabilityDegree);
    setTagInput(next.tagInput);
    setAttachments(next.attachments);
  }

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!editingCaller) return;
    if (!lastName.trim()) {
      setFormError("Proszę podać nazwisko lub identyfikator kontaktu.");
      return;
    }
    setFormError(null);
    setIsSubmitting(true);

    const updated: Caller = {
      ...editingCaller,
      firstName: firstName.trim() || "Anonim",
      lastName: lastName.trim(),
      phoneNumber: phoneNumber.trim() || "Brak numeru",
      voivodeship,
      city: city.trim() || "Nie podano",
      beneficiaryTypes,
      hasDisabilityCertificate,
      disabilityDegree: hasDisabilityCertificate === "tak" ? disabilityDegree : "brak / nie dotyczy",
      tags: tagInput.split(",").map((t) => t.trim()).filter(Boolean),
      attachments,
      updatedAt: new Date().toISOString(),
    };

    updateCaller(updated);
    if (selectedCaller?.id === updated.id) setSelectedCaller(updated);
    toast.success("Dane kontaktu zostały pomyślnie zaktualizowane.");
    setIsSubmitting(false);
    setEditingCaller(null);
  };

  return {
    editingCaller, setEditingCaller, deleteCaller,
    formError, isConfirmDeleteOpen, setIsConfirmDeleteOpen,
    firstName, setFirstName, lastName, setLastName,
    phoneNumber, setPhoneNumber, voivodeship, setVoivodeship,
    city, setCity, beneficiaryTypes,
    toggleBeneficiary: (b: BeneficiaryType) => setBeneficiaryTypes((prev) => toggleMultiSelection(prev, b)),
    hasDisabilityCertificate, setHasDisabilityCertificate,
    disabilityDegree, setDisabilityDegree,
    tagInput, setTagInput, attachments, setAttachments,
    isSubmitting, handleSubmit,
  };
}

export const EditCallerModal: React.FC = () => {
  const currentSpecialist = useCurrentSpecialist();
  const form = useEditCallerForm();
  const { editingCaller } = form;

  if (!editingCaller) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white dark:bg-[#1E1C1A] rounded-3xl shadow-2xl border border-slate-200 dark:border-[#383431] w-full max-w-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="bg-[#2D2A28] text-white p-5 flex items-center justify-between border-b border-[#3E3A37]">
          <div className="flex items-center space-x-2.5">
            <div className="bg-[#FFB200] text-[#2D2A28] p-2 rounded-xl font-bold shadow-sm">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-white">Edycja kartoteki kontaktu</h2>
                {currentSpecialist.isAdmin && (
                  <span className="text-[10px] bg-amber-400/20 text-amber-300 border border-amber-400/40 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    Tryb administratora
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300">
                Aktualizuj dane osobowe, status orzeczenia oraz tagi osoby kontaktowej
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => form.setEditingCaller(null)}
            aria-label="Zamknij edycję osoby kontaktowej"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#3E3A37] transition-colors cursor-pointer"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="edit-caller-first-name" className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Imię (opcjonalnie):</label>
              <input
                id="edit-caller-first-name"
                type="text"
                value={form.firstName}
                onChange={(e) => form.setFirstName(e.target.value)}
                placeholder="np. Anna"
                className="w-full bg-slate-50 dark:bg-[#141312] border border-slate-300 dark:border-[#4A4542] rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none placeholder-slate-500 dark:placeholder-slate-400"
              />
            </div>

            <div>
              <label htmlFor="edit-caller-last-name" className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Nazwisko / Identyfikator *</label>
              <input
                id="edit-caller-last-name"
                required
                type="text"
                value={form.lastName}
                onChange={(e) => form.setLastName(e.target.value)}
                placeholder="np. Kowalska"
                className="w-full bg-slate-50 dark:bg-[#141312] border border-slate-300 dark:border-[#4A4542] rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none placeholder-slate-500 dark:placeholder-slate-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="edit-caller-phone" className="block font-bold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                <span>Numer telefonu:</span>
              </label>
              <input
                id="edit-caller-phone"
                type="text"
                value={form.phoneNumber}
                onChange={(e) => form.setPhoneNumber(e.target.value)}
                placeholder="np. 601 234 567"
                className="w-full bg-slate-50 dark:bg-[#141312] border border-slate-300 dark:border-[#4A4542] rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none placeholder-slate-500 dark:placeholder-slate-400 font-mono"
              />
            </div>

            <div>
              <label htmlFor="edit-caller-city" className="block font-bold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                <span>Miejscowość / Miasto:</span>
              </label>
              <input
                id="edit-caller-city"
                type="text"
                value={form.city}
                onChange={(e) => form.setCity(e.target.value)}
                placeholder="np. Warszawa"
                className="w-full bg-slate-50 dark:bg-[#141312] border border-slate-300 dark:border-[#4A4542] rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none placeholder-slate-500 dark:placeholder-slate-400"
              />
            </div>
          </div>

          <div>
            <label htmlFor="edit-caller-voivodeship" className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
              Województwo:
            </label>
            <select
              id="edit-caller-voivodeship"
              value={form.voivodeship}
              onChange={(e) => form.setVoivodeship(e.target.value as Voivodeship)}
              className="w-full bg-slate-50 dark:bg-[#141312] border border-slate-300 dark:border-[#4A4542] rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none cursor-pointer"
            >
              {VOIVODESHIPS.map((v) => (
                <option key={v} value={v} className="dark:bg-[#1E1C1A]">
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span id="edit-caller-beneficiary-label" className="block font-bold text-slate-700 dark:text-slate-200 mb-1.5 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-[#296B6E] dark:text-[#FFB200]" />
              <span>Kim jest beneficjent (można zaznaczyć kilka):</span>
            </span>
            <div role="group" aria-labelledby="edit-caller-beneficiary-label" className="flex flex-wrap gap-2">
              {BENEFICIARY_TYPES.map((b) => {
                const isChecked = form.beneficiaryTypes.includes(b);
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => form.toggleBeneficiary(b)}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-[background-color,box-shadow] text-xs flex items-center space-x-1.5 cursor-pointer ${
                      isChecked
                        ? "bg-[#2D2A28] dark:bg-[#FFB200] text-[#FFB200] dark:text-[#2D2A28] shadow-xs"
                        : "bg-slate-50 dark:bg-[#141312] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#383431] hover:bg-slate-100 dark:hover:bg-[#2A2724]"
                    }`}
                  >
                    <span>{isChecked ? "✓" : "+"}</span>
                    <span className="capitalize">{b}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <EditCallerDisabilitySection
            hasDisabilityCertificate={form.hasDisabilityCertificate}
            disabilityDegree={form.disabilityDegree}
            onStatusChange={form.setHasDisabilityCertificate}
            onDegreeChange={form.setDisabilityDegree}
          />

          <div>
            <label htmlFor="edit-caller-tags" className="block font-bold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
              <span>Tagi i słowa kluczowe (oddzielone przecinkami):</span>
            </label>
            <input
              id="edit-caller-tags"
              type="text"
              value={form.tagInput}
              onChange={(e) => form.setTagInput(e.target.value)}
              placeholder="np. Przedszkole, Szkoła podstawowa, Diagnoza (po przecinku)"
              className="w-full bg-slate-50 dark:bg-[#141312] border border-slate-200 dark:border-[#383431] rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FFB200] focus:outline-none placeholder-slate-400 dark:placeholder-slate-500"
            />
          </div>

          <div className="bg-slate-50 dark:bg-[#141312] border border-slate-200 dark:border-[#383431] rounded-2xl p-4">
            <AttachmentsManager
              attachments={form.attachments}
              onChange={form.setAttachments}
              specialistName={currentSpecialist.name}
              title="Załączniki kartoteki (PDF, obrazy, Excel, DOCX)"
              canRemove={currentSpecialist.isAdmin}
            />
            {!currentSpecialist.isAdmin && form.attachments.length > 0 && (
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-2">
                Usuwanie załączników kartoteki jest dostępne wyłącznie dla Administratora.
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-[#2C2927] flex items-center justify-between">
            <div>
              {currentSpecialist.isAdmin && (
                <button
                  type="button"
                  onClick={() => form.setIsConfirmDeleteOpen(true)}
                  className="flex items-center space-x-1.5 px-3.5 py-2 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 rounded-xl font-bold border border-rose-200 dark:border-rose-900/50 transition-colors cursor-pointer"
                  title="Usuń całą kartotekę wraz z historią"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                  <span>Usuń kartotekę (Admin)</span>
                </button>
              )}
            </div>

            <div className="flex items-center space-x-2.5">
              <button
                type="button"
                onClick={() => form.setEditingCaller(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-[#2C2927] hover:bg-slate-200 dark:hover:bg-[#383431] text-slate-700 dark:text-slate-300 rounded-xl font-semibold transition-colors cursor-pointer"
              >
                Anuluj
              </button>
              <button
                type="submit"
                disabled={form.isSubmitting}
                className="px-5 py-2 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-xl font-black shadow-md hover:shadow-lg transition-[background-color,box-shadow] flex items-center space-x-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Zapisz zmiany w kartotece</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {form.isConfirmDeleteOpen && (
        <ConfirmModal
          isOpen={form.isConfirmDeleteOpen}
          title="Usuwanie kartoteki kontaktu"
          variant="danger"
          confirmText="Usuń kartotekę"
          description={`Czy na pewno chcesz bezpowrotnie usunąć kartotekę "${editingCaller.firstName} ${editingCaller.lastName}" oraz całą przypisaną historię porad? Tej operacji nie można cofnąć.`}
          onConfirm={() => {
            form.setIsConfirmDeleteOpen(false);
            form.deleteCaller(editingCaller.id);
            form.setEditingCaller(null);
          }}
          onClose={() => form.setIsConfirmDeleteOpen(false)}
        />
      )}
    </div>
  );
};
