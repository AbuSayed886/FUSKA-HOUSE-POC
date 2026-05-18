import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { OrderResponse } from '../../core/models';

@Component({
  selector: 'app-receipt-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule, MatDividerModule],
  template: `
    <div class="receipt">
      <div class="receipt-header">
        <div class="token-display animate-pulse">
          <span class="token-label">TOKEN</span>
          <span class="token-number">{{ data.tokenNumber }}</span>
        </div>
        <h2>Fuska House</h2>
        <p class="receipt-time">{{ data.orderDate | date:'medium' }}</p>
      </div>

      <mat-divider></mat-divider>

      <div class="receipt-items">
        @for (item of data.items; track item.itemId) {
          <div class="receipt-item">
            <span class="ri-name">{{ item.itemName }}</span>
            <span class="ri-qty">x{{ item.quantity }}</span>
            <span class="ri-price">৳{{ item.subtotal }}</span>
          </div>
        }
      </div>

      <mat-divider></mat-divider>

      <div class="receipt-total">
        <span>TOTAL</span>
        <span class="total-val">৳{{ data.totalAmount }}</span>
      </div>

      <div class="receipt-payment">
        <span>Payment: {{ data.paymentMethod }}</span>
        <span class="badge-paid">{{ data.paymentStatus }}</span>
      </div>

      <mat-divider></mat-divider>

      <div class="receipt-footer">
        <p>Thank you for visiting!</p>
        <p class="receipt-small">Order #{{ data.id }}</p>
      </div>

      <div class="receipt-actions">
        <button mat-stroked-button (click)="printReceipt()">
          <mat-icon>print</mat-icon> Print
        </button>
        <button mat-flat-button color="primary" (click)="close()">
          <mat-icon>check</mat-icon> Done
        </button>
      </div>
    </div>
  `,
  styles: [`
    .receipt {
      padding: 24px;
      background: var(--fuska-bg-card);
      color: #fff;
    }

    .receipt-header {
      text-align: center;
      margin-bottom: 16px;
    }

    .token-display {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-bottom: 12px;
    }

    .token-label {
      font-size: 12px;
      color: #888;
      letter-spacing: 2px;
      text-transform: uppercase;
    }

    .token-number {
      font-size: 48px;
      font-weight: 800;
      color: var(--fuska-primary);
      line-height: 1;
    }

    h2 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
    }

    .receipt-time {
      color: #888;
      font-size: 13px;
      margin: 4px 0 0;
    }

    .receipt-items {
      padding: 16px 0;
    }

    .receipt-item {
      display: flex;
      justify-content: space-between;
      padding: 6px 0;
      font-size: 14px;
    }

    .ri-name { flex: 1; }
    .ri-qty { width: 40px; text-align: center; color: #888; }
    .ri-price { width: 60px; text-align: right; font-weight: 600; }

    .receipt-total {
      display: flex;
      justify-content: space-between;
      padding: 16px 0 8px;
      font-size: 18px;
      font-weight: 700;
    }

    .total-val { color: var(--fuska-primary); }

    .receipt-payment {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0 16px;
      font-size: 14px;
      color: #ccc;
    }

    .badge-paid {
      background: var(--fuska-success);
      color: #fff;
      padding: 2px 10px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
    }

    .receipt-footer {
      text-align: center;
      padding: 16px 0;
      color: #888;
      font-size: 13px;
    }

    .receipt-footer p { margin: 4px 0; }
    .receipt-small { font-size: 11px; color: #555; }

    .receipt-actions {
      display: flex;
      gap: 12px;
      justify-content: center;
      padding-top: 8px;
    }

    .receipt-actions button {
      border-radius: 10px !important;
    }
  `]
})
export class ReceiptDialogComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: OrderResponse,
    private dialogRef: MatDialogRef<ReceiptDialogComponent>
  ) {}

  close() {
    this.dialogRef.close();
  }

  printReceipt() {
    window.print();
  }
}
