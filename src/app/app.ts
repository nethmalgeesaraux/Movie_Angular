import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Search } from './components/search/search';
import { Header } from './components/header/header';


@Component({
  selector: 'app-root',
  standalone: true,              
  imports: [Header,Search, RouterModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent {}
