import { Component, EventEmitter, Output, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,   
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './header.html',
  styleUrls: ['./header.css']   
})
export class Header {

  // Regular search
  searchText: string = '';
  
  // IMDb search
  imdbId: string = '';
  showImdbSearch: boolean = false;
  isSearching: boolean = false;

  @ViewChild('imdbInput') imdbInput!: ElementRef;

  // Output events
  @Output() searchEvent = new EventEmitter<string>();
  @Output() imdbSearchEvent = new EventEmitter<string>();
  @Output() closeImdbEvent = new EventEmitter<void>();

  // Regular search function
  onSearch() {
    if (!this.searchText.trim()) return;
    this.searchEvent.emit(this.searchText);
    this.searchText = '';
  }

  // Clear search
  clearSearch() {
    this.searchText = '';
  }

  // 👇 Open IMDb Search Panel
  openImdbSearch(event: Event) {
    event.preventDefault();
    this.showImdbSearch = true;
    
    // Focus input field after panel opens
    setTimeout(() => {
      if (this.imdbInput) {
        this.imdbInput.nativeElement.focus();
      }
    }, 100);
  }

  // 👇 Close IMDb Search Panel
  closeImdbSearch() {
    this.showImdbSearch = false;
    this.imdbId = ''; // Clear input
    this.isSearching = false;
    this.closeImdbEvent.emit();
  }

  // 👇 Fetch Movie by IMDb ID
  fetchByImdbId() {
    if (!this.imdbId.trim() || this.isSearching) return;
    
    this.isSearching = true;
    this.imdbSearchEvent.emit(this.imdbId);
  }

  // 👇 Set searching state (called from parent)
  setSearching(state: boolean) {
    this.isSearching = state;
    if (!state) {
      // If search completed successfully, close panel
      this.showImdbSearch = false;
      this.imdbId = '';
    }
  }

  // 👇 Reset IMDb search
  resetImdbSearch() {
    this.imdbId = '';
    this.isSearching = false;
  }
}