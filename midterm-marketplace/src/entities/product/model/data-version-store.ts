import { create } from 'zustand'

interface DataVersionState {
  dataVersion: number
  bump: () => void
}

/**
 * Bumped after "Reset demo data". The layout uses it as the key of <main>,
 * so the current page remounts and its effects fetch the fresh data.
 */
export const useDataVersionStore = create<DataVersionState>()((set) => ({
  dataVersion: 0,
  bump: () => set((state) => ({ dataVersion: state.dataVersion + 1 })),
}))
