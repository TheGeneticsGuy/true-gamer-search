import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { SteamService } from '../../services/steam-service';

@Component({
  selector: 'app-landing',
  templateUrl: './landing.html',
  standalone: false,
  styleUrls: ['./landing.css']
})
export class Landing {
  // Profile name will be user input or auto-loaded from previous session
  profileName = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required]
  });

  userInput: string = '';
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(private steamService: SteamService, private router: Router) {}

  // Quality of Life
   onLogin() {
    if (this.profileName.invalid) return;

    this.isLoading = true;
    this.errorMessage = '';

    // If the user name is valid, then we load the wizard
    this.steamService.login(this.profileName.value).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/wizard']);
      },
      // Or, we error and have them check again
      error: () => {
        this.isLoading = false;
        this.errorMessage =
          'Could not find the Steam profile. Please check name or enter a different.';
      }
    });
  }
}