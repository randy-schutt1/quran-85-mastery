import { NavLink, Outlet } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  CalendarDays,
  Map as MapIcon,
  GraduationCap,
  Repeat,
  BookOpenText,
  BarChart3,
  Library,
  Settings as SettingsIcon,
  type LucideIcon,
} from 'lucide-react';
import { L } from '@/i18n/L';
import { useImmersion } from '@/i18n/useImmersion';
import { IMMERSION_LABELS } from '@/services/immersion';
import { getActivePackMeta } from '@/db/repositories/content-repo';
import { DEMO_DISCLAIMER } from '@/data/demo-content-pack';
import type { StringKey } from '@/i18n/strings';

type NavItem = {
  to: string;
  key: StringKey;
  icon: LucideIcon;
  end?: boolean;
};

const PRIMARY: NavItem[] = [
  { to: '/', key: 'nav.today', icon: CalendarDays, end: true },
  { to: '/roadmap', key: 'nav.roadmap', icon: MapIcon },
  { to: '/learn', key: 'nav.learn', icon: GraduationCap },
  { to: '/review', key: 'nav.review', icon: Repeat },
  { to: '/quran-apply', key: 'nav.quranApply', icon: BookOpenText },
  { to: '/progress', key: 'nav.progress', icon: BarChart3 },
];

const SECONDARY: NavItem[] = [
  { to: '/library', key: 'nav.library', icon: Library },
  { to: '/settings', key: 'nav.settings', icon: SettingsIcon },
];

function ImmersionChip() {
  const { level, isAuto } = useImmersion();
  const info = IMMERSION_LABELS[level];
  return (
    <div
      className="flex items-center gap-1.5 rounded-full bg-forest-800/60 px-2.5 py-1 text-xs text-parchment-100"
      title={info.blurb}
    >
      <span className="font-arabic" dir="rtl">
        {info.ar}
      </span>
      <span className="opacity-60">·</span>
      <span>{info.en}</span>
      {isAuto && <span className="opacity-50">(auto)</span>}
    </div>
  );
}

export function AppShell() {
  const activePack = useLiveQuery(() => getActivePackMeta(), []);
  const isDemo = activePack?.isDemo ?? false;

  return (
    <div className="flex min-h-full">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col bg-forest-700 px-3 py-5 text-parchment-100 lg:flex">
        <div className="px-2 pb-5">
          <div className="text-lg font-semibold tracking-tight">
            <L k="app.name" presentation="bilingual" />
          </div>
          <div className="mt-1 text-xs text-parchment-300/70">
            <L k="app.tagline" presentation="en-primary" />
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          {PRIMARY.map((item) => (
            <SideLink key={item.to} item={item} />
          ))}
          <div className="my-3 border-t border-forest-600/60" />
          {SECONDARY.map((item) => (
            <SideLink key={item.to} item={item} />
          ))}
        </nav>
        <div className="px-1 pt-3">
          <ImmersionChip />
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0">
        {isDemo && (
          <div className="sticky top-0 z-30 bg-amber-100 px-4 py-2 text-center text-xs font-medium text-amber-900">
            {DEMO_DISCLAIMER}
          </div>
        )}
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex items-stretch justify-around border-t border-parchment-200 bg-parchment-50/95 backdrop-blur lg:hidden">
        {PRIMARY.map((item) => (
          <BottomLink key={item.to} item={item} />
        ))}
        <BottomLink item={SECONDARY[1]} />
      </nav>
    </div>
  );
}

function SideLink({ item }: { item: NavItem }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
          isActive
            ? 'bg-forest-600 text-parchment-50'
            : 'text-parchment-200/90 hover:bg-forest-600/50'
        }`
      }
    >
      <Icon size={18} />
      <L k={item.key} presentation="en-primary" />
    </NavLink>
  );
}

function BottomLink({ item }: { item: NavItem }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        `flex flex-1 flex-col items-center gap-1 px-1 py-2 text-[0.62rem] font-medium ${
          isActive ? 'text-forest-700' : 'text-forest-500/70'
        }`
      }
    >
      <Icon size={20} />
      <L k={item.key} presentation="en-primary" />
    </NavLink>
  );
}
