import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from 'react';
import { boothReducer, initialState, type BoothAction, type BoothState } from './boothReducer';

interface BoothValue { state: BoothState; dispatch: Dispatch<BoothAction> }
const BoothContext = createContext<BoothValue | null>(null);

export function BoothProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(boothReducer, initialState);
  return <BoothContext.Provider value={{ state, dispatch }}>{children}</BoothContext.Provider>;
}

export function useBooth(): BoothValue {
  const ctx = useContext(BoothContext);
  if (!ctx) throw new Error('useBooth must be used inside <BoothProvider>');
  return ctx;
}
