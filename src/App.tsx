import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase.tsx';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';

export default function App() {
  const [view, setView] = useState<'signin' | 'signup'>('signin');
  const [session, setSession] = useState<Session | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setCheckingSession(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setCheckingSession(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-slate-600">
        Loading...
      </div>
    );
  }

  if (session) {
    const username =
      session.user.user_metadata?.username ||
      session.user.email ||
      'Explorer';

    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] p-6 gap-4">
        <h1 className="text-2xl font-semibold text-[#111827]">
          Welcome to explore, {username}!
        </h1>
        <p className="text-sm text-slate-600">{session.user.email}</p>
        <button
          type="button"
          onClick={() => supabase.auth.signOut()}
          className="px-4 py-2 bg-[#0F3D5E] hover:bg-[#1E293B] text-white font-semibold rounded-lg cursor-pointer"
        >
          Sign out
        </button>
      </div>
    );
  }

  if (view === 'signup') {
    return <SignUp onSwitchToSignIn={() => setView('signin')} />;
  }

  return <SignIn onSwitchToSignUp={() => setView('signup')} />;
}