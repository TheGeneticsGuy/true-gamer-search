import { Component } from '@angular/core';
import { SteamService, SteamUser } from '../../services/steam-service';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  standalone: false,
  styleUrls: ['./header.css']
})
export class Header {
  user: SteamUser | null = null;

  constructor(private steamService: SteamService) {
    // Subscribing to the user state
    this.steamService.currentUser$.subscribe(u => this.user = u);
  }
}