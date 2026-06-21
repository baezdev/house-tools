import { createContext, useContext, useState } from "react";

type Action = "addItem" | null;

const PendingActionContext = createContext<{
  action: Action;
  setAction: (a: Action) => void;
}>({ action: null, setAction: () => {} });

export function PendingActionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [action, setAction] = useState<Action>(null);
  return (
    <PendingActionContext.Provider value={{ action, setAction }}>
      {children}
    </PendingActionContext.Provider>
  );
}

export function usePendingAction() {
  return useContext(PendingActionContext);
}
