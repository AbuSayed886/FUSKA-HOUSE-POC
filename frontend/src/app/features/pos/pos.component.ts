import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/auth.service';
import { ApiService } from '../../core/api.service';
import { ItemDto, CartItem, OrderResponse } from '../../core/models';
import { ReceiptDialogComponent } from './receipt-dialog.component';

@Component({
  selector: 'app-pos',
  standalone: true,
  imports: [
    CommonModule, MatToolbarModule, MatButtonModule, MatIconModule,
    MatCardModule, MatChipsModule, MatBadgeModule, MatDividerModule,
    MatSnackBarModule, MatDialogModule, MatTabsModule, MatProgressSpinnerModule,
  ],
  template: `
    <div class="pos-layout">
      <!-- Top Bar -->
      <mat-toolbar class="pos-toolbar">
        <div class="toolbar-left">
          <mat-icon class="brand-icon">restaurant</mat-icon>
          <span class="brand-name">Fuska House</span>
          <span class="toolbar-divider">|</span>
          <span class="toolbar-role">POS Counter</span>
        </div>
        <div class="toolbar-right">
          <span class="user-info">
            <mat-icon>person</mat-icon>
            {{ currentUser?.fullName }}
          </span>
          <button mat-icon-button (click)="logout()" matTooltip="Logout">
            <mat-icon>logout</mat-icon>
          </button>
        </div>
      </mat-toolbar>

      <div class="pos-body">
        <!-- Left: Menu Items -->
        <div class="menu-panel">
          <div class="category-tabs">
            <button mat-flat-button
                    [class.active]="selectedCategory === 'ALL'"
                    (click)="selectCategory('ALL')"
                    class="cat-btn">All</button>
            @for (cat of categories; track cat) {
              <button mat-flat-button
                      [class.active]="selectedCategory === cat"
                      (click)="selectCategory(cat)"
                      class="cat-btn">{{ cat }}</button>
            }
          </div>

          <div class="items-grid">
            @for (item of filteredItems; track item.id) {
              <button class="item-card" (click)="addToCart(item)"
                      [class.in-cart]="isInCart(item.id!)">
                <div class="item-name">{{ item.itemName }}</div>
                <div class="item-price">৳{{ item.price }}</div>
                @if (isInCart(item.id!)) {
                  <div class="item-qty-badge">{{ getCartQty(item.id!) }}</div>
                }
              </button>
            }
          </div>
        </div>

        <!-- Right: Order Summary -->
        <div class="order-panel">
          <div class="order-header">
            <h2>
              <mat-icon>receipt_long</mat-icon>
              Current Order
            </h2>
            @if (cart.length > 0) {
              <button mat-icon-button color="warn" (click)="clearCart()">
                <mat-icon>delete_sweep</mat-icon>
              </button>
            }
          </div>

          <div class="order-items-list">
            @if (cart.length === 0) {
              <div class="empty-cart">
                <mat-icon>add_shopping_cart</mat-icon>
                <p>Tap items to add</p>
              </div>
            }
            @for (ci of cart; track ci.item.id; let i = $index) {
              <div class="order-item animate-fade-in">
                <div class="oi-info">
                  <span class="oi-name">{{ ci.item.itemName }}</span>
                  <span class="oi-unit">৳{{ ci.item.price }} each</span>
                </div>
                <div class="oi-controls">
                  <button mat-mini-fab (click)="decreaseQty(i)" class="qty-btn">
                    <mat-icon>remove</mat-icon>
                  </button>
                  <span class="oi-qty">{{ ci.quantity }}</span>
                  <button mat-mini-fab (click)="increaseQty(i)" class="qty-btn">
                    <mat-icon>add</mat-icon>
                  </button>
                </div>
                <div class="oi-subtotal">৳{{ ci.item.price * ci.quantity }}</div>
              </div>
            }
          </div>

          <div class="order-footer">
            <div class="order-total">
              <span>Total</span>
              <span class="total-amount">৳{{ getTotal() }}</span>
            </div>

            <div class="payment-methods">
              <button mat-stroked-button
                      [class.selected]="paymentMethod === 'CASH'"
                      (click)="paymentMethod = 'CASH'"
                      class="pay-btn">
                <mat-icon>payments</mat-icon> Cash
              </button>
              <button mat-stroked-button
                      [class.selected]="paymentMethod === 'BKASH'"
                      (click)="paymentMethod = 'BKASH'"
                      class="pay-btn">
                <mat-icon>phone_android</mat-icon> bKash
              </button>
              <button mat-stroked-button
                      [class.selected]="paymentMethod === 'NAGAD'"
                      (click)="paymentMethod = 'NAGAD'"
                      class="pay-btn">
                <mat-icon>phone_android</mat-icon> Nagad
              </button>
            </div>

            <button mat-flat-button class="place-order-btn pos-btn"
                    (click)="placeOrder()"
                    [disabled]="cart.length === 0 || !paymentMethod || placing">
              @if (placing) {
                <mat-spinner diameter="24"></mat-spinner>
              } @else {
                <ng-container>
                  <mat-icon>check_circle</mat-icon>
                  Place Order
                </ng-container>
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .pos-layout {
      display: flex;
      flex-direction: column;
      height: 100vh;
      background: var(--fuska-bg-dark);
    }

    .pos-toolbar {
      background: linear-gradient(90deg, #1a1a2e, #16213e) !important;
      color: #fff;
      border-bottom: 2px solid var(--fuska-primary);
      display: flex;
      justify-content: space-between;
      padding: 0 20px;
      height: 56px;
    }

    .toolbar-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .brand-icon { color: var(--fuska-primary); }
    .brand-name { font-weight: 700; font-size: 18px; }
    .toolbar-divider { color: #555; }
    .toolbar-role { color: var(--fuska-primary-light); font-size: 14px; }

    .toolbar-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 6px;
      color: #ccc;
      font-size: 14px;
    }

    .pos-body {
      display: flex;
      flex: 1;
      overflow: hidden;
    }

    /* Menu Panel */
    .menu-panel {
      flex: 1;
      display: flex;
      flex-direction: column;
      padding: 16px;
      overflow-y: auto;
    }

    .category-tabs {
      display: flex;
      gap: 8px;
      margin-bottom: 16px;
      flex-wrap: wrap;
    }

    .cat-btn {
      border-radius: 20px !important;
      background: var(--fuska-bg-surface) !important;
      color: #ccc !important;
      font-weight: 500 !important;
      min-width: unset !important;
      padding: 0 20px !important;
      height: 40px !important;
      transition: all 0.2s !important;
    }

    .cat-btn.active {
      background: var(--fuska-primary) !important;
      color: #fff !important;
      box-shadow: 0 4px 12px rgba(255, 140, 0, 0.3);
    }

    .items-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      gap: 12px;
      flex: 1;
    }

    .item-card {
      background: var(--fuska-bg-card);
      border: 2px solid transparent;
      border-radius: 16px;
      padding: 20px 16px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: all 0.2s ease;
      position: relative;
      min-height: 100px;
      color: #fff;
      font-family: inherit;
      font-size: inherit;
    }

    .item-card:hover {
      border-color: var(--fuska-primary);
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
    }

    .item-card:active {
      transform: scale(0.96);
    }

    .item-card.in-cart {
      border-color: var(--fuska-primary);
      background: rgba(255, 140, 0, 0.1);
    }

    .item-name {
      font-weight: 600;
      font-size: 15px;
      text-align: center;
    }

    .item-price {
      color: var(--fuska-primary-light);
      font-weight: 700;
      font-size: 18px;
    }

    .item-qty-badge {
      position: absolute;
      top: -6px;
      right: -6px;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: var(--fuska-primary);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 14px;
      box-shadow: 0 2px 8px rgba(255, 140, 0, 0.4);
    }

    /* Order Panel */
    .order-panel {
      width: 380px;
      background: var(--fuska-bg-card);
      display: flex;
      flex-direction: column;
      border-left: 1px solid rgba(255, 255, 255, 0.06);
    }

    .order-header {
      padding: 16px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    }

    .order-header h2 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;
      color: #fff;
    }

    .order-header h2 mat-icon { color: var(--fuska-primary); }

    .order-items-list {
      flex: 1;
      overflow-y: auto;
      padding: 12px 20px;
    }

    .empty-cart {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 200px;
      color: #555;
    }

    .empty-cart mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 12px;
    }

    .order-item {
      display: flex;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
      gap: 12px;
    }

    .oi-info {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .oi-name { font-weight: 500; font-size: 14px; color: #fff; }
    .oi-unit { font-size: 12px; color: #888; }

    .oi-controls {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .qty-btn {
      width: 32px !important;
      height: 32px !important;
      background: var(--fuska-bg-surface) !important;
      color: var(--fuska-primary-light) !important;
    }

    .qty-btn mat-icon { font-size: 18px; }

    .oi-qty {
      font-weight: 700;
      font-size: 16px;
      min-width: 24px;
      text-align: center;
      color: #fff;
    }

    .oi-subtotal {
      font-weight: 700;
      color: var(--fuska-primary-light);
      min-width: 60px;
      text-align: right;
    }

    /* Order Footer */
    .order-footer {
      padding: 16px 20px;
      border-top: 1px solid rgba(255, 255, 255, 0.06);
      background: rgba(0, 0, 0, 0.2);
    }

    .order-total {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      font-size: 14px;
      color: #ccc;
    }

    .total-amount {
      font-size: 28px;
      font-weight: 800;
      color: var(--fuska-primary);
    }

    .payment-methods {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-bottom: 16px;
    }

    .pay-btn {
      border-radius: 10px !important;
      height: 44px !important;
      border-color: rgba(255, 255, 255, 0.12) !important;
      color: #ccc !important;
      font-size: 13px !important;
      transition: all 0.2s !important;
    }

    .pay-btn.selected {
      background: rgba(255, 140, 0, 0.15) !important;
      border-color: var(--fuska-primary) !important;
      color: var(--fuska-primary-light) !important;
    }

    .pay-btn mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      margin-right: 4px;
    }

    .place-order-btn {
      width: 100%;
      background: linear-gradient(135deg, #FF8C00, #FFB347) !important;
      color: #fff !important;
      font-size: 16px !important;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    .place-order-btn:disabled {
      opacity: 0.5 !important;
    }
  `]
})
export class PosComponent implements OnInit {
  private authService = inject(AuthService);
  private api = inject(ApiService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  private router = inject(Router);

  currentUser = this.authService.getCurrentUser();
  items: ItemDto[] = [];
  categories: string[] = [];
  selectedCategory = 'ALL';
  cart: CartItem[] = [];
  paymentMethod = '';
  placing = false;

  get filteredItems(): ItemDto[] {
    if (this.selectedCategory === 'ALL') return this.items;
    return this.items.filter(i => i.categoryName === this.selectedCategory);
  }



  ngOnInit() {
    this.loadItems();
  }

  loadItems() {
    this.api.getAvailableItems().subscribe(items => {
      this.items = items;
      this.categories = [...new Set(items.map(i => i.categoryName!))];
    });
  }

  selectCategory(cat: string) {
    this.selectedCategory = cat;
  }

  addToCart(item: ItemDto) {
    const existing = this.cart.find(c => c.item.id === item.id);
    if (existing) {
      existing.quantity++;
    } else {
      this.cart.push({ item, quantity: 1 });
    }
  }

  isInCart(id: number): boolean {
    return this.cart.some(c => c.item.id === id);
  }

  getCartQty(id: number): number {
    return this.cart.find(c => c.item.id === id)?.quantity || 0;
  }

  increaseQty(index: number) {
    this.cart[index].quantity++;
  }

  decreaseQty(index: number) {
    if (this.cart[index].quantity > 1) {
      this.cart[index].quantity--;
    } else {
      this.cart.splice(index, 1);
    }
  }

  clearCart() {
    this.cart = [];
    this.paymentMethod = '';
  }

  getTotal(): number {
    return this.cart.reduce((sum, c) => sum + c.item.price * c.quantity, 0);
  }

  placeOrder() {
    if (this.cart.length === 0 || !this.paymentMethod) return;
    this.placing = true;

    this.api.createOrder({
      items: this.cart.map(c => ({ itemId: c.item.id!, quantity: c.quantity })),
      paymentMethod: this.paymentMethod
    }).subscribe({
      next: (order) => {
        this.placing = false;
        this.snackBar.open(`Order ${order.tokenNumber} placed!`, 'OK', { duration: 3000 });
        this.dialog.open(ReceiptDialogComponent, {
          data: order,
          width: '400px'
        });
        this.clearCart();
      },
      error: () => {
        this.placing = false;
        this.snackBar.open('Failed to place order', 'OK', { duration: 3000 });
      }
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
