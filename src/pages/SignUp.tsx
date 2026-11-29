import { useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase.tsx';
import google_logo from '../assets/google_logo.svg';
import sign_up_poster from '../assets/sign_up_poster.svg';

type SignUpProps = {
  onSwitchToSignIn?: () => void;
};

export default function SignUp({ onSwitchToSignIn }: SignUpProps) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: username.trim(),
        },
      },
    });

    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    if (!data.session) {
      setInfoMsg('Check your email to confirm your account before signing in.');
    }
  };

  const handleGoogleSignUp = async () => {
    setErrorMsg('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
    });

    if (error) {
      setErrorMsg(error.message);
    }
  };

  return (
    <div className="min-h-screen flex lg:flex-row bg-[#F8FAFC] p-4 sm:p-6 gap-6">
      {/* LEFT CONTAINER: Brand Poster */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#103754] rounded-2xl flex-col justify-between relative overflow-hidden">
        {/* Sign-up Poster */}
        <div className="flex-1 flex items-center justify-end pl-6 pt-8">
          <img
            src={sign_up_poster}
            alt="Ghost exploring event booths"
            className="w-full max-w-[96%] h-auto object-contain"
          />
        </div>

        {/* Bottom Tagline */}
        <p className="text-white text-2xl tracking-wide text-center px-10 pb-10 font-['Kodchasan']">
          <span className="font-bold">explore</span> what&apos;s hiding in every event
        </p>
      </div>

      {/* RIGHT CONTAINER: Sign-up Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4">
        <div className="w-full max-w-[440px] bg-white border border-slate-400 rounded-2xl p-8">
          {/* Header of Sign-up Form */}
          <div className="text-center mb-5">
            <h1 className="max-w-[420px] text-2xl mx-auto font-semibold text-[#111827]">
              Create an account
            </h1>

            <p className="mt-[10px] text-base leading-normal font-medium text-[#565656]">
              Let’s find your next favorite booth together!
            </p>
          </div>

          {errorMsg && (
            <p className="mb-4 text-sm font-medium text-red-600 text-center">
              {errorMsg}
            </p>
          )}
          {infoMsg && (
            <p className="mb-4 text-sm font-medium text-[#0F3D5E] text-center">
              {infoMsg}
            </p>
          )}

          {/* Sign-up Form */}
          <form className="space-y-5" onSubmit={handleSubmit}>
            {/* Username */}
            <div>
              <label
                htmlFor="username"
                className="block mb-1.5 text-xl font-medium text-[#111827]"
              >
                Username
              </label>

              <input
                id="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. Mary"
                className={`w-full px-3.5 py-2.5 text-base placeholder:text-slate-400 placeholder:font-normal border border-slate-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#103754] focus:border-transparent transition-colors ${
                  username
                    ? 'text-[#111827] font-medium'
                    : 'text-[#8A8A8A] font-normal'
                }`}
              />
            </div>

            {/* Email Address */}
            <div>
              <label
                htmlFor="email"
                className="block mb-1.5 text-xl font-medium text-[#111827]"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="youremail@example.com"
                className={`w-full px-3.5 py-2.5 text-base placeholder:text-slate-400 placeholder:font-normal border border-slate-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#103754] focus:border-transparent transition-colors ${
                  email
                    ? 'text-[#111827] font-medium'
                    : 'text-[#8A8A8A] font-normal'
                }`}
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block mb-1.5 text-xl font-medium text-[#111827]"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className={`w-full px-3.5 py-2.5 pr-14 text-base placeholder:text-slate-400 placeholder:font-normal border border-slate-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#103754] focus:border-transparent transition-colors ${
                    password
                      ? 'text-[#111827] font-medium'
                      : 'text-[#8A8A8A] font-normal'
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {/* Create Account Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 px-4 bg-[#0F3D5E] hover:bg-[#1E293B] disabled:opacity-60 text-white text-xl font-semibold rounded-lg transition-colors cursor-pointer"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          {/* "or continue with" */}
          <div className="relative my-5 flex items-center justify-center">
            <div className="border-t border-slate-300 w-full" />
            <span className="bg-white px-3 text-xs text-slate-400 whitespace-nowrap">
              or continue with
            </span>
            <div className="border-t border-slate-300 w-full" />
          </div>

          {/* Google OAuth Button */}
          <button
            type="button"
            onClick={handleGoogleSignUp}
            className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-400 rounded-lg flex items-center justify-center gap-2.5 text-sm font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            <img
              src={google_logo}
              alt="Google logo"
              className="w-6 h-4 object-contain"
            />
            <span>Continue with Google</span>
          </button>

          {/* Existing Account */}
          <p className="text-center text-xs text-slate-600 mt-5">
            Already have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToSignIn}
              className="text-[#103754] underline font-medium hover:text-[#0c2a40] cursor-pointer"
            >
              Sign in here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
