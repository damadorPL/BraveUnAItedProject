import React, { useMemo, useState } from "react";
import { Specialist } from "../types";
import {
  findSpecialistByEmail,
  generateResetCode,
  hashPassword,
  MIN_PASSWORD_LENGTH,
  validatePasswordStrength,
  isPasswordSecure,
} from "../services/auth";
import { savePasswordOverride } from "../services/storage";
import { SpecialistAvatar } from "./SpecialistAvatar";
import {
  X,
  Mail,
  KeyRound,
  ShieldCheck,
  UserCheck,
  AlertCircle,
  Eye,
  EyeOff,
  Send,
  Check,
} from "lucide-react";

interface PasswordResetModalProps {
  isOpen: boolean;
  initialEmail: string;
  specialists: Specialist[];
  onClose: () => void;
  onSuccess: (email: string) => void;
}

type ResetStep = "EMAIL" | "CODE";

interface ResetEmailStepProps {
  email: string;
  recognized: Specialist | undefined;
  error: string | null;
  onEmailChange: (val: string) => void;
  onSubmit: (e: React.SubmitEvent) => void;
}

const ResetEmailStep: React.FC<ResetEmailStepProps> = ({
  email,
  recognized,
  error,
  onEmailChange,
  onSubmit,
}) => (
  <form onSubmit={onSubmit} noValidate>
    <p className="text-xs text-slate-500 mb-4">
      Podaj służbowy adres e-mail, wyślemy na niego kod weryfikacyjny do ustawienia nowego hasła.
    </p>

    <label htmlFor="reset-email" className="block text-xs font-bold text-slate-700 mb-1.5">
      E-mail służbowy
    </label>
    <input
      id="reset-email"
      type="email"
      autoComplete="username"
      autoFocus
      value={email}
      onChange={(e) => onEmailChange(e.target.value)}
      placeholder="np. imie.nazwisko@synapsis.org.pl"
      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#FFB200] focus:border-[#FFB200] transition-colors"
    />

    {recognized && (
      <div
        className="mt-2 flex items-center space-x-3 bg-[#E6F3F3] border border-[#296B6E]/25 rounded-xl px-3 py-2 animate-in fade-in"
        role="status"
      >
        <SpecialistAvatar
          name={recognized.name}
          avatarBg={recognized.avatarBg}
          avatarUrl={recognized.avatarUrl}
          className="w-8 h-8 rounded-full text-[10px] font-black shrink-0"
        />
        <div className="min-w-0">
          <div className="text-xs font-bold text-slate-900 truncate">{recognized.name}</div>
          {recognized.isAdmin ? (
            <div className="flex items-center gap-1 text-[11px] font-bold text-amber-800">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Administrator</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-[11px] font-bold text-[#1F5254]">
              <UserCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Dyżurujący specjalista • {recognized.title}</span>
            </div>
          )}
        </div>
      </div>
    )}

    {error && (
      <div
        role="alert"
        className="mt-3 flex items-center space-x-2 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl px-3 py-2 animate-in fade-in"
      >
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>{error}</span>
      </div>
    )}

    <button
      type="submit"
      className="mt-4 w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-xl text-sm font-black shadow-xs hover:shadow transition-all cursor-pointer"
    >
      <Send className="w-4 h-4" />
      <span>Wyślij kod weryfikacyjny</span>
    </button>
  </form>
);

interface ResetCodeStepProps {
  recognized: Specialist;
  sentCode: string;
  codeInput: string;
  newPassword: string;
  repeatPassword: string;
  showPassword: boolean;
  passwordStrength: ReturnType<typeof validatePasswordStrength>;
  error: string | null;
  onCodeChange: (val: string) => void;
  onNewPasswordChange: (val: string) => void;
  onRepeatPasswordChange: (val: string) => void;
  onToggleShowPassword: () => void;
  onBack: () => void;
  onSubmit: (e: React.SubmitEvent) => void;
}

const ResetCodeStep: React.FC<ResetCodeStepProps> = ({
  recognized,
  sentCode,
  codeInput,
  newPassword,
  repeatPassword,
  showPassword,
  passwordStrength,
  error,
  onCodeChange,
  onNewPasswordChange,
  onRepeatPasswordChange,
  onToggleShowPassword,
  onBack,
  onSubmit,
}) => (
  <form onSubmit={onSubmit} noValidate>
    {/* Simulated email message (demo application does not send real emails) */}
    <div className="mt-2 mb-4 bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs">
      <div className="flex items-center gap-1.5 font-bold text-amber-900 mb-1.5">
        <Mail className="w-3.5 h-3.5 shrink-0" />
        <span>Symulacja skrzynki: {recognized.email}</span>
      </div>
      <div className="bg-white border border-amber-100 rounded-lg p-2.5 text-slate-800">
        <p className="font-bold text-slate-900">Temat: Reset hasła - Baza Porad</p>
        <p className="mt-1">
          Twój kod weryfikacyjny:{" "}
          <code className="font-mono font-black text-[#1F5254] bg-[#E6F3F3] px-1.5 py-0.5 rounded-md tracking-widest">
            {sentCode}
          </code>
        </p>
        <p className="mt-1 text-[11px] text-slate-600">
          Jeśli to nie Ty prosisz o reset, zignoruj tę wiadomość.
        </p>
      </div>
    </div>

    <div className="space-y-3.5">
      <div>
        <label htmlFor="reset-code" className="block text-xs font-bold text-slate-700 mb-1.5">
          Kod weryfikacyjny z e-maila
        </label>
        <input
          id="reset-code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          maxLength={6}
          value={codeInput}
          onChange={(e) => onCodeChange(e.target.value.replace(/\D/g, ""))}
          placeholder="6-cyfrowy kod"
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono tracking-widest text-slate-900 placeholder:text-slate-500 placeholder:font-sans placeholder:tracking-normal focus:outline-none focus:ring-2 focus:ring-[#FFB200] focus:border-[#FFB200] transition-colors"
        />
      </div>

      <div>
        <label htmlFor="reset-new-password" className="block text-xs font-bold text-slate-700 mb-1.5">
          Nowe hasło (min. {MIN_PASSWORD_LENGTH} znaków)
        </label>
        <div className="relative">
          <input
            id="reset-new-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => onNewPasswordChange(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3.5 py-2.5 pr-11 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#FFB200] focus:border-[#FFB200] transition-colors"
          />
          <button
            type="button"
            onClick={onToggleShowPassword}
            aria-label={showPassword ? "Ukryj hasło" : "Pokaż hasło"}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {/* Password strength meter and rules checklist */}
        {newPassword && (
          <div className="mt-2.5 space-y-2">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="text-slate-600">Siła hasła:</span>
                <span
                  className={
                    passwordStrength.score >= 3
                      ? "text-emerald-700"
                      : passwordStrength.score === 2
                      ? "text-amber-700"
                      : "text-rose-700"
                  }
                >
                  {passwordStrength.scoreLabel}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden p-0.5">
                {[1, 2, 3, 4].map((level) => (
                  <div
                    key={level}
                    className={`h-full rounded-full transition-all duration-300 ${
                      passwordStrength.score >= level ? passwordStrength.scoreColor : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-[11px]">
              <div className="font-bold text-slate-700 mb-0.5">Wymogi bezpieczeństwa:</div>
              {passwordStrength.rules.map((rule) => (
                <div
                  key={rule.key}
                  className={`flex items-center gap-1.5 transition-colors ${
                    rule.passed ? "text-emerald-700 font-semibold" : "text-slate-500"
                  }`}
                >
                  <div
                    className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 ${
                      rule.passed ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-400"
                    }`}
                  >
                    <Check className="w-2.5 h-2.5" />
                  </div>
                  <span>{rule.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div>
        <label htmlFor="reset-repeat-password" className="block text-xs font-bold text-slate-700 mb-1.5">
          Powtórz nowe hasło
        </label>
        <input
          id="reset-repeat-password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          value={repeatPassword}
          onChange={(e) => onRepeatPasswordChange(e.target.value)}
          placeholder="••••••••"
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#FFB200] focus:border-[#FFB200] transition-colors"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center space-x-2 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl px-3 py-2 animate-in fade-in"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-xl text-sm font-black shadow-xs hover:shadow transition-all cursor-pointer"
      >
        <KeyRound className="w-4 h-4" />
        <span>Ustaw nowe hasło</span>
      </button>

      <button
        type="button"
        onClick={onBack}
        className="w-full text-xs font-bold text-[#296B6E] hover:text-[#1F5254] transition-colors cursor-pointer py-1"
      >
        Wróć i popraw adres e-mail
      </button>
    </div>
  </form>
);

export const PasswordResetModal: React.FC<PasswordResetModalProps> = ({
  isOpen,
  initialEmail,
  specialists,
  onClose,
  onSuccess,
}) => {
  const [step, setStep] = useState<ResetStep>("EMAIL");
  const [email, setEmail] = useState(initialEmail);
  const [sentCode, setSentCode] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recognized = useMemo(() => findSpecialistByEmail(specialists, email), [specialists, email]);

  const passwordStrength = useMemo(
    () => validatePasswordStrength(newPassword, recognized?.email),
    [newPassword, recognized?.email]
  );

  const resetAndClose = () => {
    setStep("EMAIL");
    setSentCode("");
    setCodeInput("");
    setNewPassword("");
    setRepeatPassword("");
    setShowPassword(false);
    setError(null);
    onClose();
  };

  const handleSendCode = (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Podaj służbowy adres e-mail.");
      return;
    }
    if (!recognized) {
      setError("Nie znaleziono konta dla podanego adresu e-mail.");
      return;
    }
    setError(null);
    setSentCode(generateResetCode());
    setStep("CODE");
  };

  const handleSetPassword = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!recognized) return;
    if (codeInput.trim() !== sentCode) {
      setError("Nieprawidłowy kod weryfikacyjny. Przepisz kod z wiadomości e-mail.");
      return;
    }
    const validation = isPasswordSecure(newPassword, recognized.email);
    if (!validation.valid) {
      setError(validation.message || "Hasło nie spełnia wymagań bezpieczeństwa.");
      return;
    }
    if (newPassword !== repeatPassword) {
      setError("Hasła różnią się od siebie. Wpisz je ponownie.");
      return;
    }
    setError(null);
    const hash = await hashPassword(newPassword);
    savePasswordOverride(recognized.id, hash);
    const successEmail = recognized.email;
    resetAndClose();
    onSuccess(successEmail);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reset-title"
        className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-7"
      >
        <div className="flex items-start justify-between mb-1">
          <h2 id="reset-title" className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#296B6E]" />
            <span>Resetowanie hasła</span>
          </h2>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Zamknij"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {step === "EMAIL" && (
          <ResetEmailStep
            email={email}
            recognized={recognized || undefined}
            error={error}
            onEmailChange={(val) => {
              setEmail(val);
              setError(null);
            }}
            onSubmit={handleSendCode}
          />
        )}

        {step === "CODE" && recognized && (
          <ResetCodeStep
            recognized={recognized}
            sentCode={sentCode}
            codeInput={codeInput}
            newPassword={newPassword}
            repeatPassword={repeatPassword}
            showPassword={showPassword}
            passwordStrength={passwordStrength}
            error={error}
            onCodeChange={(val) => {
              setCodeInput(val);
              setError(null);
            }}
            onNewPasswordChange={(val) => {
              setNewPassword(val);
              setError(null);
            }}
            onRepeatPasswordChange={(val) => {
              setRepeatPassword(val);
              setError(null);
            }}
            onToggleShowPassword={() => setShowPassword((v) => !v)}
            onBack={() => {
              setStep("EMAIL");
              setCodeInput("");
              setError(null);
            }}
            onSubmit={handleSetPassword}
          />
        )}
      </div>
    </div>
  );
};
