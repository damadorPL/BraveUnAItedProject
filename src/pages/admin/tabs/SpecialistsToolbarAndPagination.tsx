import React from "react";
import { Specialist, GUIDANCE_TYPES } from "../../../types";
import { ConfirmModal } from "../../../components/ConfirmModal";
import { Users, PlusCircle, Search, X, RotateCcw, ChevronLeft, ChevronRight, KeyRound, AlertCircle, CheckCircle2 } from "lucide-react";
import { SortField, SortDirection, ConfirmModalConfig } from "./specialistsHelpers";

export const SpecialistsStatusBanners: React.FC<{
  successMessage: string | null;
  errorMessage: string | null;
}> = ({ successMessage, errorMessage }) => (
  <>
    {successMessage && (
      <div className="flex items-center space-x-2 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 px-4 py-3 rounded-2xl text-xs font-semibold animate-in fade-in">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>{successMessage}</span>
      </div>
    )}

    {errorMessage && (
      <div className="flex items-center space-x-2 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 px-4 py-3 rounded-2xl text-xs font-semibold animate-in fade-in">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>{errorMessage}</span>
      </div>
    )}
  </>
);

interface SpecialistsHeaderProps {
  totalCount: number;
  showAddButton: boolean;
  onStartAdd: () => void;
}

export const SpecialistsHeader: React.FC<SpecialistsHeaderProps> = ({
  totalCount,
  showAddButton,
  onStartAdd,
}) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div className="flex items-center space-x-3">
      <div className="p-2.5 bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 rounded-2xl border border-purple-200 dark:border-purple-800/60">
        <Users className="w-5 h-5" />
      </div>
      <div>
        <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <span>Zespół dyżurujących specjalistów</span>
          <span className="text-xs bg-slate-100 dark:bg-[#2A2724] text-slate-700 dark:text-slate-300 font-bold px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-[#383431]">
            {totalCount}
          </span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Zarządzaj kontami, rolami, uprawnieniami administratora i hasłami dostępowymi
        </p>
      </div>
    </div>

    {showAddButton && (
      <button
        type="button"
        onClick={onStartAdd}
        className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-2xl text-xs font-black shadow-xs hover:shadow transition-all cursor-pointer w-full sm:w-auto shrink-0"
      >
        <PlusCircle className="w-4 h-4" />
        <span>Dodaj nowego specjalistę</span>
      </button>
    )}
  </div>
);

interface SpecialistsFilterToolbarProps {
  searchQuery: string;
  filterRole: "all" | "admin" | "consultant";
  filterGuidance: string;
  sortField: SortField;
  sortDirection: SortDirection;
  filteredCount: number;
  totalCount: number;
  isFiltered: boolean;
  onSearchChange: (val: string) => void;
  onFilterRoleChange: (val: "all" | "admin" | "consultant") => void;
  onFilterGuidanceChange: (val: string) => void;
  onSortChange: (field: SortField, dir: SortDirection) => void;
  onClearAllFilters: () => void;
}

