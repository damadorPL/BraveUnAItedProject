import React from "react";
import { Specialist } from "../../../types";
import { SpecialistAvatar } from "../../../components/SpecialistAvatar";
import { Users, Edit3, Trash2, KeyRound, ShieldCheck, UserCheck, RotateCcw } from "lucide-react";
import { getGuidanceBadgeStyle, getAdminToggleTitle } from "./specialistsHelpers";

interface SpecialistsMobileListProps {
  specialists: Specialist[];
  currentSpecialistId: string;
  isFiltered: boolean;
  onClearFilters: () => void;
  onToggleAdmin: (spec: Specialist) => void;
  onResetPassword: (spec: Specialist) => void;
  onEdit: (spec: Specialist) => void;
  onDelete: (spec: Specialist) => void;
}

export const SpecialistsMobileList: React.FC<SpecialistsMobileListProps> = ({
  specialists,
  currentSpecialistId,
  isFiltered,
  onClearFilters,
  onToggleAdmin,
  onResetPassword,
  onEdit,
  onDelete,
}) => (
  <div className="md:hidden space-y-3">
    {specialists.length === 0 ? (
      <div className="bg-white dark:bg-[#1E1C1A] rounded-2xl border border-slate-200 dark:border-[#383431] p-8 text-center shadow-xs">
        <Users className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
        <p className="font-bold text-xs text-slate-800 dark:text-slate-200">Brak pasujących specjalistów</p>
        {isFiltered && (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-2 px-3 py-1 bg-[#FFB200] text-[#2D2A28] rounded-xl text-xs font-bold shadow-xs cursor-pointer inline-flex items-center space-x-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Wyczyść filtry</span>
          </button>
        )}
      </div>
    ) : (
      specialists.map((spec) => {
        const isCurrent = spec.id === currentSpecialistId;
        const isProtectedAdmin = spec.id === "spec-admin" || (isCurrent && Boolean(spec.isAdmin));
        return (
          <div
            key={spec.id}
            className={`bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] rounded-2xl p-4 shadow-xs space-y-3 ${
              isCurrent ? "ring-2 ring-[#FFB200]/50 bg-amber-50/20 dark:bg-[#252018]/50" : ""
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center space-x-3 min-w-0">
                <SpecialistAvatar
                  name={spec.name}
                  avatarBg={spec.avatarBg}
                  avatarUrl={spec.avatarUrl}
                  className="w-11 h-11 rounded-2xl text-xs font-black shadow-xs ring-1 ring-slate-200/80 dark:ring-[#383431] shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-sm text-slate-900 dark:text-white leading-tight">{spec.name}</span>
                    {isCurrent && (
                      <span className="text-[9px] bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-[#FFDF06] font-bold px-1.5 py-0.2 rounded-md border border-amber-300 dark:border-amber-700/80 shrink-0">
                        Twoje konto
                      </span>
                    )}
                  </div>
                  <a
                    href={`mailto:${spec.email}`}
                    className="text-[11px] text-slate-500 dark:text-slate-400 font-mono block truncate hover:text-amber-600 dark:hover:text-[#FFB200] transition-colors"
                  >
                    {spec.email}
                  </a>
                </div>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleAdmin(spec)}
                  disabled={isProtectedAdmin}
                  title={getAdminToggleTitle(spec, currentSpecialistId)}
                  className="cursor-pointer transition-transform active:scale-95 disabled:cursor-not-allowed disabled:active:scale-100"
                >
                  {spec.isAdmin ? (
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-lg text-[10px] font-black bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/60">
                      <ShieldCheck className="w-3 h-3" />
                      <span>Admin</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-slate-100 dark:bg-[#282522] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#383431] hover:bg-slate-200 dark:hover:bg-[#34302D]">
                      <UserCheck className="w-3 h-3 text-slate-400" />
                      <span>Konsultant</span>
                    </span>
                  )}
                </button>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-[#161514] rounded-xl p-2.5 text-xs space-y-1.5 border border-slate-100 dark:border-[#2C2927]">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Rola / Stanowisko:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 text-right">
                  {spec.title} {spec.role && spec.role.toLowerCase() !== spec.title.toLowerCase() ? `(${spec.role})` : ""}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Obszar porad:</span>
                <span
                  className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-md border ${getGuidanceBadgeStyle(
                    spec.guidanceType
                  )}`}
                >
                  {spec.guidanceType}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400 font-mono text-[10px]">ID:</span>
                <span className="text-slate-400 font-mono text-[10px]">{spec.id}</span>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-1 border-t border-slate-100 dark:border-[#2C2927]">
              <button
                type="button"
                onClick={() => onResetPassword(spec)}
                className="flex-1 py-2 px-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-[#FFB200] hover:bg-amber-100 text-xs font-bold border border-amber-200/80 dark:border-amber-900/50 flex items-center justify-center space-x-1 transition-colors cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Hasło</span>
              </button>
              <button
                type="button"
                onClick={() => onEdit(spec)}
                className="flex-1 py-2 px-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-400 hover:bg-blue-100 text-xs font-bold border border-blue-200/80 dark:border-blue-900/50 flex items-center justify-center space-x-1 transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edytuj</span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(spec)}
                disabled={spec.id === "spec-admin" || isCurrent}
                aria-label={`Usuń specjalistę ${spec.name}`}
                className="py-2 px-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-400 hover:bg-rose-100 text-xs font-bold border border-rose-200/80 dark:border-rose-900/50 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );
      })
    )}
  </div>
);
