// src/app/pages/other/other.ts
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OtherService } from '../../services/other';

@Component({
  selector: 'app-other',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './other.html',
  styleUrl: './other.css'
})
export class Other implements OnInit {
  items: any[] = [];
  filteredItems: any[] = [];
  categories: string[] = [];
  searchTerm = '';
  selectedCategory = '';
  loading = true;
  expanded = new Set<number>();

  // edit state
  editingKey: number | null = null;
  editModel: any = null;
  saving = false;
  errorMsg = '';

  private cdr = inject(ChangeDetectorRef);

  constructor(private otherService: OtherService) { }

  ngOnInit(): void {
    this.loadItems();
  }

  private loadItems(): void {
    this.loading = true;
    this.expanded.clear(); // keys are list positions, so they shift after a reload
    this.otherService.getOtherList().subscribe({
      next: data => {
        this.items = data
          .map(i => ({
            ...i,
            searchText: [i.title, i.subtitle, i.contentText, i.contactText, i.category]
              .join(' ').toLowerCase()
          }))
          .sort((a, b) =>
            (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0) || a.key - b.key
          );
        this.categories = [...new Set(this.items.map(i => i.category).filter(Boolean))].sort();
        this.applyFilters();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Request failed', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  private applyFilters(): void {
    const term = this.searchTerm.trim().toLowerCase();

    this.filteredItems = this.items.filter(item => {
      const matchesCategory = !this.selectedCategory || item.category === this.selectedCategory;

      const text = (item.searchText ??
        [item.title, item.subtitle, item.contentText, item.contactText, item.category].join(' ')
      ).toLowerCase();

      return matchesCategory && (!term || text.includes(term));
    });
  }

  onSearch(value: string): void {
    this.searchTerm = value;
    this.applyFilters();
  }

  updateCategory(event: Event): void {
    this.selectedCategory = (event.target as HTMLSelectElement).value;
    this.applyFilters();
  }

  toggle(key: number): void {
    if (this.expanded.has(key)) {
      this.expanded.delete(key);
    } else {
      this.expanded.add(key);
    }
  }

  isExpanded(key: number): boolean {
    return this.expanded.has(key);
  }

  // ---------- Edit / Remove ----------

  private toInputValue(d: Date | null | undefined): string {
    if (!d) return '';
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  startEdit(item: any): void {
    this.errorMsg = '';
    this.editingKey = item.key;
    const dateInput = this.toInputValue(item.date);
    this.editModel = {
      title: item.title,
      subtitle: item.subtitle,
      contentRaw: item.contentRaw,
      contactRaw: item.contactRaw,
      category: item.category,
      date: dateInput,
      dateOriginal: dateInput
    };
  }

  cancelEdit(): void {
    this.editingKey = null;
    this.editModel = null;
  }

  saveEdit(item: any): void {
    if (!item.dbId) { this.errorMsg = 'This item has no database id.'; return; }
    const m = this.editModel;

    const payload = {
      id: Number(item.dbId),
      // if the date wasn't touched, send the original string back untouched
      when: m.date === m.dateOriginal ? item.when : (m.date ? `${m.date}:00` : null),
      title: m.title,
      subtitle: m.subtitle,
      content: m.contentRaw,
      contact: m.contactRaw,
      cat: m.category
    };

    this.saving = true;
    this.errorMsg = '';
    this.otherService.updateEvent(item.dbId, payload).subscribe({
      next: () => {
        this.saving = false;
        this.cancelEdit();
        this.loadItems();
      },
      error: err => {
        console.error('Update failed', err);
        this.errorMsg = 'Could not save changes.';
        this.saving = false;
        this.cdr.detectChanges();
      }
    });
  }

  remove(item: any): void {
    if (!item.dbId) { this.errorMsg = 'This item has no database id.'; return; }
    if (!confirm(`Delete "${item.title}"? This cannot be undone.`)) return;

    this.otherService.deleteEvent(item.dbId).subscribe({
      next: () => this.loadItems(),
      error: err => {
        console.error('Delete failed', err);
        this.errorMsg = 'Could not delete the event.';
        this.cdr.detectChanges();
      }
    });
  }
}