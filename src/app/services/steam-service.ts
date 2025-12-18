import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';
import { Game } from '../models/game.model';
import { environment } from '../../environments/environment.development';
import { GameDetails } from '../models/game-details.model';
import { QuestionnaireService } from './questionnaire-service';

export interface SteamUser {
  steamId: string;
  username: string;
  avatarUrl: string;
  lastSync?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class SteamService {
  private gamesUrl = `${environment.apiUrl}/games`;
  private authUrl = `${environment.apiUrl}/steam`;

  // This allows any component to know WHO is logged in instantly
  private currentUserSubject = new BehaviorSubject<SteamUser | null>(null);
  // Creating a read-only version of the user data stream
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private qService: QuestionnaireService) {
    const savedUser = localStorage.getItem('tgs_user');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      this.currentUserSubject.next(user);

      // Auto-get library on reload!
      this.getLibrary(user.steamId).subscribe(res => {
        this.qService.setLibrary(res.games, res.wishlist);
      });
    }
  }

  // Login Method
  login(input: string) {
    return this.http.post<{ message: string, user: SteamUser }>(`${this.authUrl }/auth`, { input }).pipe(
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
    }>
    (`${this.gamesUrl}/sync`, { steamId });
  }

  // This is used on page load if already logged in.
  getLibrary(steamId: string) {
    return this.http.get<{
      games: Game[],
      wishlist: Game[]

    }>
    (`${this.gamesUrl}/library/${steamId}`);
  }

  // If you reload after updating it will reload old user, so need to udpate the local storage too
  updateCachedUser(updatedUser: SteamUser) {
    // Update the Observable so all subs get new date
    this.currentUserSubject.next(updatedUser);
    localStorage.setItem('tgs_user', JSON.stringify(updatedUser));
  }

  getGameDetails(appIds: number[]) {
    return this.http.post<GameDetails[]>(`${this.gamesUrl}/details`, { appIds });
  }

}