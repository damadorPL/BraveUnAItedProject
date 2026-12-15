import React, { useState, useRef } from "react";
import { useApp, useCurrentSpecialist } from "../context/AppContext";
import { Specialist, GUIDANCE_TYPES, GuidanceType } from "../types";
import { validateAvatarFile, processAvatarImage } from "../utils/fileUtils";
import {
  ShieldCheck,
  PlusCircle,
  Edit3,
  Trash2,
  Check,
  X,
  Mail,
  AlertTriangle,
  Camera,
  Upload,
} from "lucide-react";
import { SpecialistAvatar } from "./SpecialistAvatar";
import type { ConfirmModalConfig } from "../utils/adminMergeUtils";

const ALLOWED_EMAIL_DOMAIN = "synapsis.org.pl";

const AVATAR_COLOR_OPTIONS = [
  { label: "Bursztynowy (Synapsis)", class: "bg-amber-600" },
  { label: "Morski turkus", class: "bg-teal-600" },
  { label: "Błękitny", class: "bg-blue-600" },
  { label: "Granatowy", class: "bg-indigo-600" },
  { label: "Fioletowy", class: "bg-purple-600" },
  { label: "Szmaragdowy", class: "bg-emerald-600" },
  { label: "Różany (Admin)", class: "bg-rose-600" },
  { label: "Grafitowy", class: "bg-slate-700" },
];

function getAdminCheckboxError(
  editingSpecialist: Specialist | null,
  currentSpecialistId: string,
  checked: boolean
): string | null {
  if (!editingSpecialist || checked) return null;
  if (editingSpecialist.id === "spec-admin") {
    return "Nie można odebrać uprawnień głównemu kontu administratora.";
  }
  if (editingSpecialist.id === currentSpecialistId) {
    return "Nie możesz odebrać uprawnień administratora własnemu zalogowanemu kontu.";
  }
  return null;
}

function buildAdminConfirmModal(
  editingSpecialist: Specialist | null,
  checked: boolean,
  onConfirm: () => void
): ConfirmModalConfig | null {
  if (editingSpecialist) {
    if (checked === Boolean(editingSpecialist.isAdmin)) return null;
    return {
      isOpen: true,
      title: checked ? "Nadanie uprawnień administratora" : "Odebranie uprawnień administratora",
      variant: checked ? "warning" : "danger",
      confirmText: checked ? "Nadaj uprawnienia" : "Odbierz uprawnienia",
      description: checked
        ? `Czy na pewno chcesz nadać uprawnienia administratora dla ${editingSpecialist.name}? Użytkownik uzyska dostęp do funkcji administracyjnych.`
        : `Czy na pewno chcesz odebrać uprawnienia administratora dla ${editingSpecialist.name}?`,
      onConfirm,
    };
  }
  if (!checked) return null;
  return {
    isOpen: true,
    title: "Tworzenie konta administratora",
    variant: "warning",
    confirmText: "Włącz uprawnienia admina",
    description: "Czy na pewno chcesz nadać uprawnienia administratora nowo tworzonemu profilowi?",
    onConfirm,
  };
}

interface AdminSpecialistFormProps {
  editingSpecialist: Specialist | null;
  specName: string;
  specEmail: string;
  specTitle: string;
  specRole: string;
  specGuidance: GuidanceType;
  specIsAdmin: boolean;
  specAvatarBg: string;
  specAvatarUrl: string;
  specAvatarError: string | null;
  specEmailError: string | null;
  onNameChange: (val: string) => void;
  onEmailChange: (val: string) => void;
  onTitleChange: (val: string) => void;
  onRoleChange: (val: string) => void;
  onGuidanceChange: (val: GuidanceType) => void;
  onAvatarBgChange: (val: string) => void;
  onAvatarUrlChange: (val: string) => void;
  onAvatarErrorChange: (val: string | null) => void;
  onAdminCheckboxChange: (checked: boolean) => void;
  onSubmit: (e: React.SubmitEvent) => void;
  onCancel: () => void;
}

