"use client";

import { createContext, useContext } from "react";
import type { Organization } from "@/types/organization";

export interface OrgContextValue {
  orgId: string;
  org: Organization | undefined;
  reloadOrg: () => void;
}

export const OrgContext = createContext<OrgContextValue | null>(null);

export function useOrg(): OrgContextValue {
  const ctx = useContext(OrgContext);
  if (!ctx) throw new Error("useOrg must be used inside the organization layout");
  return ctx;
}
