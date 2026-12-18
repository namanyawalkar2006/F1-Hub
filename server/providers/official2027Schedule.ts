import type { NormalizedSessionSchedule } from './types';

export const OFFICIAL_2027_CALENDAR_URL = 'https://www.formula1.com/en/racing/2027';

type SessionName =
  | 'fp1'
  | 'fp2'
  | 'fp3'
  | 'sprint'
  | 'sprint_qualifying'
  | 'qualifying'
  | 'race';

interface OfficialRace {
  raceName: string;
  circuitName: string;
  circuitId: string;
  locality: string;
  country: string;
  timeZone: string;
  sessions: Partial<Record<SessionName, string>>;
}

const OFFICIAL_RACES: OfficialRace[] = [
  {
    raceName: 'Gulf Air Bahrain Grand Prix',
    circuitName: 'Bahrain International Circuit',
    circuitId: 'bahrain',
    locality: 'Sakhir',
    country: 'Bahrain',
    timeZone: 'Asia/Bahrain',
    sessions: {
      fp1: '2027-03-12T11:30',
      sprint_qualifying: '2027-03-12T15:30',
      sprint: '2027-03-13T12:00',
      qualifying: '2027-03-13T16:00',
      race: '2027-03-14T15:00',
    },
  },
  {
    raceName: 'STC Saudi Arabian Grand Prix',
    circuitName: 'Jeddah Corniche Circuit',
    circuitId: 'jeddah',
    locality: 'Jeddah',
    country: 'Saudi Arabia',
    timeZone: 'Asia/Riyadh',
    sessions: {
      fp1: '2027-03-19T13:30',
      fp2: '2027-03-19T17:00',
      fp3: '2027-03-20T13:30',
      qualifying: '2027-03-20T17:00',
      race: '2027-03-21T18:00',
    },
  },
  {
    raceName: 'Moët & Chandon Australian Grand Prix',
    circuitName: 'Albert Park Grand Prix Circuit',
    circuitId: 'albert_park',
    locality: 'Melbourne',
    country: 'Australia',
    timeZone: 'Australia/Melbourne',
    sessions: {
      fp1: '2027-04-02T01:30',
      sprint_qualifying: '2027-04-02T05:30',
      sprint: '2027-04-03T01:00',
      qualifying: '2027-04-03T05:00',
      race: '2027-04-04T05:00',
    },
  },
  {
    raceName: 'Lenovo Japanese Grand Prix',
    circuitName: 'Suzuka International Racing Course',
    circuitId: 'suzuka',
    locality: 'Suzuka',
    country: 'Japan',
    timeZone: 'Asia/Tokyo',
    sessions: {
      fp1: '2027-04-09T02:30',
      sprint_qualifying: '2027-04-09T06:30',
      sprint: '2027-04-10T02:00',
      qualifying: '2027-04-10T06:00',
      race: '2027-04-11T06:00',
    },
  },
  {
    raceName: 'Heineken Chinese Grand Prix',
    circuitName: 'Shanghai International Circuit',
    circuitId: 'shanghai',
    locality: 'Shanghai',
    country: 'China',
    timeZone: 'Asia/Shanghai',
    sessions: {
      fp1: '2027-04-16T05:30',
      fp2: '2027-04-16T09:00',
      fp3: '2027-04-17T04:30',
      qualifying: '2027-04-17T08:00',
      race: '2027-04-18T07:00',
    },
  },
  {
    raceName: 'Hard Rock Miami Grand Prix',
    circuitName: 'Miami International Autodrome',
    circuitId: 'miami',
    locality: 'Miami Gardens',
    country: 'United States',
    timeZone: 'America/New_York',
    sessions: {
      fp1: '2027-04-30T17:30',
      fp2: '2027-04-30T21:00',
      fp3: '2027-05-01T16:30',
      qualifying: '2027-05-01T20:00',
      race: '2027-05-02T20:00',
    },
  },
  {
    raceName: 'AWS Grand Prix du Canada',
    circuitName: 'Circuit Gilles-Villeneuve',
    circuitId: 'villeneuve',
    locality: 'Montreal',
    country: 'Canada',
    timeZone: 'America/Toronto',
    sessions: {
      fp1: '2027-05-21T16:30',
      sprint_qualifying: '2027-05-21T20:30',
      sprint: '2027-05-22T16:00',
      qualifying: '2027-05-22T20:00',
      race: '2027-05-23T19:00',
    },
  },
  {
    raceName: 'Louis Vuitton Grand Prix de Monaco',
    circuitName: 'Circuit de Monaco',
    circuitId: 'monaco',
    locality: 'Monte Carlo',
    country: 'Monaco',
    timeZone: 'Europe/Monaco',
    sessions: {
      fp1: '2027-06-04T10:30',
      sprint_qualifying: '2027-06-04T14:30',
      sprint: '2027-06-05T10:00',
      qualifying: '2027-06-05T14:00',
      race: '2027-06-06T13:00',
    },
  },
  {
    raceName: 'MSC Cruises Grande Prémio de Portugal',
    circuitName: 'Algarve International Circuit',
    circuitId: 'portimao',
    locality: 'Portimão',
    country: 'Portugal',
    timeZone: 'Europe/Lisbon',
    sessions: {
      fp1: '2027-06-18T12:30',
      fp2: '2027-06-18T16:00',
      fp3: '2027-06-19T11:30',
      qualifying: '2027-06-19T15:00',
      race: '2027-06-20T14:00',
    },
  },
  {
    raceName: 'TAG Heuer British Grand Prix',
    circuitName: 'Silverstone Circuit',
    circuitId: 'silverstone',
    locality: 'Silverstone',
    country: 'United Kingdom',
    timeZone: 'Europe/London',
    sessions: {
      fp1: '2027-07-02T11:30',
      sprint_qualifying: '2027-07-02T15:30',
      sprint: '2027-07-03T11:00',
      qualifying: '2027-07-03T15:00',
      race: '2027-07-04T14:00',
    },
  },
  {
    raceName: 'Qatar Airways Austrian Grand Prix',
    circuitName: 'Red Bull Ring',
    circuitId: 'red_bull_ring',
    locality: 'Spielberg',
    country: 'Austria',
    timeZone: 'Europe/Vienna',
    sessions: {
      fp1: '2027-07-09T11:30',
      fp2: '2027-07-09T15:00',
      fp3: '2027-07-10T10:30',
      qualifying: '2027-07-10T14:00',
      race: '2027-07-11T13:00',
    },
  },
  {
    raceName: 'MSC Cruises Belgian Grand Prix',
    circuitName: 'Circuit de Spa-Francorchamps',
    circuitId: 'spa',
    locality: 'Stavelot',
    country: 'Belgium',
    timeZone: 'Europe/Brussels',
    sessions: {
      fp1: '2027-07-23T11:30',
      fp2: '2027-07-23T15:00',
      fp3: '2027-07-24T10:30',
      qualifying: '2027-07-24T14:00',
      race: '2027-07-25T13:00',
    },
  },
  {
    raceName: 'Aramco Hungarian Grand Prix',
    circuitName: 'Hungaroring',
    circuitId: 'hungaroring',
    locality: 'Mogyoród',
    country: 'Hungary',
    timeZone: 'Europe/Budapest',
    sessions: {
      fp1: '2027-07-30T11:30',
      fp2: '2027-07-30T15:00',
      fp3: '2027-07-31T10:30',
      qualifying: '2027-07-31T14:00',
      race: '2027-08-01T13:00',
    },
  },
  {
    raceName: "Pirelli Gran Premio d'Italia",
    circuitName: 'Autodromo Nazionale Monza',
    circuitId: 'monza',
    locality: 'Monza',
    country: 'Italy',
    timeZone: 'Europe/Rome',
    sessions: {
      fp1: '2027-09-03T10:30',
      sprint_qualifying: '2027-09-03T14:30',
      sprint: '2027-09-04T10:00',
      qualifying: '2027-09-04T14:00',
      race: '2027-09-05T13:00',
    },
  },
  {
    raceName: 'Lenovo Gran Premio de España',
    circuitName: 'Madring',
    circuitId: 'madring',
    locality: 'Madrid',
    country: 'Spain',
    timeZone: 'Europe/Madrid',
    sessions: {
      fp1: '2027-09-10T11:30',
      fp2: '2027-09-10T15:00',
      fp3: '2027-09-11T10:30',
      qualifying: '2027-09-11T14:00',
      race: '2027-09-12T13:00',
    },
  },
  {
    raceName: 'Qatar Airways Azerbaijan Grand Prix',
    circuitName: 'Baku City Circuit',
    circuitId: 'baku',
    locality: 'Baku',
    country: 'Azerbaijan',
    timeZone: 'Asia/Baku',
    sessions: {
      fp1: '2027-09-24T08:30',
      fp2: '2027-09-24T12:00',
      fp3: '2027-09-25T08:30',
      qualifying: '2027-09-25T12:00',
      race: '2027-09-26T11:00',
    },
  },
  {
    raceName: 'MSC Cruises Turkish Grand Prix',
    circuitName: 'Intercity Istanbul Park',
    circuitId: 'istanbul',
    locality: 'Istanbul',
    country: 'Türkiye',
    timeZone: 'Europe/Istanbul',
    sessions: {
      fp1: '2027-10-01T10:30',
      fp2: '2027-10-01T14:00',
      fp3: '2027-10-02T09:30',
      qualifying: '2027-10-02T13:00',
      race: '2027-10-03T12:00',
    },
  },
  {
    raceName: 'Singapore Airlines Singapore Grand Prix',
    circuitName: 'Marina Bay Street Circuit',
    circuitId: 'marina_bay',
    locality: 'Singapore',
    country: 'Singapore',
    timeZone: 'Asia/Singapore',
    sessions: {
      fp1: '2027-10-08T09:30',
      fp2: '2027-10-08T13:00',
      fp3: '2027-10-09T09:30',
      qualifying: '2027-10-09T13:00',
      race: '2027-10-10T12:00',
    },
  },
  {
    raceName: 'Pirelli United States Grand Prix',
    circuitName: 'Circuit of The Americas',
    circuitId: 'americas',
    locality: 'Austin',
    country: 'United States',
    timeZone: 'America/Chicago',
    sessions: {
      fp1: '2027-10-22T17:30',
      fp2: '2027-10-22T21:00',
      fp3: '2027-10-23T17:30',
      qualifying: '2027-10-23T21:00',
      race: '2027-10-24T20:00',
    },
  },
  {
    raceName: 'Gran Premio de la Ciudad de México',
    circuitName: 'Autódromo Hermanos Rodríguez',
    circuitId: 'rodriguez',
    locality: 'Mexico City',
    country: 'Mexico',
    timeZone: 'America/Mexico_City',
    sessions: {
      fp1: '2027-10-29T17:30',
      fp2: '2027-10-29T21:00',
      fp3: '2027-10-30T17:30',
      qualifying: '2027-10-30T21:00',
      race: '2027-10-31T20:00',
    },
  },
  {
    raceName: 'Heineken Grande Prêmio de São Paulo',
    circuitName: 'Autódromo José Carlos Pace',
    circuitId: 'interlagos',
    locality: 'São Paulo',
    country: 'Brazil',
    timeZone: 'America/Sao_Paulo',
    sessions: {
      fp1: '2027-11-05T14:30',
      sprint_qualifying: '2027-11-05T18:30',
      sprint: '2027-11-06T14:00',
      qualifying: '2027-11-06T18:00',
      race: '2027-11-07T17:00',
    },
  },
  {
    raceName: 'Heineken Las Vegas Grand Prix',
    circuitName: 'Las Vegas Strip Circuit',
    circuitId: 'las_vegas',
    locality: 'Las Vegas',
    country: 'United States',
    timeZone: 'America/Los_Angeles',
    sessions: {
      fp1: '2027-11-19T00:30',
      fp2: '2027-11-19T04:00',
      fp3: '2027-11-20T00:30',
      qualifying: '2027-11-20T04:00',
      race: '2027-11-21T04:00',
    },
  },
  {
    raceName: 'Qatar Airways Qatar Grand Prix',
    circuitName: 'Lusail International Circuit',
    circuitId: 'losail',
    locality: 'Lusail',
    country: 'Qatar',
    timeZone: 'Asia/Qatar',
    sessions: {
      fp1: '2027-12-03T13:30',
      sprint_qualifying: '2027-12-03T17:30',
      sprint: '2027-12-04T14:00',
      qualifying: '2027-12-04T18:00',
      race: '2027-12-05T16:00',
    },
  },
  {
    raceName: 'Etihad Airways Abu Dhabi Grand Prix',
    circuitName: 'Yas Marina Circuit',
    circuitId: 'yas_marina',
    locality: 'Abu Dhabi',
    country: 'United Arab Emirates',
    timeZone: 'Asia/Dubai',
    sessions: {
      fp1: '2027-12-10T09:30',
      sprint_qualifying: '2027-12-10T13:30',
      sprint: '2027-12-11T10:00',
      qualifying: '2027-12-11T14:00',
      race: '2027-12-12T13:00',
    },
  },
];