export const SpecialistsFilterToolbar: React.FC<SpecialistsFilterToolbarProps> = ({
  searchQuery,
  filterRole,
  filterGuidance,
  sortField,
  sortDirection,
  filteredCount,
  totalCount,
  isFiltered,
  onSearchChange,
  onFilterRoleChange,
  onFilterGuidanceChange,
  onSortChange,
  onClearAllFilters,
}) => (
  <div className="bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] rounded-2xl p-3 sm:p-3.5 shadow-xs space-y-2.5">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
      <div className="relative sm:col-span-2 lg:col-span-4">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Szukaj po nazwisku, e-mailu, roli, ID..."
          className="w-full pl-9 pr-8 py-2 bg-slate-50 dark:bg-[#141312] border border-slate-200 dark:border-[#383431] rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#FFB200]"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Wyczyść wyszukiwanie specjalistów"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white p-0.5 rounded-lg cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="lg:col-span-2">
        <select
          value={filterRole}
          onChange={(e) => onFilterRoleChange(e.target.value as "all" | "admin" | "consultant")}
          aria-label="Filtruj według uprawnień"
          className="w-full px-3 py-2 bg-slate-50 dark:bg-[#141312] border border-slate-200 dark:border-[#383431] rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#FFB200] cursor-pointer"
        >
          <option value="all">Wszystkie uprawnienia</option>
          <option value="admin">Administratorzy</option>
          <option value="consultant">Konsultanci</option>
        </select>
      </div>

      <div className="lg:col-span-3">
        <select
          value={filterGuidance}
          onChange={(e) => onFilterGuidanceChange(e.target.value)}
          aria-label="Filtruj według obszaru porad"
          className="w-full px-3 py-2 bg-slate-50 dark:bg-[#141312] border border-slate-200 dark:border-[#383431] rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#FFB200] cursor-pointer"
        >
          <option value="all">Wszystkie obszary porad</option>
          {GUIDANCE_TYPES.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      <div className="lg:col-span-3">
        <select
          value={`${sortField}-${sortDirection}`}
          onChange={(e) => {
            const [field, dir] = e.target.value.split("-") as [SortField, SortDirection];
            onSortChange(field, dir);
          }}
          aria-label="Sortuj specjalistów"
          className="w-full px-3 py-2 bg-slate-50 dark:bg-[#141312] border border-slate-200 dark:border-[#383431] rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#FFB200] cursor-pointer"
        >
          <option value="name-asc">Sortuj: Nazwisko (A-Z)</option>
          <option value="name-desc">Sortuj: Nazwisko (Z-A)</option>
          <option value="title-asc">Sortuj: Rola (A-Z)</option>
          <option value="guidanceType-asc">Sortuj: Obszar porad</option>
          <option value="isAdmin-desc">Sortuj: Administratorzy pierwsi</option>
        </select>
      </div>
    </div>

    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 px-1 pt-0.5 flex-wrap gap-2">
      <div className="flex items-center space-x-2">
        <span>
          Wyniki: <strong className="text-slate-900 dark:text-white font-bold">{filteredCount}</strong> z {totalCount}{" "}
          specjalistów
        </span>
        {isFiltered && (
          <span className="bg-amber-100 dark:bg-[#2C2417] text-amber-900 dark:text-amber-300 font-bold px-1.5 py-0.2 rounded-md border border-amber-300 dark:border-amber-800">
            Filtrowanie aktywne
          </span>
        )}
      </div>

      {isFiltered && (
        <button
          type="button"
          onClick={onClearAllFilters}
          className="flex items-center space-x-1 font-bold text-amber-600 dark:text-[#FFB200] hover:underline cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Wyczyść filtry</span>
        </button>
      )}
    </div>
  </div>
);

interface SpecialistsPaginationFooterProps {
  safeCurrentPage: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export const SpecialistsPaginationFooter: React.FC<SpecialistsPaginationFooterProps> = ({
  safeCurrentPage,
  pageSize,
  totalCount,
  totalPages,
  onPageChange,
  onPageSizeChange,
}) => (
  <div className="bg-slate-50 dark:bg-[#252018] border border-slate-200 dark:border-[#383431] rounded-2xl px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
    <div className="flex items-center space-x-3 text-slate-600 dark:text-slate-400 flex-wrap gap-y-1">
      <span>
        Pozycje{" "}
        <strong className="text-slate-900 dark:text-white font-bold">{(safeCurrentPage - 1) * pageSize + 1}</strong>-
        <strong className="text-slate-900 dark:text-white font-bold">
          {Math.min(safeCurrentPage * pageSize, totalCount)}
        </strong>{" "}
        z <strong className="text-slate-900 dark:text-white font-bold">{totalCount}</strong>
      </span>

      <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">•</span>

      <div className="flex items-center space-x-1.5">
        <label htmlFor="specialists-page-size">Pokaż:</label>
        <select
          id="specialists-page-size"
          value={pageSize}
          onChange={(e) => {
            onPageSizeChange(Number(e.target.value));
            onPageChange(1);
          }}
          className="bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] rounded-lg px-2 py-0.5 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#FFB200] cursor-pointer"
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={25}>25</option>
          <option value={50}>50</option>
        </select>
      </div>
    </div>

    {totalPages > 1 && (
      <div className="flex items-center space-x-1">
        <button
          type="button"
          disabled={safeCurrentPage === 1}
          onClick={() => onPageChange(Math.max(1, safeCurrentPage - 1))}
          className="px-2.5 py-1 bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#2C2927] disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center space-x-0.5 cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Poprzednia</span>
        </button>

        <div className="flex items-center space-x-1">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => onPageChange(pageNum)}
              className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                safeCurrentPage === pageNum
                  ? "bg-[#FFB200] text-[#2D2A28] shadow-xs"
                  : "bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#2C2927]"
              }`}
            >
              {pageNum}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={safeCurrentPage === totalPages}
          onClick={() => onPageChange(Math.min(totalPages, safeCurrentPage + 1))}
          className="px-2.5 py-1 bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#2C2927] disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center space-x-0.5 cursor-pointer"
        >
          <span className="hidden sm:inline">Następna</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    )}
  </div>
);

interface PasswordResetResultModalProps {
  specialist: Specialist;
  temporaryPassword: string | null;
  onClose: () => void;
}

export const PasswordResetResultModal: React.FC<PasswordResetResultModalProps> = ({
  specialist,
  temporaryPassword,
  onClose,
}) => (
  <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
    <div className="bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] rounded-3xl p-6 max-w-md w-full shadow-xl space-y-4 animate-in fade-in">
      <div className="flex items-center space-x-2 text-amber-600 dark:text-[#FFB200]">
        <KeyRound className="w-6 h-6" />
        <h3 className="text-base font-black text-slate-900 dark:text-white">Wygenerowano nowe hasło</h3>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-300">
        Hasło dla specjalisty <strong>{specialist.name}</strong> ({specialist.email}) zostało zresetowane na serwerze:
      </p>

      <div className="p-3 bg-amber-50 dark:bg-[#252018] border border-amber-200 dark:border-amber-900/60 rounded-xl font-mono text-center text-sm font-black text-amber-950 dark:text-[#FFB200] select-all">
        {temporaryPassword}
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        Przekaż powyższe hasło specjaliście. Przy następnym logowaniu zalecana jest zmiana hasła w profilu użytkownika.
      </p>

      <button
        type="button"
        onClick={onClose}
        className="w-full py-2.5 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-xl text-xs font-black shadow-xs transition-colors cursor-pointer"
      >
        Zamknij
      </button>
    </div>
  </div>
);

export const SpecialistsModals: React.FC<{
  resetModalSpec: Specialist | null;
  tempPasswordGenerated: string | null;
  confirmModal: ConfirmModalConfig | null;
  onCloseResetModal: () => void;
  onCloseConfirmModal: () => void;
}> = ({
  resetModalSpec,
  tempPasswordGenerated,
  confirmModal,
  onCloseResetModal,
  onCloseConfirmModal,
}) => (
  <>
    {resetModalSpec && (
      <PasswordResetResultModal
        specialist={resetModalSpec}
        temporaryPassword={tempPasswordGenerated}
        onClose={onCloseResetModal}
      />
    )}

    {confirmModal && (
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        description={confirmModal.description}
        variant={confirmModal.variant}
        confirmText={confirmModal.confirmText}
        onConfirm={confirmModal.onConfirm}
        onClose={onCloseConfirmModal}
      />
    )}
  </>
);
