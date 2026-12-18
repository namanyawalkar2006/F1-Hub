import type {
  NormalizedConstructorStanding,
  NormalizedDriverStanding,
} from './types';

export const OFFICIAL_2026_STANDINGS_SOURCE =
  'https://api.jolpi.ca/ergast/f1/2026/';

export const OFFICIAL_2026_DRIVER_STANDINGS: NormalizedDriverStanding[] = [
  { driver_id: 'antonelli', position: 1, points: 442, wins: 10, driver_number: 12, driver_code: 'ANT', given_name: 'Andrea Kimi', family_name: 'Antonelli', full_name: 'Andrea Kimi Antonelli', nationality: 'Italian', team_name: 'Mercedes', constructor_id: 'mercedes' },
  { driver_id: 'max_verstappen', position: 2, points: 341, wins: 5, driver_number: 3, driver_code: 'VER', given_name: 'Max', family_name: 'Verstappen', full_name: 'Max Verstappen', nationality: 'Dutch', team_name: 'Red Bull', constructor_id: 'red_bull' },
  { driver_id: 'russell', position: 3, points: 294, wins: 3, driver_number: 63, driver_code: 'RUS', given_name: 'George', family_name: 'Russell', full_name: 'George Russell', nationality: 'British', team_name: 'Mercedes', constructor_id: 'mercedes' },
  { driver_id: 'norris', position: 4, points: 284, wins: 3, driver_number: 1, driver_code: 'NOR', given_name: 'Lando', family_name: 'Norris', full_name: 'Lando Norris', nationality: 'British', team_name: 'McLaren', constructor_id: 'mclaren' },
  { driver_id: 'hamilton', position: 5, points: 283, wins: 1, driver_number: 44, driver_code: 'HAM', given_name: 'Lewis', family_name: 'Hamilton', full_name: 'Lewis Hamilton', nationality: 'British', team_name: 'Ferrari', constructor_id: 'ferrari' },
  { driver_id: 'leclerc', position: 6, points: 262, wins: 1, driver_number: 16, driver_code: 'LEC', given_name: 'Charles', family_name: 'Leclerc', full_name: 'Charles Leclerc', nationality: 'Monegasque', team_name: 'Ferrari', constructor_id: 'ferrari' },
  { driver_id: 'piastri', position: 7, points: 200, wins: 0, driver_number: 81, driver_code: 'PIA', given_name: 'Oscar', family_name: 'Piastri', full_name: 'Oscar Piastri', nationality: 'Australian', team_name: 'McLaren', constructor_id: 'mclaren' },
  { driver_id: 'hadjar', position: 8, points: 130, wins: 0, driver_number: 6, driver_code: 'HAD', given_name: 'Isack', family_name: 'Hadjar', full_name: 'Isack Hadjar', nationality: 'French', team_name: 'Red Bull', constructor_id: 'red_bull' },
  { driver_id: 'lawson', position: 9, points: 91, wins: 0, driver_number: 30, driver_code: 'LAW', given_name: 'Liam', family_name: 'Lawson', full_name: 'Liam Lawson', nationality: 'New Zealander', team_name: 'RB F1 Team', constructor_id: 'rb' },
  { driver_id: 'gasly', position: 10, points: 54, wins: 0, driver_number: 10, driver_code: 'GAS', given_name: 'Pierre', family_name: 'Gasly', full_name: 'Pierre Gasly', nationality: 'French', team_name: 'Alpine F1 Team', constructor_id: 'alpine' },
  { driver_id: 'arvid_lindblad', position: 11, points: 38, wins: 0, driver_number: 41, driver_code: 'LIN', given_name: 'Arvid', family_name: 'Lindblad', full_name: 'Arvid Lindblad', nationality: 'British', team_name: 'RB F1 Team', constructor_id: 'rb' },
  { driver_id: 'colapinto', position: 12, points: 35, wins: 0, driver_number: 43, driver_code: 'COL', given_name: 'Franco', family_name: 'Colapinto', full_name: 'Franco Colapinto', nationality: 'Argentine', team_name: 'Alpine F1 Team', constructor_id: 'alpine' },
  { driver_id: 'bearman', position: 13, points: 24, wins: 0, driver_number: 87, driver_code: 'BEA', given_name: 'Oliver', family_name: 'Bearman', full_name: 'Oliver Bearman', nationality: 'British', team_name: 'Haas F1 Team', constructor_id: 'haas' },
  { driver_id: 'bortoleto', position: 14, points: 15, wins: 0, driver_number: 5, driver_code: 'BOR', given_name: 'Gabriel', family_name: 'Bortoleto', full_name: 'Gabriel Bortoleto', nationality: 'Brazilian', team_name: 'Audi', constructor_id: 'audi' },
  { driver_id: 'hulkenberg', position: 15, points: 14, wins: 0, driver_number: 27, driver_code: 'HUL', given_name: 'Nico', family_name: 'Hülkenberg', full_name: 'Nico Hülkenberg', nationality: 'German', team_name: 'Audi', constructor_id: 'audi' },
  { driver_id: 'sainz', position: 16, points: 11, wins: 0, driver_number: 55, driver_code: 'SAI', given_name: 'Carlos', family_name: 'Sainz', full_name: 'Carlos Sainz', nationality: 'Spanish', team_name: 'Williams', constructor_id: 'williams' },
  { driver_id: 'ocon', position: 17, points: 7, wins: 0, driver_number: 31, driver_code: 'OCO', given_name: 'Esteban', family_name: 'Ocon', full_name: 'Esteban Ocon', nationality: 'French', team_name: 'Haas F1 Team', constructor_id: 'haas' },
  { driver_id: 'alonso', position: 18, points: 7, wins: 0, driver_number: 14, driver_code: 'ALO', given_name: 'Fernando', family_name: 'Alonso', full_name: 'Fernando Alonso', nationality: 'Spanish', team_name: 'Aston Martin', constructor_id: 'aston_martin' },
  { driver_id: 'albon', position: 19, points: 5, wins: 0, driver_number: 23, driver_code: 'ALB', given_name: 'Alexander', family_name: 'Albon', full_name: 'Alexander Albon', nationality: 'Thai', team_name: 'Williams', constructor_id: 'williams' },
  { driver_id: 'tsunoda', position: 20, points: 1, wins: 0, driver_number: 22, driver_code: 'TSU', given_name: 'Yuki', family_name: 'Tsunoda', full_name: 'Yuki Tsunoda', nationality: 'Japanese', team_name: 'RB F1 Team', constructor_id: 'rb' },
  { driver_id: 'ryo_hirakawa', position: 21, points: 1, wins: 0, driver_number: 50, driver_code: 'HIR', given_name: 'Ryo', family_name: 'Hirakawa', full_name: 'Ryo Hirakawa', nationality: 'Japanese', team_name: 'Haas F1 Team', constructor_id: 'haas' },
  { driver_id: 'stroll', position: 22, points: 0, wins: 0, driver_number: 18, driver_code: 'STR', given_name: 'Lance', family_name: 'Stroll', full_name: 'Lance Stroll', nationality: 'Canadian', team_name: 'Aston Martin', constructor_id: 'aston_martin' },
  { driver_id: 'bottas', position: 23, points: 0, wins: 0, driver_number: 77, driver_code: 'BOT', given_name: 'Valtteri', family_name: 'Bottas', full_name: 'Valtteri Bottas', nationality: 'Finnish', team_name: 'Cadillac F1 Team', constructor_id: 'cadillac' },
  { driver_id: 'perez', position: 24, points: 0, wins: 0, driver_number: 11, driver_code: 'PER', given_name: 'Sergio', family_name: 'Pérez', full_name: 'Sergio Pérez', nationality: 'Mexican', team_name: 'Cadillac F1 Team', constructor_id: 'cadillac' },
  { driver_id: 'rafael_camara', position: 25, points: 0, wins: 0, driver_number: 51, driver_code: 'CAM', given_name: 'Rafael', family_name: 'Câmara', full_name: 'Rafael Câmara', nationality: 'Brazilian', team_name: 'Haas F1 Team', constructor_id: 'haas' },
];

