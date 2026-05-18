import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../core/api.service';
import { DailySalesReport, TokenDto } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule],
  template: `
    <div class="dashboard">
      <h1 class="page-title">Dashboard</h1>
      <p class="page-subtitle">Today's overview at a glance</p>

      <div class="stats-grid">
        <div class="stat-card animate-fade-in" style="--delay: 0s">
          <div class="stat-icon" style="background: linear-gradient(135deg, #FF8C00, #FFB347)">
            <mat-icon>receipt_long</mat-icon>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ report?.totalOrders || 0 }}</span>
            <span class="stat-label">Total Orders</span>
          </div>
        </div>

        <div class="stat-card animate-fade-in" style="--delay: 0.1s">
          <div class="stat-icon" style="background: linear-gradient(135deg, #4CAF50, #81C784)">
            <mat-icon>payments</mat-icon>
          </div>
          <div class="stat-info">
            <span class="stat-value">৳{{ report?.totalSales || 0 }}</span>
            <span class="stat-label">Total Sales</span>
          </div>
        </div>

        <div class="stat-card animate-fade-in" style="--delay: 0.2s">
          <div class="stat-icon" style="background: linear-gradient(135deg, #2196F3, #64B5F6)">
            <mat-icon>hourglass_empty</mat-icon>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ activeTokens }}</span>
            <span class="stat-label">Active Tokens</span>
          </div>
        </div>

        <div class="stat-card animate-fade-in" style="--delay: 0.3s">
          <div class="stat-icon" style="background: linear-gradient(135deg, #9C27B0, #BA68C8)">
            <mat-icon>trending_up</mat-icon>
          </div>
          <div class="stat-info">
            <span class="stat-value">৳{{ avgOrderValue }}</span>
            <span class="stat-label">Avg Order Value</span>
          </div>
        </div>
      </div>

      <div class="detail-grid">
        <!-- Top Items -->
        <div class="detail-card animate-fade-in">
          <h3><mat-icon>star</mat-icon> Top Selling Items</h3>
          <div class="item-list">
            @for (item of report?.itemSales?.slice(0, 5); track item.itemName) {
              <div class="item-row">
                <span class="item-name">{{ item.itemName }}</span>
                <span class="item-qty">{{ item.quantitySold }} sold</span>
                <span class="item-amount">৳{{ item.totalAmount }}</span>
              </div>
            }
            @if (!report?.itemSales?.length) {
              <div class="empty-state">No sales data yet</div>
            }
          </div>
        </div>

        <!-- Payment Summary -->
        <div class="detail-card animate-fade-in">
          <h3><mat-icon>account_balance_wallet</mat-icon> Payment Summary</h3>
          <div class="item-list">
            @for (p of report?.paymentSummary; track p.method) {
              <div class="item-row">
                <span class="item-name">{{ p.method }}</span>
                <span class="item-qty">{{ p.count }} orders</span>
                <span class="item-amount">৳{{ p.totalAmount }}</span>
              </div>
            }
            @if (!report?.paymentSummary?.length) {
              <div class="empty-state">No payments yet</div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { max-width: 1200px; }

    .page-title {
      font-size: 28px;
      font-weight: 700;
      margin: 0 0 4px;
      color: #fff;
    }

    .page-subtitle {
      color: #888;
      margin: 0 0 24px;
      font-size: 14px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }

    .stat-card {
      background: var(--fuska-bg-card);
      border-radius: 16px;
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 20px;
      animation: fadeInUp 0.4s ease-out backwards;
      animation-delay: var(--delay);
      border: 1px solid rgba(255, 255, 255, 0.04);
    }

    .stat-icon {
      width: 56px;
      height: 56px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .stat-icon mat-icon {
      color: #fff;
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    .stat-info {
      display: flex;
      flex-direction: column;
    }

    .stat-value {
      font-size: 28px;
      font-weight: 800;
      color: #fff;
      line-height: 1.2;
    }

    .stat-label {
      font-size: 13px;
      color: #888;
      margin-top: 2px;
    }

    .detail-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));
      gap: 16px;
    }

    .detail-card {
      background: var(--fuska-bg-card);
      border-radius: 16px;
      padding: 24px;
      border: 1px solid rgba(255, 255, 255, 0.04);
    }

    .detail-card h3 {
      margin: 0 0 16px;
      font-size: 16px;
      font-weight: 600;
      color: #fff;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .detail-card h3 mat-icon { color: var(--fuska-primary); font-size: 20px; }

    .item-row {
      display: flex;
      align-items: center;
      padding: 10px 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
    }

    .item-name { flex: 1; color: #ccc; font-size: 14px; }
    .item-qty { color: #888; font-size: 13px; margin-right: 16px; }
    .item-amount { color: var(--fuska-primary-light); font-weight: 700; font-size: 14px; }

    .empty-state {
      text-align: center;
      padding: 24px;
      color: #555;
    }
  `]
})
export class DashboardComponent implements OnInit {
  report: DailySalesReport | null = null;
  activeTokens = 0;
  avgOrderValue = 0;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getDailyReport().subscribe(r => {
      this.report = r;
      this.avgOrderValue = r.totalOrders > 0
        ? Math.round(r.totalSales / r.totalOrders)
        : 0;
    });
    this.api.getTodayTokens().subscribe(tokens => {
      this.activeTokens = tokens.filter(t =>
        t.status !== 'SERVED' && t.status !== 'CANCELLED'
      ).length;
    });
  }
}
