import React from "react";
import { ShieldCheck, UserCheck } from "lucide-react";
import { Specialist } from "../types";
import { SpecialistAvatar } from "./SpecialistAvatar";

interface RecognizedSpecialistBadgeProps {
  specialist: Specialist | null | undefined;
  prefix?: string;
  avatarClassName?: string;
}

export const RecognizedSpecialistBadge: React.FC<RecognizedSpecialistBadgeProps> = ({
  specialist,
  prefix = "",
  avatarClassName = "w-9 h-9 rounded-full text-xs font-black shrink-0",
}) => {
  if (!specialist) return null;

  return (
    <div
      className="mt-2 flex items-center space-x-3 bg-[#E6F3F3] border border-[#296B6E]/25 rounded-xl px-3 py-2 animate-in fade-in"
      role="status"
    >
      <SpecialistAvatar
        name={specialist.name}
        avatarBg={specialist.avatarBg}
        avatarUrl={specialist.avatarUrl}
        className={avatarClassName}
      />
      <div className="min-w-0">
        <div className="text-xs font-bold text-slate-900 truncate">{specialist.name}</div>
        {specialist.isAdmin ? (
          <div className="flex items-center gap-1 text-[11px] font-bold text-amber-800">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>{prefix}Administrator</span>
          </div>
        ) : (
          <div className="flex items-center gap-1 text-[11px] font-bold text-[#1F5254]">
            <UserCheck className="w-3.5 h-3.5 shrink-0" />
            <span>
              {prefix}Dyżurujący specjalista • {specialist.title}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
