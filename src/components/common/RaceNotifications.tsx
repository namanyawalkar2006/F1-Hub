import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  BellRing,
  Check,
  Flag,
  ShieldAlert,
  Timer,
  X,
} from 'lucide-react';
import { LiveState } from '../../types';

interface NextSessionPayload {
  round: number;
  raceName: string;
  circuitName: string;
  sessionName: string;
  scheduledStart: string;
  scheduledEnd: string;
}

interface NotificationSettings {
  enabled: boolean;
  thirtyMinutes: boolean;
  tenMinutes: boolean;
  sessionStart: boolean;
  raceControl: boolean;
}

interface ToastItem {
  id: string;
  title: string;
  body: string;
  kind: 'session' | 'race-control';
}

const SETTINGS_KEY = 'f1-hub-race-notifications';
const FIRED_KEY = 'f1-hub-fired-session-notifications';

const defaultSettings: NotificationSettings = {
  enabled: false,
  thirtyMinutes: true,
  tenMinutes: true,
  sessionStart: true,
  raceControl: true,
};

const readSettings = (): NotificationSettings => {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  } catch {
    return defaultSettings;
  }
};

const readFiredNotifications = (): Set<string> => {
  try {
    const saved = JSON.parse(localStorage.getItem(FIRED_KEY) || '[]');
    return new Set(Array.isArray(saved) ? saved : []);
  } catch {
    return new Set();
  }
};

const saveFiredNotifications = (ids: Set<string>) => {
  try {
    localStorage.setItem(FIRED_KEY, JSON.stringify(Array.from(ids).slice(-250)));
  } catch {
    // Notification history is non-essential when storage is unavailable.
  }
};

const getRaceControlKind = (event: LiveState['race_control'][number]): 'yellow' | 'red' | 'safety' | 'green' | 'finish' | null => {
  const message = event.message?.toUpperCase() || '';
  if (event.flag === 'CHEQUERED' || message.includes('CHEQUERED') || message.includes('FINISHED')) return 'finish';
  if (event.flag === 'RED' || message.includes('RED FLAG')) return 'red';
  if (message.includes('SAFETY CAR') || message.includes('VIRTUAL SAFETY CAR') || message.includes('VSC')) return 'safety';
  if (event.flag === 'YELLOW' || message.includes('YELLOW')) return 'yellow';
  if (event.flag === 'GREEN' || message.includes('TRACK CLEAR') || message.includes('GREEN')) return 'green';
  return null;
};

