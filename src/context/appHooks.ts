import { useState, useEffect, useCallback, useRef } from "react";
import { Caller, CallRecord, Specialist, SyncMessage } from "../types";
import { loadCallers, loadRecords } from "../services/storage";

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
  setCallers: React.Dispatch<React.SetStateAction<Caller[]>>;
  setRecords: React.Dispatch<React.SetStateAction<CallRecord[]>>;
}

export function useAppSync({
  currentSpecialist,
  selectedCaller,
  setCallers,
  setRecords,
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

  const dismissNotification = useCallback(() => setLiveNotification(null), []);

  return {
    currentSpecialistRef,
    selectedCallerRef,
    broadcast,
    livePresenceSpecialist,
    liveNotification,
    dismissNotification,
  };
}
