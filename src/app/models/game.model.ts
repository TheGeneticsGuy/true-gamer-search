export interface Game {
  appid: number;
  name: string;
  img_icon_url: string;
  playtime_forever: number; // Minutes

  steamDeckVerified?: boolean;
  tags?: string[]; // "Singleplayer", "Multiplayer", "VR", "Co-op"
  controllerSupport?: boolean;

  // Custom User Data
  status: 'Backlog' | 'Playing' | 'Completed' | 'Dropped';
  onWishlist: boolean;
}