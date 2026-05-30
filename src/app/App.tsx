import { useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSettingsStore } from '@/state/settings-store';
import { hasContent } from '@/db/repositories/content-repo';
import { AppShell } from '@/components/layout/AppShell';
import { OnboardingScreen } from '@/features/onboarding/OnboardingScreen';
import { TodayScreen } from '@/features/today/TodayScreen';
import { RoadmapScreen } from '@/features/roadmap/RoadmapScreen';
import { LearnScreen } from '@/features/learn/LearnScreen';
import { ReviewScreen } from '@/features/review/ReviewScreen';
import { ReviewSessionScreen } from '@/features/review/ReviewSessionScreen';
import { QuranApplyScreen } from '@/features/quran-apply/QuranApplyScreen';
import { ProgressScreen } from '@/features/progress/ProgressScreen';
import { LibraryScreen } from '@/features/library/LibraryScreen';
import { SettingsScreen } from '@/features/settings/SettingsScreen';

export function App() {
  const { settings, loaded, load } = useSettingsStore();

  useEffect(() => {
    void load();
  }, [load]);

  // Apply reduced-motion preference as a body class.
  useEffect(() => {
    document.documentElement.classList.toggle(
      'reduce-motion',
      settings.reducedMotion,
    );
  }, [settings.reducedMotion]);

  const contentExists = useLiveQuery(() => hasContent(), []);

  if (!loaded || contentExists === undefined) {
    return (
      <div className="flex h-full items-center justify-center text-forest-500">
        <span className="animate-pulse">Loading…</span>
      </div>
    );
  }

  const needsOnboarding = !settings.onboardingComplete && !contentExists;

  return (
    <Routes>
      <Route
        path="/welcome"
        element={
          needsOnboarding ? <OnboardingScreen /> : <Navigate to="/" replace />
        }
      />
      <Route
        element={needsOnboarding ? <Navigate to="/welcome" replace /> : <AppShell />}
      >
        <Route index element={<TodayScreen />} />
        <Route path="roadmap" element={<RoadmapScreen />} />
        <Route path="learn" element={<LearnScreen />} />
        <Route path="learn/:lessonId" element={<LearnScreen />} />
        <Route path="review" element={<ReviewScreen />} />
        <Route path="review/session" element={<ReviewSessionScreen />} />
        <Route path="quran-apply" element={<QuranApplyScreen />} />
        <Route path="progress" element={<ProgressScreen />} />
        <Route path="library" element={<LibraryScreen />} />
        <Route path="settings" element={<SettingsScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
