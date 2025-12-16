import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface SteamUser {
  steamId: string;
  username: string;
  avatarUrl: string;
}

@Injectable({
  providedIn: 'root'
})
export class SteamService {
  private apiUrl = `${environment.apiUrl}/steam`;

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
  }

  // Login Method
  login(input: string) {
    return this.http.post<{ message: string, user: SteamUser }>(`${this.apiUrl}/auth`, { input }).pipe(
      tap(response => {
        // 1. Update State
        this.currentUserSubject.next(response.user);
        // 2. Save to LocalStorage (Persist session)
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
}