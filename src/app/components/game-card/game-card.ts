import { Component, EventEmitter, Input, Output } from '@angular/core';
import { GameDetails } from '../../models/game-details.model';

@Component({
  selector: 'app-game-card',
  templateUrl: './game-card.html',
  standalone: false,
  styleUrls: ['./game-card.css']
})
export class GameCard {
  @Input() game!: GameDetails; // This will be the rich data
  @Output() nextEvent = new EventEmitter<void>();

  skip() {
    this.nextEvent.emit();
  }
}