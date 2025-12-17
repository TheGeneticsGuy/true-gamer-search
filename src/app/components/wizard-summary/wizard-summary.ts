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
    platform: 'pc',
    playerType: 'single',
    maxHours: 50,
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
      single: 'Solo Adventure',
      coop: 'Co-Op Campaign',
      multi: 'Multiplayer / PvP'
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
}