function localSessionTimeToUtc(localDateTime: string, timeZone: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(localDateTime);
  if (!match) {
    throw new RangeError(`Invalid official session date/time: ${localDateTime}`);
  }

  const [, yearText, monthText, dayText, hourText, minuteText] = match;
  const desiredWallTime = Date.UTC(
    Number(yearText),
    Number(monthText) - 1,
    Number(dayText),
    Number(hourText),
    Number(minuteText),
  );
  if (new Date(desiredWallTime).toISOString().slice(0, 16) !== localDateTime) {
    throw new RangeError(`Invalid official session date/time: ${localDateTime}`);
  }

  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  let utcTime = desiredWallTime;

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const parts = Object.fromEntries(
      formatter.formatToParts(new Date(utcTime))
        .filter((part) => part.type !== 'literal')
        .map((part) => [part.type, Number(part.value)]),
    );
    const representedWallTime = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
    );
    const adjustment = desiredWallTime - representedWallTime;
    if (adjustment === 0) {
      return new Date(utcTime).toISOString();
    }
    utcTime += adjustment;
  }

  throw new RangeError(`Could not resolve ${localDateTime} in ${timeZone}`);
}

export function getOfficial2027Schedule(): NormalizedSessionSchedule[] {
  return OFFICIAL_RACES.map((race, index) => {
    const schedule: NormalizedSessionSchedule = {
      round: index + 1,
      season: '2027',
      race_name: race.raceName,
      circuit_name: race.circuitName,
      circuit_id: race.circuitId,
      locality: race.locality,
      country: race.country,
      lat: null,
      long: null,
      race_timestamp: '',
      fp1_timestamp: null,
      fp2_timestamp: null,
      fp3_timestamp: null,
      qualifying_timestamp: null,
      sprint_timestamp: null,
      sprint_qualifying_timestamp: null,
    };

    for (const [session, localDateTime] of Object.entries(race.sessions) as [SessionName, string][]) {
      const timestamp = localSessionTimeToUtc(localDateTime, race.timeZone);
      switch (session) {
        case 'fp1':
          schedule.fp1_timestamp = timestamp;
          break;
        case 'fp2':
          schedule.fp2_timestamp = timestamp;
          break;
        case 'fp3':
          schedule.fp3_timestamp = timestamp;
          break;
        case 'sprint':
          schedule.sprint_timestamp = timestamp;
          break;
        case 'sprint_qualifying':
          schedule.sprint_qualifying_timestamp = timestamp;
          break;
        case 'qualifying':
          schedule.qualifying_timestamp = timestamp;
          break;
        case 'race':
          schedule.race_timestamp = timestamp;
          break;
      }
    }

    return schedule;
  });
}
