import React, { useState, useMemo } from "react";
import { useApp, useCurrentSpecialist } from "../../context/AppContext";
import { AdminOverviewTab } from "./tabs/AdminOverviewTab";
import { AdminReportsTab } from "./tabs/AdminReportsTab";
import { AdminSpecialistsTab } from "./tabs/AdminSpecialistsTab";
import { AdminHandoffTab } from "./tabs/AdminHandoffTab";
import { AdminMergeTab } from "./tabs/AdminMergeTab";
import { AdminImportTab } from "./tabs/AdminImportTab";
import { AdminAuditLogsTab } from "./tabs/AdminAuditLogsTab";
import { AdminDatabaseTab } from "./tabs/AdminDatabaseTab";
import {
  ShieldCheck,
  LayoutDashboard,
  BarChart3,
  Users,
  Inbox,
  GitMerge,
  FileSpreadsheet,
  Activity,
  Database,
  ArrowLeft,
  ChevronRight,
} from "lucide-react";
import { Link } from "react-router-dom";

type AdminTab = "overview" | "reports" | "specialists" | "handoff" | "merge" | "import" | "audit" | "database";

interface AdminTabItem {
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  iconClass?: string;
}

const ADMIN_TABS: AdminTabItem[] = [
  { id: "overview", label: "Pulpit główny", icon: LayoutDashboard },
  { id: "reports", label: "Raporty PFRON i analityka", icon: BarChart3, iconClass: "text-indigo-500" },
  { id: "specialists", label: "Specjaliści i role", icon: Users },
  { id: "handoff", label: "Przekazane konsultacje", icon: Inbox, iconClass: "text-amber-500" },
  { id: "merge", label: "Scalanie duplikatów", icon: GitMerge },
  { id: "import", label: "Import z pliku Excel", icon: FileSpreadsheet, iconClass: "text-emerald-500" },
  { id: "audit", label: "Dziennik zmian", icon: Activity },
  { id: "database", label: "Baza danych i silnik", icon: Database },
];

function renderAdminTabContent(activeTab: AdminTab, onSelectTab: (tab: AdminTab) => void): React.ReactNode {
  switch (activeTab) {
    case "overview":
      return <AdminOverviewTab onSelectTab={(tab) => onSelectTab(tab as AdminTab)} />;
    case "reports":
      return <AdminReportsTab />;
    case "specialists":
      return <AdminSpecialistsTab />;
    case "handoff":
      return <AdminHandoffTab />;
    case "merge":
      return <AdminMergeTab />;
    case "import":
      return <AdminImportTab />;
    case "audit":
      return <AdminAuditLogsTab />;
    case "database":
      return <AdminDatabaseTab />;
  }
}

export const AdminDashboard: React.FC = () => {
  const { records } = useApp();
  const currentSpecialist = useCurrentSpecialist();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  const pendingHandoffsCount = useMemo(() => {
    return records.filter(
      (r) =>
        Boolean(r.referredTo || r.referredSpecialistId) &&
        (r.referredStatus || "OCZEKUJĄCA") === "OCZEKUJĄCA"
    ).length;
  }, [records]);

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Top Banner / Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-[#383431]">
        <div className="flex items-center space-x-2 text-xs">
          <Link
            to="/search"
            className="text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 font-semibold transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Baza porad</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-rose-500" />
            <span>Panel administratora</span>
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-2.5 py-1 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 rounded-full text-[10px] font-black border border-rose-200 dark:border-rose-800">
            Administrator: {currentSpecialist.name}
          </span>
        </div>
      </div>

      {/* Main Admin Layout: Sidebar Tabs + Content Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Navigation Sidebar */}
        <aside className="lg:col-span-3 space-y-2">
          <div className="bg-white dark:bg-[#1E1C1A] border border-slate-200 dark:border-[#383431] rounded-3xl p-3 shadow-xs space-y-1">
            {ADMIN_TABS.map(({ id, label, icon: Icon, iconClass }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`w-full flex items-center space-x-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === id
                    ? "bg-[#FFB200] text-[#2D2A28] shadow-xs"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#282522] hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${iconClass ?? ""}`} />
                {id === "handoff" ? (
                  <div className="flex items-center justify-between flex-1">
                    <span>{label}</span>
                    {pendingHandoffsCount > 0 && (
                      <span className="text-[10px] bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-[#FFDF06] font-black px-2 py-0.2 rounded-full border border-amber-300 dark:border-amber-700/80">
                        {pendingHandoffsCount}
                      </span>
                    )}
                  </div>
                ) : (
                  <span>{label}</span>
                )}
              </button>
            ))}
          </div>
        </aside>

        {/* Tab Content Body */}
        <div className="lg:col-span-9">{renderAdminTabContent(activeTab, setActiveTab)}</div>
      </div>
    </div>
  );
};
