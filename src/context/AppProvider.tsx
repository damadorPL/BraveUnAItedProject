import React, { useState, useCallback, useMemo, useEffect } from "react";
import { Caller, CallRecord, Specialist, FilterState, EmailNotification } from "../types";
import { AppContext } from "./context";
import {
  loadCallers,
  loadRecords,
  loadSpecialists,
  loadSessionSpecialistId,
  saveSessionSpecialistId,
  clearSession,
  searchCallers,
} from "../services/storage";
import { api } from "../services/api";
import { useAppPreferences, useAppSync } from "./appHooks";
import { useAppMutations, isReferredToSpecialist } from "./appMutations";

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [callers, setCallers] = useState<Caller[]>(() => loadCallers());
  const [records, setRecords] = useState<CallRecord[]>(() => loadRecords());
  const [specialists, setSpecialists] = useState<Specialist[]>(() => loadSpecialists());
  const [currentSpecialist, setCurrentSpecialist] = useState<Specialist | null>(() => {
    const sessionId = loadSessionSpecialistId();
    if (!sessionId) return null;
    return loadSpecialists().find((s) => s.id === sessionId) ?? null;
  });

  const [selectedCaller, setSelectedCaller] = useState<Caller | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"SEARCH" | "ALL_RECORDS" | "STATS">("SEARCH");
  const [filterState, setFilterState] = useState<FilterState>({
    searchQuery: "",
    voivodeship: "",
    guidanceType: "",
    guidanceArea: "",
    beneficiaryType: "",
    specialistId: "",
    dateFrom: "",
    dateTo: "",
  });

  const [sentEmails] = useState<EmailNotification[]>([]);
  const [activeEmailModal, setActiveEmailModal] = useState<EmailNotification | null>(null);
  const [editingRecord, setEditingRecord] = useState<CallRecord | null>(null);
  const [editingCaller, setEditingCaller] = useState<Caller | null>(null);
  const [isNewCallerModalOpen, setIsNewCallerModalOpen] = useState(false);
  const [isNewRecordModalOpen, setIsNewRecordModalOpen] = useState(false);
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);

  const { isDarkMode, toggleDarkMode, showDemoFeatures, setShowDemoFeatures } = useAppPreferences();
  const {
    currentSpecialistRef,
    selectedCallerRef,
    broadcast,
    livePresenceSpecialist,
    liveNotification,
    dismissNotification,
  } = useAppSync({
    currentSpecialist,
    selectedCaller,
    setCallers,
    setRecords,
  });

  const syncData = useCallback(async (hasAuthSession = false) => {
    try {
      const isAuthenticated = hasAuthSession || Boolean(loadSessionSpecialistId());
      if (isAuthenticated) {
        const [fetchedSpecs, fetchedCallers, fetchedRecords] = await Promise.all([
          api.specialists.getAll().catch(() => null),
          api.callers.getAll().catch(() => null),
          api.records.getAll().catch(() => null),
        ]);
        if (fetchedSpecs && fetchedSpecs.length > 0) setSpecialists(fetchedSpecs);
        if (fetchedCallers) setCallers(fetchedCallers);
        if (fetchedRecords) setRecords(fetchedRecords);
      } else {
        const fetchedSpecs = await api.specialists.getAll().catch(() => null);
        if (fetchedSpecs && fetchedSpecs.length > 0) setSpecialists(fetchedSpecs);
      }
    } catch (err) {
      console.warn("Backend sync warning, fallback to storage:", err);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    async function initData() {
      try {
        const sessionId = loadSessionSpecialistId();
        let authenticated = Boolean(sessionId);
        if (sessionId) {
          try {
            const me = await api.auth.me();
            if (me?.user && isMounted) {
              setCurrentSpecialist(me.user);
              saveSessionSpecialistId(me.user.id);
              authenticated = true;
            } else if (me === null) {
              clearSession();
              authenticated = false;
              if (isMounted) setCurrentSpecialist(null);
            }
          } catch (err) {
            console.warn("Backend unavailable for auth check, maintaining cached session:", err);
            if (isMounted) {
              const spec = loadSpecialists().find((s) => s.id === sessionId);
              if (spec) {
                setCurrentSpecialist(spec);
                authenticated = true;
              }
            }
          }
        } else {
          clearSession();
          if (isMounted) setCurrentSpecialist(null);
        }
        await syncData(authenticated);
      } catch (err) {
        console.warn("Backend sync failed on init, using local storage:", err);
      }
    }
    void initData();
    return () => {
      isMounted = false;
    };
  }, [syncData]);

  const mutations = useAppMutations({
    callers,
    records,
    specialists,
    currentSpecialist,
    selectedCaller,
    currentSpecialistRef,
    selectedCallerRef,
    setCallers,
    setRecords,
    setSpecialists,
    setCurrentSpecialist,
    setSelectedCaller,
    setSearchQuery,
    broadcast,
  });

  const login = useCallback(
    (specialist: Specialist) => {
      setCurrentSpecialist(specialist);
      saveSessionSpecialistId(specialist.id);
      void syncData(true);
    },
    [syncData]
  );

  const logout = useCallback(() => {
    api.auth.logout();
    setCurrentSpecialist(null);
    clearSession();
    setSelectedCaller(null);
    setSearchQuery("");
    setActiveTab("SEARCH");
  }, []);

  const filteredCallers = useMemo(() => searchCallers(searchQuery, callers), [searchQuery, callers]);

  const recordsByCallerId = useMemo(() => {
    const map = new Map<string, CallRecord[]>();
    for (const rec of records) {
      if (!rec.callerId) continue;
      const list = map.get(rec.callerId);
      if (list) list.push(rec);
      else map.set(rec.callerId, [rec]);
    }
    for (const list of map.values()) {
      list.sort((a, b) => new Date(b.callDate || 0).getTime() - new Date(a.callDate || 0).getTime());
    }
    return map;
  }, [records]);

  const referredRecordsBySpecialist = useMemo(() => {
    const map = new Map<string, CallRecord[]>();
    for (const spec of specialists) map.set(spec.id, []);
    for (const rec of records) {
      if (rec.referredSpecialistId && map.has(rec.referredSpecialistId)) {
        map.get(rec.referredSpecialistId)?.push(rec);
      } else if (!rec.referredSpecialistId && rec.referredTo) {
        for (const spec of specialists) {
          const specLastName = spec.name.split(" ").pop()?.toLowerCase();
          if (specLastName && rec.referredTo.toLowerCase().includes(specLastName)) {
            map.get(spec.id)?.push(rec);
            break;
          }
        }
      }
    }
    return map;
  }, [records, specialists]);

  const getCallerRecords = useCallback(
    (callerId: string) => (callerId ? recordsByCallerId.get(callerId) || [] : []),
    [recordsByCallerId]
  );

  const getReferredRecordsForSpecialist = useCallback(
    (specialistId: string) => {
      if (!specialistId) return [];
      return (
        referredRecordsBySpecialist.get(specialistId) ||
        records.filter((r) => isReferredToSpecialist(r, specialistId, specialists))
      );
    },
    [referredRecordsBySpecialist, records, specialists]
  );

  const canEditRecord = useCallback(
    (record: CallRecord) => {
      if (!record || !currentSpecialist) return false;
      if (
        Boolean(currentSpecialist.isAdmin) ||
        currentSpecialist.id === "spec-admin" ||
        currentSpecialist.role?.toLowerCase().includes("admin")
      ) {
        return true;
      }
      return record.specialistId === currentSpecialist.id;
    },
    [currentSpecialist]
  );

  const canEditCaller = useCallback((caller: Caller) => Boolean(caller), []);

  const contextValue = useMemo(
    () => ({
      callers,
      records,
      specialists,
      currentSpecialist,
      login,
      logout,
      selectedCaller,
      setSelectedCaller,
      searchQuery,
      setSearchQuery,
      filteredCallers,
      filterState,
      setFilterState,
      activeTab,
      setActiveTab,
      isNewCallerModalOpen,
      setIsNewCallerModalOpen,
      isNewRecordModalOpen,
      setIsNewRecordModalOpen,
      isExcelModalOpen,
      setIsExcelModalOpen,
      isExportModalOpen,
      setIsExportModalOpen,
      isProfileModalOpen,
      setIsProfileModalOpen,
      isAdminPanelOpen,
      setIsAdminPanelOpen,
      isDarkMode,
      toggleDarkMode,
      showDemoFeatures,
      setShowDemoFeatures,
      sentEmails,
      activeEmailModal,
      setActiveEmailModal,
      getReferredRecordsForSpecialist,
      editingRecord,
      setEditingRecord,
      editingCaller,
      setEditingCaller,
      canEditRecord,
      canEditCaller,
      getCallerRecords,
      livePresenceSpecialist,
      liveNotification,
      dismissNotification,
      ...mutations,
    }),
    [
      callers, records, specialists, currentSpecialist, login, logout,
      selectedCaller, searchQuery, filteredCallers, filterState, activeTab,
      isNewCallerModalOpen, isNewRecordModalOpen, isExcelModalOpen,
      isExportModalOpen, isProfileModalOpen, isAdminPanelOpen,
      isDarkMode, toggleDarkMode, showDemoFeatures, setShowDemoFeatures,
      sentEmails, activeEmailModal, getReferredRecordsForSpecialist,
      editingRecord, editingCaller, canEditRecord, canEditCaller,
      getCallerRecords, livePresenceSpecialist, liveNotification,
      dismissNotification, mutations,
    ]
  );

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
};
