import { Component, OnInit } from '@angular/core';
import { SteamService } from '../../services/steam-service';
import { QuestionnaireService, WizardPreferences  } from '../../services/questionnaire-service';
import { GameDetails } from '../../models/game-details.model';
import { Game } from '../../models/game.model';

@Component({
  selector: 'app-queue-container',
  templateUrl: './queue-container.html',
  standalone: false,
  styleUrls: ['./queue-container.css']
})
export class QueueContainer implements OnInit {
  // State
  isLoading = true;
  candidates: Game[] = [];
  queue: GameDetails[] = [];
  targetQueueSize = 10;
  batchCount = 0;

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

    // 1. Get ALL valid candidates based on Time/Wishlist (ignoring Genre for now)
    this.candidates = this.qService.getFilteredCandidates();

    this.processNextBatch();
  }

  processNextBatch() {
    // Stop if we have enough games OR no more candidates
    this.batchCount++;
    if (this.queue.length >= this.targetQueueSize || this.candidates.length === 0) {
      this.isLoading = false;
      console.log('Finished1`')
      return;
    }

    // Take next 10 candidates
    const batch = this.candidates.splice(0, 10).map(g => g.appId);

    // Fetch Details
    this.steamService.getGameDetails(batch).subscribe(details => {
      // Apply Strict Genre Filters here
      const matches = this.applyStrictFilters(details);

      this.queue = [...this.queue, ...matches];

      // Recursive call: Try to fill the rest of the queue
      this.processNextBatch();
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

  nextGame() {
    // Remove first item from the queue
    this.queue.shift();

    // If we are running low on games gonna fetch data in the background
    if (this.queue.length < 3) {
      this.processNextBatch();
    }
  }

}