export const RaceNotifications: React.FC<{ liveState: LiveState | null }> = ({ liveState }) => {
  const [panelOpen, setPanelOpen] = useState(false);
  const [settings, setSettings] = useState<NotificationSettings>(readSettings);
  const [permission, setPermission] = useState<NotificationPermission>(
    'Notification' in window ? Notification.permission : 'denied',
  );
  const [nextSession, setNextSession] = useState<NextSessionPayload | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const firedNotifications = useRef(readFiredNotifications());
  const knownRaceControl = useRef<Set<string>>(new Set());
  const raceControlInitialized = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Preferences remain active for this page session.
    }
  }, [settings]);

  useEffect(() => {
    const loadNextSession = () => {
      fetch('/api/next-session')
        .then((response) => (response.ok ? response.json() : null))
        .then((data: NextSessionPayload | null) => {
          if (data) setNextSession(data);
        })
        .catch(() => {});
    };

    loadNextSession();
    const interval = window.setInterval(loadNextSession, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const dismissToast = (id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  };

  const addToast = (title: string, body: string, kind: ToastItem['kind']) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setToasts((current) => [...current.slice(-2), { id, title, body, kind }]);
    window.setTimeout(() => dismissToast(id), 8_000);
  };

  const notify = (title: string, body: string, kind: ToastItem['kind']) => {
    if (!settings.enabled) return;

    addToast(title, body, kind);

    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        const notification = new Notification(title, {
          body,
          icon: '/assets/f1-logo.jpg',
          badge: '/assets/f1-logo.jpg',
          tag: `${kind}-${Date.now()}`,
        });
        notification.onclick = () => {
          window.focus();
          notification.close();
        };
      } catch {
        // The in-app F1 toast remains available if the OS blocks the system notification.
      }
    }
  };

  useEffect(() => {
    if (!settings.enabled || !nextSession?.scheduledStart) return;

    const checkCountdown = () => {
      const start = new Date(nextSession.scheduledStart).getTime();
      if (!Number.isFinite(start)) return;

      const secondsRemaining = Math.floor((start - Date.now()) / 1000);
      const candidates = [
        { minutes: 30, enabled: settings.thirtyMinutes },
        { minutes: 10, enabled: settings.tenMinutes },
        { minutes: 0, enabled: settings.sessionStart },
      ];

      candidates.forEach(({ minutes, enabled }) => {
        if (!enabled) return;

        const threshold = minutes * 60;
        if (secondsRemaining <= threshold && secondsRemaining > threshold - 60) {
          const firedId = `${nextSession.scheduledStart}-${minutes}`;
          if (firedNotifications.current.has(firedId)) return;

          firedNotifications.current.add(firedId);
          saveFiredNotifications(firedNotifications.current);

          const label = minutes === 0
            ? 'Session starting now'
            : `Session starts in ${minutes} minutes`;
          notify(label, `${nextSession.raceName} · ${nextSession.sessionName}`, 'session');
        }
      });
    };

    checkCountdown();
    const interval = window.setInterval(checkCountdown, 15_000);
    return () => window.clearInterval(interval);
  }, [settings, nextSession]);

  useEffect(() => {
    if (!settings.enabled || !settings.raceControl || !liveState?.is_authorized_live_feed) return;

    const events = liveState.race_control || [];
    if (!raceControlInitialized.current) {
      events.forEach((event) => {
        knownRaceControl.current.add(`${event.date}-${event.category}-${event.message}`);
      });
      raceControlInitialized.current = true;
      return;
    }

    events.forEach((event) => {
      const id = `${event.date}-${event.category}-${event.message}`;
      if (knownRaceControl.current.has(id)) return;
      knownRaceControl.current.add(id);

      const kind = getRaceControlKind(event);
      if (!kind) return;

      const titles: Record<Exclude<typeof kind, null>, string> = {
        yellow: 'Yellow flag',
        red: 'Red flag',
        safety: 'Safety car deployed',
        green: 'Green flag',
        finish: 'Chequered flag',
      };
      notify(titles[kind], event.message, 'race-control');
    });
  }, [liveState, settings.enabled, settings.raceControl]);

  const toggleSetting = (key: keyof Omit<NotificationSettings, 'enabled'>) => {
    setSettings((current) => ({ ...current, [key]: !current[key] }));
  };

  const enableNotifications = async () => {
    if (!('Notification' in window)) {
      setSettings((current) => ({ ...current, enabled: true }));
      addToast('In-app alerts enabled', 'Browser notifications are not supported by this device.', 'session');
      return;
    }

    if (Notification.permission === 'denied') {
      setPermission('denied');
      setSettings((current) => ({ ...current, enabled: false }));
      addToast('Browser notifications blocked', 'Enable notifications in your browser site settings.', 'session');
      return;
    }

    if (Notification.permission === 'default') {
      try {
        const result = await Notification.requestPermission();
        setPermission(result);
        if (result === 'granted') {
          setSettings((current) => ({ ...current, enabled: true }));
          addToast('Race alerts armed', 'F1 Hub notifications are ready.', 'session');
          return;
        }
        setSettings((current) => ({ ...current, enabled: false }));
      } catch {
        setSettings((current) => ({ ...current, enabled: false }));
      }
      return;
    }

    setPermission('granted');
    setSettings((current) => ({ ...current, enabled: !current.enabled }));
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setPanelOpen((open) => !open)}
        aria-label="Open race notifications"
        aria-expanded={panelOpen}
        className={`relative grid h-8 w-8 place-items-center rounded-[3px] border transition-colors ${
          settings.enabled
            ? 'border-red-500/70 bg-red-600/15 text-red-400'
            : 'border-white/15 text-white/65 hover:border-white/40 hover:text-white'
        }`}
      >
        {settings.enabled ? <BellRing className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
        {settings.enabled && (
          <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full border-2 border-[#0d0e12] bg-red-500" />
        )}
      </button>

      <AnimatePresence>
        {panelOpen && (
          <motion.aside
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-3 top-[72px] z-[70] w-[calc(100vw-24px)] max-w-sm overflow-hidden rounded-xl border border-white/10 bg-[#0d0e12]/95 shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:right-5"
          >
            <div className="relative border-b border-white/10 px-4 py-3">
              <div className="absolute left-0 top-0 h-full w-1 bg-red-600" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.24em] text-red-500">Race control</p>
                  <h2 className="mt-1 font-racing text-sm font-black uppercase tracking-wide text-white">Notifications</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  aria-label="Close notifications"
                  className="grid h-8 w-8 place-items-center rounded-md border border-white/10 text-white/60"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="p-3">
              <button
                type="button"
                onClick={enableNotifications}
                className={`mb-3 flex w-full items-center justify-between rounded-lg border px-3 py-3 text-left ${
                  settings.enabled
                    ? 'border-red-500/50 bg-red-600/10'
                    : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                <span>
                  <span className="block text-[11px] font-black uppercase tracking-wider text-white">
                    {settings.enabled ? 'Alerts armed' : 'Enable race alerts'}
                  </span>
                  <span className="mt-1 block text-[10px] text-neutral-500">
                    {permission === 'denied'
                      ? 'Blocked by browser settings'
                      : 'While F1 Hub is open'}
                  </span>
                </span>
                <span className={`grid h-6 w-10 place-items-center rounded-full border ${
                  settings.enabled ? 'border-red-500 bg-red-600' : 'border-neutral-700 bg-neutral-900'
                }`}>
                  <span className={`h-4 w-4 rounded-full bg-white transition-transform ${
                    settings.enabled ? 'translate-x-2' : '-translate-x-2'
                  }`} />
                </span>
              </button>

              {[
                { key: 'thirtyMinutes' as const, icon: Timer, label: '30 minutes before' },
                { key: 'tenMinutes' as const, icon: Timer, label: '10 minutes before' },
                { key: 'sessionStart' as const, icon: Flag, label: 'At session start' },
                { key: 'raceControl' as const, icon: ShieldAlert, label: 'Race Control alerts' },
              ].map(({ key, icon: Icon, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleSetting(key)}
                  disabled={!settings.enabled}
                  className="flex w-full items-center justify-between border-t border-white/[0.06] px-1 py-3 disabled:opacity-40"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-3.5 w-3.5 text-neutral-500" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-300">{label}</span>
                  </span>
                  <span className={`grid h-5 w-5 place-items-center rounded border ${
                    settings[key] ? 'border-red-500/60 bg-red-600/20 text-red-400' : 'border-neutral-700 text-neutral-700'
                  }`}>
                    {settings[key] && <Check className="h-3 w-3" />}
                  </span>
                </button>
              ))}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <div className="pointer-events-none fixed right-3 top-[72px] z-[80] flex w-[calc(100vw-24px)] max-w-sm flex-col gap-2 sm:right-5">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 28, scale: 0.96, filter: 'blur(6px)' }}
              animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: 28, scale: 0.96 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto relative overflow-hidden rounded-xl border border-red-500/40 bg-[#101116]/95 shadow-[0_18px_55px_rgba(0,0,0,0.62),0_0_35px_rgba(212,21,20,0.12)] backdrop-blur-xl"
            >
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '260%' }}
                transition={{ duration: 1.8, ease: 'linear' }}
                className="absolute inset-y-0 w-20 bg-gradient-to-r from-transparent via-red-500/10 to-transparent"
              />
              <div className="absolute bottom-0 left-0 h-0.5 w-full bg-neutral-900">
                <motion.div
                  initial={{ width: '100%' }}
                  animate={{ width: '0%' }}
                  transition={{ duration: 8, ease: 'linear' }}
                  className="h-full bg-red-600"
                />
              </div>
              <div className="flex items-start gap-3 p-3.5 pr-10">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-red-500/30 bg-red-600/10 text-red-400">
                  {toast.kind === 'race-control' ? <ShieldAlert className="h-4 w-4" /> : <BellRing className="h-4 w-4" />}
                </div>
                <div className="min-w-0">
                  <p className="text-[9px] font-black uppercase tracking-[0.22em] text-red-500">F1 Hub Alert</p>
                  <p className="mt-1 text-sm font-black uppercase text-white">{toast.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-neutral-400">{toast.body}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-md text-neutral-500"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
};
