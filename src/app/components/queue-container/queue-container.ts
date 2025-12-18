import { Component, OnInit } from '@angular/core';
import { SteamService } from '../../services/steam-service';
import { QuestionnaireService, WizardPreferences  } from '../../services/questionnaire-service';
import { GameDetails } from '../../models/game-details.model';

@Component({
  selector: 'app-queue-container',
  templateUrl: './queue-container.html',
  standalone: false,
  styleUrls: ['./queue-container.css']
})
export class QueueContainer implements OnInit {
  // State
  isLoading = true;
  queue: GameDetails[] = [];
  currentIndex = 0;

  // Filters
  prefs: WizardPreferences;

  constructor(
    private steamService: SteamService,
    private qService: QuestionnaireService
  ) {
    this.prefs = this.qService.getCurrentPreferences();
  }

  ngOnInit() {
    this.loadQueue();
  }

  loadQueue() {
    this.isLoading = true;
    const candidates = this.qService.getFilteredCandidates();
    const batch = candidates.slice(0, 10).map(g => g.appId);

    if (batch.length === 0) {
      this.isLoading = false;
      // Handle "No Games Found" case
      return;
    }

    // Deep Request (Server)
    this.steamService.getGameDetails(batch).subscribe(details => {
      // Apply Strict Filters (Genres, Scores) here
      // This is the genres match
      this.queue = this.applyStrictFilters(details);

      this.isLoading = false;
    });
  }

  applyStrictFilters(games: GameDetails[]): GameDetails[] {
    return games.filter(game => {
      // Genre Filter
      if (this.prefs.genres.length > 0) {
        if (!game.genres) return false;

        // Check if game has AT LEAST ONE of the selected genres
        const hasGenre = game.genres.some(g => this.prefs.genres.includes(g.description));

        if (!hasGenre) return false;
      }

      // Controller Filter (If Step 1 was Steam Deck/VR, we might want strict controller support)
      if (this.prefs.platform === 'steam_deck' || this.prefs.platform === 'vr') {
         // Check categories or controller_support string
         // If I get to this...
      }

      return true;
    });
  }
}