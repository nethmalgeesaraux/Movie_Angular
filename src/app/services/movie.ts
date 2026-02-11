import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, catchError, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MovieService {
  private apiKey = 'fc1fef96';
  private apiUrl = 'https://www.omdbapi.com/';

  // Random keywords for discover feature
  private randomKeywords = [
    "space", "friendship", "love", "war", "future", "doctor", "dream", "spy",
    "galaxy", "robot", "detective", "crime", "adventure", "king", "queen",
    "magic", "time", "alien", "classic", "heist"
  ];

  // Top rated movie IDs
  private topRatedIds = [
    "tt0111161", "tt0068646", "tt0468569", "tt0109830", "tt0133093", 
    "tt0167260", "tt0120737", "tt1375666", "tt0816692",
    "tt0110912", "tt0120815"
  ];

  constructor(private http: HttpClient) { }

  searchMovies(query: string, page: number = 1): Observable<any> {
    const params = {
      s: query,
      page: page.toString(),
      apikey: this.apiKey
    };
    
    return this.http.get(this.apiUrl, { params }).pipe(
      map((response: any) => {
        if (response.Response === 'False') {
          throw new Error(response.Error || 'No movies found');
        }
        return response;
      }),
      catchError(this.handleError)
    );
  }

  getMovieById(imdbId: string, plot: string = 'full'): Observable<any> {
    const params = {
      i: imdbId,
      plot: plot,
      apikey: this.apiKey
    };
    
    return this.http.get(this.apiUrl, { params }).pipe(
      map((response: any) => {
        if (response.Response === 'False') {
          throw new Error(response.Error || 'Movie not found');
        }
        return response;
      }),
      catchError(this.handleError)
    );
  }

  getTopRatedMovies(): Observable<any[]> {
    // OMDb doesn't have a direct top rated endpoint, so we fetch by IDs
    const requests = this.topRatedIds.map(id => 
      this.getMovieById(id, 'short').pipe(
        catchError(() => this.createFallbackMovie(id))
      )
    );
    
    return new Observable(observer => {
      Promise.all(requests.map(req => req.toPromise()))
        .then(results => {
          observer.next(results.filter(movie => movie !== null));
          observer.complete();
        })
        .catch(err => observer.error(err));
    });
  }

  discoverRandom(): Observable<any> {
    const randomKeyword = this.randomKeywords[
      Math.floor(Math.random() * this.randomKeywords.length)
    ];
    return this.searchMovies(randomKeyword, 1);
  }

  private createFallbackMovie(id: string): Observable<any> {
    return new Observable(observer => {
      observer.next({
        imdbID: id,
        Title: 'Movie not available',
        Year: 'N/A',
        Poster: 'N/A',
        Type: 'movie'
      });
      observer.complete();
    });
  }

  private handleError(error: any): Observable<never> {
    let errorMessage = 'An error occurred';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      errorMessage = error.error?.Error || `Error Code: ${error.status}`;
    }
    return throwError(() => new Error(errorMessage));
  }
}