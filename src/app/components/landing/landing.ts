import { Component, OnInit } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { SteamService, SteamUser } from '../../services/steam-service';
import { QuestionnaireService } from '../../services/questionnaire-service';

@Component({
  selector: 'app-landing',
  templateUrl: './landing.html',
  standalone: false,
  styleUrls: ['./landing.css']
})
export class Landing implements OnInit {
  profileName = new FormControl('', { nonNullable: true, validators: [Validators.required] });

  // UI State
  isLoading: boolean = false;
  errorMessage: string = '';

  // If logged in showing the sync view instead of the user input view
  foundUser: SteamUser | null = null;

  // For the UI
  totalGames: number = 0;
  cooldownMinutes: number = 0;
  syncInterval: any;

  constructor(
    private steamService: SteamService,
    private qService: QuestionnaireService,
    private router: Router
  ) {}

  ngOnInit() {
    // Check if user is already remembered in Service/Local Storage
    const cached = this.steamService.getCurrentUser();
    if (cached) {
      this.foundUser = cached;
      this.calculateCooldown();
      this.loadLocalStats();
    }
  }

  loadLocalStats() {
    if (!this.foundUser) return;
    this.steamService.getLibrary(this.foundUser.steamId).subscribe(res => {
      this.totalGames = res.games.length;
      //  Also update the Questionnaire Service
      this.qService.setLibrary(res.games, res.wishlist);
    });
  }


  // Find the User
  onFindUser() {
    if (this.profileName.invalid) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.steamService.login(this.profileName.value).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.foundUser = response.user;
        this.calculateCooldown();

        // Check if this user has games in DB immediately!
        this.loadLocalStats();
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Could not find Steam profile. Check the name.';
      }
    });
  }

  // Sync Data (use limitedly - don't want to burn my API key from steam)
  onSync() {
    if (!this.foundUser) return;

    this.isLoading = true;

    this.steamService.syncLibrary(this.foundUser.steamId).subscribe({
      next: (response) => {
        this.totalGames = response.libraryCount;
        this.foundUser!.lastSync = new Date(); // Reset time
        this.steamService.updateCachedUser(this.foundUser!); // Update local storage
        this.qService.setLibrary(response.games, response.wishlist);

        // Stop Loading & Recalculate Cooldown
        this.isLoading = false;
        this.calculateCooldown();
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = 'Sync failed. Is your Game List set to Public?';
      }
    });
  }

  // --- COOLDOWN LOGIC ---
  calculateCooldown() {

    if (this.totalGames === 0) {
      this.cooldownMinutes = 0;
      return;
    }

    if (!this.foundUser?.lastSync) return;

    const last = new Date(this.foundUser.lastSync).getTime();
    const now = new Date().getTime();
    const diffMs = now - last;
    const fifteenMinutes = 15 * 60 * 1000;

    if (diffMs < fifteenMinutes) {
      const remainingMs = fifteenMinutes - diffMs;
      this.cooldownMinutes = Math.ceil(remainingMs / 60000);

      // Auto-refresh the minute counter every minute
      if (!this.syncInterval) {
        this.syncInterval = setInterval(() => this.calculateCooldown(), 60000);
      }
    } else {
      this.cooldownMinutes = 0;
      if (this.syncInterval) clearInterval(this.syncInterval);
    }
  }

  // Skip sync if they just did it recently
  onSkipSync() {
    if (!this.foundUser) return;

    // We assume data exists in Mongo, we just fetch it quickly
    this.isLoading = true;
    this.steamService.getLibrary(this.foundUser.steamId).subscribe({
      next: (response) => {
        // TODO: Add wishlist fetch here too. Right now it's just games owned.
        this.qService.setLibrary(response.games, []);
        this.isLoading = false;
        this.router.navigate(['/wizard']);
      },
      error: () => this.isLoading = false
    });
  }

   onLogout() {
    // Need to reset the local vars if logging out.
    this.steamService.logout();
    this.qService.clearLibrary();
    this.foundUser = null;
    this.profileName.reset();
    this.totalGames = 0;
    this.cooldownMinutes = 0;

    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  onStartSearch() {
    if (!this.foundUser) return;
    this.isLoading = true;

    // This calls the GET route /api/games/library/:id
    this.steamService.getLibrary(this.foundUser.steamId).subscribe({
      next: (response) => {
        // We assume response has { games: [], wishlist: [] }
        this.qService.setLibrary(response.games, response.wishlist || []);
        this.isLoading = false;
        this.router.navigate(['/wizard']);
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
        this.errorMessage = 'Could not load library. Try Syncing first.';
      }
    });
  }

}