
export interface Location {
  locationName: string;
  latitude: number;
  longitude: number;
}

export interface MineralInfo {
  name: string;
  description: string;
  chemicalFormula: string;
  crystalSystem: string;
  hardness: string;
  color: string[];
  streak: string;
  luster: string;
  funFact: string;
  principalLocations: Location[];
}