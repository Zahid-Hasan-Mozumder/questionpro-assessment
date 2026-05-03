import { GroceryItem } from './grocery';

export interface OrderItem {
  id: string;
  orderId: string;
  groceryItemId: string;
  quantity: number;
  price: number;
  groceryItem: GroceryItem;
}

export interface Order {
  id: string;
  userId: string;
  cartId: string;
  totalPrice: number;
  status: string;
  trackingNumber: string;
  createdAt: string;
  items: OrderItem[];
}
