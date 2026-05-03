export interface GroceryItem {
  id: string;
  name: string;
  price: number;
  description?: string;
  inventory: number;
  createdAt: string;
  updatedAt: string;
}

export interface QueryGroceryParams {
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
