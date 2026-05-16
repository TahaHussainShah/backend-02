import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Admin {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AdminStore {
  admin: Admin | null;
  token: string | null;
  setAuth: (admin: Admin, token: string) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAdminStore = create<AdminStore>()(
  persist(
    (set, get) => ({
      admin: null,
      token: null,

      setAuth: (admin, token) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('bb_admin_token', token);
        }
        set({ admin, token });
      },

      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('bb_admin_token');
        }
        set({ admin: null, token: null });
      },

      isAuthenticated: () => !!get().token,
    }),
    {
      name: 'bb-admin',
      storage: typeof window !== 'undefined' ? localStorage : undefined as any,
    }
  )
);
