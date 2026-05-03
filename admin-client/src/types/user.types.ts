export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  isRevoked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface QueryUserDto {
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export interface UserResponse {
  items: User[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
