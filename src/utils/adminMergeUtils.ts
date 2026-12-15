import React from "react";
import { Caller } from "../types";

export interface ConfirmModalConfig {
  isOpen: boolean;
  title: string;
  description: React.ReactNode;
  confirmText?: string;
  variant?: "danger" | "warning" | "primary";
  onConfirm: () => void;
}

export interface DuplicatePair {
  c1: Caller;
  c2: Caller;
  reason: string;
}

export function findPotentialDuplicates(callers: Caller[]): DuplicatePair[] {
  const pairs: DuplicatePair[] = [];
  for (let i = 0; i < callers.length; i++) {
    for (let j = i + 1; j < callers.length; j++) {
      const c1 = callers[i];
      const c2 = callers[j];
      const sameLastName =
        c1.lastName &&
        c2.lastName &&
        c1.lastName.toLowerCase().trim() === c2.lastName.toLowerCase().trim();
      const samePhone =
        c1.phoneNumber &&
        c2.phoneNumber &&
        c1.phoneNumber.replace(/\s+/g, "") === c2.phoneNumber.replace(/\s+/g, "");

      if (samePhone && sameLastName) {
        pairs.push({ c1, c2, reason: "Identyczny numer telefonu oraz nazwisko" });
      } else if (samePhone) {
        pairs.push({ c1, c2, reason: "Identyczny numer telefonu" });
      } else if (
        sameLastName &&
        c1.firstName &&
        c2.firstName &&
        c1.firstName.toLowerCase().trim() === c2.firstName.toLowerCase().trim()
      ) {
        pairs.push({ c1, c2, reason: "Identyczne imię i nazwisko" });
      }
    }
  }
  return pairs;
}
