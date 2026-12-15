import { useCallback } from "react";
import { Caller, CallRecord, Specialist, Attachment, RecordEditLog } from "../types";
import { saveCallers, saveRecords, saveSpecialists, resetToSampleData, clearDemoData } from "../services/storage";
import { api } from "../services/api";
import { randomIdSuffix } from "../utils/random";
import { computeRecordChanges } from "../utils/auditLogger";

export const isReferredToSpecialist = (
  rec: CallRecord,
  specialistId: string,
  specialistsList: Specialist[]
): boolean => {
  if (rec.referredSpecialistId === specialistId) return true;
  if (!rec.referredSpecialistId && rec.referredTo) {
    const spec = specialistsList.find((s) => s.id === specialistId);
    const specLastName = spec ? spec.name.split(" ").pop()?.toLowerCase() : null;
    if (specLastName) return rec.referredTo.toLowerCase().includes(specLastName);
  }
  return false;
};

interface UseAppMutationsParams {
  callers: Caller[];
  records: CallRecord[];
  specialists: Specialist[];
  currentSpecialist: Specialist | null;
  selectedCaller: Caller | null;
  currentSpecialistRef: React.MutableRefObject<Specialist | null>;
  selectedCallerRef: React.MutableRefObject<Caller | null>;
  setCallers: React.Dispatch<React.SetStateAction<Caller[]>>;
  setRecords: React.Dispatch<React.SetStateAction<CallRecord[]>>;
  setSpecialists: React.Dispatch<React.SetStateAction<Specialist[]>>;
  setCurrentSpecialist: React.Dispatch<React.SetStateAction<Specialist | null>>;
  setSelectedCaller: React.Dispatch<React.SetStateAction<Caller | null>>;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  broadcast: (msg: any) => void;
}

