import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const useAuthStore = create((set) => ({
  // ========== STATE ==========
  user: null,
  familyId: null,
  isLoading: false,
  isAuthenticated: false,
  authMethod: null, // 'email', 'phone', 'google', 'apple'

  // ========== ACTIONS ==========
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setFamilyId: (familyId) => set({ familyId }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setAuthMethod: (authMethod) => set({ authMethod }),
  
  // Logout
  clearAuth: () => set({
    user: null,
    familyId: null,
    isAuthenticated: false,
    authMethod: null,
  }),

  // Hydrate from AsyncStorage
  hydrateAuth: async () => {
    try {
      const user = await AsyncStorage.getItem('user');
      const familyId = await AsyncStorage.getItem('familyId');
      
      if (user && familyId) {
        set({
          user: JSON.parse(user),
          familyId: JSON.parse(familyId),
          isAuthenticated: true,
        });
      }
    } catch (error) {
      console.error('Hydrate error:', error);
    }
  },
}));

export default useAuthStore;
