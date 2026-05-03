export interface RefreshTokenPayload {
  sub: string;
  email: string;
  role: string;
  jwtId: string;
  iat?: number;
  exp?: number;
}