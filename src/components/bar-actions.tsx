import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

/**
 * Whether the persistent bottom bar is showing. The bar lives in the root
 * layout and never unmounts; a screen that needs the whole display — a
 * workout's cards — puts it away with `useHideBar`.
 */
type Value = {
  hidden: boolean;
  setHidden: (hidden: boolean) => void;
};

const BarActionsContext = createContext<Value | null>(null);

export function BarActionsProvider({ children }: { children: ReactNode }) {
  const [hidden, setHidden] = useState(false);
  return <BarActionsContext.Provider value={{ hidden, setHidden }}>{children}</BarActionsContext.Provider>;
}

/** Whether a screen has put the bar away. */
export const useBarHidden = (): boolean => useContext(BarActionsContext)?.hidden ?? false;

/** Put the bar away for as long as this screen is up. */
export function useHideBar() {
  const ctx = useContext(BarActionsContext);
  const setHidden = ctx?.setHidden;
  useEffect(() => {
    setHidden?.(true);
    return () => setHidden?.(false);
  }, [setHidden]);
}
