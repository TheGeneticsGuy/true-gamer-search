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
    }
  }

  // Find the User
  onFindUser() {
    if (this.profileName.invalid) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.steamService.login(this.profileName.value).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.foundUser = response.user; // Switching the UI to the found state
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
        console.log(`Synced ${response.libraryCount} games and ${response.wishlistCount} wishlist items.`);

        // Pass data to Questionnaire Service
        this.qService.setLibrary(response.games, response.wishlist);

        this.isLoading = false;
        this.router.navigate(['/wizard']);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = 'Sync failed. Is your Game List set to Public?';
        console.error(err);
      }
    });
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
    this.steamService.logout();
    this.foundUser = null;
    this.profileName.reset();
  }
}