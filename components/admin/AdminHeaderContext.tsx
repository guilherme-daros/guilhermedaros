"use client";

import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface AdminHeaderData {
  title: ReactNode;
  actions: ReactNode;
}

interface AdminHeaderContextType {
  headerData: AdminHeaderData;
  setHeaderData: React.Dispatch<React.SetStateAction<AdminHeaderData>>;
  isRealProvider?: boolean;
}

const AdminHeaderContext = createContext<AdminHeaderContextType | undefined>(
  undefined
);

const NOOP_SET_HEADER_DATA: React.Dispatch<
  React.SetStateAction<AdminHeaderData>
> = () => {};

export function AdminHeaderProvider({ children }: { children: ReactNode }) {
  const [headerData, setHeaderData] = useState<AdminHeaderData>({
    title: "Dashboard",
    actions: null,
  });

  const value = useMemo(
    () => ({ headerData, setHeaderData, isRealProvider: true }),
    [headerData]
  );

  return (
    <AdminHeaderContext.Provider value={value}>
      {children}
    </AdminHeaderContext.Provider>
  );
}

export function useAdminHeader() {
  const context = useContext(AdminHeaderContext);
  if (!context) {
    return {
      headerData: {
        title: "Dashboard",
        actions: null,
      },
      setHeaderData: NOOP_SET_HEADER_DATA,
      isRealProvider: false,
    };
  }
  return context;
}
