import React, { useState, useMemo } from "react";
import { Specialist, GuidanceType } from "../../../types";

export const ALLOWED_EMAIL_DOMAIN = "synapsis.org.pl";

export const AVATAR_COLOR_OPTIONS = [
  { label: "Bursztynowy (Synapsis)", class: "bg-amber-600" },
  { label: "Morski turkus", class: "bg-teal-600" },
  { label: "Błękitny", class: "bg-blue-600" },
  { label: "Granatowy", class: "bg-indigo-600" },
  { label: "Fioletowy", class: "bg-purple-600" },
  { label: "Szmaragdowy", class: "bg-emerald-600" },
  { label: "Różany (Admin)", class: "bg-rose-600" },
  { label: "Grafitowy", class: "bg-slate-700" },
];

export type SortField = "name" | "title" | "guidanceType" | "isAdmin";
export type SortDirection = "asc" | "desc";

export interface ConfirmModalConfig {
  isOpen: boolean;
  title: string;
  description: React.ReactNode;
  confirmText?: string;
  variant?: "danger" | "warning" | "primary";
  onConfirm: () => void;
}

export function getGuidanceBadgeStyle(type?: GuidanceType): string {
  switch (type) {
    case "prawno-obywatelskie":
      return "bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/60";
    case "w zakresie psychologii i rehabilitacji społecznej":
      return "bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800/60";
    case "Parent to Parent":
      return "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60";
    case "społeczne":
      return "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/60";
    default:
      return "bg-slate-50 dark:bg-[#282522] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#383431]";
  }
}

export function getAdminToggleTitle(spec: Specialist, currentSpecialistId: string): string {
  if (spec.id === "spec-admin") {
    return "Główne konto administratora (brak możliwości zmiany)";
  }
  if (spec.id === currentSpecialistId && spec.isAdmin) {
    return "Nie możesz odebrać uprawnień administratora własnemu kontu";
  }
  return spec.isAdmin
    ? "Kliknij, aby odebrać uprawnienia administratora"
    : "Kliknij, aby nadać uprawnienia administratora";
}

export function getDeleteDisabledTitle(spec: Specialist, currentSpecialistId: string): string {
  if (spec.id === "spec-admin") {
    return "Nie można usunąć głównego konta administratora";
  }
  if (spec.id === currentSpecialistId) {
    return "Nie możesz usunąć własnego konta";
  }
  return "Usuń konto specjalisty";
}

export function filterSpecialists(
  specialists: Specialist[],
  searchQuery: string,
  filterRole: "all" | "admin" | "consultant",
  filterGuidance: string
): Specialist[] {
  const trimmed = searchQuery.toLowerCase().trim();
  return specialists.filter((spec) => {
    if (trimmed) {
      const matches =
        spec.name.toLowerCase().includes(trimmed) ||
        spec.email.toLowerCase().includes(trimmed) ||
        (spec.title || "").toLowerCase().includes(trimmed) ||
        (spec.role || "").toLowerCase().includes(trimmed) ||
        (spec.guidanceType || "").toLowerCase().includes(trimmed) ||
        (spec.id || "").toLowerCase().includes(trimmed);
      if (!matches) return false;
    }
    if (filterRole === "admin" && !spec.isAdmin) return false;
    if (filterRole === "consultant" && spec.isAdmin) return false;
    if (filterGuidance !== "all" && spec.guidanceType !== filterGuidance) return false;
    return true;
  });
}

export function sortSpecialists(
  specialists: Specialist[],
  sortField: SortField,
  sortDirection: SortDirection
): Specialist[] {
  const list = [...specialists];
  list.sort((a, b) => {
    let comparison = 0;
    switch (sortField) {
      case "name":
        comparison = a.name.localeCompare(b.name, "pl");
        break;
      case "title":
        comparison = `${a.title} ${a.role}`.localeCompare(`${b.title} ${b.role}`, "pl");
        break;
      case "guidanceType":
        comparison = (a.guidanceType || "").localeCompare(b.guidanceType || "", "pl");
        break;
      case "isAdmin":
        comparison = (b.isAdmin ? 1 : 0) - (a.isAdmin ? 1 : 0);
        break;
    }
    return sortDirection === "asc" ? comparison : -comparison;
  });
  return list;
}

export function getAdminRevokeError(
  specId: string,
  currentSpecialistId: string,
  isCurrentlyAdmin?: boolean
): string | null {
  if (!isCurrentlyAdmin) return null;
  if (specId === "spec-admin") {
    return "Nie można odebrać uprawnień głównemu kontu administratora.";
  }
  if (specId === currentSpecialistId) {
    return "Nie możesz odebrać uprawnień administratora własnemu zalogowanemu kontu.";
  }
  return null;
}

export function getDeleteSpecialistError(specId: string, currentSpecialistId: string): string | null {
  if (specId === currentSpecialistId) {
    return "Nie możesz usunąć własnego konta.";
  }
  if (specId === "spec-admin") {
    return "Nie można usunąć głównego konta administratora.";
  }
  return null;
}