const AdminSpecialistForm: React.FC<AdminSpecialistFormProps> = ({
  editingSpecialist,
  specName,
  specEmail,
  specTitle,
  specRole,
  specGuidance,
  specIsAdmin,
  specAvatarBg,
  specAvatarUrl,
  specAvatarError,
  specEmailError,
  onNameChange,
  onEmailChange,
  onTitleChange,
  onRoleChange,
  onGuidanceChange,
  onAvatarBgChange,
  onAvatarUrlChange,
  onAvatarErrorChange,
  onAdminCheckboxChange,
  onSubmit,
  onCancel,
}) => {
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const validationError = validateAvatarFile(file);
    if (validationError) {
      onAvatarErrorChange(validationError);
      return;
    }

    try {
      const processed = await processAvatarImage(file);
      onAvatarUrlChange(processed);
      onAvatarErrorChange(null);
    } catch {
      onAvatarErrorChange("Nie udało się przetworzyć zdjęcia. Spróbuj wybrać inny plik.");
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="bg-slate-50 dark:bg-[#141312] border border-slate-300 dark:border-[#2C2927] rounded-2xl p-4 space-y-3.5 animate-in fade-in"
    >
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#2C2927] pb-2">
        <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
          {editingSpecialist ? (
            <Edit3 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          ) : (
            <PlusCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          )}
          {editingSpecialist ? "Edycja danych konsultanta" : "Nowy konsultant dyżurujący"}
        </span>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Zamknij formularz konsultanta"
          className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-md cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="admin-spec-name" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Imię i nazwisko (np. mgr Tomasz Lewandowski) *
          </label>
          <input
            id="admin-spec-name"
            type="text"
            required
            value={specName}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Imię i nazwisko"
            className="w-full px-3 py-1.5 bg-white dark:bg-[#1E1C1A] border border-slate-300 dark:border-[#383431] rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFB200]"
          />
        </div>

        <div>
          <label htmlFor="admin-spec-email" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Adres e-mail (do powiadomień) *
          </label>
          <input
            id="admin-spec-email"
            type="email"
            required
            value={specEmail}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder={`np. imie.nazwisko@${ALLOWED_EMAIL_DOMAIN}`}
            className={`w-full px-3 py-1.5 bg-white dark:bg-[#1E1C1A] border rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              specEmailError
                ? "border-red-400 dark:border-red-700 focus:ring-red-400"
                : "border-slate-300 dark:border-[#383431] focus:ring-[#FFB200]"
            }`}
          />
          {specEmailError ? (
            <p className="mt-1 text-[11px] font-bold text-red-600 dark:text-red-400 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              {specEmailError}
            </p>
          ) : (
            !editingSpecialist && (
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Akceptowane są wyłącznie adresy w domenie {ALLOWED_EMAIL_DOMAIN}.
              </p>
            )
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label htmlFor="admin-spec-title" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Tytuł</label>
          <input
            id="admin-spec-title"
            type="text"
            value={specTitle}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="np. Psycholog / Prawnik"
            className="w-full px-3 py-1.5 bg-white dark:bg-[#1E1C1A] border border-slate-300 dark:border-[#383431] rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFB200]"
          />
        </div>

        <div>
          <label htmlFor="admin-spec-role" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Rola / Specjalizacja</label>
          <input
            id="admin-spec-role"
            type="text"
            value={specRole}
            onChange={(e) => onRoleChange(e.target.value)}
            placeholder="np. Specjalista P2P"
            className="w-full px-3 py-1.5 bg-white dark:bg-[#1E1C1A] border border-slate-300 dark:border-[#383431] rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFB200]"
          />
        </div>

        <div>
          <label htmlFor="admin-spec-guidance" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Domyślne poradnictwo
          </label>
          <select
            id="admin-spec-guidance"
            value={specGuidance}
            onChange={(e) => onGuidanceChange(e.target.value as GuidanceType)}
            className="w-full px-3 py-1.5 bg-white dark:bg-[#1E1C1A] border border-slate-300 dark:border-[#383431] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FFB200]"
          >
            {GUIDANCE_TYPES.map((gt) => (
              <option key={gt} value={gt} className="dark:bg-[#1E1C1A]">
                {gt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] rounded-xl p-3.5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="relative shrink-0">
              <SpecialistAvatar
                name={specName || "Nowy Specjalista"}
                avatarBg={specAvatarBg}
                avatarUrl={specAvatarUrl || undefined}
                className="w-12 h-12 rounded-xl text-sm font-black shadow-xs ring-1 ring-slate-200 dark:ring-[#383431]"
              />
              {specAvatarUrl && (
                <span
                  title="Zdjęcie przypisane"
                  className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-[#1E1C1A] rounded-full flex items-center justify-center shadow-xs"
                >
                  <Camera className="w-2 h-2 text-white" />
                </span>
              )}
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-amber-600 dark:text-[#FFB200]" />
                <span>Zdjęcie profilowe / Awatar</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {specAvatarUrl ? "Zdjęcie profilowe jest przypisane." : "Inicjały na kolorowym tle."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="px-3 py-1.5 bg-slate-100 dark:bg-[#2C2927] hover:bg-slate-200 dark:hover:bg-[#383431] text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{specAvatarUrl ? "Zmień plik" : "Wgraj zdjęcie"}</span>
            </button>
            {specAvatarUrl && (
              <button
                type="button"
                onClick={() => {
                  onAvatarUrlChange("");
                  onAvatarErrorChange(null);
                }}
                className="px-3 py-1.5 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/50 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Usuń</span>
              </button>
            )}
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarFileChange}
              className="hidden"
              aria-label="Wybierz plik ze zdjęciem profilowym"
            />
          </div>
        </div>

        {specAvatarError && (
          <p className="text-[11px] font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{specAvatarError}</span>
          </p>
        )}

        <div className="pt-2 border-t border-slate-100 dark:border-[#2C2927] flex items-center justify-between flex-wrap gap-2 text-xs">
          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            Kolor identyfikatora (gdy brak zdjęcia):
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {AVATAR_COLOR_OPTIONS.map((opt) => (
              <button
                key={opt.class}
                type="button"
                onClick={() => onAvatarBgChange(opt.class)}
                className={`w-5 h-5 rounded-md ${opt.class} flex items-center justify-center transition-all cursor-pointer ${
                  specAvatarBg === opt.class ? "ring-2 ring-offset-1 ring-[#FFB200] scale-110" : "opacity-75 hover:opacity-100"
                }`}
                title={opt.label}
              >
                {specAvatarBg === opt.class && <Check className="w-2.5 h-2.5 text-white" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-[#2C2927]">
        <label className="flex items-center space-x-2 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={specIsAdmin}
            onChange={(e) => onAdminCheckboxChange(e.target.checked)}
            className="rounded text-[#FFB200] focus:ring-[#FFB200]"
          />
          <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>Uprawnienia administratora (pełna edycja bazy i scalanie)</span>
        </label>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3 py-1.5 bg-slate-200 dark:bg-[#2C2927] hover:bg-slate-300 dark:hover:bg-[#383431] text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Anuluj
          </button>
          <button
            type="submit"
            className="px-4 py-1.5 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-xl text-xs font-black shadow-xs cursor-pointer"
          >
            {editingSpecialist ? "Zapisz zmiany" : "Dodaj konsultanta"}
          </button>
        </div>
      </div>
    </form>
  );
};

interface AdminSpecialistCardProps {
  spec: Specialist;
  onEdit: (spec: Specialist) => void;
  onDelete: (spec: Specialist) => void;
}

const AdminSpecialistCard: React.FC<AdminSpecialistCardProps> = ({ spec, onEdit, onDelete }) => (
  <div className="bg-white dark:bg-[#141312] border border-slate-200 dark:border-[#2C2927] hover:border-slate-300 dark:hover:border-[#3E3A37] rounded-2xl p-4 shadow-2xs flex flex-col justify-between">
    <div>
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-2.5">
          <SpecialistAvatar
            name={spec.name}
            avatarBg={spec.avatarBg}
            avatarUrl={spec.avatarUrl}
            className="w-10 h-10 rounded-xl font-bold text-xs shrink-0 shadow-xs ring-1 ring-slate-200/80 dark:ring-[#383431]"
          />
          <div>
            <div className="font-extrabold text-slate-900 dark:text-white text-xs flex items-center gap-1.5">
              <span>{spec.name}</span>
              {spec.isAdmin && (
                <span className="text-[10px] bg-amber-100 dark:bg-amber-950/60 text-amber-950 dark:text-amber-300 font-extrabold px-1.5 py-0.5 rounded border border-amber-300 dark:border-amber-700/50 flex items-center gap-0.5">
                  <ShieldCheck className="w-2.5 h-2.5" />
                  Admin
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300">
              {spec.role} ({spec.title})
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-1">
          <button
            type="button"
            onClick={() => onEdit(spec)}
            className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-amber-700 dark:hover:text-[#FFB200] hover:bg-amber-50 dark:hover:bg-[#2A241A] rounded-lg transition-colors cursor-pointer"
            title="Edytuj profil konsultanta"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(spec)}
            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
            title="Usuń profil konsultanta"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-[#2C2927] space-y-1 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center text-slate-700 dark:text-slate-300">
          <Mail className="w-3.5 h-3.5 mr-1.5 text-[#296B6E] dark:text-teal-400" />
          <span className="font-mono text-[11px]">{spec.email}</span>
        </div>
        <div className="text-[11px] text-slate-600 dark:text-slate-300">
          Domyślne poradnictwo: <strong className="text-slate-800 dark:text-slate-200">{spec.guidanceType}</strong>
        </div>
      </div>
    </div>
  </div>
);

interface AdminSpecialistsTabProps {
  onRequestConfirm: (config: ConfirmModalConfig) => void;
}

export const AdminSpecialistsTab: React.FC<AdminSpecialistsTabProps> = ({ onRequestConfirm }) => {
  const { specialists, addSpecialist, updateSpecialist, deleteSpecialist } = useApp();
  const currentSpecialist = useCurrentSpecialist();

  const [isAddingSpecialist, setIsAddingSpecialist] = useState(false);
  const [editingSpecialist, setEditingSpecialist] = useState<Specialist | null>(null);
  const [specName, setSpecName] = useState("");
  const [specEmail, setSpecEmail] = useState("");
  const [specTitle, setSpecTitle] = useState("Psycholog");
  const [specRole, setSpecRole] = useState("Konsultant");
  const [specGuidance, setSpecGuidance] = useState<GuidanceType>("prawno-obywatelskie");
  const [specIsAdmin, setSpecIsAdmin] = useState(false);
  const [specAvatarBg, setSpecAvatarBg] = useState("bg-blue-600");
  const [specAvatarUrl, setSpecAvatarUrl] = useState("");
  const [specAvatarError, setSpecAvatarError] = useState<string | null>(null);
  const [specSuccessMessage, setSpecSuccessMessage] = useState<string | null>(null);
  const [specEmailError, setSpecEmailError] = useState<string | null>(null);

  const resetForm = () => {
    setSpecName("");
    setSpecEmail("");
    setSpecTitle("Psycholog");
    setSpecRole("Konsultant");
    setSpecGuidance("prawno-obywatelskie");
    setSpecIsAdmin(false);
    setSpecAvatarBg("bg-blue-600");
    setSpecAvatarUrl("");
    setSpecAvatarError(null);
  };

  const handleSaveSpecialist = (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!specName.trim() || !specEmail.trim()) return;

    const email = specEmail.trim().toLowerCase();
    if (!editingSpecialist && !email.endsWith(`@${ALLOWED_EMAIL_DOMAIN}`)) {
      setSpecEmailError(
        `Nowe konto musi mieć adres e-mail w domenie ${ALLOWED_EMAIL_DOMAIN} (np. j.kowalska@${ALLOWED_EMAIL_DOMAIN}).`
      );
      return;
    }
    setSpecEmailError(null);

    const payload = {
      name: specName.trim(),
      email,
      title: specTitle.trim() || "Specjalista",
      role: specRole.trim() || "Konsultant",
      guidanceType: specGuidance,
      isAdmin: specIsAdmin,
      avatarBg: specAvatarBg,
      avatarUrl: specAvatarUrl.trim() || undefined,
    };

    if (editingSpecialist) {
      updateSpecialist({ ...editingSpecialist, ...payload });
      setSpecSuccessMessage(`Zaktualizowano dane konsultanta: ${specName}`);
      setEditingSpecialist(null);
    } else {
      addSpecialist(payload);
      setSpecSuccessMessage(`Dodano nowego konsultanta: ${specName}`);
      setIsAddingSpecialist(false);
    }

    resetForm();
    setTimeout(() => setSpecSuccessMessage(null), 3000);
  };

  const startEditSpecialist = (spec: Specialist) => {
    setEditingSpecialist(spec);
    setIsAddingSpecialist(true);
    setSpecEmailError(null);
    setSpecName(spec.name);
    setSpecEmail(spec.email);
    setSpecTitle(spec.title);
    setSpecRole(spec.role);
    setSpecGuidance(spec.guidanceType);
    setSpecIsAdmin(!!spec.isAdmin);
    setSpecAvatarBg(spec.avatarBg || "bg-blue-600");
    setSpecAvatarUrl(spec.avatarUrl || "");
    setSpecAvatarError(null);
  };

  const handleAdminCheckboxChange = (checked: boolean) => {
    const err = getAdminCheckboxError(editingSpecialist, currentSpecialist.id, checked);
    if (err) {
      setSpecEmailError(err);
      setTimeout(() => setSpecEmailError(null), 4000);
      return;
    }

    const confirmConfig = buildAdminConfirmModal(editingSpecialist, checked, () => setSpecIsAdmin(checked));
    if (confirmConfig) {
      onRequestConfirm(confirmConfig);
      return;
    }
    setSpecIsAdmin(checked);
  };

  const handleDeleteSpecialist = (spec: Specialist) => {
    if (spec.id === currentSpecialist.id) {
      setSpecEmailError("Nie możesz usunąć aktualnie zalogowanego konta administratora.");
      setTimeout(() => setSpecEmailError(null), 4000);
      return;
    }

    onRequestConfirm({
      isOpen: true,
      title: "Usuwanie profilu konsultanta",
      variant: "danger",
      confirmText: "Usuń konto",
      description: `Czy na pewno chcesz bezpowrotnie usunąć konto konsultanta: ${spec.name} (${spec.email})?`,
      onConfirm: () => deleteSpecialist(spec.id),
    });
  };

  return (
    <div className="p-6 overflow-y-auto space-y-6 flex-1">
      {specSuccessMessage && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 text-emerald-900 dark:text-emerald-300 px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{specSuccessMessage}</span>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Zespół konsultantów i dyżurujących</h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Konsultanci otrzymują powiadomienia e-mail o przekazanych sprawach i mogą prowadzić dyżury.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsAddingSpecialist(true);
            setEditingSpecialist(null);
            setSpecEmailError(null);
            resetForm();
          }}
          className="flex items-center space-x-1.5 px-3.5 py-2 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-xl text-xs font-black shadow-xs cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Dodaj nowego konsultanta</span>
        </button>
      </div>

      {isAddingSpecialist && (
        <AdminSpecialistForm
          editingSpecialist={editingSpecialist}
          specName={specName}
          specEmail={specEmail}
          specTitle={specTitle}
          specRole={specRole}
          specGuidance={specGuidance}
          specIsAdmin={specIsAdmin}
          specAvatarBg={specAvatarBg}
          specAvatarUrl={specAvatarUrl}
          specAvatarError={specAvatarError}
          specEmailError={specEmailError}
          onNameChange={setSpecName}
          onEmailChange={(val) => {
            setSpecEmail(val);
            setSpecEmailError(null);
          }}
          onTitleChange={setSpecTitle}
          onRoleChange={setSpecRole}
          onGuidanceChange={setSpecGuidance}
          onAvatarBgChange={setSpecAvatarBg}
          onAvatarUrlChange={setSpecAvatarUrl}
          onAvatarErrorChange={setSpecAvatarError}
          onAdminCheckboxChange={handleAdminCheckboxChange}
          onSubmit={handleSaveSpecialist}
          onCancel={() => {
            setIsAddingSpecialist(false);
            setEditingSpecialist(null);
          }}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {specialists.map((spec) => (
          <AdminSpecialistCard
            key={spec.id}
            spec={spec}
            onEdit={startEditSpecialist}
            onDelete={handleDeleteSpecialist}
          />
        ))}
      </div>
    </div>
  );
};
