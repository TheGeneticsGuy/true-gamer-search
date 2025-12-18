export interface GameDetails {
  appId: number;
  name: string;
  shortDescription: string;
  headerImage: string;
  backgroundImage: string;
  developers: string[];
  releaseDate: string;
  controllerSupport?: string;
  categories?: { id: number, description: string }[];
  genres?: { id: string, description: string }[];
  metacritic?: number;
}