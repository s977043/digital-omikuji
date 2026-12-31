import { useTranslation } from "react-i18next";
import { useHydrated } from "./useHydrated";

// The router may hydrate a screen after the root has switched to the device locale.
// Match the Japanese static HTML until this particular screen has hydrated.
export function useHydratedTranslation() {
  const hydrated = useHydrated();
  return useTranslation(undefined, hydrated ? {} : { lng: "ja" });
}
