import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MovieService } from '../../services/movie';

@Component({
  selector: 'app-search',
  standalone: true,               
  imports: [CommonModule, FormsModule],  
  templateUrl: './search.html',
  styleUrls: ['./search.css']
})
export class Search {
  searchText: string = '';
  results: any[] = [];
  errorMessage: string = '';

  constructor(private movieService: MovieService) {}

  onSearch() {
    if (!this.searchText) return;

    this.movieService.searchMovies(this.searchText).subscribe({
      next: (data) => {
        if (data.Response === 'True') {
          this.results = data.Search;
          this.errorMessage = '';
        } else {
          this.results = [];
          this.errorMessage = data.Error;
        }
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Something went wrong. Please try again.';
      }
    });
  }
}