export function buildToggleAdminConfirm(
  spec: Specialist,
  willBeAdmin: boolean,
  onConfirm: () => void
): ConfirmModalConfig {
  return {
    isOpen: true,
    title: willBeAdmin ? "Nadanie uprawnień administratora" : "Odebranie uprawnień administratora",
    variant: willBeAdmin ? "warning" : "danger",
    confirmText: willBeAdmin ? "Nadaj uprawnienia" : "Odbierz uprawnienia",
    description: willBeAdmin
      ? `Czy na pewno chcesz nadać uprawnienia administratora dla specjalisty ${spec.name} (${spec.email})?\n\nUżytkownik uzyska pełny dostęp do panelu administratora (/admin), zarządzania kontami, scalania kartotek i operacji na bazie danych.`
      : `Czy na pewno chcesz odebrać uprawnienia administratora specjaliście ${spec.name} (${spec.email})?\n\nUżytkownik straci dostęp do modułów administracyjnych i stanie się zwykłym konsultantem.`,
    onConfirm,
  };
}

export function buildAdminCheckboxConfirm(
  editingSpec: Specialist | null,
  checked: boolean,
  onConfirm: () => void
): ConfirmModalConfig {
  return {
    isOpen: true,
    title: editingSpec
      ? checked
        ? "Nadanie uprawnień administratora"
        : "Odebranie uprawnień administratora"
      : "Tworzenie konta administratora",
    variant: editingSpec && !checked ? "danger" : "warning",
    confirmText: editingSpec ? (checked ? "Nadaj uprawnienia" : "Odbierz uprawnienia") : "Włącz uprawnienia admina",
    description: editingSpec
      ? `Czy na pewno chcesz ${checked ? "nadać uprawnienia administratora dla" : "odebrać uprawnienia administratora specjaliście"} ${editingSpec.name} (${editingSpec.email})?`
      : "Czy na pewno chcesz utworzyć to konto z pełnymi uprawniami administratora?",
    onConfirm,
  };
}

export function useSpecialistFormState() {
  const [isAdding, setIsAdding] = useState(false);
  const [editingSpec, setEditingSpec] = useState<Specialist | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("Psycholog");
  const [role, setRole] = useState("Konsultant");
  const [guidance, setGuidance] = useState<GuidanceType>("prawno-obywatelskie");
  const [isAdmin, setIsAdmin] = useState(false);
  const [avatarBg, setAvatarBg] = useState("bg-blue-600");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [customPassword, setCustomPassword] = useState("");

  const resetForm = () => {
    setName("");
    setEmail("");
    setTitle("Psycholog");
    setRole("Konsultant");
    setGuidance("prawno-obywatelskie");
    setIsAdmin(false);
    setAvatarBg("bg-blue-600");
    setAvatarUrl("");
    setAvatarError(null);
    setCustomPassword("");
    setIsAdding(false);
    setEditingSpec(null);
  };

  const populateForEdit = (spec: Specialist) => {
    setEditingSpec(spec);
    setName(spec.name);
    setEmail(spec.email);
    setTitle(spec.title);
    setRole(spec.role);
    setGuidance(spec.guidanceType);
    setIsAdmin(Boolean(spec.isAdmin));
    setAvatarBg(spec.avatarBg || "bg-blue-600");
    setAvatarUrl(spec.avatarUrl || "");
    setAvatarError(null);
    setCustomPassword("");
    setIsAdding(false);
  };

  return {
    isAdding, setIsAdding, editingSpec,
    name, setName, email, setEmail, title, setTitle, role, setRole,
    guidance, setGuidance, isAdmin, setIsAdmin, avatarBg, setAvatarBg,
    avatarUrl, setAvatarUrl, avatarError, setAvatarError, customPassword, setCustomPassword,
    resetForm, populateForEdit,
  };
}

export function useSpecialistsTableState(specialists: Specialist[]) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState<"all" | "admin" | "consultant">("all");
  const [filterGuidance, setFilterGuidance] = useState<string>("all");
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const sortedSpecialists = useMemo(() => {
    const filtered = filterSpecialists(specialists, searchQuery, filterRole, filterGuidance);
    return sortSpecialists(filtered, sortField, sortDirection);
  }, [specialists, searchQuery, filterRole, filterGuidance, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(sortedSpecialists.length / pageSize));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const paginatedSpecialists = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return sortedSpecialists.slice(start, start + pageSize);
  }, [sortedSpecialists, safeCurrentPage, pageSize]);

  const clearAllFilters = () => {
    setSearchQuery("");
    setFilterRole("all");
    setFilterGuidance("all");
    setSortField("name");
    setSortDirection("asc");
  };

  const isFiltered =
    searchQuery.trim() !== "" ||
    filterRole !== "all" ||
    filterGuidance !== "all" ||
    sortField !== "name" ||
    sortDirection !== "asc";

  return {
    searchQuery,
    setSearchQuery,
    filterRole,
    setFilterRole,
    filterGuidance,
    setFilterGuidance,
    sortField,
    setSortField,
    sortDirection,
    setSortDirection,
    setCurrentPage,
    pageSize,
    setPageSize,
    sortedSpecialists,
    totalPages,
    safeCurrentPage,
    paginatedSpecialists,
    clearAllFilters,
    isFiltered,
  };
}
