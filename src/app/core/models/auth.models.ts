export type UserRole = 'customer' | 'seller' | 'admin' | 'superadmin';

export interface UserProfileDTO {
  id: string;
  userName: string;
  primaryEmail: string;
  firstName: string;
  lastName: string;
  organizationId: string;
  role: string;
  alternateEmailIds?: string[];
  lastLogin?: string;
  access_token?: string;
  refresh_token?: string;
  token_type?: string;
  status?: 'ACTIVE' | 'LOCKED' | 'UNVERIFIED';
  lockedBy?: 'SELF' | 'ADMIN';
}

export interface UserDTO {
  username: string;
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  role: string;
  organizationId?: string;
  alternateEmailIds?: string[];
}

export interface LoginDTO {
  usernameOrEmail: string;
  password: string;
}
