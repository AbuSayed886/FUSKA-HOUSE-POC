import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/api.service';
import { UserDto, CreateUserRequest } from '../../core/models';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatTableModule, MatChipsModule, MatSnackBarModule],
  template: `
    <h1 style="font-size:28px;font-weight:700;color:#fff;margin:0 0 4px">User Management</h1>
    <p style="color:#888;margin:0 0 24px;font-size:14px">Manage system users</p>
    <div class="sec">
      <h3><mat-icon>person_add</mat-icon> Add User</h3>
      <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start">
        <mat-form-field appearance="outline"><mat-label>Username</mat-label><input matInput [(ngModel)]="nu.username"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Full Name</mat-label><input matInput [(ngModel)]="nu.fullName"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Password</mat-label><input matInput type="password" [(ngModel)]="nu.password"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Role</mat-label>
          <mat-select [(ngModel)]="nu.role">
            <mat-option value="ADMIN">Admin</mat-option>
            <mat-option value="CASHIER">Cashier</mat-option>
            <mat-option value="KITCHEN">Kitchen</mat-option>
          </mat-select>
        </mat-form-field>
        <button mat-flat-button (click)="add()" class="abtn" [disabled]="!nu.username||!nu.password||!nu.fullName||!nu.role"><mat-icon>add</mat-icon> Add</button>
      </div>
    </div>
    <div class="sec">
      <h3><mat-icon>people</mat-icon> All Users</h3>
      <table mat-table [dataSource]="users" class="tbl">
        <ng-container matColumnDef="username"><th mat-header-cell *matHeaderCellDef>Username</th><td mat-cell *matCellDef="let u">{{u.username}}</td></ng-container>
        <ng-container matColumnDef="fullName"><th mat-header-cell *matHeaderCellDef>Full Name</th><td mat-cell *matCellDef="let u">{{u.fullName}}</td></ng-container>
        <ng-container matColumnDef="role"><th mat-header-cell *matHeaderCellDef>Role</th><td mat-cell *matCellDef="let u"><span class="role-badge" [attr.data-role]="u.role">{{u.role}}</span></td></ng-container>
        <ng-container matColumnDef="status"><th mat-header-cell *matHeaderCellDef>Status</th><td mat-cell *matCellDef="let u"><span [class]="u.isActive?'st-active':'st-inactive'">{{u.isActive?'Active':'Inactive'}}</span></td></ng-container>
        <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef>Actions</th><td mat-cell *matCellDef="let u"><button mat-icon-button (click)="toggleStatus(u.id)"><mat-icon>{{u.isActive?'block':'check_circle'}}</mat-icon></button></td></ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr><tr mat-row *matRowDef="let r;columns:cols"></tr>
      </table>
    </div>
  `,
  styles: [`.sec{background:var(--fuska-bg-card);border-radius:16px;padding:24px;margin-bottom:16px;border:1px solid rgba(255,255,255,.04)}
    .sec h3{margin:0 0 16px;font-size:16px;font-weight:600;color:#fff;display:flex;align-items:center;gap:8px}
    .sec h3 mat-icon{color:var(--fuska-primary)} .abtn{background:var(--fuska-primary)!important;color:#fff!important;border-radius:10px!important;height:56px!important}
    .tbl{width:100%;background:transparent!important} .tbl th{color:#888!important;font-weight:600} .tbl td{color:#ccc!important}
    .role-badge{padding:4px 12px;border-radius:12px;font-size:12px;font-weight:600;background:var(--fuska-bg-surface);color:var(--fuska-primary-light)}
    .st-active{color:var(--fuska-success);font-weight:600} .st-inactive{color:var(--fuska-danger);font-weight:600}`]
})
export class UserManagementComponent implements OnInit {
  users: UserDto[] = []; nu: Partial<CreateUserRequest> = {};
  cols = ['username', 'fullName', 'role', 'status', 'actions'];
  constructor(private api: ApiService, private sb: MatSnackBar) {}
  ngOnInit() { this.load(); }
  load() { this.api.getUsers().subscribe(u => this.users = u); }
  add() { this.api.createUser(this.nu as CreateUserRequest).subscribe(() => { this.sb.open('User created', 'OK', { duration: 2000 }); this.nu = {}; this.load(); }); }
  toggleStatus(id: number) { this.api.toggleUserStatus(id).subscribe(() => this.load()); }
}