export const OFFICIAL_2026_CONSTRUCTOR_STANDINGS: NormalizedConstructorStanding[] = [
  { position: 1, points: 736, wins: 13, constructor_id: 'mercedes', team_name: 'Mercedes', nationality: 'German' },
  { position: 2, points: 545, wins: 2, constructor_id: 'ferrari', team_name: 'Ferrari', nationality: 'Italian' },
  { position: 3, points: 485, wins: 5, constructor_id: 'red_bull', team_name: 'Red Bull', nationality: 'Austrian' },
  { position: 4, points: 484, wins: 3, constructor_id: 'mclaren', team_name: 'McLaren', nationality: 'British' },
  { position: 5, points: 116, wins: 0, constructor_id: 'rb', team_name: 'RB F1 Team', nationality: 'Italian' },
  { position: 6, points: 89, wins: 0, constructor_id: 'alpine', team_name: 'Alpine F1 Team', nationality: 'French' },
  { position: 7, points: 32, wins: 0, constructor_id: 'haas', team_name: 'Haas F1 Team', nationality: 'American' },
  { position: 8, points: 29, wins: 0, constructor_id: 'audi', team_name: 'Audi', nationality: 'German' },
  { position: 9, points: 16, wins: 0, constructor_id: 'williams', team_name: 'Williams', nationality: 'British' },
  { position: 10, points: 7, wins: 0, constructor_id: 'aston_martin', team_name: 'Aston Martin', nationality: 'British' },
  { position: 11, points: 0, wins: 0, constructor_id: 'cadillac', team_name: 'Cadillac F1 Team', nationality: 'American' },
];

export function getOfficial2026DriverStandings() {
  return {
    season: '2026',
    round: '23',
    standings: [...OFFICIAL_2026_DRIVER_STANDINGS],
    source: `Jolpica F1 verified snapshot (${OFFICIAL_2026_STANDINGS_SOURCE}driverStandings.json)`,
  };
}

export function getOfficial2026ConstructorStandings() {
  return {
    season: '2026',
    round: '23',
    standings: [...OFFICIAL_2026_CONSTRUCTOR_STANDINGS],
    source: `Jolpica F1 verified snapshot (${OFFICIAL_2026_STANDINGS_SOURCE}constructorStandings.json)`,
  };
}
