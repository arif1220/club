import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Lock, Phone, User, KeyRound, Sparkles, AlertCircle, ShieldAlert } from 'lucide-react';

interface AuthViewProps {
  onBack: () => void;
  initialTab?: 'login' | 'register';
}

export const AuthView: React.FC<AuthViewProps> = ({ onBack, initialTab = 'login' }) => {
  const { login, register, showNotification } = useApp();
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);

  // Sign In / Login Form
  const [loginNumber, setLoginNumber] = useState('1911170575');
  const [loginPassword, setLoginPassword] = useState('password123');

  // Sign Up Form (Strictly with Invite Code, No Gmail!)
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [number, setNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [inviteCode, setInviteCode] = useState(''); // Empty by default: signup strictly requires invite code!

  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginNumber.trim()) {
      showNotification('Please enter your Number');
      return;
    }
    if (!loginPassword) {
      showNotification('Please enter your Password');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const res = login(loginNumber, loginPassword);
      setLoading(false);
      if (res.success) {
        onBack();
      } else {
        showNotification(res.message);
      }
    }, 500);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Strict validation: Invite code cannot be empty!
    if (!inviteCode.trim()) {
      showNotification('Error: Referral / Invite code is strictly required! You cannot sign up without an invite code. (ریفرل کوڈ لازمی ہے)');
      return;
    }

    if (!firstName.trim()) {
      showNotification('Please enter your First Name');
      return;
    }

    if (!lastName.trim()) {
      showNotification('Please enter your Last Name');
      return;
    }

    if (!number.trim()) {
      showNotification('Please enter your Mobile Number');
      return;
    }

    if (!password || password.length < 6) {
      showNotification('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      showNotification('Password and Confirm Password do not match');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const res = register({
        firstName,
        lastName,
        mobile: number,
        password,
        confirmPassword,
        inviteCode: inviteCode.trim(),
      });
      setLoading(false);
      if (res.success) {
        onBack();
      } else {
        showNotification(res.message);
      }
    }, 600);
  };

  const fillValidCode = () => {
    setInviteCode('EHNMKF');
    showNotification('Valid Referral Code EHNMKF filled!');
  };

  return (
    <div className="min-h-screen bg-[#f0f7f7] flex flex-col justify-between">
      {/* Top Header */}
      <header className="bg-[#0bb1b3] text-white sticky top-0 z-20 shadow-xs">
        <div className="max-w-[500px] mx-auto px-4 h-13 flex items-center justify-between">
          <button onClick={onBack} className="p-1 rounded-full hover:bg-teal-700 transition-colors">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <h2 className="font-extrabold text-base tracking-wide">
            {tab === 'login' ? 'Sign In' : 'Sign Up'}
          </h2>
          <div className="w-6"></div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-[500px] w-full mx-auto flex-1 p-5 flex flex-col justify-start">
        {/* Brand Logo & Name */}
        <div className="text-center py-5">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#088b8d] to-[#0bb1b3] text-white shadow-lg shadow-teal-500/20 font-black text-2xl mb-2">
            21
          </div>
          <h1 className="text-xl font-black bg-gradient-to-r from-[#b38728] via-[#e5c158] to-[#aa7c11] bg-clip-text text-transparent font-serif tracking-wide">
            Club Elite 21
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">Exclusive Member Settlement Platform</p>
        </div>

        {/* Tab Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80">
          <div className="flex border-b border-slate-100 mb-6">
            <button
              onClick={() => setTab('login')}
              className={`flex-1 py-2.5 text-xs font-black tracking-wide text-center uppercase transition-all border-b-2 ${
                tab === 'login'
                  ? 'border-[#0bb1b3] text-[#0bb1b3]'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setTab('register')}
              className={`flex-1 py-2.5 text-xs font-black tracking-wide text-center uppercase transition-all border-b-2 ${
                tab === 'register'
                  ? 'border-[#0bb1b3] text-[#0bb1b3]'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* SIGN IN FORM (Number + Password) */}
          {tab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Mobile Number / Account
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={loginNumber}
                    onChange={(e) => setLoginNumber(e.target.value)}
                    placeholder="Enter your Number"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0bb1b3] focus:bg-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your Password"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0bb1b3] focus:bg-white"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-3 py-3 rounded-full bg-[#0bb1b3] hover:bg-[#07999b] text-white font-extrabold text-xs uppercase tracking-wider shadow-md shadow-teal-500/20 active:scale-98 transition-all"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>

              {/* Quick Fill Credentials */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Quick Fill:</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginNumber('1911170575');
                      setLoginPassword('password123');
                    }}
                    className="px-2 py-0.5 rounded bg-teal-50 text-[#0bb1b3] font-bold"
                  >
                    User
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginNumber('admin');
                      setLoginPassword('admin123');
                    }}
                    className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-bold"
                  >
                    Admin
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* SIGN UP FORM (First Name, Last Name, Number, Password, Confirm Password, Invite Code) */}
          {tab === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3 text-xs">
              {/* Security Notice: Invite Code Required, No Gmail */}
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-900 text-[11px] flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Referral Exclusive Registration:</span>
                  <p className="text-[10px] text-amber-800 mt-0.5">
                    Sign up is <strong>only possible with a valid Invite Code</strong>. Email/Gmail registration is disabled for platform exclusivity.
                  </p>
                </div>
              </div>

              {/* First Name & Last Name */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    First Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First Name"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0bb1b3] focus:bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Last Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last Name"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0bb1b3] focus:bg-white"
                    required
                  />
                </div>
              </div>

              {/* Number (Mobile Phone Number) */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Number (Mobile Phone) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    value={number}
                    onChange={(e) => setNumber(e.target.value)}
                    placeholder="e.g. 03001234567 or 1911170575"
                    className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0bb1b3] focus:bg-white"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0bb1b3] focus:bg-white"
                    required
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Confirm Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <KeyRound className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#0bb1b3] focus:bg-white"
                    required
                  />
                </div>
              </div>

              {/* Invite Code (Strictly Mandatory!) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-slate-700 flex items-center gap-1">
                    <span>Invite Code</span>
                    <span className="text-rose-500">* (Mandatory)</span>
                  </label>
                  <button
                    type="button"
                    onClick={fillValidCode}
                    className="text-[10px] text-[#0bb1b3] font-bold hover:underline"
                  >
                    Paste Valid Code (EHNMKF)
                  </button>
                </div>
                <input
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  placeholder="Enter Referral Code (e.g. EHNMKF)"
                  className="w-full px-3 py-2 bg-teal-50/40 border border-[#0bb1b3] rounded-xl text-xs font-mono font-bold tracking-widest uppercase text-slate-800 focus:outline-none focus:bg-white"
                  required
                />
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  Valid system codes: EHNMKF, VIP777, ELITE21
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-3 py-3 rounded-full bg-[#0bb1b3] hover:bg-[#07999b] text-white font-extrabold text-xs uppercase tracking-wider shadow-md shadow-teal-500/20 active:scale-98 transition-all flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>{loading ? 'Creating Account...' : 'Sign Up Account'}</span>
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="text-center text-xs text-slate-400 py-4 max-w-[500px] mx-auto w-full">
        © 2026 Club Elite 21. All rights reserved.
      </div>
    </div>
  );
};
