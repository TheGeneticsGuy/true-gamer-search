import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';
import { Game } from '../models/game.model';
import { environment } from '../../environments/environment.development';

export interface SteamUser {
  steamId: string;
  username: string;
  avatarUrl: string;
}

@Injectable({
  providedIn: 'root'
})
export class SteamService {
  private gamesUrl = `${environment.apiUrl}/steam`;

  // This allows any component to know WHO is logged in instantly
  private currentUserSubject = new BehaviorSubject<SteamUser | null>(null);
  // Creating a read-only version of the user data stream
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    // Auto-login if found in LocalStorage
    const savedUser = localStorage.getItem('tgs_user');
    if (savedUser) {
      this.currentUserSubject.next(JSON.parse(savedUser));
    }
    console.log(this.gamesUrl);
  }

  // Login Method
  login(input: string) {
    return this.http.post<{ message: string, user: SteamUser }>(`${this.gamesUrl }/auth`, { input }).pipe(
      tap(response => {
        // Update State
        this.currentUserSubject.next(response.user);
        // Save to LocalStorage
        localStorage.setItem('tgs_user', JSON.stringify(response.user));
      })
    );
  }

  logout() {
    localStorage.removeItem('tgs_user');
    this.currentUserSubject.next(null);
  }

  // Helper to get current value without subscribing
  getCurrentUser(): SteamUser | null {
    return this.currentUserSubject.value;
  }

  syncLibrary(steamId: string) {
    return this.http.post<{
      message: string,
      libraryCount: number,
      wishlistCount: number,
      games: Game[],
      wishlist: Game[]
    }>(`${this.gamesUrl}/sync`, { steamId });
  }

  // This is used on page load if already logged in.
  getLibrary(steamId: string) {
    return this.http.get<{ games: Game[] }>(`${this.gamesUrl}/library/${steamId}`);
  }



}