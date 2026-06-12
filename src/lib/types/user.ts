export interface TyzenUser {
  id: string;
  email: string;
  displayName?: string;
  lastLoginAt?: string;
  createdAt: string;
}

export interface TyzenUserPublic extends TyzenUser {}
