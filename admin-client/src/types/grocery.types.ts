export interface CreateGroceryDto {
  name: string;
  price: number;
  inventory: number;
  description?: string;
}

export interface UpdateGroceryDto {
  name?: string;
  price?: number;
  inventory?: number;
  description?: string;
}

export interface QueryGroceryDto {
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
}

export interface GroceryItem {
  id: string;
  name: string;
  price: number;
  inventory: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GroceryResponse {
  items: GroceryItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
