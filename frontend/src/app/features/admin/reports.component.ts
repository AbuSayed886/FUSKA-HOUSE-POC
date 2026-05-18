import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { ApiService } from '../../core/api.service';
import { DailySalesReport } from '../../core/models';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatTableModule],
  template: `
    <h1 style="font-size:28px;font-weight:700;color:#fff;margin:0 0 4px">Reports</h1>
    <p style="color:#888;margin:0 0 24px;font-size:14px">View sales and performance data</p>
    <div class="sec">
      <div style="display:flex;gap:12px;align-items:center;margin-bottom:16px">
        <mat-form-field appearance="outline" style="width:200px">
          <mat-label>Select Date</mat-label>
          <input matInput type="date" [(ngModel)]="selectedDate">
        </mat-form-field>
        <button mat-flat-button (click)="loadReport()" class="abtn"><mat-icon>search</mat-icon> Load</button>
      </div>
    </div>
    @if (report) {
      <div class="stats" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:16px">
        <div class="scard"><span class="sv">{{report.totalOrders}}</span><span class="sl">Orders</span></div>
        <div class="scard"><span class="sv">৳{{report.totalSales}}</span><span class="sl">Total Sales</span></div>
      </div>
      <div class="sec">
        <h3><mat-icon>star</mat-icon> Item Sales</h3>
        <table mat-table [dataSource]="report.itemSales" class="tbl">
          <ng-container matColumnDef="item"><th mat-header-cell *matHeaderCellDef>Item</th><td mat-cell *matCellDef="let r">{{r.itemName}}</td></ng-container>
          <ng-container matColumnDef="qty"><th mat-header-cell *matHeaderCellDef>Qty Sold</th><td mat-cell *matCellDef="let r">{{r.quantitySold}}</td></ng-container>
          <ng-container matColumnDef="total"><th mat-header-cell *matHeaderCellDef>Total</th><td mat-cell *matCellDef="let r">৳{{r.totalAmount}}</td></ng-container>
          <tr mat-header-row *matHeaderRowDef="['item','qty','total']"></tr><tr mat-row *matRowDef="let r;columns:['item','qty','total']"></tr>
        </table>
      </div>
      <div class="sec">
        <h3><mat-icon>account_balance_wallet</mat-icon> Payment Summary</h3>
        <table mat-table [dataSource]="report.paymentSummary" class="tbl">
          <ng-container matColumnDef="method"><th mat-header-cell *matHeaderCellDef>Method</th><td mat-cell *matCellDef="let r">{{r.method}}</td></ng-container>
          <ng-container matColumnDef="count"><th mat-header-cell *matHeaderCellDef>Count</th><td mat-cell *matCellDef="let r">{{r.count}}</td></ng-container>
          <ng-container matColumnDef="amount"><th mat-header-cell *matHeaderCellDef>Amount</th><td mat-cell *matCellDef="let r">৳{{r.totalAmount}}</td></ng-container>
          <tr mat-header-row *matHeaderRowDef="['method','count','amount']"></tr><tr mat-row *matRowDef="let r;columns:['method','count','amount']"></tr>
        </table>
      </div>
    }
  `,
  styles: [`.sec{background:var(--fuska-bg-card);border-radius:16px;padding:24px;margin-bottom:16px;border:1px solid rgba(255,255,255,.04)}
    .sec h3{margin:0 0 16px;font-size:16px;font-weight:600;color:#fff;display:flex;align-items:center;gap:8px}
    .sec h3 mat-icon{color:var(--fuska-primary)} .abtn{background:var(--fuska-primary)!important;color:#fff!important;border-radius:10px!important;height:56px!important}
    .tbl{width:100%;background:transparent!important} .tbl th{color:#888!important;font-weight:600} .tbl td{color:#ccc!important}
    .scard{background:var(--fuska-bg-card);border-radius:16px;padding:24px;text-align:center;border:1px solid rgba(255,255,255,.04)}
    .sv{display:block;font-size:32px;font-weight:800;color:var(--fuska-primary)} .sl{font-size:13px;color:#888}`]
})
export class ReportsComponent implements OnInit {
  report: DailySalesReport | null = null;
  selectedDate = new Date().toISOString().split('T')[0];
  constructor(private api: ApiService) {}
  ngOnInit() { this.loadReport(); }
  loadReport() { this.api.getDailyReport(this.selectedDate).subscribe(r => this.report = r); }
}
