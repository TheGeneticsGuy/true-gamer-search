import { Component, OnInit } from '@angular/core';
import { QuestionnaireService, WizardPreferences } from '../../services/questionnaire-service';

@Component({
  selector: 'app-wizard-summary',
  templateUrl: './wizard-summary.html',
  standalone: false,
  styleUrls: ['./wizard-summary.css']
})
export class WizardSummary implements OnInit {
  prefs: WizardPreferences = { // just the default vals
    platform: null,
    playerType: null,
    maxHours: 50,
    minPlayerCount: 0,
    genres: [],
    minReviewScore: 'Any',
    showWishlist: false
  };

  constructor(private qService: QuestionnaireService) {}

  ngOnInit() {
    // Ok, I think I got it - subscrube to the service - MAGIC!
    // As soon as the slider moves in other component, then this updates too.
    this.qService.preferences$.subscribe(p => this.prefs = p);
  }

  // Helper for display
  getPlatformLabel(): string {
    if (!this.prefs.platform) {
      return 'Awaiting Selection';
    }

    const map = {
      pc: 'Desktop / PC',
      steam_deck: 'Steam Deck',
      vr: 'VR Headset'
    };

    return map[this.prefs.platform];
  }

  getPlayerLabel(): string {
    // 1. Handle the null case
    if (!this.prefs.playerType) {
      return 'Awaiting Selection';
    }

    const map = {
      single: 'Single-Player',
      coop: 'Co-Op',
      multi: 'Multiplayer'
    };

    return map[this.prefs.playerType];
  }

  getScoreLabel(): string {
    const s = this.prefs.minReviewScore;
    if (s === 'Any') return 'Any Score';
    if (s === 'Overwhelmingly Positive') return 'Overwhelmingly Pos.';
    if (s === 'Overwhelmingly Negative') return 'Overwhelmingly Neg.';
    return s; // 'Positive', 'Mixed', etc.
  }

  restart() {
    this.qService.resetFutureSteps(1); // Reset everything
    // Should I just route to /wizard again which resets the component state?? Maybe...
    window.location.reload();
  }

  // Let's cleanup the color look:

  getModeColor(): string {
    switch (this.prefs.playerType) {
      case 'single': return 'text-primary'; // Blue
      case 'coop': return 'text-success';   // Green
      case 'multi': return 'text-danger';   // Red
      default: return 'text-muted';
    }
  }

  // Helper for Score Color
  getScoreColor(): string {
    switch (this.prefs.minReviewScore) {
      case 'Overwhelmingly Positive':
      case 'Very Positive':
        return 'text-success'; // Green
      case 'Positive':
      case 'Mostly Positive':
        return 'text-info';    // Cyan/Blue
      case 'Mixed':
        return 'text-warning'; // Yellow/Orange
      case 'Mostly Negative':
      case 'Negative':
      case 'Very Negative':
      case 'Overwhelmingly Negative':
        return 'text-danger';  // Red
      case 'Any':
        return 'text-primary'; // Standard Blue
      default:
        return 'text-muted';
    }
  }

}