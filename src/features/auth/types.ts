export type UserRole = 'ADMIN' | 'MANAGER' | 'AGENT' | 'VIEWER';

export type AuthUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  organizationId: string;
  organizationSlug: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type LoginResult = {
  token: string;
  user: AuthUser;
};

export function isAdmin(user: AuthUser | null | undefined): boolean {
  return user?.role === 'ADMIN';
}

export function isManagerOrAdmin(user: AuthUser | null | undefined): boolean {
  return user?.role === 'ADMIN' || user?.role === 'MANAGER';
}

export function canWriteMessages(user: AuthUser | null | undefined): boolean {
  return user?.role === 'ADMIN' || user?.role === 'MANAGER' || user?.role === 'AGENT';
}

export function getUserDisplayName(user: AuthUser): string {
  const name = `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim();
  return name || user.email;
}

export function getOrganizationDisplayName(organizationSlug: string): string {
  return organizationSlug === 'trizen-test' ? 'Trizen Ventures' : organizationSlug;
}

export function getUserInitials(user: AuthUser): string {
  const first = user.firstName?.trim().charAt(0) ?? user.email?.charAt(0) ?? '?';
  const last = user.lastName?.trim().charAt(0) ?? '';
  return `${first}${last}`.toUpperCase();
}
