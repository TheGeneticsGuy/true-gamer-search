import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Game } from '../models/game.model';

export type ReviewScore = 'Overwhelmingly Positive' | 'Very Positive' | 'Positive' | 'Mostly Positive' | 'Mixed' | 'Mostly Negative' | 'Negative' | 'Very Negative' | 'Overwhelmingly Negative' | 'Any';

export interface WizardPreferences {
  showWishlist: boolean;          // Moved to Step 1 of wizard
  platform: 'pc' | 'steam_deck' | 'vr' | null;
  playerType: 'single' | 'coop' | 'multi' | null;
  maxHours: number;               // 9999 = "Any" - just placeholder
  minPlayerCount: number;         // (0 = Any, 1000 = Healthy, 10000 = Massive)
  genres: string[];
  minReviewScore: ReviewScore;
}

export interface LibraryStats {
  total: number;
  steamDeck: number;
  vr: number;
  single: number;
  coop: number; // As in, co-op, not coop lol
  multi: number;
  wishlist: number;
}

@Injectable({
  providedIn: 'root'
})
export class QuestionnaireService {
  // The Master List of all the games
  private masterLibrarySubject = new BehaviorSubject<Game[]>([]);
  private wishlistSubject = new BehaviorSubject<Game[]>([]);

  // The Calculated Stats (for the count on the wizard buttons)
  private statsSubject = new BehaviorSubject<LibraryStats>({ total: 0, steamDeck: 0, vr: 0, single: 0, coop: 0, multi: 0, wishlist: 0});
  public stats$ = this.statsSubject.asObservable();

  // User Preferences
  private initialState: WizardPreferences = {
    showWishlist: false,
    platform: null,      // Null means awaiting selection
    playerType: null,
    maxHours: 50,
    minPlayerCount: 0,
    genres: [],
    minReviewScore: 'Any'
  };

  // Created the Subject so other components (notably wizard-summary) can sub to it
  private preferencesSubject = new BehaviorSubject<WizardPreferences>(this.initialState);
  public preferences$ = this.preferencesSubject.asObservable();

  constructor() {}

  // Calling when SteamService finishes syncing the user's library
  setLibrary(games: Game[], wishlist: Game[]) {
    this.masterLibrarySubject.next(games);
    this.wishlistSubject.next(wishlist);
    this.calculateStats(games, wishlist);
  }

  // Counts the numbers of each of these
  private calculateStats(games: Game[], wishlist: Game[]) {
    const stats: LibraryStats = {
      total: games.length,
      steamDeck: games.filter(g => g.steamDeckVerified).length,
      vr: games.filter(g => g.tags?.includes('VR')).length,
      single: games.filter(g => g.tags?.includes('Singleplayer')).length,
      coop: games.filter(g=> g.tags?.includes('Co-op')).length,
      multi: games.filter(g => g.tags?.includes('Multiplayer')).length,
      wishlist: wishlist ? wishlist.length : 0,
    };
    this.statsSubject.next(stats);
  }

  updatePreferences(newPrefs: Partial<WizardPreferences>) {
    this.preferencesSubject.next({
      ...this.preferencesSubject.value,
      ...newPrefs
    });
  }

  getCurrentPreferences() {
    return this.preferencesSubject.value;
  }

  // If you go back to step 1, reset the wizard start
  resetFutureSteps(currentStep: number) {
    const current = { ...this.preferencesSubject.value };

    if (currentStep === 1) {
      current.playerType = null;
      current.maxHours = 50;
      current.genres = [];
      current.minReviewScore = 'Any';
    }
    if (currentStep === 2) {
      current.genres = [];
      current.minReviewScore = 'Any';
      // Reset hours if switching mode types, but keep default
      current.maxHours = 50;
      current.minPlayerCount = 0;
    }

    this.preferencesSubject.next(current);
  }

  // Randomizer
  getRandomGames(count: number): Game[] {
    let pool = [...this.masterLibrarySubject.value];

    if (this.preferencesSubject.value.showWishlist) {
      // Adding a flag to wishlist items so I can add a "BUY" button to redirect to Steam
      const wishGames = this.wishlistSubject.value.map(g => ({...g, onWishlist: true}));
      pool = [...pool, ...wishGames];
    }

    if (pool.length === 0) return [];

    const shuffled = pool.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  // This should be reset when swapping accounts
  clearLibrary() {
    this.masterLibrarySubject.next([]);
    this.wishlistSubject.next([]);
    this.statsSubject.next({ total: 0, steamDeck: 0, vr: 0, single: 0, coop: 0, multi: 0, wishlist: 0 });
    this.resetFutureSteps(1);
  }

  // Core filtering logic
  getFilteredCandidates(): Game[] {
    const allGames = this.masterLibrarySubject.value;

    console.log('--- DEBUG FILTER ---');
    console.log('Master Library Count:', allGames.length);
    console.log('Prefs:', this.preferencesSubject.value);

    const prefs = this.preferencesSubject.value;
    let pool: Game[] = [];

    // Need to Merge Library + Wishlist (if enabled) ?
    pool = [...allGames];
    if (prefs.showWishlist && this.wishlistSubject.value.length > 0) {
       const wish = this.wishlistSubject.value.map(g => ({...g, onWishlist: true}));
       pool = [...pool, ...wish];
    }

    // Time Filter (Only applies to owned games with playtime)
    // Wishlist games usually have 0 playtime, so we keep them
    if (prefs.maxHours < 100) {
      pool = pool.filter(g => {
        if (g.onWishlist) return true;
        const hours = g.playtime_forever / 60;
        return hours <= prefs.maxHours;
      });
    }

    // Shuffle - keeps it interesting
    return pool.sort(() => 0.5 - Math.random());
  }

}