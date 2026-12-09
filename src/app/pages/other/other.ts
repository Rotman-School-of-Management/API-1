// src/app/pages/other/other.ts
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OtherService } from '../../services/other';

@Component({
  selector: 'app-other',
  standalone: true,
  imports: [CommonModule],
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

  private cdr = inject(ChangeDetectorRef);

  constructor(private otherService: OtherService) { }

  ngOnInit(): void {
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
    console.log('search:', value, '-> matches:', this.filteredItems.length);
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
}