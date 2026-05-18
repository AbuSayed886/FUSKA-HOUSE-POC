import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatSnackBarModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="login-container">
      <div class="login-bg-pattern"></div>
      <div class="login-card animate-fade-in">
        <div class="logo-section">
          <div class="logo-icon">
            <mat-icon>restaurant</mat-icon>
          </div>
          <h1>Fuska House</h1>
          <p class="subtitle">Quick Service POS System</p>
        </div>

        <form (ngSubmit)="onLogin()" class="login-form">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Username</mat-label>
            <input matInput [(ngModel)]="username" name="username"
                   placeholder="Enter username" required autocomplete="username">
            <mat-icon matPrefix>person</mat-icon>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Password</mat-label>
            <input matInput [type]="hidePassword ? 'password' : 'text'"
                   [(ngModel)]="password" name="password"
                   placeholder="Enter password" required autocomplete="current-password">
            <mat-icon matPrefix>lock</mat-icon>
            <button mat-icon-button matSuffix type="button"
                    (click)="hidePassword = !hidePassword">
              <mat-icon>{{hidePassword ? 'visibility_off' : 'visibility'}}</mat-icon>
            </button>
          </mat-form-field>

          <button mat-flat-button class="login-btn" type="submit" [disabled]="loading">
            @if (loading) {
              <mat-spinner diameter="24"></mat-spinner>
            } @else {
              Sign In
            }
          </button>
        </form>

        <div class="demo-accounts">
          <p class="demo-title">Demo Accounts</p>
          <div class="demo-grid">
            <button mat-stroked-button (click)="fillDemo('admin', 'admin123')" class="demo-btn">
              <mat-icon>admin_panel_settings</mat-icon> Admin
            </button>
            <button mat-stroked-button (click)="fillDemo('cashier1', 'cashier123')" class="demo-btn">
              <mat-icon>point_of_sale</mat-icon> Cashier
            </button>
            <button mat-stroked-button (click)="fillDemo('kitchen1', 'kitchen123')" class="demo-btn">
              <mat-icon>kitchen</mat-icon> Kitchen
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
      position: relative;
      overflow: hidden;
    }

    .login-bg-pattern {
      position: absolute;
      inset: 0;
      background-image:
        radial-gradient(circle at 20% 50%, rgba(255, 140, 0, 0.08) 0%, transparent 50%),
        radial-gradient(circle at 80% 20%, rgba(255, 193, 7, 0.06) 0%, transparent 40%),
        radial-gradient(circle at 50% 80%, rgba(255, 140, 0, 0.05) 0%, transparent 40%);
    }

    .login-card {
      background: rgba(30, 30, 30, 0.95);
      border-radius: 24px;
      padding: 48px 40px;
      width: 420px;
      max-width: 90vw;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5), 0 0 80px rgba(255, 140, 0, 0.08);
      border: 1px solid rgba(255, 140, 0, 0.15);
      backdrop-filter: blur(10px);
      z-index: 1;
    }

    .logo-section {
      text-align: center;
      margin-bottom: 36px;
    }

    .logo-icon {
      width: 72px;
      height: 72px;
      border-radius: 20px;
      background: linear-gradient(135deg, #FF8C00, #FFB347);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 16px;
      box-shadow: 0 8px 24px rgba(255, 140, 0, 0.3);
    }

    .logo-icon mat-icon {
      font-size: 36px;
      width: 36px;
      height: 36px;
      color: #fff;
    }

    h1 {
      font-size: 28px;
      font-weight: 700;
      color: #fff;
      margin: 0 0 4px;
      letter-spacing: -0.5px;
    }

    .subtitle {
      color: #B3B3B3;
      font-size: 14px;
      margin: 0;
    }

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .full-width { width: 100%; }

    .login-btn {
      width: 100%;
      height: 52px;
      font-size: 16px;
      font-weight: 600;
      border-radius: 12px !important;
      background: linear-gradient(135deg, #FF8C00, #FFB347) !important;
      color: #fff !important;
      margin-top: 8px;
      transition: all 0.3s ease;
    }

    .login-btn:hover:not(:disabled) {
      box-shadow: 0 6px 20px rgba(255, 140, 0, 0.4);
      transform: translateY(-1px);
    }

    .demo-accounts {
      margin-top: 32px;
      padding-top: 24px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }

    .demo-title {
      text-align: center;
      color: #888;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin: 0 0 12px;
    }

    .demo-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }

    .demo-btn {
      font-size: 12px !important;
      border-color: rgba(255, 140, 0, 0.3) !important;
      color: #FFB347 !important;
      border-radius: 8px !important;
    }

    .demo-btn mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      margin-right: 4px;
    }
  `]
})
export class LoginComponent {
  username = '';
  password = '';
  hidePassword = true;
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    if (this.authService.isLoggedIn()) {
      this.redirectByRole();
    }
  }

  fillDemo(user: string, pass: string) {
    this.username = user;
    this.password = pass;
  }

  onLogin() {
    if (!this.username || !this.password) return;
    this.loading = true;

    this.authService.login({ username: this.username, password: this.password }).subscribe({
      next: () => {
        this.snackBar.open('Login successful!', 'OK', { duration: 2000 });
        this.redirectByRole();
      },
      error: (err) => {
        this.loading = false;
        this.snackBar.open('Invalid credentials', 'OK', { duration: 3000 });
      }
    });
  }

  private redirectByRole() {
    const role = this.authService.getRole();
    switch (role) {
      case 'CASHIER': this.router.navigate(['/pos']); break;
      case 'KITCHEN': this.router.navigate(['/kitchen']); break;
      case 'ADMIN': this.router.navigate(['/admin']); break;
      default: this.router.navigate(['/pos']);
    }
  }
}
