import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Trophy } from 'lucide-react';
import { DriverStanding, ConstructorStanding } from '../../types';
import { getTeamColor } from '../../utils/f1State';

interface StandingsViewProps {
  initialTab?: 'DRIVERS' | 'CONSTRUCTORS';
  onSelectDriver: (driverRef: string) => void;
  onSelectConstructor: (constructorRef: string) => void;
}

export const StandingsView: React.FC<StandingsViewProps> = ({
  initialTab = 'DRIVERS',
  onSelectDriver,
  onSelectConstructor,
}) => {
  const [activeTab, setActiveTab] = useState<'DRIVERS' | 'CONSTRUCTORS'>(initialTab);
  const [drivers, setDrivers] = useState<DriverStanding[]>([]);
  const [constructors, setConstructors] = useState<ConstructorStanding[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [season, setSeason] = useState('2026');

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setHasLoadError(false);
    setDrivers([]);
    setConstructors([]);
    fetch(`/api/standings?season=${season}`)
      .then(r => {
        if (!r.ok) throw new Error(`Standings request failed with status ${r.status}`);
        return r.json();
      })
      .then(data => {
        if (active) {
          setDrivers(Array.isArray(data.drivers) ? data.drivers : []);
          setConstructors(Array.isArray(data.constructors) ? data.constructors : []);
          if (typeof data.season === 'string' && /^\d{4}$/.test(data.season)) {
            setSeason(data.season);
          }
        }
        if (active) setIsLoading(false);
      })
      .catch(() => {
        if (active) {
          setHasLoadError(true);
          setIsLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [season]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Page Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-red-500 mb-1">
            <Trophy className="w-4 h-4" />
            <span>{season} World Championship</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-white">
            Official Standings
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Season
            <select
              value={season}
              onChange={(event) => setSeason(event.target.value)}
              className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs font-bold text-neutral-200 outline-none focus:border-red-500"
            >
              <option value="2026">2026</option>
              <option value="2027">2027</option>
            </select>
          </label>

          <div className="inline-flex p-1 rounded-xl bg-neutral-900 border border-neutral-800 relative">
            <button
              onClick={() => setActiveTab('DRIVERS')}
              className={`px-5 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-colors relative cursor-pointer ${
                activeTab === 'DRIVERS' ? 'text-white' : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {activeTab === 'DRIVERS' && (
                <motion.div
                  layoutId="activeStandingsTab"
                  transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                  className="absolute inset-0 bg-red-600 rounded-lg -z-10 shadow-md shadow-red-600/30"
                />
              )}
              Drivers
            </button>
            <button
              onClick={() => setActiveTab('CONSTRUCTORS')}
              className={`px-5 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-colors relative cursor-pointer ${
                activeTab === 'CONSTRUCTORS' ? 'text-white' : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {activeTab === 'CONSTRUCTORS' && (
                <motion.div
                  layoutId="activeStandingsTab"
                  transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                  className="absolute inset-0 bg-red-600 rounded-lg -z-10 shadow-md shadow-red-600/30"
                />
              )}
              Constructors
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="bg-[#0f0f13] border border-neutral-800/80 rounded-2xl p-12 text-center">
          <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-neutral-400 text-sm">Loading official championship standings...</p>
        </div>
      ) : activeTab === 'DRIVERS' ? (
        <>
          {drivers.some((driver) => driver.position <= 3) && (
            <section aria-label={`${season} drivers' championship podium`} className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-neutral-300">
                <Trophy className="w-4 h-4 text-amber-400" />
                <h2>{season} Drivers' Championship Podium</h2>
              </div>
              <div className="grid grid-cols-3 items-end gap-2 sm:gap-4">
                {[drivers.find((driver) => driver.position === 2), drivers.find((driver) => driver.position === 1), drivers.find((driver) => driver.position === 3)]
                  .filter((driver): driver is DriverStanding => Boolean(driver))
                  .map((driver, index) => {
                    const teamColor = getTeamColor(driver.team_name);
                    const isWinner = driver.position === 1;
                    const medalColor = isWinner
                      ? 'text-amber-300'
                      : driver.position === 2
                      ? 'text-slate-200'
                      : 'text-orange-400';

                    return (
                      <motion.article
                        key={driver.position}
                        initial={{ opacity: 0, y: 28, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        whileHover={{ y: -6, scale: 1.02 }}
                        transition={{ duration: 0.45, delay: index * 0.12, type: 'spring', stiffness: 220 }}
                        className={`relative flex flex-col items-center justify-between overflow-hidden rounded-2xl border px-2 py-4 text-center shadow-xl sm:px-5 sm:py-6 ${
                          isWinner
                            ? 'min-h-[220px] border-amber-400/50 bg-gradient-to-b from-amber-500/15 via-neutral-950 to-[#0c0c10] shadow-amber-950/30 sm:min-h-[250px]'
                            : driver.position === 2
                            ? 'min-h-[195px] border-slate-400/30 bg-gradient-to-b from-slate-400/10 via-neutral-950 to-[#0c0c10] sm:min-h-[220px]'
                            : 'min-h-[195px] border-orange-700/40 bg-gradient-to-b from-orange-700/10 via-neutral-950 to-[#0c0c10] sm:min-h-[220px]'
                        }`}
                      >
                        <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: teamColor }} />
                        <span className={`font-timing text-xs font-black tracking-[0.2em] ${medalColor}`}>
                          P{driver.position}
                        </span>
                        <div className="my-3 min-w-0">
                          <button
                            type="button"
                            onClick={() => onSelectDriver(driver.driver_code || driver.driver_id)}
                            className="block w-full break-words text-sm font-black leading-tight text-white hover:text-red-200 sm:text-lg"
                          >
                            {driver.full_name}
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectConstructor(driver.constructor_id || driver.team_name)}
                            className="mt-2 block w-full break-words text-[10px] font-bold uppercase tracking-wide text-neutral-400 hover:text-white sm:text-xs"
                          >
                            {driver.team_name}
                          </button>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-bold uppercase text-neutral-400 sm:text-xs">
                          <span className="font-timing text-sm text-white sm:text-base">{driver.points}</span>
                          <span>PTS</span>
                          <span className="text-neutral-700">/</span>
                          <span className="font-timing text-white">{driver.wins}</span>
                          <span>WINS</span>
                        </div>
                      </motion.article>
                    );
                  })}
              </div>
            </section>
          )}

          <div className="bg-[#0f0f13] border border-neutral-800/80 rounded-xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-800 bg-neutral-900/60 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                    <th className="py-3 px-4 w-16">Pos</th>
                    <th className="py-3 px-4">Driver</th>
                    <th className="py-3 px-4">Team</th>
                    <th className="py-3 px-4 text-center hidden sm:table-cell">Wins</th>
                    <th className="py-3 px-4 text-right">PTS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-900/50">
                  {drivers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 px-4 text-center text-sm text-neutral-400">
                        {hasLoadError
                          ? 'Driver standings could not be loaded. Please try again.'
                          : season === '2027'
                          ? 'Official 2027 driver standings have not been published yet.'
                          : `Official ${season} driver standings are currently unavailable.`}
                      </td>
                    </tr>
                  ) : drivers.map((d) => {
                    const teamColor = getTeamColor(d.team_name);
                    return (
                      <tr
                        key={d.driver_number || d.position}
                        className="hover:bg-neutral-900/40 transition-colors"
                      >
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`font-timing font-bold text-sm ${
                              d.position === 1
                                ? 'text-amber-400 font-extrabold'
                                : d.position === 2
                                ? 'text-slate-300'
                                : d.position === 3
                                ? 'text-amber-600'
                                : 'text-neutral-300'
                            }`}
                          >
                            {d.position}
                          </span>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-1 h-6 rounded-full flex-shrink-0"
                              style={{ backgroundColor: teamColor }}
                            />
                            <div>
                              <button
                                type="button"
                                onClick={() => onSelectDriver(d.driver_code || d.driver_id)}
                                aria-label={`View ${d.full_name} driver profile`}
                                className="font-bold text-sm text-neutral-100 hover:text-red-300 transition-colors cursor-pointer"
                              >
                                {d.full_name}
                              </button>
                              <span className="text-xs font-timing text-neutral-500 ml-2">
                                {d.driver_code}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap text-xs text-neutral-300">
                          <button
                            type="button"
                            onClick={() => onSelectConstructor(d.constructor_id || d.team_name)}
                            aria-label={`View ${d.team_name} constructor profile`}
                            className="cursor-pointer hover:text-white"
                          >
                            {d.team_name}
                          </button>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap text-center text-xs font-timing text-neutral-400 hidden sm:table-cell">
                          {d.wins}
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap text-right">
                          <span className="font-timing font-bold text-sm text-neutral-100">
                            {d.points}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <>
          {constructors.some((constructor) => constructor.position <= 3) && (
            <section aria-label={`${season} constructors' championship podium`} className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-neutral-300">
                <Trophy className="w-4 h-4 text-amber-400" />
                <h2>{season} Constructors' Championship Podium</h2>
              </div>
              <div className="grid grid-cols-3 items-end gap-2 sm:gap-4">
                {[constructors.find((constructor) => constructor.position === 2), constructors.find((constructor) => constructor.position === 1), constructors.find((constructor) => constructor.position === 3)]
                  .filter((constructor): constructor is ConstructorStanding => Boolean(constructor))
                  .map((constructor, index) => {
                    const teamColor = getTeamColor(constructor.team_name);
                    const isWinner = constructor.position === 1;
                    const medalColor = isWinner
                      ? 'text-amber-300'
                      : constructor.position === 2
                      ? 'text-slate-200'
                      : 'text-orange-400';

                    return (
                      <motion.article
                        key={constructor.position}
                        initial={{ opacity: 0, y: 28, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        whileHover={{ y: -6, scale: 1.02 }}
                        transition={{ duration: 0.45, delay: index * 0.12, type: 'spring', stiffness: 220 }}
                        className={`relative flex flex-col items-center justify-between overflow-hidden rounded-2xl border px-2 py-4 text-center shadow-xl sm:px-5 sm:py-6 ${
                          isWinner
                            ? 'min-h-[220px] border-amber-400/50 bg-gradient-to-b from-amber-500/15 via-neutral-950 to-[#0c0c10] shadow-amber-950/30 sm:min-h-[250px]'
                            : constructor.position === 2
                            ? 'min-h-[195px] border-slate-400/30 bg-gradient-to-b from-slate-400/10 via-neutral-950 to-[#0c0c10] sm:min-h-[220px]'
                            : 'min-h-[195px] border-orange-700/40 bg-gradient-to-b from-orange-700/10 via-neutral-950 to-[#0c0c10] sm:min-h-[220px]'
                        }`}
                      >
                        <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: teamColor }} />
                        <span className={`font-timing text-xs font-black tracking-[0.2em] ${medalColor}`}>
                          P{constructor.position}
                        </span>
                        <div className="my-3 min-w-0">
                          <button
                            type="button"
                            onClick={() => onSelectConstructor(constructor.constructor_id || constructor.team_name)}
                            className="block w-full break-words text-xs font-black uppercase leading-tight text-white hover:text-red-200 sm:text-base"
                          >
                            {constructor.team_name}
                          </button>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-bold uppercase text-neutral-400 sm:text-xs">
                          <span className="font-timing text-sm text-white sm:text-base">{constructor.points}</span>
                          <span>PTS</span>
                          <span className="text-neutral-700">/</span>
                          <span className="font-timing text-white">{constructor.wins}</span>
                          <span>WINS</span>
                        </div>
                      </motion.article>
                    );
                  })}
              </div>
            </section>
          )}

          <div className="bg-[#0f0f13] border border-neutral-800/80 rounded-xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-800 bg-neutral-900/60 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                    <th className="py-3 px-4 w-16">Pos</th>
                    <th className="py-3 px-4">Constructor</th>
                    <th className="py-3 px-4 text-center hidden sm:table-cell">Wins</th>
                    <th className="py-3 px-4 text-right">PTS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-900/50">
                  {constructors.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 px-4 text-center text-sm text-neutral-400">
                        {hasLoadError
                          ? 'Constructor standings could not be loaded. Please try again.'
                          : season === '2027'
                          ? 'Official 2027 constructor standings have not been published yet.'
                          : `Official ${season} constructor standings are currently unavailable.`}
                      </td>
                    </tr>
                  ) : constructors.map((c) => {
                    const teamColor = getTeamColor(c.team_name);
                    return (
                      <tr
                        key={c.team_name}
                        className="hover:bg-neutral-900/40 transition-colors"
                      >
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`font-timing font-bold text-sm ${
                              c.position === 1
                                ? 'text-amber-400 font-extrabold'
                                : c.position === 2
                                ? 'text-slate-300'
                                : c.position === 3
                                ? 'text-amber-600'
                                : 'text-neutral-300'
                            }`}
                          >
                            {c.position}
                          </span>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-1.5 h-6 rounded-full flex-shrink-0"
                              style={{ backgroundColor: teamColor }}
                            />
                            <button
                              type="button"
                              onClick={() => onSelectConstructor(c.constructor_id || c.team_name)}
                              aria-label={`View ${c.team_name} constructor profile`}
                              className="cursor-pointer font-bold text-sm text-neutral-100 hover:text-red-300"
                            >
                              {c.team_name}
                            </button>
                          </div>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap text-center text-xs font-timing text-neutral-400 hidden sm:table-cell">
                          {c.wins}
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap text-right">
                          <span className="font-timing font-bold text-sm text-neutral-100">
                            {c.points}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
