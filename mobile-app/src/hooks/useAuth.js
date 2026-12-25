// ============================================
// useAuth — Role-based Auth Helper
// ============================================

import useAuthStore from '../store/authStore';

export const useAuth = () => {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return {
    user,
    isAuthenticated,
    isUser: user?.role === 'USER',
    isGirl: user?.role === 'GIRL',
    isAdmin: user?.role === 'ADMIN',
    isGirlPending: user?.girlRequestStatus === 'PENDING',
    isGirlApproved: user?.role === 'GIRL',
  };
};

export default useAuth;