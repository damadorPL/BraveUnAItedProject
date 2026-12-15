import React, { useState, useMemo } from "react";
import { useApp, useCurrentSpecialist } from "../context/AppContext";
import { ConfirmModal } from "./ConfirmModal";
import { ShieldCheck, Users, GitMerge, X } from "lucide-react";
import { AdminMergeContactsTab } from "./AdminMergeContactsTab";
import { ConfirmModalConfig, findPotentialDuplicates } from "../utils/adminMergeUtils";
import { AdminSpecialistsTab } from "./AdminSpecialistsTab";

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({ isOpen, onClose }) => {
  const { specialists, callers } = useApp();
  const currentSpecialist = useCurrentSpecialist();

  const [activeTab, setActiveTab] = useState<"MERGE_CONTACTS" | "MANAGE_SPECIALISTS">("MERGE_CONTACTS");
  const [confirmModal, setConfirmModal] = useState<ConfirmModalConfig | null>(null);

  const potentialDuplicates = useMemo(() => findPotentialDuplicates(callers), [callers]);

  const handleRequestConfirm = (config: ConfirmModalConfig) => {
    setConfirmModal({
      ...config,
      onConfirm: () => {
        setConfirmModal(null);
        config.onConfirm();
      },
    });
  };

  if (!isOpen || !currentSpecialist.isAdmin) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150">
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#1E1C1A] rounded-3xl shadow-2xl border border-slate-200 dark:border-[#383431] w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col my-6"
      >
        <div className="bg-[#2D2A28] px-6 py-4 flex items-center justify-between text-white border-b border-[#3E3A37] shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FFB200] text-[#2D2A28] flex items-center justify-center font-black shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base font-black tracking-tight text-white">Panel administratora</h2>
                <span className="text-[10px] bg-amber-400/20 text-amber-300 border border-amber-400/40 px-2 py-0.5 rounded-full font-bold">
                  Dostęp uprzywilejowany
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Łączenie zdublowanych kartotek kontaktów oraz zarządzanie kontami dyżurujących konsultantów
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij panel administratora"
            className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-[#3E3A37] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-slate-100 dark:bg-[#161514] px-6 pt-3 border-b border-slate-200 dark:border-[#2C2927] flex items-center space-x-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("MERGE_CONTACTS")}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all cursor-pointer border-t border-x ${
              activeTab === "MERGE_CONTACTS"
                ? "bg-white dark:bg-[#1E1C1A] text-[#2D2A28] dark:text-[#FFB200] border-slate-200 dark:border-[#383431] -mb-px shadow-xs"
                : "bg-transparent text-slate-700 dark:text-slate-300 border-transparent hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <GitMerge className="w-4 h-4 text-[#296B6E] dark:text-[#FFB200]" />
            <span>Łączenie kartotek kontaktów (Merge)</span>
            {potentialDuplicates.length > 0 && (
              <span className="bg-amber-100 dark:bg-amber-950/60 text-amber-950 dark:text-amber-300 text-[10px] px-2 py-0.5 rounded-full font-extrabold border border-amber-300 dark:border-amber-700/50">
                {potentialDuplicates.length} duplikaty
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("MANAGE_SPECIALISTS")}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all cursor-pointer border-t border-x ${
              activeTab === "MANAGE_SPECIALISTS"
                ? "bg-white dark:bg-[#1E1C1A] text-[#2D2A28] dark:text-[#FFB200] border-slate-200 dark:border-[#383431] -mb-px shadow-xs"
                : "bg-transparent text-slate-700 dark:text-slate-300 border-transparent hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Users className="w-4 h-4 text-amber-600 dark:text-[#FFB200]" />
            <span>Dyżurujący konsultanci ({specialists.length})</span>
          </button>
        </div>

        {activeTab === "MERGE_CONTACTS" ? (
          <AdminMergeContactsTab
            potentialDuplicates={potentialDuplicates}
            onRequestConfirm={handleRequestConfirm}
          />
        ) : (
          <AdminSpecialistsTab onRequestConfirm={handleRequestConfirm} />
        )}
      </div>

      {confirmModal && (
        <ConfirmModal
          isOpen={confirmModal.isOpen}
          title={confirmModal.title}
          description={confirmModal.description}
          variant={confirmModal.variant}
          confirmText={confirmModal.confirmText}
          onConfirm={confirmModal.onConfirm}
          onClose={() => setConfirmModal(null)}
        />
      )}
    </div>
  );
};
