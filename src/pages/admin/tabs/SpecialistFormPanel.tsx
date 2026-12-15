import React, { useMemo, useRef } from "react";
import { Specialist, GUIDANCE_TYPES, GuidanceType } from "../../../types";
import { SpecialistAvatar } from "../../../components/SpecialistAvatar";
import { validateAvatarFile, processAvatarImage } from "../../../utils/fileUtils";
import { validatePasswordStrength } from "../../../services/auth";
import { ShieldCheck, X, AlertCircle, Camera, Upload, Trash2, Check } from "lucide-react";
import { ALLOWED_EMAIL_DOMAIN, AVATAR_COLOR_OPTIONS } from "./specialistsHelpers";

interface SpecialistFormPanelProps {
  editingSpec: Specialist | null;
  name: string;
  email: string;
  title: string;
  role: string;
  guidance: GuidanceType;
  isAdmin: boolean;
  avatarBg: string;
  avatarUrl: string;
  avatarError: string | null;
  customPassword: string;
  onNameChange: (v: string) => void;
  onEmailChange: (v: string) => void;
  onTitleChange: (v: string) => void;
  onRoleChange: (v: string) => void;
  onGuidanceChange: (v: GuidanceType) => void;
  onAvatarBgChange: (v: string) => void;
  onAvatarUrlChange: (v: string) => void;
  onAvatarErrorChange: (v: string | null) => void;
  onCustomPasswordChange: (v: string) => void;
  onAdminCheckboxChange: (checked: boolean) => void;
  onSubmit: (e: React.SubmitEvent) => void;
  onCancel: () => void;
}

interface PasswordStrengthMeterProps {
  password: string;
  email: string;
}

