import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ItemDto, CategoryDto, OrderRequest, OrderResponse,
  TokenDto, KitchenBoard, DailySalesReport, UserDto, CreateUserRequest
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly BASE = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // Categories
  getCategories(): Observable<CategoryDto[]> {
    return this.http.get<CategoryDto[]>(`${this.BASE}/categories`);
  }
  createCategory(dto: CategoryDto): Observable<CategoryDto> {
    return this.http.post<CategoryDto>(`${this.BASE}/categories`, dto);
  }

  // Items
  getItems(): Observable<ItemDto[]> {
    return this.http.get<ItemDto[]>(`${this.BASE}/items`);
  }
  getAvailableItems(): Observable<ItemDto[]> {
    return this.http.get<ItemDto[]>(`${this.BASE}/items/available`);
  }
  createItem(dto: ItemDto): Observable<ItemDto> {
    return this.http.post<ItemDto>(`${this.BASE}/items`, dto);
  }
  updateItem(id: number, dto: ItemDto): Observable<ItemDto> {
    return this.http.put<ItemDto>(`${this.BASE}/items/${id}`, dto);
  }
  deleteItem(id: number): Observable<void> {
    return this.http.delete<void>(`${this.BASE}/items/${id}`);
  }

  // Orders
  createOrder(request: OrderRequest): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(`${this.BASE}/orders`, request);
  }
  getTodayOrders(): Observable<OrderResponse[]> {
    return this.http.get<OrderResponse[]>(`${this.BASE}/orders`);
  }
  getOrder(id: number): Observable<OrderResponse> {
    return this.http.get<OrderResponse>(`${this.BASE}/orders/${id}`);
  }
  cancelOrder(id: number): Observable<OrderResponse> {
    return this.http.put<OrderResponse>(`${this.BASE}/orders/${id}/cancel`, {});
  }

  // Tokens
  getTodayTokens(): Observable<TokenDto[]> {
    return this.http.get<TokenDto[]>(`${this.BASE}/tokens`);
  }
  getKitchenBoard(): Observable<KitchenBoard> {
    return this.http.get<KitchenBoard>(`${this.BASE}/tokens/board`);
  }
  updateTokenStatus(id: number, status: string): Observable<TokenDto> {
    return this.http.put<TokenDto>(`${this.BASE}/tokens/${id}/status`, { status });
  }

  // Reports
  getDailyReport(date?: string): Observable<DailySalesReport> {
    const params = date ? `?date=${date}` : '';
    return this.http.get<DailySalesReport>(`${this.BASE}/reports/daily${params}`);
  }

  // Users
  getUsers(): Observable<UserDto[]> {
    return this.http.get<UserDto[]>(`${this.BASE}/users`);
  }
  createUser(request: CreateUserRequest): Observable<UserDto> {
    return this.http.post<UserDto>(`${this.BASE}/users`, request);
  }
  toggleUserStatus(id: number): Observable<UserDto> {
    return this.http.put<UserDto>(`${this.BASE}/users/${id}/toggle-status`, {});
  }
}
