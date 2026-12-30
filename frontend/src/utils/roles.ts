import { UserRole } from '../types';

export function getDashboardPathForRole(role?: UserRole | string | null): string {
  switch ((role || '').toUpperCase()) {
    case 'CONSULTANT':
      return '/consultant';
    case 'DERMATOLOGIST':
      return '/dermatologist';
    case 'ADMIN':
      return '/admin';
    default:
      return '/dashboard';
  }
}

export function getRoleLabel(role?: UserRole | string | null): string {
  switch ((role || '').toUpperCase()) {
    case 'CONSULTANT':
      return 'Consultant';
    case 'DERMATOLOGIST':
      return 'Dermatologist';
    case 'ADMIN':
      return 'Admin';
    default:
      return 'User';
  }
}

export function getRoleBadgeClasses(role?: UserRole | string | null): string {
  switch ((role || '').toUpperCase()) {
    case 'CONSULTANT':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'DERMATOLOGIST':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'ADMIN':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    default:
      return 'bg-sage-50 text-sage-700 border-sage-200';
  }
}
