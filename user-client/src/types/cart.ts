import { GroceryItem } from './grocery';

export interface CartItem {
  id: string;
  cartId: string;
  groceryItemId: string;
  quantity: number;
  isChecked: boolean;
  isCheckedOut: boolean;
  groceryItem: GroceryItem;
}

export interface Cart {
  id: string;
  userId: string;
  isActive: boolean;
  items: CartItem[];
}

export interface CartSummary {
  totalPrice: number;
  itemCount: number;
}

export interface AddToCartDto {
  groceryItemId: string;
  quantity: number;
}

export interface UpdateCartItemDto {
  quantity?: number;
  isChecked?: boolean;
}
