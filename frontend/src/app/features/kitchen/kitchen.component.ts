import { Component, OnInit, OnDestroy, NgZone, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/auth.service';
import { ApiService } from '../../core/api.service';
import { KitchenBoard, TokenDto } from '../../core/models';

@Component({
  selector: 'app-kitchen',
  standalone: true,
  imports: [
    CommonModule, MatToolbarModule, MatButtonModule,
    MatIconModule, MatSnackBarModule
  ],
  template: `
    <div class="kitchen-layout">

      <!-- Toolbar -->
      <mat-toolbar class="kitchen-toolbar">
        <div class="toolbar-left">
          <mat-icon class="brand-icon">restaurant</mat-icon>
          <span class="brand-name">Fuska House</span>
          <span class="toolbar-divider">|</span>
          <span class="toolbar-role">Kitchen Display</span>
        </div>
        <div class="toolbar-right">
          <span class="live-indicator">
            <span class="live-dot"></span> LIVE
          </span>
          <button mat-icon-button (click)="logout()" title="Logout">
            <mat-icon>logout</mat-icon>
          </button>
        </div>
      </mat-toolbar>

      <!-- Board -->
      <div class="board-container">

        <!-- PENDING -->
        <div class="board-column">
          <div class="col-header pending-header">
            <mat-icon>hourglass_empty</mat-icon>
            <span>PENDING</span>
            <span class="col-badge">{{ board.PENDING.length }}</span>
          </div>
          <div class="col-body">
            @for (token of board.PENDING; track token.id) {
              <div class="token-card">
                <div class="card-top">
                  <span class="token-num">{{ token.tokenNumber }}</span>
                  <span class="token-time">{{ token.createdAt | date:'HH:mm' }}</span>
                </div>
                <div class="item-list">
                  @for (line of token.items; track line.itemName) {
                    <div class="item-line">
                      <span class="item-qty">×{{ line.quantity }}</span>
                      <span class="item-name">{{ line.itemName }}</span>
                    </div>
                  }
                </div>
                <div class="card-footer">
                  <span class="total-amt">৳{{ token.totalAmount }}</span>
                  <button mat-flat-button class="action-btn pending-action" (click)="advanceToken(token)">
                    <mat-icon>arrow_forward</mat-icon> Start
                  </button>
                </div>
              </div>
            }
            @if (board.PENDING.length === 0) {
              <div class="empty-col">
                <mat-icon>check_box_outline_blank</mat-icon>
                <span>No pending orders</span>
              </div>
            }
          </div>
        </div>

        <!-- PREPARING -->
        <div class="board-column">
          <div class="col-header preparing-header">
            <mat-icon>outdoor_grill</mat-icon>
            <span>PREPARING</span>
            <span class="col-badge">{{ board.PREPARING.length }}</span>
          </div>
          <div class="col-body">
            @for (token of board.PREPARING; track token.id) {
              <div class="token-card preparing-card">
                <div class="card-top">
                  <span class="token-num">{{ token.tokenNumber }}</span>
                  <span class="token-time">{{ token.createdAt | date:'HH:mm' }}</span>
                </div>
                <div class="item-list">
                  @for (line of token.items; track line.itemName) {
                    <div class="item-line">
                      <span class="item-qty">×{{ line.quantity }}</span>
                      <span class="item-name">{{ line.itemName }}</span>
                    </div>
                  }
                </div>
                <div class="card-footer">
                  <span class="total-amt">৳{{ token.totalAmount }}</span>
                  <button mat-flat-button class="action-btn preparing-action" (click)="advanceToken(token)">
                    <mat-icon>done</mat-icon> Ready
                  </button>
                </div>
              </div>
            }
            @if (board.PREPARING.length === 0) {
              <div class="empty-col">
                <mat-icon>free_breakfast</mat-icon>
                <span>Nothing preparing</span>
              </div>
            }
          </div>
        </div>

        <!-- READY -->
        <div class="board-column">
          <div class="col-header ready-header">
            <mat-icon>check_circle</mat-icon>
            <span>READY</span>
            <span class="col-badge">{{ board.READY.length }}</span>
          </div>
          <div class="col-body">
            @for (token of board.READY; track token.id) {
              <div class="token-card ready-card">
                <div class="card-top">
                  <span class="token-num ready-num">{{ token.tokenNumber }}</span>
                  <span class="ready-badge">READY!</span>
                </div>
                <div class="item-list">
                  @for (line of token.items; track line.itemName) {
                    <div class="item-line">
                      <span class="item-qty">×{{ line.quantity }}</span>
                      <span class="item-name">{{ line.itemName }}</span>
                    </div>
                  }
                </div>
                <div class="card-footer">
                  <span class="total-amt">৳{{ token.totalAmount }}</span>
                  <button mat-flat-button class="action-btn served-action" (click)="advanceToken(token)">
                    <mat-icon>done_all</mat-icon> Served
                  </button>
                </div>
              </div>
            }
            @if (board.READY.length === 0) {
              <div class="empty-col">
                <mat-icon>hourglass_top</mat-icon>
                <span>No orders ready</span>
              </div>
            }
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    /* Layout */
    .kitchen-layout { display: flex; flex-direction: column; height: 100vh; background: #0d0d0d; font-family: 'Inter', sans-serif; }

    /* Toolbar */
    .kitchen-toolbar {
      background: linear-gradient(90deg, #111, #1a1a2e) !important;
      border-bottom: 2px solid #e65100;
      color: #fff;
      display: flex;
      justify-content: space-between;
      padding: 0 20px;
    }
    .toolbar-left { display: flex; align-items: center; gap: 10px; }
    .brand-icon { color: #e65100; }
    .brand-name { font-weight: 700; font-size: 18px; }
    .toolbar-divider { color: #444; }
    .toolbar-role { color: #ff8f00; font-size: 13px; letter-spacing: 0.5px; }
    .toolbar-right { display: flex; align-items: center; gap: 16px; }
    .live-indicator { display: flex; align-items: center; gap: 6px; color: #4caf50; font-weight: 700; font-size: 13px; letter-spacing: 1px; }
    .live-dot { width: 8px; height: 8px; border-radius: 50%; background: #4caf50; animation: livepulse 1.5s infinite; }
    @keyframes livepulse { 0%,100%{opacity:1;} 50%{opacity:0.3;} }

    /* Board */
    .board-container {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      padding: 12px;
      flex: 1;
      overflow: hidden;
    }
    .board-column {
      display: flex;
      flex-direction: column;
      background: #161616;
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid #252525;
    }

    /* Column headers */
    .col-header {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 14px 18px;
      font-weight: 700;
      font-size: 15px;
      letter-spacing: 1.5px;
    }
    .pending-header  { background: #e65100; color: #fff; }
    .preparing-header{ background: #1565c0; color: #fff; }
    .ready-header    { background: #2e7d32; color: #fff; }
    .col-badge {
      margin-left: auto;
      background: rgba(0,0,0,0.3);
      border-radius: 20px;
      padding: 1px 10px;
      font-size: 14px;
      font-weight: 800;
    }

    /* Column body */
    .col-body {
      flex: 1;
      overflow-y: auto;
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .col-body::-webkit-scrollbar { width: 4px; }
    .col-body::-webkit-scrollbar-thumb { background: #333; border-radius: 4px; }

    /* Token cards */
    .token-card {
      background: #1e1e1e;
      border-radius: 12px;
      border: 1px solid #2e2e2e;
      padding: 14px;
      transition: transform 0.15s, box-shadow 0.15s;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .token-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(0,0,0,0.4);
    }
    .preparing-card { border-color: #1565c0; background: #0d1929; }
    .ready-card     { border-color: #2e7d32; background: #0a1a0d; animation: readyGlow 2s infinite; }
    @keyframes readyGlow {
      0%,100%{ box-shadow: 0 0 0 0 rgba(76,175,80,0); }
      50%{ box-shadow: 0 0 12px 4px rgba(76,175,80,0.25); }
    }

    /* Card top row */
    .card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .token-num {
      font-size: 34px;
      font-weight: 900;
      color: #fff;
      line-height: 1;
      letter-spacing: -1px;
    }
    .ready-num { color: #4caf50; }
    .token-time { font-size: 12px; color: #666; }
    .ready-badge {
      background: #4caf50;
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 20px;
      letter-spacing: 0.5px;
      animation: pop 1s infinite;
    }
    @keyframes pop { 0%,100%{transform:scale(1);} 50%{transform:scale(1.08);} }

    /* Item list */
    .item-list {
      display: flex;
      flex-direction: column;
      gap: 5px;
      border-top: 1px solid #2e2e2e;
      border-bottom: 1px solid #2e2e2e;
      padding: 8px 0;
    }
    .item-line {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .item-qty {
      background: #e65100;
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      width: 28px;
      height: 22px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .item-name {
      font-size: 14px;
      font-weight: 500;
      color: #ddd;
    }

    /* Card footer */
    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .total-amt {
      font-size: 16px;
      font-weight: 700;
      color: #ff8f00;
    }

    /* Action buttons */
    .action-btn {
      border-radius: 8px !important;
      font-weight: 700 !important;
      font-size: 13px !important;
      height: 36px !important;
      padding: 0 14px !important;
    }
    .pending-action  { background: #e65100 !important; color: #fff !important; }
    .preparing-action{ background: #1565c0 !important; color: #fff !important; }
    .served-action   { background: #2e7d32 !important; color: #fff !important; }

    /* Empty state */
    .empty-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 120px;
      gap: 8px;
      color: #444;
    }
    .empty-col mat-icon { font-size: 32px; width: 32px; height: 32px; }
    .empty-col span { font-size: 13px; }
  `]
})
export class KitchenComponent implements OnInit, OnDestroy {
  board: KitchenBoard = { PENDING: [], PREPARING: [], READY: [] };
  private refreshInterval: any;

  private readonly NEXT_STATUS: Record<string, string> = {
    'PENDING': 'PREPARING',
    'PREPARING': 'READY',
    'READY': 'SERVED'
  };

  constructor(
    private api: ApiService,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private router: Router,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadBoard();
    this.ngZone.run(() => {
      this.refreshInterval = setInterval(() => this.loadBoard(), 5000);
    });
  }

  ngOnDestroy() {
    if (this.refreshInterval) clearInterval(this.refreshInterval);
  }

  loadBoard() {
    this.api.getKitchenBoard().subscribe({
      next: (board) => {
        this.board = board;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Kitchen board error', err)
    });
  }

  advanceToken(token: TokenDto) {
    const nextStatus = this.NEXT_STATUS[token.status];
    if (!nextStatus) return;

    this.api.updateTokenStatus(token.id, nextStatus).subscribe({
      next: () => {
        const label = nextStatus === 'SERVED' ? '✓ Served' : `→ ${nextStatus}`;
        this.snackBar.open(`${token.tokenNumber}  ${label}`, '', { duration: 2000 });
        this.loadBoard();
      },
      error: () => this.snackBar.open('Failed to update status', 'OK', { duration: 3000 })
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
