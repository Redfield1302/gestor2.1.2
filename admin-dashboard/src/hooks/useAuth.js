import { useAuthStore } from '../store/authStore';

export const useAuth = () => {
  const { isAuthenticated, user, login, logout, setUser } = useAuthStore();

  return {
    isAuthenticated,
    user,
    login,
    logout,
    setUser,
  };
};
