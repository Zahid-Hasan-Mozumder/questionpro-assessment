export interface LoginDto {
  email: string;
  password?: string;
  role: string;
}

export interface InviteAdminDto {
  email: string;
}

export interface JoinAdminDto {
  token: string;
  firstName: string;
  lastName: string;
  password?: string;
}

export interface ResetPasswordDto {
  token: string;
  password: string;
  role: string;
}

export interface ChangePasswordDto {
  oldPassword?: string;
  newPassword?: string;
}

export interface Admin {
  id: string;
  email: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  role: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  role: string;
}
