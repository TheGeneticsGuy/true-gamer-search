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
    const map = { pc: 'Desktop / Laptop', steam_deck: 'Steam Deck', vr: 'VR Headset' };
    return map[this.prefs.platform];
  }

  getPlayerLabel(): string {
    const map = { single: 'Single-Player', coop: 'Co-Op Campaign', multi: 'Multiplayer / PvP' };
    return map[this.prefs.playerType];
  }
}