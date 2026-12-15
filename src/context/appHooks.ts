import { useState, useEffect, useCallback, useRef } from "react";
import { Caller, CallRecord, Specialist, SyncMessage } from "../types";
import {
  loadCallers,
  loadRecords,
  loadSpecialists,
  loadSessionSpecialistId,
  saveSessionSpecialistId,
  clearSession,
} from "../services/storage";
import { api, getStoredToken, setStoredToken } from "../services/api";

const SYNC_CHANNEL_NAME = "unaited_call_history_sync_v1";

export function useAppPreferences() {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("brave_theme_mode");
      if (saved) return saved === "dark";
      return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      if (isDarkMode) {
        document.documentElement.classList.add("dark");
        localStorage.setItem("brave_theme_mode", "dark");
      } else {
        document.documentElement.classList.remove("dark");
        localStorage.setItem("brave_theme_mode", "light");
      }
    } catch {}
  }, [isDarkMode]);

  const toggleDarkMode = useCallback(() => setIsDarkMode((prev) => !prev), []);

  const [showDemoFeatures, setShowDemoFeaturesState] = useState<boolean>(() => {
    try {
      return localStorage.getItem("brave_show_demo_features") === "true";
    } catch {
      return false;
    }
  });

  const setShowDemoFeatures = useCallback((show: boolean) => {
    setShowDemoFeaturesState(show);
    try {
      localStorage.setItem("brave_show_demo_features", show ? "true" : "false");
    } catch {}
  }, []);

  return { isDarkMode, toggleDarkMode, showDemoFeatures, setShowDemoFeatures };
}

interface UseAppSyncParams {
  currentSpecialist: Specialist | null;
  selectedCaller: Caller | null;
  setCurrentSpecialist: React.Dispatch<React.SetStateAction<Specialist | null>>;
  setCallers: React.Dispatch<React.SetStateAction<Caller[]>>;
  setRecords: React.Dispatch<React.SetStateAction<CallRecord[]>>;
  setSpecialists: React.Dispatch<React.SetStateAction<Specialist[]>>;
}

export function useAppSync({
  currentSpecialist,
  selectedCaller,
  setCurrentSpecialist,
  setCallers,
  setRecords,
  setSpecialists,
}: UseAppSyncParams) {
  const [livePresenceSpecialist, setLivePresenceSpecialist] = useState<string | null>(null);
  const [liveNotification, setLiveNotification] = useState<string | null>(null);

  const channelRef = useRef<BroadcastChannel | null>(null);
  const currentSpecialistRef = useRef(currentSpecialist);
  const selectedCallerRef = useRef(selectedCaller);

  useEffect(() => {
    currentSpecialistRef.current = currentSpecialist;
  }, [currentSpecialist]);

  useEffect(() => {
    selectedCallerRef.current = selectedCaller;
  }, [selectedCaller]);

  const broadcast = useCallback((msg: Omit<SyncMessage, "senderId" | "senderName" | "timestamp">) => {
    try {
      const me = currentSpecialistRef.current;
      if (channelRef.current && me) {
        channelRef.current.postMessage({
          ...msg,
          senderId: me.id,
          senderName: me.name,
          timestamp: Date.now(),
        });
      }
    } catch (err) {
      console.warn("BroadcastChannel error ignored:", err);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("BroadcastChannel" in window)) return;
    const bc = new BroadcastChannel(SYNC_CHANNEL_NAME);
    channelRef.current = bc;

    bc.onmessage = (event: MessageEvent<SyncMessage>) => {
      const msg = event.data;
      if (!msg || msg.senderId === currentSpecialistRef.current?.id) return;

      if (msg.type === "RECORD_ADDED") {
        setRecords(loadRecords());
        setLiveNotification((msg.senderName || "Inny dyżurujący") + " dodał/a nową poradę w systemie!");
      } else if (msg.type === "CALLER_ADDED") {
        setCallers(loadCallers());
        setLiveNotification((msg.senderName || "Inny dyżurujący") + " zarejestrował/a nowy kontakt.");
      } else if (msg.type === "BULK_IMPORT") {
        setCallers(loadCallers());
        setRecords(loadRecords());
        setLiveNotification((msg.senderName || "Inny dyżurujący") + " zaimportował/a bazę z Excela.");
      } else if (
        msg.type === "PRESENCE_PING" &&
        selectedCallerRef.current &&
        msg.payload?.callerId === selectedCallerRef.current.id
      ) {
        setLivePresenceSpecialist(msg.senderName || "Inny specjalista");
        setTimeout(() => setLivePresenceSpecialist(null), 8000);
      }
    };

    return () => {
      try {
        bc.close();
      } catch {}
      channelRef.current = null;
    };
  }, [setCallers, setRecords]);

  useEffect(() => {
    if (selectedCaller) {
      broadcast({ type: "PRESENCE_PING", payload: { callerId: selectedCaller.id } });
    }
  }, [selectedCaller, broadcast]);

  const syncData = useCallback(
    async (hasAuthToken = false) => {
      try {
        const isAuthenticated = hasAuthToken || Boolean(getStoredToken());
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
    },
    [setCallers, setRecords, setSpecialists]
  );

  useEffect(() => {
    let isMounted = true;
    async function initData() {
      try {
        const token = getStoredToken();
        const sessionId = loadSessionSpecialistId();
        let authenticated = Boolean(token && sessionId);
        if (token) {
          try {
            const me = await api.auth.me();
            if (me?.user && isMounted) {
              setCurrentSpecialist(me.user);
              saveSessionSpecialistId(me.user.id);
              authenticated = true;
            } else if (me === null) {
              setStoredToken(null);
              clearSession();
              authenticated = false;
              if (isMounted) setCurrentSpecialist(null);
            }
          } catch (err) {
            console.warn("Backend unavailable for auth check, maintaining cached session:", err);
            if (sessionId && isMounted) {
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
    initData();
    return () => {
      isMounted = false;
    };
  }, [syncData, setCurrentSpecialist]);

  const dismissNotification = useCallback(() => setLiveNotification(null), []);

  return {
    currentSpecialistRef,
    selectedCallerRef,
    broadcast,
    syncData,
    livePresenceSpecialist,
    liveNotification,
    dismissNotification,
  };
}
