'use client';

import React, { createContext, useContext } from 'react';
import { PublicPassportData } from '@/types';

export interface PassportContextType {
  passport: PublicPassportData | null;
  loading: boolean;
  username: string;
}

export const PassportContext = createContext<PassportContextType>({
  passport: null,
  loading: true,
  username: '',
});

export const usePassport = () => useContext(PassportContext);

export function PassportProvider({
  value,
  children,
}: {
  value: PassportContextType;
  children: React.ReactNode;
}) {
  return <PassportContext.Provider value={value}>{children}</PassportContext.Provider>;
}