const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({ password, email }) => {
  const passwordStrength = useMemo(
    () => (password ? validatePasswordStrength(password, email) : null),
    [password, email]
  );
  if (!passwordStrength) return null;

  const scoreTextClass =
    passwordStrength.score >= 3
      ? "text-emerald-700 dark:text-emerald-400"
      : passwordStrength.score === 2
      ? "text-amber-700 dark:text-amber-400"
      : "text-rose-700 dark:text-rose-400";

  return (
    <div className="mt-2 p-2.5 bg-slate-50 dark:bg-[#141312] border border-slate-200 dark:border-[#383431] rounded-xl space-y-1.5 text-[11px]">
      <div className="flex items-center justify-between font-bold">
        <span className="text-slate-600 dark:text-slate-400">Siła hasła:</span>
        <span className={scoreTextClass}>{passwordStrength.scoreLabel}</span>
      </div>
      <div className="grid grid-cols-4 gap-1 h-1 w-full bg-slate-200 dark:bg-[#252018] rounded-full overflow-hidden">
        {[1, 2, 3, 4].map((lvl) => (
          <div
            key={lvl}
            className={`h-full ${passwordStrength.score >= lvl ? passwordStrength.scoreColor : "bg-transparent"}`}
          />
        ))}
      </div>
      <div className="space-y-0.5 pt-1">
        {passwordStrength.rules.map((rule) => (
          <div
            key={rule.key}
            className={`flex items-center gap-1.5 ${
              rule.passed ? "text-emerald-700 dark:text-emerald-400 font-semibold" : "text-slate-500 dark:text-slate-400"
            }`}
          >
            <Check className={`w-3 h-3 ${rule.passed ? "opacity-100" : "opacity-30"}`} />
            <span>{rule.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

interface SpecialistAvatarSectionProps {
  name: string;
  avatarBg: string;
  avatarUrl: string;
  avatarError: string | null;
  onAvatarBgChange: (v: string) => void;
  onAvatarUrlChange: (v: string) => void;
  onAvatarErrorChange: (v: string | null) => void;
}

const SpecialistAvatarSection: React.FC<SpecialistAvatarSectionProps> = ({
  name,
  avatarBg,
  avatarUrl,
  avatarError,
  onAvatarBgChange,
  onAvatarUrlChange,
  onAvatarErrorChange,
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
    <div className="sm:col-span-2 lg:col-span-3 bg-slate-50 dark:bg-[#141312] border border-slate-200 dark:border-[#2C2927] rounded-2xl p-4 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3.5">
          <div className="relative shrink-0">
            <SpecialistAvatar
              name={name || "Nowy Specjalista"}
              avatarBg={avatarBg}
              avatarUrl={avatarUrl || undefined}
              className="w-14 h-14 rounded-2xl text-base font-black shadow-sm ring-2 ring-slate-200 dark:ring-[#383431]"
            />
          </div>

          <div className="space-y-1">
            <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-[#296B6E] dark:text-[#FFB200]" />
              <span>Zdjęcie profilowe / Awatar specjalisty</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {avatarUrl
                ? "Zdjęcie profilowe jest przypisane i widoczne na liście zespołu oraz w systemie."
                : "Brak zdjęcia — system wyświetla kolorowy identyfikator z inicjałami."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            className="px-3.5 py-2 bg-white dark:bg-[#2C2927] hover:bg-slate-100 dark:hover:bg-[#383431] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#383431] rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
          >
            <Upload className="w-3.5 h-3.5 text-amber-600 dark:text-[#FFB200]" />
            <span>{avatarUrl ? "Zmień plik" : "Wgraj zdjęcie"}</span>
          </button>

          {avatarUrl && (
            <button
              type="button"
              onClick={() => {
                onAvatarUrlChange("");
                onAvatarErrorChange(null);
              }}
              className="px-3.5 py-2 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/50 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Usuń zdjęcie</span>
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

      {avatarError && (
        <p className="text-[11px] font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{avatarError}</span>
        </p>
      )}

      <div className="pt-2 border-t border-slate-200/70 dark:border-[#262320] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex-1 min-w-[200px]">
          <label htmlFor="admin-spec-form-avatar-url" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
            Lub wklej bezpośredni adres URL zdjęcia:
          </label>
          <input
            id="admin-spec-form-avatar-url"
            type="url"
            value={avatarUrl}
            onChange={(e) => {
              onAvatarUrlChange(e.target.value);
              onAvatarErrorChange(null);
            }}
            placeholder="https://domena.pl/zdjecie.jpg"
            className="w-full text-xs px-3 py-1.5 rounded-xl border border-slate-300 dark:border-[#383431] bg-white dark:bg-[#1E1C1A] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#FFB200]"
          />
        </div>

        <div className="space-y-1">
          <span id="admin-spec-form-avatar-color-label" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            Kolor identyfikatora (gdy brak zdjęcia):
          </span>
          <div role="group" aria-labelledby="admin-spec-form-avatar-color-label" className="flex items-center gap-1.5 flex-wrap">
            {AVATAR_COLOR_OPTIONS.map((opt) => (
              <button
                key={opt.class}
                type="button"
                onClick={() => onAvatarBgChange(opt.class)}
                className={`w-6 h-6 rounded-lg ${opt.class} flex items-center justify-center transition-all cursor-pointer ${
                  avatarBg === opt.class ? "ring-2 ring-offset-2 ring-[#FFB200] scale-110 shadow-xs" : "opacity-75 hover:opacity-100"
                }`}
                title={opt.label}
              >
                {avatarBg === opt.class && <Check className="w-3 h-3 text-white" />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const SpecialistFormPanel: React.FC<SpecialistFormPanelProps> = ({
  editingSpec,
  name,
  email,
  title,
  role,
  guidance,
  isAdmin,
  avatarBg,
  avatarUrl,
  avatarError,
  customPassword,
  onNameChange,
  onEmailChange,
  onTitleChange,
  onRoleChange,
  onGuidanceChange,
  onAvatarBgChange,
  onAvatarUrlChange,
  onAvatarErrorChange,
  onCustomPasswordChange,
  onAdminCheckboxChange,
  onSubmit,
  onCancel,
}) => (
  <form
      onSubmit={onSubmit}
      className="bg-white dark:bg-[#1E1C1A] border-2 border-[#FFB200] rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 animate-in fade-in"
    >
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#2D2A28]">
        <h3 className="text-sm font-black text-slate-900 dark:text-white">
          {editingSpec ? `Edycja profilu: ${editingSpec.name}` : "Rejestracja nowego specjalisty"}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Zamknij formularz specjalisty"
          className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-[#2D2A28] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label htmlFor="admin-spec-form-name" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Imię i nazwisko z tytułem *
          </label>
          <input
            id="admin-spec-form-name"
            type="text"
            required
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="np. mgr Anna Kowalska"
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-[#383431] bg-slate-50 dark:bg-[#141312] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#FFB200]"
          />
        </div>

        <div>
          <label htmlFor="admin-spec-form-email" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Służbowy adres e-mail *
          </label>
          <input
            id="admin-spec-form-email"
            type="email"
            required
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder={`uzytkownik@${ALLOWED_EMAIL_DOMAIN}`}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-[#383431] bg-slate-50 dark:bg-[#141312] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#FFB200]"
          />
        </div>

        <div>
          <label htmlFor="admin-spec-form-title" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Tytuł zawodowy *
          </label>
          <input
            id="admin-spec-form-title"
            type="text"
            required
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="np. Psycholog / Prawnik"
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-[#383431] bg-slate-50 dark:bg-[#141312] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#FFB200]"
          />
        </div>

        <div>
          <label htmlFor="admin-spec-form-role" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Rola / Stanowisko *
          </label>
          <input
            id="admin-spec-form-role"
            type="text"
            required
            value={role}
            onChange={(e) => onRoleChange(e.target.value)}
            placeholder="np. Konsultant ds. prawnych"
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-[#383431] bg-slate-50 dark:bg-[#141312] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#FFB200]"
          />
        </div>

        <div>
          <label htmlFor="admin-spec-form-guidance" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Obszar poradnictwa
          </label>
          <select
            id="admin-spec-form-guidance"
            value={guidance}
            onChange={(e) => onGuidanceChange(e.target.value as GuidanceType)}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-[#383431] bg-slate-50 dark:bg-[#141312] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#FFB200] cursor-pointer"
          >
            {GUIDANCE_TYPES.map((g) => (
              <option key={g} value={g} className="dark:bg-[#1E1C1A]">
                {g}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="admin-spec-form-password" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            {editingSpec ? "Zmień hasło (opcjonalnie)" : "Hasło początkowe (opcjonalnie)"}
          </label>
          <input
            id="admin-spec-form-password"
            type="password"
            value={customPassword}
            onChange={(e) => onCustomPasswordChange(e.target.value)}
            placeholder={editingSpec ? "Pozostaw puste, aby nie zmieniać" : "Wprowadź hasło początkowe (opcjonalnie)"}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-[#383431] bg-slate-50 dark:bg-[#141312] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#FFB200]"
          />
          <PasswordStrengthMeter password={customPassword} email={email} />
        </div>

        <SpecialistAvatarSection
          name={name}
          avatarBg={avatarBg}
          avatarUrl={avatarUrl}
          avatarError={avatarError}
          onAvatarBgChange={onAvatarBgChange}
          onAvatarUrlChange={onAvatarUrlChange}
          onAvatarErrorChange={onAvatarErrorChange}
        />
      </div>

      <div className="pt-2 flex items-center justify-between flex-wrap gap-3">
        <label className="flex items-center space-x-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isAdmin}
            onChange={(e) => onAdminCheckboxChange(e.target.checked)}
            className="rounded text-amber-600 focus:ring-amber-500 w-4 h-4 cursor-pointer"
          />
          <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-rose-500" />
            <span>Uprawnienia administratora (dostęp do panelu /admin)</span>
          </span>
        </label>

        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-slate-100 dark:bg-[#2D2A28] hover:bg-slate-200 dark:hover:bg-[#3E3A37] text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Anuluj
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-xl text-xs font-black shadow-xs transition-colors cursor-pointer"
          >
            {editingSpec ? "Zapisz zmiany" : "Utwórz konto specjalisty"}
          </button>
        </div>
      </div>
    </form>
  );
