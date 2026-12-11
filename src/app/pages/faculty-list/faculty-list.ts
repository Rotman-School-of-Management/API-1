
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FacultyService } from '../../services/faculty';

@Component({
  selector: 'app-faculty-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './faculty-list.html',
  styleUrl: './faculty-list.css'
})
export class FacultyList implements OnInit {

  facultyMembers: any[] = [];
  searchTerm = '';
  selectedDivision = '';

  // Autocomplete properties
  showSuggestions = false;
  selectedSuggestionIndex = -1;

  private cdr = inject(ChangeDetectorRef);

  constructor(private facultyService: FacultyService) { }

  ngOnInit(): void {
    this.facultyService.getFacultyList().subscribe(data => {
      this.facultyMembers = data;

      console.log('Sample faculty member:', this.facultyMembers[0]);
      this.cdr.detectChanges();
    });
  }

  // Existing faculty filtering
  get filteredFacultyMembers(): any[] {
    const searchTerm = this.searchTerm.trim().toLowerCase();

    return this.facultyMembers.filter(member => {
      const publicationTitles = (member.publications ?? [])
        .map((publication: any) => publication.title ?? '')
        .join(' ');

      const division = String(member.department ?? '').trim();

      const matchesDivision =
        !this.selectedDivision || division === this.selectedDivision;

      const matchesSearch =
        !searchTerm ||
        [member.fname, member.name, member.facultytitle, publicationTitles]
          .some(value =>
            String(value ?? '').toLowerCase().includes(searchTerm)
          );

      return matchesDivision && matchesSearch;
    });
  }

  // Existing division dropdown
  get divisions(): string[] {
    return [...new Set(this.facultyMembers
      .map(member => String(member.department ?? '').trim())
      .filter(Boolean))].sort();
  }

  // Build autocomplete suggestions
  get autocompleteSuggestions(): string[] {

    const term = this.searchTerm.trim().toLowerCase();

    if (!term) return [];

    const suggestions = this.facultyMembers.flatMap(member => [
      member.name,
      member.fname,
      member.facultytitle,

      ...(member.publications ?? []).map(
        (publication: any) => publication.title
      )
    ]);

    return [...new Set(
      suggestions
        .filter(value =>
          String(value ?? '').toLowerCase().includes(term)
        )
        .map(value => String(value).trim())
        .filter(Boolean)
    )].slice(0, 8);
  }

  // Highlight matching search text in pink
highlightMatch(suggestion: string): string {

  const term = this.searchTerm.trim();

  if (!term) return suggestion;

  const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const regex = new RegExp(escapedTerm, 'gi');

  return suggestion.replace(
    regex,
    (match) => `<span class="highlight-match">${match}</span>`
  );
}

  // Search input
  updateSearchTerm(event: Event): void {
    this.searchTerm = (event.target as HTMLInputElement).value;
    this.showSuggestions = true;
    this.selectedSuggestionIndex = -1;
  }

  // Select autocomplete suggestion
  selectSuggestion(suggestion: string): void {
    this.searchTerm = suggestion;
    this.showSuggestions = false;
    this.selectedSuggestionIndex = -1;
  }

  // Hide suggestions when leaving search box
  hideSuggestions(): void {
    setTimeout(() => {
      this.showSuggestions = false;
    }, 150);
  }

  // Keyboard navigation
  onSearchKeydown(event: KeyboardEvent): void {

    const suggestions = this.autocompleteSuggestions;

    if (!suggestions.length) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();

      this.selectedSuggestionIndex =
        Math.min(
          this.selectedSuggestionIndex + 1,
          suggestions.length - 1
        );
    }

    else if (event.key === 'ArrowUp') {
      event.preventDefault();

      this.selectedSuggestionIndex =
        Math.max(this.selectedSuggestionIndex - 1, 0);
    }

    else if (event.key === 'Enter' &&
             this.selectedSuggestionIndex >= 0) {

      event.preventDefault();

      this.selectSuggestion(
        suggestions[this.selectedSuggestionIndex]
      );
    }

    else if (event.key === 'Escape') {
      this.showSuggestions = false;
    }
  }

  // Existing division selection
  updateDivision(event: Event): void {
    this.selectedDivision = (event.target as HTMLSelectElement).value;
  }

}
