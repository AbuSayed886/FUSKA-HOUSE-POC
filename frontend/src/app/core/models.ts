export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  fullName: string;
  role: string;
}

export interface UserDto {
  id: number;
  username: string;
  fullName: string;
  role: string;
  isActive: boolean;
}

export interface CreateUserRequest {
  username: string;
  password: string;
  fullName: string;
  role: string;
}

export interface CategoryDto {
  id?: number;
  categoryName: string;
  isActive?: boolean;
}

export interface ItemDto {
  id?: number;
  itemName: string;
  categoryId: number;
  categoryName?: string;
  price: number;
  isAvailable?: boolean;
}

export interface OrderRequest {
  items: OrderItemRequest[];
  paymentMethod: string;
}

export interface OrderItemRequest {
  itemId: number;
  quantity: number;
}

export interface OrderResponse {
  id: number;
  tokenNumber: string;
  cashierName: string;
  totalAmount: number;
  orderStatus: string;
  paymentMethod: string;
  paymentStatus: string;
  orderDate: string;
  items: OrderItemResponse[];
}

export interface OrderItemResponse {
  itemId: number;
  itemName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface TokenItemLine {
  itemName: string;
  quantity: number;
}

export interface TokenDto {
  id: number;
  tokenNumber: string;
  orderId: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  totalAmount: number;
  items: TokenItemLine[];
}

export interface KitchenBoard {
  PENDING: TokenDto[];
  PREPARING: TokenDto[];
  READY: TokenDto[];
}

export interface DailySalesReport {
  date: string;
  totalOrders: number;
  totalSales: number;
  itemSales: ItemSales[];
  paymentSummary: PaymentSummary[];
}

export interface ItemSales {
  itemName: string;
  quantitySold: number;
  totalAmount: number;
}

export interface PaymentSummary {
  method: string;
  count: number;
  totalAmount: number;
}

// Cart model for POS
export interface CartItem {
  item: ItemDto;
  quantity: number;
}
