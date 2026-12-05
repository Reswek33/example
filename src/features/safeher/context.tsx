import { createContext, useContext, useState, type ReactNode } from "react";
import { providers, seedReferrals, type Provider, type Referral } from "./demo-service";
import { translate, type CopyKey, type Language } from "./i18n";
import type { EmergencyReceipt } from "./emergency-service";
interface SafeHerState {
  language: Language;
  setLanguage: (l: Language) => void;
  t: (key: CopyKey) => string;
  providers: Provider[];
  setProviders: React.Dispatch<React.SetStateAction<Provider[]>>;
  referrals: Referral[];
  setReferrals: React.Dispatch<React.SetStateAction<Referral[]>>;
  organizationId: string | null;
  setOrganizationId: (id: string | null) => void;
  clearSession: () => void;
  emergencyReceipt: EmergencyReceipt | null;
  setEmergencyReceipt: (receipt: EmergencyReceipt | null) => void;
}
const SafeHerContext = createContext<SafeHerState | null>(null);
export function SafeHerProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");
  const [directory, setProviders] = useState<Provider[]>(
    providers.map((p) => ({ ...p, services: [...p.services] })),
  );
  const [referrals, setReferrals] = useState<Referral[]>(seedReferrals.map((r) => ({ ...r })));
  const [organizationId, setOrganizationId] = useState<string | null>(null);
  const [session, setSession] = useState(0);
  const [emergencyReceipt, setEmergencyReceipt] = useState<EmergencyReceipt | null>(null);
  function clearSession() {
    setReferrals([]);
    setOrganizationId(null);
    setEmergencyReceipt(null);
    setSession((v) => v + 1);
  }
  return (
    <SafeHerContext.Provider
      value={{
        language,
        setLanguage,
        t: (key) => translate(key, language),
        providers: directory,
        setProviders,
        referrals,
        setReferrals,
        organizationId,
        setOrganizationId,
        clearSession,
        emergencyReceipt,
        setEmergencyReceipt,
      }}
    >
      <div key={session}>{children}</div>
    </SafeHerContext.Provider>
  );
}
export function useSafeHer() {
  const value = useContext(SafeHerContext);
  if (!value) throw new Error("SafeHer provider is required");
  return value;
}
