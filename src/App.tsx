import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import ExploreDashboard from './pages/Dashboard';
import type { ConventionEvent, Exhibitor } from './types/DashboardTypes';

const SAMPLE_EVENTS: ConventionEvent[] = [
  {
    id: 'komiket-2026',
    title: 'Komiket Winter 2026',
    dateRange: 'Dec 12–13, 2026',
    timeRange: '10:00 AM - 6:00 PM',
    startDate: '2026-12-06',
    endDate: '2026-12-06',
    venue: 'SM Megatrade Hall, Mandaluyong',
    city: 'Metro Manila',
    status: 'LIVE',
    posterUrl: 'https://placehold.co/155x202/092545/7DD3FC?text=Komiket',
    boothCount: 142,
    savedBoothsCount: 6,
  },
  {
    id: 'stickercorn-2026',
    title: 'Stickercorn 2026',
    dateRange: 'Dec 19–20, 2026',
    timeRange: '10:00 AM - 6:00 PM',
    startDate: '2026-12-09',
    endDate: '2026-12-12',
    venue: 'Whitespace Manila, Makati',
    city: 'Metro Manila',
    status: 'UPCOMING',
    posterUrl: 'https://placehold.co/155x202/103754/BAE6FD?text=Stickercorn',
    boothCount: 88,
    savedBoothsCount: 2,
  },
];

const SAMPLE_EXHIBITORS: Exhibitor[] = [
  {
    id: 'ex-1',
    name: 'Momo Prints Studio',
    handle: '@momoprints',
    boothCode: 'B-12',
    eventId: 'komiket-2026',
    eventName: 'Komiket Winter',
    category: 'Stickers & Prints',
    tags: ['holographic', 'cats', 'risograph'],
    bio: 'Cozy stationery, die-cut vinyl stickers, and pastel risograph art prints.',
    isBookmarked: true,
  },
  {
    id: 'ex-2',
    name: 'Kape & Komiks',
    handle: '@kapekomiks',
    boothCode: 'A-04',
    eventId: 'komiket-2026',
    eventName: 'Komiket Winter',
    category: 'Zines & Comics',
    tags: ['slice-of-life', 'zines', 'indie'],
    bio: 'Short-form slice-of-life comics, anthologies, and hand-bound mini zines.',
    isBookmarked: false,
  },
];

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authView, setAuthView] = useState<'signin' | 'signup'>('signin');
  const [checkingSession, setCheckingSession] = useState(true);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [nextUpOpen, setNextUpOpen] = useState(false);
  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setCheckingSession(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm font-medium text-slate-500">
        Loading explore...
      </div>
    );
  }

  if (session) {
    const rawUsername =
      (session.user.user_metadata?.username as string | undefined) ||
      session.user.email?.split('@')[0] ||
      'explorer';

    return (
      <ExploreDashboard
        initialEvents={SAMPLE_EVENTS}
        initialExhibitors={SAMPLE_EXHIBITORS}
        nextUpEvent={SAMPLE_EVENTS[0]}
        username={rawUsername}
      />
    );
  }

  return authView === 'signin' ? (
    <SignIn onSwitchToSignUp={() => setAuthView('signup')} />
  ) : (
    <SignUp onSwitchToSignIn={() => setAuthView('signin')} />
  );
}
