import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MovieService } from '../../services/movie';


@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home implements OnInit {
  // Search properties
  searchQuery: string = '';
  imdbId: string = '';
  movies: any[] = [];
  selectedMovie: any = null;
  
  // UI state
  isLoading: boolean = false;
  errorMessage: string = '';
  
  // Pagination
  currentPage: number = 1;
  totalResults: string = '';
  totalPages: number = 0;
  paginationPages: number[] = [];
  
  // Top rated
  topRatedMovies: any[] = [];
  topRatedLoading: boolean = true;

  constructor(private movieService: MovieService) {}

  ngOnInit(): void {
    // Load initial movies
    this.searchQuery = 'Inception';
    this.onSearch();
    
    // Load top rated movies
    this.loadTopRated();
  }

  onSearch(): void {
    if (!this.searchQuery.trim()) return;
    
    this.isLoading = true;
    this.errorMessage = '';
    this.selectedMovie = null;
    
    this.movieService.searchMovies(this.searchQuery, this.currentPage).subscribe({
      next: (data) => {
        this.movies = data.Search || [];
        this.totalResults = data.totalResults;
        this.totalPages = Math.ceil(parseInt(data.totalResults) / 10);
        this.calculatePaginationPages();
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = err.message;
        this.movies = [];
        this.totalResults = '';
        this.totalPages = 0;
        this.isLoading = false;
      }
    });
  }

  changePage(page: number): void {
    if (page === this.currentPage) return;
    this.currentPage = page;
    this.onSearch();
  }

  calculatePaginationPages(): void {
    const windowSize = 5;
    let start = Math.max(1, this.currentPage - Math.floor(windowSize / 2));
    const end = Math.min(this.totalPages, start + windowSize - 1);
    start = Math.max(1, end - windowSize + 1);
    
    this.paginationPages = [];
    for (let i = start; i <= end; i++) {
      this.paginationPages.push(i);
    }
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.movies = [];
    this.totalResults = '';
    this.totalPages = 0;
    this.errorMessage = '';
    this.selectedMovie = null;
  }

  fetchByImdbId(): void {
    if (!this.imdbId.trim()) return;
    this.showDetails(this.imdbId);
  }

  showDetails(imdbId: string): void {
    this.isLoading = true;
    
    this.movieService.getMovieById(imdbId).subscribe({
      next: (movie) => {
        this.selectedMovie = movie;
        this.isLoading = false;
        // Scroll to details
        setTimeout(() => {
          const element = document.getElementById('details-panel');
          element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      },
      error: (err) => {
        this.errorMessage = err.message;
        this.isLoading = false;
      }
    });
  }

  loadTopRated(): void {
    this.topRatedLoading = true;
    this.movieService.getTopRatedMovies().subscribe({
      next: (movies) => {
        this.topRatedMovies = movies;
        this.topRatedLoading = false;
      },
      error: (err) => {
        console.error('Error loading top rated:', err);
        this.topRatedLoading = false;
      }
    });
  }

  discoverRandom(): void {
    this.movieService.discoverRandom().subscribe({
      next: (data) => {
        this.movies = data.Search || [];
        this.totalResults = data.totalResults;
        this.totalPages = Math.ceil(parseInt(data.totalResults) / 10);
        this.calculatePaginationPages();
        this.currentPage = 1;
        this.errorMessage = '';
        this.selectedMovie = null;
      },
      error: (err) => {
        this.errorMessage = err.message;
      }
    });
  }
}