// ============================================
// RoleGate — Show children only if role matches
// ============================================

import React from 'react';
import useAuthStore from '../../store/authStore';

export default function RoleGate({ roles = [], children, fallback = null }) {
  const user = useAuthStore((s) => s.user);

  if (!user) return fallback;
  if (!roles.includes(user.role)) return fallback;

  return children;
}