export function useAppMutations(p: UseAppMutationsParams) {
  const {
    callers, records, specialists, currentSpecialist, selectedCaller,
    currentSpecialistRef, selectedCallerRef,
    setCallers, setRecords, setSpecialists, setCurrentSpecialist,
    setSelectedCaller, setSearchQuery, broadcast,
  } = p;

  const markReferralStatus = useCallback(
    (recordId: string, status: "OCZEKUJĄCA" | "PRZYJĘTA" | "ZAKOŃCZONA") => {
      setRecords((prev) => {
        const next = prev.map((r) => {
          if (r.id !== recordId) return r;
          const updated = { ...r, referredStatus: status };
          api.records.update(updated).catch((err) => console.warn("Failed to persist referral status to backend:", err));
          return updated;
        });
        saveRecords(next);
        return next;
      });
    },
    [setRecords]
  );

  const updateRecord = useCallback(
    (updated: CallRecord) => {
      const now = new Date().toISOString();
      const existing = records.find((r) => r.id === updated.id);
      let editLogs = existing?.editLogs ? [...existing.editLogs] : [];
      let changeLog: RecordEditLog | undefined;
      if (existing) {
        changeLog = computeRecordChanges(existing, updated, currentSpecialist) || undefined;
        if (changeLog) editLogs = [changeLog, ...editLogs];
      }
      const updatedRecord = { ...updated, updatedAt: now, editLogs };
      const nextRecords = records.map((r) => (r.id === updated.id ? updatedRecord : r));
      setRecords(nextRecords);
      saveRecords(nextRecords);
      api.records.update(updatedRecord, changeLog).catch((err) => console.warn("Failed to persist record update:", err));
      broadcast({ type: "RECORD_UPDATED", payload: { recordId: updated.id, callerId: updated.callerId } });
    },
    [records, currentSpecialist, broadcast, setRecords]
  );

  const deleteRecord = useCallback(
    (recordId: string) => {
      const nextRecords = records.filter((r) => r.id !== recordId);
      setRecords(nextRecords);
      saveRecords(nextRecords);
      api.records.delete(recordId).catch((err) => console.warn("Failed to persist record deletion:", err));
    },
    [records, setRecords]
  );

  const deleteCaller = useCallback(
    (callerId: string) => {
      const nextCallers = callers.filter((c) => c.id !== callerId);
      const nextRecords = records.filter((r) => r.callerId !== callerId);
      setCallers(nextCallers);
      saveCallers(nextCallers);
      setRecords(nextRecords);
      saveRecords(nextRecords);
      if (selectedCallerRef.current?.id === callerId) setSelectedCaller(null);
      api.callers.delete(callerId).catch((err) => console.warn("Failed to persist caller deletion:", err));
    },
    [callers, records, selectedCallerRef, setCallers, setRecords, setSelectedCaller]
  );

  const addCallerAttachment = useCallback(
    (callerId: string, attachment: Attachment) => {
      const now = new Date().toISOString();
      setCallers((prev) => {
        const next = prev.map((c) => {
          if (c.id !== callerId) return c;
          const updated = { ...c, attachments: c.attachments ? [...c.attachments, attachment] : [attachment], updatedAt: now };
          api.callers.update(updated).catch(() => {});
          return updated;
        });
        saveCallers(next);
        return next;
      });
      if (selectedCallerRef.current?.id === callerId) {
        setSelectedCaller((prev) =>
          prev ? { ...prev, attachments: prev.attachments ? [...prev.attachments, attachment] : [attachment], updatedAt: now } : prev
        );
      }
    },
    [selectedCallerRef, setCallers, setSelectedCaller]
  );

  const removeCallerAttachment = useCallback(
    (callerId: string, attachmentId: string) => {
      const now = new Date().toISOString();
      setCallers((prev) => {
        const next = prev.map((c) => {
          if (c.id !== callerId || !c.attachments) return c;
          const updated = { ...c, attachments: c.attachments.filter((a) => a.id !== attachmentId), updatedAt: now };
          api.callers.update(updated).catch(() => {});
          return updated;
        });
        saveCallers(next);
        return next;
      });
      if (selectedCallerRef.current?.id === callerId) {
        setSelectedCaller((prev) =>
          prev?.attachments ? { ...prev, attachments: prev.attachments.filter((a) => a.id !== attachmentId), updatedAt: now } : prev
        );
      }
    },
    [selectedCallerRef, setCallers, setSelectedCaller]
  );

  const addRecordAttachment = useCallback(
    (recordId: string, attachment: Attachment) => {
      setRecords((prev) => {
        const next = prev.map((r) => {
          if (r.id !== recordId) return r;
          const updated = { ...r, attachments: r.attachments ? [...r.attachments, attachment] : [attachment] };
          api.records.update(updated).catch(() => {});
          return updated;
        });
        saveRecords(next);
        return next;
      });
    },
    [setRecords]
  );

  const removeRecordAttachment = useCallback(
    (recordId: string, attachmentId: string) => {
      setRecords((prev) => {
        const next = prev.map((r) => {
          if (r.id !== recordId || !r.attachments) return r;
          const updated = { ...r, attachments: r.attachments.filter((a) => a.id !== attachmentId) };
          api.records.update(updated).catch(() => {});
          return updated;
        });
        saveRecords(next);
        return next;
      });
    },
    [setRecords]
  );

  const addNewCaller = useCallback(
    (data: Omit<Caller, "id" | "createdAt" | "updatedAt">): Caller => {
      const now = new Date().toISOString();
      const newCaller: Caller = { ...data, id: "caller-" + Date.now() + "-" + randomIdSuffix(4), createdAt: now, updatedAt: now };
      const updated = [newCaller, ...callers];
      setCallers(updated);
      saveCallers(updated);
      api.callers.create(newCaller).catch((err) => console.warn("Failed to persist new caller:", err));
      broadcast({ type: "CALLER_ADDED", payload: { callerId: newCaller.id } });
      return newCaller;
    },
    [callers, broadcast, setCallers]
  );

  const addNewRecord = useCallback(
    (data: Omit<CallRecord, "id" | "createdAt">): CallRecord => {
      const now = new Date().toISOString();
      const newRec: CallRecord = { ...data, id: "rec-" + Date.now() + "-" + randomIdSuffix(4), createdAt: now };
      if (data.referredSpecialistId && !data.referredStatus) newRec.referredStatus = "OCZEKUJĄCA";

      const updatedRecords = [
        newRec,
        ...records.map((r) => {
          if (
            r.callerId === data.callerId &&
            (r.referredStatus === "OCZEKUJĄCA" || !r.referredStatus) &&
            isReferredToSpecialist(r, data.specialistId, specialists)
          ) {
            const resolved = { ...r, referredStatus: "ZAKOŃCZONA" as const };
            api.records.update(resolved).catch(() => {});
            return resolved;
          }
          return r;
        }),
      ];
      setRecords(updatedRecords);
      saveRecords(updatedRecords);
      setCallers((prev) => {
        const next = prev.map((c) => (c.id === data.callerId ? { ...c, updatedAt: now } : c));
        saveCallers(next);
        return next;
      });
      api.records.create(newRec).catch((err) => console.warn("Failed to persist new record:", err));
      broadcast({ type: "RECORD_ADDED", payload: { recordId: newRec.id, callerId: data.callerId } });
      return newRec;
    },
    [records, specialists, broadcast, setRecords, setCallers]
  );

  const updateCaller = useCallback(
    (caller: Caller) => {
      const updatedCaller = { ...caller, updatedAt: new Date().toISOString() };
      const updated = callers.map((c) => (c.id === caller.id ? updatedCaller : c));
      setCallers(updated);
      saveCallers(updated);
      if (selectedCaller?.id === caller.id) setSelectedCaller(updatedCaller);
      api.callers.update(updatedCaller).catch((err) => console.warn("Failed to persist updated caller:", err));
    },
    [callers, selectedCaller, setCallers, setSelectedCaller]
  );

  const applyBulkImport = useCallback(
    (newCallers: Caller[], newRecords: CallRecord[]) => {
      setCallers(newCallers);
      saveCallers(newCallers);
      const combinedRecords = [...newRecords, ...records];
      setRecords(combinedRecords);
      saveRecords(combinedRecords);
      broadcast({ type: "BULK_IMPORT" });
    },
    [records, broadcast, setCallers, setRecords]
  );

  const addSpecialist = useCallback(
    (data: Omit<Specialist, "id"> | Specialist) => {
      const newSpec: Specialist = { ...data, id: "id" in data && data.id ? data.id : "spec-" + Date.now() };
      setSpecialists((prev) => {
        const next = [...prev.filter((s) => s.id !== newSpec.id), newSpec];
        saveSpecialists(next);
        return next;
      });
      if (!("id" in data && data.id)) api.admin.createSpecialist(newSpec).catch(() => {});
      broadcast({ type: "SPECIALISTS_UPDATED", payload: { specialist: newSpec } });
      return newSpec;
    },
    [broadcast, setSpecialists]
  );

  const updateSpecialist = useCallback(
    (updated: Specialist) => {
      setSpecialists((prev) => {
        const next = prev.map((s) => (s.id === updated.id ? updated : s));
        saveSpecialists(next);
        return next;
      });
      if (currentSpecialistRef.current?.id === updated.id) setCurrentSpecialist(updated);
      api.admin.updateSpecialist(updated.id, updated).catch(() => {});
      broadcast({ type: "SPECIALISTS_UPDATED", payload: { specialist: updated } });
    },
    [broadcast, currentSpecialistRef, setSpecialists, setCurrentSpecialist]
  );

  const deleteSpecialist = useCallback(
    (specialistId: string) => {
      setSpecialists((prev) => {
        const next = prev.filter((s) => s.id !== specialistId);
        saveSpecialists(next);
        return next;
      });
      api.admin.deleteSpecialist(specialistId).catch(() => {});
      broadcast({ type: "SPECIALISTS_UPDATED", payload: { deletedId: specialistId } });
    },
    [broadcast, setSpecialists]
  );

  const mergeCallers = useCallback(
    (sourceCallerId: string, targetCallerId: string, customMergedData?: Partial<Caller>) => {
      const source = callers.find((c) => c.id === sourceCallerId);
      const target = callers.find((c) => c.id === targetCallerId);
      if (!source || !target) return;
      const now = new Date().toISOString();
      const combinedAttachments = [
        ...(target.attachments || []),
        ...(source.attachments || []).filter(
          (sa) => !(target.attachments || []).some((ta) => ta.id === sa.id || ta.name === sa.name)
        ),
      ];
      const mergedTarget: Caller = {
        ...target,
        ...customMergedData,
        tags: Array.from(new Set([...(target.tags || []), ...(source.tags || [])])),
        beneficiaryTypes: Array.from(new Set([...(target.beneficiaryTypes || []), ...(source.beneficiaryTypes || [])])),
        attachments: combinedAttachments,
        updatedAt: now,
      };
      const nextCallers = callers.map((c) => (c.id === targetCallerId ? mergedTarget : c)).filter((c) => c.id !== sourceCallerId);
      setCallers(nextCallers);
      saveCallers(nextCallers);
      const nextRecords = records.map((r) => (r.callerId === sourceCallerId ? { ...r, callerId: targetCallerId, updatedAt: now } : r));
      setRecords(nextRecords);
      saveRecords(nextRecords);
      if (selectedCallerRef.current?.id === sourceCallerId || selectedCallerRef.current?.id === targetCallerId) {
        setSelectedCaller(mergedTarget);
      }
      api.admin.mergeCallers(sourceCallerId, targetCallerId, customMergedData).catch(() => {});
      broadcast({ type: "CALLER_MERGED", payload: { sourceCallerId, targetCallerId, mergedTarget } });
    },
    [callers, records, broadcast, selectedCallerRef, setCallers, setRecords, setSelectedCaller]
  );

  const resetDatabase = useCallback(() => {
    const res = resetToSampleData();
    setCallers(res.callers);
    setRecords(res.records);
    setSelectedCaller(null);
    setSearchQuery("");
    api.admin.resetDb().catch(() => {});
  }, [setCallers, setRecords, setSelectedCaller, setSearchQuery]);

  const clearDatabase = useCallback(
    (keepSpecialists = false) => {
      const res = clearDemoData(keepSpecialists);
      setCallers(res.callers);
      setRecords(res.records);
      setSpecialists(res.specialists);
      setSelectedCaller(null);
      setSearchQuery("");
      api.admin.clearDb(keepSpecialists).catch(() => {});
    },
    [setCallers, setRecords, setSpecialists, setSelectedCaller, setSearchQuery]
  );

  return {
    markReferralStatus,
    updateRecord,
    deleteRecord,
    deleteCaller,
    addCallerAttachment,
    removeCallerAttachment,
    addRecordAttachment,
    removeRecordAttachment,
    addNewCaller,
    addNewRecord,
    updateCaller,
    applyBulkImport,
    addSpecialist,
    updateSpecialist,
    deleteSpecialist,
    mergeCallers,
    resetDatabase,
    clearDatabase,
  };
}
