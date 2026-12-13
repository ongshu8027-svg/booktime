import { create } from 'zustand';
import { fetchMe } from '../api/authApi';

export const useAuthStore = create((set) => ({
  user: null,       // { memberId, nickname, role } 또는 null
  checked: false,   // 앱 시작 시 /me 확인이 끝났는지

  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),

  // 앱 시작할 때 한 번: 서버에 "나 로그인돼 있어?" 물어보기
  init: async () => {
    try {
      const me = await fetchMe();
      set({ user: me, checked: true });
    } catch {
      set({ user: null, checked: true });
    }
  },
}));