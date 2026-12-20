"use client";

import { useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import {
  createContext,
  type ReactNode,
  useContext,
  useMemo,
  useState,
} from "react";

interface Zone1ContextValue {
  /** True on Beranda (`/`) when motion is enabled so the navbar overlays Zone 1 without layout shift. */
  isCinematicHome: boolean;
  /** True while the Zone 1 `#campus-flight` section still intersects below the 72px header edge. */
  inZone1: boolean;
  setZone1Intersecting: (intersecting: boolean) => void;
}

const Zone1Context = createContext<Zone1ContextValue>({
  isCinematicHome: false,
  inZone1: false,
  setZone1Intersecting: () => {},
});

export function Zone1Provider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [zone1Intersecting, setZone1Intersecting] = useState(true);

  const isCinematicHome = pathname === "/" && !prefersReducedMotion;
  const inZone1 = isCinematicHome && zone1Intersecting;

  const value = useMemo(
    () => ({
      isCinematicHome,
      inZone1,
      setZone1Intersecting,
    }),
    [isCinematicHome, inZone1],
  );

  return (
    <Zone1Context.Provider value={value}>{children}</Zone1Context.Provider>
  );
}

export function useZone1() {
  return useContext(Zone1Context);
}
