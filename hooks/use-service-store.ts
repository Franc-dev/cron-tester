import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ServiceData } from '@/lib/store';

interface ServiceStore {
  services: ServiceData[];
  isLoading: boolean;
  lastRefreshed: string | null;
  setServices: (services: ServiceData[]) => void;
  fetchServices: () => Promise<void>;
  triggerService: (id: string) => Promise<void>;
}

export const useServiceStore = create<ServiceStore>()(
  persist(
    (set, get) => ({
      services: [],
      isLoading: true,
      lastRefreshed: null,

      setServices: (services) => set({ services, isLoading: false, lastRefreshed: new Date().toISOString() }),

      fetchServices: async () => {
        try {
          const res = await fetch('/api/services');
          const data = await res.json();
          set({ services: data, isLoading: false, lastRefreshed: new Date().toISOString() });
        } catch (error) {
          console.error("Failed to fetch services", error);
          set({ isLoading: false });
        }
      },

      triggerService: async (id: string) => {
        // Optimistic update
        set((state) => ({
          services: state.services.map((s) =>
            s.id === id ? { ...s, status: 'running' } : s
          ),
        }));

        try {
          await fetch(`/api/services/${id}`);
          // Re-fetch to get the final result (success/error)
          await get().fetchServices();
        } catch (error) {
          console.error("Failed to trigger service", error);
          // Revert optimistic update on error (or just let the next fetch fix it)
          await get().fetchServices();
        }
      },
    }),
    {
      name: 'service-storage', // unique name for localStorage key
    }
  )
);
