import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

/**
 * User Store con persistencia en sessionStorage. 
 * Guarda el apiToken, la información del usuario 
 * y los torneos asociados al usuario.
 * @typedef {Object} tournamentStore
 * @property {Tournament|null} tournament - El torneo seleccionado.
 */
export const tournamentStore = create(
  persist(
    (set) => ({
      tournament: null,
      phases: [],
      sets: [],
      pendingChanges: [], // [{ setId, action: 'report'|'start', data: {} }]
      setTournament: (tournament) => set({ tournament: tournament }),
      setPhases: (phases) => set({ phases: phases }),
      setSets: (sets) => set({ sets: sets }),
      
      updateLocalSet: (setId, update) => set((state) => ({
        sets: state.sets.map(s => s.id === setId ? { ...s, ...update } : s)
      })),

      addPendingChange: (change) => set((state) => ({
        pendingChanges: [...state.pendingChanges.filter(c => c.setId !== change.setId), change]
      })),

      clearPendingChanges: () => set({ pendingChanges: [] }),

      cerrarSesion: () => set({ tournament: null, phases: [], sets: [], pendingChanges: [] }), // Limpia todo al salir
    }),
    {
      name: 'tournament-storage',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);