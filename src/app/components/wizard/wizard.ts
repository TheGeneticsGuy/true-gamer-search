import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { QuestionnaireService, WizardPreferences, LibraryStats } from '../../services/questionnaire-service';

@Component({
  selector: 'app-wizard',
  templateUrl: './wizard.html',
  standalone: false,
  styleUrls: ['./wizard.css']
})
export class Wizard implements OnInit {
  currentStep = 1;
  totalSteps = 3; // I will have this dynamically update as we build the path and
                  // choices are made.

  preferences: WizardPreferences;
  stats: LibraryStats = { total: 0, steamDeck: 0, vr: 0, single: 0, coop: 0, multi: 0 };

  constructor(private qService: QuestionnaireService, private router: Router) {
    this.preferences = this.qService.getCurrentPreferences();
  }

  ngOnInit() {
    // Subscribe to stats to update the button badges
    this.qService.stats$.subscribe(s => this.stats = s);
  }

  selectPlatform(platform: 'pc' | 'steam_deck' | 'vr') {
    this.preferences.platform = platform;

    // WIPE FUTURE SELECTIONS
    // If I change platform, maybe change plaeyr type? So ya, wipe
    this.qService.resetFutureSteps(1);

    this.nextStep();
  }

  selectPlayerType(type: 'single' | 'coop' | 'multi') {
    this.preferences.playerType = type;

    // WIPE TIME SETTINGS
    // Single player game at  50hrs is different than Multiplayer 50hrs, so different filters
    this.qService.resetFutureSteps(2);

    this.nextStep();
  }

  //Step forward in the wizard
  nextStep() {
    // Save current state
    this.qService.updatePreferences(this.preferences);

    if (this.currentStep < this.totalSteps) {
      this.currentStep++;
    } else {
      this.finishWizard();
    }
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
    } else {
      // If on Step 1, go back to Landing;
      this.router.navigate(['/']);
    }
  }

  // The "I'm Feeling Lucky" Bypass
  triggerRandomizer() {
    // Logic to route to queue with a "random" flag
    console.log('Randomizer Triggered');
    this.router.navigate(['/queue'], { queryParams: { mode: 'random' } });
  }

  finishWizard() {
    console.log('Wizard Complete', this.preferences);
    this.router.navigate(['/queue']); // Standard filter flow
  }
}