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
  totalSteps = 5;

  prefs!: WizardPreferences; // Declaring but not assigning yet til constructor
  stats: LibraryStats = { total: 0, steamDeck: 0, vr: 0, single: 0, coop: 0, multi: 0, wishlist: 0 };

  // Hardcoded Genre List - I chose popular genres
  availableGenres = [
    'Action',
    'Adventure',
    'RPG',
    'Strategy',
    'Simulation',
    'Indie',
    'RTS',
    'Racing',
    'Sports',
    'Horror',
    'Puzzle',
    'Platformer',
    'Sci-Fi',
    'Fantasy',
    'Shooter'
  ];

  // Multiplayer often has unique specific genres
  multiplayerGenres = [
    'Shooter',
    'Extraction',
    'Arena',
    'Hero',
    'Battle Royale',
    'MOBA',
    'MMO',
    'Survival',
    'Sandbox',
    'Fighting',
    'Brawler',
    'Sports',
    'Strategy',
    'Social',
    'Party'
  ];


  constructor(private qService: QuestionnaireService, private router: Router) {
    this.prefs = this.qService.getCurrentPreferences();
    // Subbing here so the local 'prefs' stays in sync if we reset it
    this.qService.preferences$.subscribe(p => this.prefs = { ...p });
  }

  ngOnInit() {
    this.qService.stats$.subscribe(s => this.stats = s);
  }

  // Update the summary instantly
  syncState() {
    this.qService.updatePreferences(this.prefs);
  }

  // WIZARD SELECTIONS
  selectPlatform(platform: 'pc' | 'steam_deck' | 'vr') {
    this.prefs.platform = platform;
    this.syncState();
    this.qService.resetFutureSteps(1);
    this.nextStep();
  }

  selectPlayerType(type: 'single' | 'coop' | 'multi') {
    this.prefs.playerType = type;
    this.syncState();
    this.qService.resetFutureSteps(2);
    this.nextStep();
  }

  toggleGenre(genre: string) {
    if (this.prefs.genres.includes(genre)) {
      this.prefs.genres = this.prefs.genres.filter(g => g !== genre);
    } else {
      this.prefs.genres.push(genre);
    }
    this.syncState();
  }

  selectScore(score: any) {
    this.prefs.minReviewScore = score;
    this.syncState();
  }

  // For Multiplayer Step 3 page
  selectActivity(minPlayers: number) {
    this.prefs.minPlayerCount = minPlayers;
    this.syncState();
    this.nextStep();
  }

  // NAV
  nextStep() {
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
      this.router.navigate(['/']); // Back to Landing
    }
  }

  triggerRandomizer() {
    this.router.navigate(['/queue'], { queryParams: { mode: 'random' } });
  }

  finishWizard() {
    this.syncState(); // Final save
    this.router.navigate(['/queue']);
  }
}