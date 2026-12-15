import React from "react";
import { Specialist } from "../../../types";
import { SpecialistAvatar } from "../../../components/SpecialistAvatar";
import { Users, Edit3, Trash2, KeyRound, ShieldCheck, UserCheck, RotateCcw } from "lucide-react";
import { getGuidanceBadgeStyle, getAdminToggleTitle, getDeleteDisabledTitle } from "./specialistsHelpers";

interface SpecialistsDesktopTableProps {
  specialists: Specialist[];
  currentSpecialistId: string;
  isFiltered: boolean;
  onClearFilters: () => void;
  onToggleAdmin: (spec: Specialist) => void;
  onResetPassword: (spec: Specialist) => void;
  onEdit: (spec: Specialist) => void;
  onDelete: (spec: Specialist) => void;
}

export const SpecialistsDesktopTable: React.FC<SpecialistsDesktopTableProps> = ({
  specialists,
  currentSpecialistId,
  isFiltered,
  onClearFilters,
  onToggleAdmin,
  onResetPassword,
  onEdit,
  onDelete,
}) => (
  <div className="hidden md:block bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] rounded-2xl overflow-hidden shadow-xs">
    <table className="w-full text-left text-xs border-collapse">
      <thead className="bg-slate-50/90 dark:bg-[#252018] border-b border-slate-200 dark:border-[#383431] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px] select-none">
        <tr>
          <th className="py-3 px-4 whitespace-nowrap">
            <span>Specjalista i kontakt</span>
          </th>
          <th className="py-3 px-3 whitespace-nowrap">
            <span>Rola i stanowisko</span>
          </th>
          <th className="py-3 px-3 whitespace-nowrap">
            <span>Obszar poradnictwa</span>
          </th>
          <th className="py-3 px-3 whitespace-nowrap">
            <span>Uprawnienia</span>
          </th>
          <th className="py-3 px-4 text-right whitespace-nowrap">
            <span>Akcje</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100 dark:divide-[#2C2927]">
        {specialists.length === 0 ? (
          <tr>
            <td colSpan={5} className="text-center py-10 text-slate-500 dark:text-slate-400">
              <Users className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
              <p className="font-bold text-xs text-slate-800 dark:text-slate-200">Brak pasujących specjalistów</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Dla podanych kryteriów wyszukiwania nie ma żadnych wyników.
              </p>
              {isFiltered && (
                <button
                  type="button"
                  onClick={onClearFilters}
                  className="mt-2.5 px-3 py-1 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-xl text-xs font-bold shadow-xs cursor-pointer inline-flex items-center space-x-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Wyczyść filtry</span>
                </button>
              )}
            </td>
          </tr>
        ) : (
          specialists.map((spec) => {
            const isCurrent = spec.id === currentSpecialistId;
            const isProtectedAdmin = spec.id === "spec-admin" || (isCurrent && Boolean(spec.isAdmin));
            return (
              <tr
                key={spec.id}
                className={`hover:bg-slate-50/70 dark:hover:bg-[#24211E] transition-colors ${
                  isCurrent ? "bg-amber-50/30 dark:bg-[#252018]/60" : ""
                }`}
              >
                <td className="py-3 px-4">
                  <div className="flex items-center space-x-3">
                    <SpecialistAvatar
                      name={spec.name}
                      avatarBg={spec.avatarBg}
                      avatarUrl={spec.avatarUrl}
                      className="w-10 h-10 rounded-2xl text-xs font-black shadow-xs ring-1 ring-slate-200/80 dark:ring-[#383431] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white leading-tight">
                          {spec.name}
                        </span>
                        {isCurrent && (
                          <span className="text-[9px] bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-[#FFDF06] font-bold px-1.5 py-0.2 rounded-md border border-amber-300 dark:border-amber-700/80">
                            Twoje konto
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        <a
                          href={`mailto:${spec.email}`}
                          className="font-mono hover:text-amber-600 dark:hover:text-[#FFB200] transition-colors"
                        >
                          {spec.email}
                        </a>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span className="font-mono text-[10px] text-slate-400">ID: {spec.id}</span>
                      </div>
                    </div>
                  </div>
                </td>

                <td className="py-3 px-3">
                  <div className="font-bold text-slate-800 dark:text-slate-200 text-xs">{spec.title}</div>
                  {spec.role && spec.role.toLowerCase() !== spec.title.toLowerCase() && (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">{spec.role}</div>
                  )}
                </td>

                <td className="py-3 px-3">
                  <span
                    className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-xl border leading-snug ${getGuidanceBadgeStyle(
                      spec.guidanceType
                    )}`}
                  >
                    {spec.guidanceType}
                  </span>
                </td>

                <td className="py-3 px-3 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onToggleAdmin(spec)}
                    disabled={isProtectedAdmin}
                    title={getAdminToggleTitle(spec, currentSpecialistId)}
                    className="cursor-pointer transition-transform active:scale-95 disabled:cursor-not-allowed disabled:active:scale-100"
                  >
                    {spec.isAdmin ? (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-xl text-[11px] font-black bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Administrator</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-slate-100 dark:bg-[#282522] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#383431] hover:bg-slate-200 dark:hover:bg-[#34302D] transition-colors">
                        <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                        <span>Konsultant</span>
                      </span>
                    )}
                  </button>
                </td>

                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end space-x-1">
                    <button
                      type="button"
                      onClick={() => onResetPassword(spec)}
                      title="Zresetuj hasło specjalisty"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-amber-700 dark:hover:text-[#FFB200] hover:bg-amber-100/70 dark:hover:bg-amber-950/50 transition-colors cursor-pointer"
                    >
                      <KeyRound className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onEdit(spec)}
                      title="Edytuj profil specjalisty"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-blue-100/70 dark:hover:bg-blue-950/50 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(spec)}
                      disabled={spec.id === "spec-admin" || isCurrent}
                      title={getDeleteDisabledTitle(spec, currentSpecialistId)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-100/70 dark:hover:bg-rose-950/50 transition-colors cursor-pointer disabled:opacity-25 disabled:hover:bg-transparent disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  </div>
);
