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
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/api.service';
import { ItemDto, CategoryDto } from '../../core/models';

@Component({
  selector: 'app-menu-management',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatTableModule, MatSlideToggleModule, MatSnackBarModule],
  template: `
    <h1 style="font-size:28px;font-weight:700;color:#fff;margin:0 0 4px">Menu Management</h1>
    <p style="color:#888;margin:0 0 24px;font-size:14px">Manage categories and menu items</p>
    <div class="sec"><h3><mat-icon>category</mat-icon> Categories</h3>
      <div style="display:flex;gap:12px;align-items:flex-start">
        <mat-form-field appearance="outline"><mat-label>New Category</mat-label><input matInput [(ngModel)]="newCat"></mat-form-field>
        <button mat-flat-button (click)="addCat()" [disabled]="!newCat" class="abtn"><mat-icon>add</mat-icon> Add</button>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">@for(c of cats;track c.id){<span class="chip">{{c.categoryName}}</span>}</div>
    </div>
    <div class="sec"><h3><mat-icon>add_circle</mat-icon> Add Item</h3>
      <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start">
        <mat-form-field appearance="outline"><mat-label>Name</mat-label><input matInput [(ngModel)]="ni.itemName"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Category</mat-label><mat-select [(ngModel)]="ni.categoryId">@for(c of cats;track c.id){<mat-option [value]="c.id">{{c.categoryName}}</mat-option>}</mat-select></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Price</mat-label><input matInput type="number" [(ngModel)]="ni.price"></mat-form-field>
        <button mat-flat-button (click)="addItem()" class="abtn" [disabled]="!ni.itemName||!ni.categoryId||!ni.price"><mat-icon>add</mat-icon> Add</button>
      </div>
    </div>
    <div class="sec"><h3><mat-icon>restaurant_menu</mat-icon> All Items</h3>
      <table mat-table [dataSource]="items" class="tbl">
        <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Name</th><td mat-cell *matCellDef="let i">{{i.itemName}}</td></ng-container>
        <ng-container matColumnDef="category"><th mat-header-cell *matHeaderCellDef>Category</th><td mat-cell *matCellDef="let i">{{i.categoryName}}</td></ng-container>
        <ng-container matColumnDef="price"><th mat-header-cell *matHeaderCellDef>Price</th><td mat-cell *matCellDef="let i">৳{{i.price}}</td></ng-container>
        <ng-container matColumnDef="available"><th mat-header-cell *matHeaderCellDef>Available</th><td mat-cell *matCellDef="let i"><mat-slide-toggle [checked]="i.isAvailable" (change)="toggle(i)" color="primary"></mat-slide-toggle></td></ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr><tr mat-row *matRowDef="let r;columns:cols"></tr>
      </table>
    </div>
  `,
  styles: [`.sec{background:var(--fuska-bg-card);border-radius:16px;padding:24px;margin-bottom:16px;border:1px solid rgba(255,255,255,.04)}
    .sec h3{margin:0 0 16px;font-size:16px;font-weight:600;color:#fff;display:flex;align-items:center;gap:8px}
    .sec h3 mat-icon{color:var(--fuska-primary)} .abtn{background:var(--fuska-primary)!important;color:#fff!important;border-radius:10px!important;height:56px!important}
    .chip{background:var(--fuska-bg-surface);color:var(--fuska-primary-light);padding:6px 16px;border-radius:20px;font-size:13px}
    .tbl{width:100%;background:transparent!important} .tbl th{color:#888!important;font-weight:600;border-bottom-color:rgba(255,255,255,.06)!important}
    .tbl td{color:#ccc!important;border-bottom-color:rgba(255,255,255,.04)!important}`]
})
export class MenuManagementComponent implements OnInit {
  items: ItemDto[] = []; cats: CategoryDto[] = []; newCat = ''; ni: Partial<ItemDto> = {};
  cols = ['name', 'category', 'price', 'available'];
  constructor(private api: ApiService, private sb: MatSnackBar) {}
  ngOnInit() { this.load(); }
  load() { this.api.getCategories().subscribe(c => this.cats = c); this.api.getItems().subscribe(i => this.items = i); }
  addCat() { this.api.createCategory({ categoryName: this.newCat }).subscribe(() => { this.sb.open('Added', 'OK', { duration: 2000 }); this.newCat = ''; this.load(); }); }
  addItem() { this.api.createItem(this.ni as ItemDto).subscribe(() => { this.sb.open('Added', 'OK', { duration: 2000 }); this.ni = {}; this.load(); }); }
  toggle(i: ItemDto) { this.api.updateItem(i.id!, { ...i, isAvailable: !i.isAvailable }).subscribe(() => this.load()); }
}
