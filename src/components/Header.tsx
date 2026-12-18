import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useApp, useCurrentSpecialist } from "../context/AppContext";
import { SpecialistAvatar } from "./SpecialistAvatar";
import {
  UserPlus,
  Search,
  ListFilter,
  ShieldCheck,
  LogOut,
  Settings,
  Sun,
  Moon,
  Inbox,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";
import { ReferredCasesModal } from "./ReferredCasesModal";
import { UserProfileModal } from "./UserProfileModal";
import { AdminPanelModal } from "./AdminPanelModal";

interface DesktopHeaderActionsProps {
  currentSpecialist: ReturnType<typeof useCurrentSpecialist>;
  pathname: string;
  isDarkMode: boolean;
  onNewCaller: () => void;
  onAdminClick: () => void;
  onLogout: () => void;
  onOpenProfile: () => void;
  onToggleDarkMode: () => void;
}

const DesktopHeaderActions: React.FC<DesktopHeaderActionsProps> = ({
  currentSpecialist,
  pathname,
  isDarkMode,
  onNewCaller,
  onAdminClick,
  onLogout,
  onOpenProfile,
  onToggleDarkMode,
}) => (
  <div className="hidden xl:flex items-center space-x-1.5 shrink-0">
    <button
      type="button"
      onClick={onNewCaller}
      className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] shadow-xs hover:shadow transition-[background-color,box-shadow] cursor-pointer whitespace-nowrap"
      title="Nowy kontakt"
    >
      <UserPlus className="w-3.5 h-3.5 shrink-0" />
      <span>Nowy kontakt</span>
    </button>

    {currentSpecialist.isAdmin && (
      <button
        type="button"
        onClick={onAdminClick}
        className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shadow-xs ${
          pathname.startsWith("/admin")
            ? "bg-[#FFB200] text-[#2D2A28]"
            : "bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/50"
        }`}
        title="Panel administratora: specjaliści, scalanie kontaktów, import Excel, bazy danych"
      >
        <ShieldCheck className="w-3.5 h-3.5" />
        <span>Panel administratora</span>
      </button>
    )}

    <div className="border-l border-[#3E3A37] pl-2 ml-0.5 flex items-center space-x-1.5">
      <div className="flex items-center space-x-2 bg-[#242220] py-1 px-2.5 rounded-xl border border-[#3E3A37]">
        <div className="relative shrink-0">
          <SpecialistAvatar
            name={currentSpecialist.name}
            avatarBg={currentSpecialist.avatarBg}
            avatarUrl={currentSpecialist.avatarUrl}
            className="w-7 h-7 rounded-lg text-[10px] font-black"
          />
          <span className="absolute -bottom-0.5 -right-0.5 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 border border-[#242220]"></span>
          </span>
        </div>
        <div className="text-left select-none">
          <div className="text-[9px] font-bold leading-none text-slate-300">
            {currentSpecialist.isAdmin ? (
              <span className="text-amber-400 font-semibold flex items-center gap-0.5">
                <ShieldCheck className="w-2.5 h-2.5" />
                Administrator
              </span>
            ) : (
              <span className="text-slate-300">Dyżurujący</span>
            )}
          </div>
          <div className="text-xs font-bold text-white whitespace-nowrap">{currentSpecialist.name}</div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          title="Wyloguj się"
          aria-label="Wyloguj się"
          className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-[#34302E] transition-colors cursor-pointer shrink-0 ml-1"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>

      <button
        type="button"
        onClick={onOpenProfile}
        className="p-1.5 bg-[#242220] hover:bg-[#34302E] text-slate-300 hover:text-white rounded-xl border border-[#3E3A37] transition-colors cursor-pointer shrink-0"
        title="Edytuj swój profil i adres e-mail do powiadomień"
      >
        <Settings className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={onToggleDarkMode}
        className="p-1.5 bg-[#242220] hover:bg-[#34302E] text-slate-300 hover:text-white rounded-xl border border-[#3E3A37] transition-colors cursor-pointer shrink-0 flex items-center justify-center"
        title={isDarkMode ? "Przełącz na tryb jasny" : "Przełącz na tryb ciemny"}
      >
        {isDarkMode ? <Sun className="w-3.5 h-3.5 text-[#FFB200]" /> : <Moon className="w-3.5 h-3.5 text-slate-300" />}
      </button>
    </div>
  </div>
);

interface MobileHeaderBarProps {
  currentSpecialist: ReturnType<typeof useCurrentSpecialist>;
  pendingReferredCount: number;
  myReferredCount: number;
  isDarkMode: boolean;
  isMobileMenuOpen: boolean;
  onNewCaller: () => void;
  onOpenReferred: () => void;
  onToggleDarkMode: () => void;
  onOpenProfile: () => void;
  onToggleMobileMenu: () => void;
}

const MobileHeaderBar: React.FC<MobileHeaderBarProps> = ({
  currentSpecialist,
  pendingReferredCount,
  myReferredCount,
  isDarkMode,
  isMobileMenuOpen,
  onNewCaller,
  onOpenReferred,
  onToggleDarkMode,
  onOpenProfile,
  onToggleMobileMenu,
}) => (
  <div className="flex xl:hidden items-center space-x-1.5 sm:space-x-2 shrink-0">
    <button
      type="button"
      onClick={onNewCaller}
      className="flex items-center space-x-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] shadow-xs cursor-pointer"
      title="Nowy kontakt"
    >
      <UserPlus className="w-3.5 h-3.5" />
      <span className="hidden sm:inline">Nowy kontakt</span>
    </button>

    <button
      type="button"
      onClick={onOpenReferred}
      className={`flex items-center space-x-1 px-2 sm:px-2.5 py-1.5 rounded-xl border transition-colors relative cursor-pointer ${
        pendingReferredCount > 0
          ? "bg-amber-500/20 text-amber-300 border-amber-500/50"
          : "bg-[#242220] text-slate-300 border-[#3E3A37]"
      }`}
      title="Przekazane sprawy (Handoff)"
    >
      <Inbox className="w-3.5 h-3.5 text-[#FFB200]" />
      <span className="hidden md:inline text-xs font-bold">Przekazane</span>
      {myReferredCount > 0 && (
        <span
          className={`text-[9px] sm:text-[10px] px-1.5 py-0.2 rounded-full font-black ml-0.5 ${
            pendingReferredCount > 0 ? "bg-[#FFB200] text-[#2D2A28]" : "bg-slate-700 text-slate-300"
          }`}
        >
          {pendingReferredCount > 0 ? pendingReferredCount : myReferredCount}
        </span>
      )}
    </button>

    <button
      type="button"
      onClick={onToggleDarkMode}
      className="p-1.5 bg-[#242220] hover:bg-[#34302E] text-slate-300 hover:text-white rounded-xl border border-[#3E3A37] transition-colors cursor-pointer flex items-center justify-center"
      title={isDarkMode ? "Tryb jasny" : "Tryb ciemny"}
    >
      {isDarkMode ? <Sun className="w-4 h-4 text-[#FFB200]" /> : <Moon className="w-4 h-4 text-slate-300" />}
    </button>

    <button
      type="button"
      onClick={onOpenProfile}
      className="flex items-center space-x-1.5 bg-[#242220] border border-[#3E3A37] hover:border-[#FFB200] py-1 px-1.5 rounded-xl cursor-pointer transition-colors"
      title={`Zalogowano: ${currentSpecialist.name} (kliknij, aby edytować profil)`}
    >
      <SpecialistAvatar
        name={currentSpecialist.name}
        avatarBg={currentSpecialist.avatarBg}
        avatarUrl={currentSpecialist.avatarUrl}
        className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg text-[10px] font-black shrink-0"
      />
      <span className="hidden md:inline text-xs font-bold text-white max-w-[160px] truncate pr-1">
        {currentSpecialist.name}
      </span>
    </button>

    <button
      type="button"
      onClick={onToggleMobileMenu}
      aria-expanded={isMobileMenuOpen}
      aria-label="Otwórz menu nawigacji"
      className={`p-1.5 sm:p-2 rounded-xl border transition-colors cursor-pointer flex items-center justify-center ${
        isMobileMenuOpen
          ? "bg-[#FFB200] text-[#2D2A28] border-[#FFB200]"
          : "bg-[#242220] text-slate-200 border-[#3E3A37] hover:bg-[#34302E]"
      }`}
    >
      {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
    </button>
  </div>
);

interface MobileMenuDrawerProps {
  currentSpecialist: ReturnType<typeof useCurrentSpecialist>;
  activeTab: "SEARCH" | "ALL_RECORDS" | "STATS";
  hasSelectedCaller: boolean;
  pendingReferredCount: number;
  myReferredCount: number;
  onClose: () => void;
  onTabChange: (tab: "SEARCH" | "ALL_RECORDS" | "STATS") => void;
  onOpenProfile: () => void;
  onLogout: () => void;
  onOpenReferred: () => void;
  onNewCaller: () => void;
  onAdminClick: () => void;
}

const MobileMenuDrawer: React.FC<MobileMenuDrawerProps> = ({
  currentSpecialist,
  activeTab,
  hasSelectedCaller,
  pendingReferredCount,
  myReferredCount,
  onClose,
  onTabChange,
  onOpenProfile,
  onLogout,
  onOpenReferred,
  onNewCaller,
  onAdminClick,
}) => (
  <div className="xl:hidden bg-[#242220] border-t border-[#3E3A37] px-4 py-4 space-y-4 animate-in slide-in-from-top-2 duration-200 shadow-2xl">
    <div className="bg-[#1A1918] border border-[#3E3A37] rounded-2xl p-3.5 flex items-center justify-between">
      <div className="flex items-center space-x-3 min-w-0">
        <SpecialistAvatar
          name={currentSpecialist.name}
          avatarBg={currentSpecialist.avatarBg}
          avatarUrl={currentSpecialist.avatarUrl}
          className="w-9 h-9 rounded-xl text-xs font-black shrink-0 shadow-xs"
        />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-white text-xs truncate">{currentSpecialist.name}</span>
            {currentSpecialist.isAdmin && (
              <span className="text-[9px] bg-amber-400/20 text-amber-300 border border-amber-400/40 px-1.5 py-0.2 rounded font-bold">
                Admin
              </span>
            )}
          </div>
          <div className="text-[11px] text-[#FFB200] truncate font-medium">{currentSpecialist.role}</div>
          <div className="text-[10px] text-slate-300 font-mono truncate">{currentSpecialist.email}</div>
        </div>
      </div>

      <div className="flex items-center space-x-1.5 shrink-0 ml-2">
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenProfile();
          }}
          className="p-2 bg-[#2D2A28] hover:bg-[#383431] text-slate-300 hover:text-white rounded-xl border border-[#3E3A37] transition-colors cursor-pointer"
          title="Edytuj profil"
        >
          <Settings className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            onClose();
            onLogout();
          }}
          className="p-2 bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 rounded-xl border border-rose-800/50 transition-colors cursor-pointer"
          title="Wyloguj się"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>

    <div className="space-y-1">
      <div className="text-[10px] font-bold text-slate-300 uppercase tracking-wider px-2 mb-1">Nawigacja</div>

      <button
        type="button"
        onClick={() => onTabChange("SEARCH")}
        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
          activeTab === "SEARCH" && !hasSelectedCaller
            ? "bg-[#FFB200] text-[#2D2A28] shadow-xs"
            : "text-slate-200 hover:bg-[#2D2A28]"
        }`}
      >
        <div className="flex items-center space-x-2.5">
          <Search className="w-4 h-4" />
          <span>Kontakty</span>
        </div>
        <ChevronRight className="w-4 h-4 opacity-50" />
      </button>

      <button
        type="button"
        onClick={() => onTabChange("ALL_RECORDS")}
        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
          activeTab === "ALL_RECORDS" && !hasSelectedCaller
            ? "bg-[#FFB200] text-[#2D2A28] shadow-xs"
            : "text-slate-200 hover:bg-[#2D2A28]"
        }`}
      >
        <div className="flex items-center space-x-2.5">
          <ListFilter className="w-4 h-4" />
          <span>Wszystkie porady</span>
        </div>
        <ChevronRight className="w-4 h-4 opacity-50" />
      </button>

      <button
        type="button"
        onClick={() => {
          onClose();
          onOpenReferred();
        }}
        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-200 hover:bg-[#2D2A28] transition-colors cursor-pointer"
      >
        <div className="flex items-center space-x-2.5">
          <Inbox className="w-4 h-4 text-[#FFB200]" />
          <span>Przekazane sprawy (Handoff)</span>
        </div>
        {pendingReferredCount > 0 ? (
          <span className="bg-[#FFB200] text-[#2D2A28] text-[10px] font-black px-2 py-0.5 rounded-full shadow-2xs">
            {pendingReferredCount} nowe
          </span>
        ) : (
          <span className="text-[10px] text-slate-300 font-mono">{myReferredCount}</span>
        )}
      </button>
    </div>

    <div className="space-y-1 pt-2 border-t border-[#3E3A37]">
      <div className="text-[10px] font-bold text-slate-300 uppercase tracking-wider px-2 mb-1">Akcje i narzędzia</div>

      <button
        type="button"
        onClick={() => {
          onClose();
          onNewCaller();
        }}
        className="w-full flex items-center space-x-2.5 px-3.5 py-2.5 bg-[#FFB200] hover:bg-[#E5A000] text-[#2D2A28] rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
      >
        <UserPlus className="w-4 h-4" />
        <span>Nowy kontakt</span>
      </button>

      {currentSpecialist.isAdmin && (
        <button
          type="button"
          onClick={onAdminClick}
          className="w-full flex items-center space-x-2.5 px-3.5 py-2.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/50 rounded-xl text-xs font-bold transition-colors cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <span>Panel administratora</span>
        </button>
      )}
    </div>
  </div>
);

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    logout,
    activeTab,
    setActiveTab,
    selectedCaller,
    setSelectedCaller,
    setIsNewCallerModalOpen,
    isProfileModalOpen,
    setIsProfileModalOpen,
    isAdminPanelOpen,
    setIsAdminPanelOpen,
    isDarkMode,
    toggleDarkMode,
    records,
    getReferredRecordsForSpecialist,
  } = useApp();
  const currentSpecialist = useCurrentSpecialist();

  const [isReferredModalOpen, setIsReferredModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const myReferredCases = getReferredRecordsForSpecialist(currentSpecialist.id);
  const myPendingCount = myReferredCases.filter((r) => (r.referredStatus || "OCZEKUJĄCA") === "OCZEKUJĄCA").length;

  const allTeamPendingCount = useMemo(() => {
    if (!currentSpecialist.isAdmin) return 0;
    return records.filter(
      (r) => Boolean(r.referredTo || r.referredSpecialistId) && (r.referredStatus || "OCZEKUJĄCA") === "OCZEKUJĄCA"
    ).length;
  }, [records, currentSpecialist.isAdmin]);

  const allTeamReferredCount = useMemo(() => {
    if (!currentSpecialist.isAdmin) return 0;
    return records.filter((r) => Boolean(r.referredTo || r.referredSpecialistId)).length;
  }, [records, currentSpecialist.isAdmin]);

  const pendingReferredCount = myPendingCount > 0 ? myPendingCount : (currentSpecialist.isAdmin ? allTeamPendingCount : 0);
  const totalReferredCount = myReferredCases.length > 0 ? myReferredCases.length : (currentSpecialist.isAdmin ? allTeamReferredCount : 0);

  const handleTabChange = (tab: "SEARCH" | "ALL_RECORDS" | "STATS") => {
    setSelectedCaller(null);
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
    if (tab === "SEARCH") void navigate("/search");
    else if (tab === "ALL_RECORDS") void navigate("/records");
    else if (tab === "STATS") void navigate("/stats");
  };

  const handleAdminClick = () => {
    setIsMobileMenuOpen(false);
    void navigate("/admin");
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1280) setIsMobileMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isSearchActive =
    location.pathname === "/search" || location.pathname === "/" || location.pathname.startsWith("/callers");

  return (
    <header className="bg-[#2D2A28] text-white shadow-md border-b border-[#3E3A37] sticky top-0 z-40">
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-4 lg:px-5 py-2">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleTabChange("SEARCH")}
            className="flex items-center space-x-2 cursor-pointer shrink-0 select-none group text-left"
          >
            <img src="/synapsis-mark.png" alt="Fundacja SYNAPSIS" className="w-8 h-8 shadow-sm group-hover:scale-105 transition-transform shrink-0" />
            <div>
              <span className="font-black text-sm sm:text-base tracking-tight text-white whitespace-nowrap">Baza Porad</span>
            </div>
          </button>

          <nav className="hidden xl:flex items-center space-x-1 bg-[#242220] p-1 rounded-xl border border-[#3E3A37] shrink-0">
            <button
              type="button"
              onClick={() => handleTabChange("SEARCH")}
              className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                isSearchActive ? "bg-[#FFB200] text-[#2D2A28] shadow-xs" : "text-slate-300 hover:text-white hover:bg-[#34302E]"
              }`}
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span>Kontakty</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("ALL_RECORDS")}
              className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                location.pathname === "/records" ? "bg-[#FFB200] text-[#2D2A28] shadow-xs" : "text-slate-300 hover:text-white hover:bg-[#34302E]"
              }`}
            >
              <ListFilter className="w-3.5 h-3.5 shrink-0" />
              <span>Wszystkie porady</span>
            </button>

            <button
              type="button"
              onClick={() => setIsReferredModalOpen(true)}
              className={`relative flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                pendingReferredCount > 0
                  ? "bg-[#FFB200]/20 text-[#FFDF06] border border-[#FFB200]/50 shadow-xs"
                  : "text-slate-300 hover:text-white hover:bg-[#34302E]"
              }`}
              title="Sprawy przekazane do Twojej konsultacji (Handoff)"
            >
              <Inbox className="w-3.5 h-3.5 shrink-0 text-[#FFB200]" />
              <span>Przekazane</span>
              {totalReferredCount > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ml-0.5 ${
                    pendingReferredCount > 0 ? "bg-[#FFB200] text-[#2D2A28]" : "bg-slate-700 text-slate-300"
                  }`}
                >
                  {pendingReferredCount > 0 ? pendingReferredCount : totalReferredCount}
                </span>
              )}
              {pendingReferredCount > 0 && (
                <span className="flex h-2 w-2 relative ml-0.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FFB200] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FFB200]"></span>
                </span>
              )}
            </button>
          </nav>

          <DesktopHeaderActions
            currentSpecialist={currentSpecialist}
            pathname={location.pathname}
            isDarkMode={isDarkMode}
            onNewCaller={() => setIsNewCallerModalOpen(true)}
            onAdminClick={handleAdminClick}
            onLogout={logout}
            onOpenProfile={() => setIsProfileModalOpen(true)}
            onToggleDarkMode={toggleDarkMode}
          />

          <MobileHeaderBar
            currentSpecialist={currentSpecialist}
            pendingReferredCount={pendingReferredCount}
            myReferredCount={myReferredCases.length}
            isDarkMode={isDarkMode}
            isMobileMenuOpen={isMobileMenuOpen}
            onNewCaller={() => setIsNewCallerModalOpen(true)}
            onOpenReferred={() => setIsReferredModalOpen(true)}
            onToggleDarkMode={toggleDarkMode}
            onOpenProfile={() => setIsProfileModalOpen(true)}
            onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
          />
        </div>
      </div>

      {isMobileMenuOpen && (
        <MobileMenuDrawer
          currentSpecialist={currentSpecialist}
          activeTab={activeTab}
          hasSelectedCaller={Boolean(selectedCaller)}
          pendingReferredCount={pendingReferredCount}
          myReferredCount={myReferredCases.length}
          onClose={() => setIsMobileMenuOpen(false)}
          onTabChange={handleTabChange}
          onOpenProfile={() => setIsProfileModalOpen(true)}
          onLogout={logout}
          onOpenReferred={() => setIsReferredModalOpen(true)}
          onNewCaller={() => setIsNewCallerModalOpen(true)}
          onAdminClick={handleAdminClick}
        />
      )}

      <ReferredCasesModal isOpen={isReferredModalOpen} onClose={() => setIsReferredModalOpen(false)} />
      <UserProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} />
      <AdminPanelModal isOpen={isAdminPanelOpen} onClose={() => setIsAdminPanelOpen(false)} />
    </header>
  );
};
