import React, { useState, useEffect } from 'react';
import { useApp, isPakistaniPhoneNumber } from '../context/AppContext';
import { ArrowLeft, Lock, Phone, KeyRound, Sparkles, ShieldAlert, Globe } from 'lucide-react';
import { Tilt3D } from '../components/Tilt3D';

interface AuthViewProps {
  onBack: () => void;
  initialTab?: 'login' | 'register';
  initialInviteCode?: string;
}

const COUNTRY_CODES = [
  { code: '+1', label: '🇺🇸 US / Canada (+1)' },
  { code: '+44', label: '🇬🇧 United Kingdom (+44)' },
  { code: '+971', label: '🇦🇪 UAE (+971)' },
  { code: '+966', label: '🇸🇦 Saudi Arabia (+966)' },
  { code: '+91', label: '🇮🇳 India (+91)' },
  { code: '+880', label: '🇧🇩 Bangladesh (+880)' },
  { code: '+60', label: '🇲🇾 Malaysia (+60)' },
  { code: '+65', label: '🇸🇬 Singapore (+65)' },
  { code: '+62', label: '🇮🇩 Indonesia (+62)' },
  { code: '+63', label: '🇵🇭 Philippines (+63)' },
  { code: '+66', label: '🇹🇭 Thailand (+66)' },
  { code: '+84', label: '🇻🇳 Vietnam (+84)' },
  { code: '+90', label: '🇹🇷 Turkey (+90)' },
  { code: '+49', label: '🇩🇪 Germany (+49)' },
  { code: '+33', label: '🇫🇷 France (+33)' },
  { code: '+39', label: '🇮🇹 Italy (+39)' },
  { code: '+34', label: '🇪🇸 Spain (+34)' },
  { code: '+61', label: '🇦🇺 Australia (+61)' },
  { code: '+81', label: '🇯🇵 Japan (+81)' },
  { code: '+82', label: '🇰🇷 South Korea (+82)' },
  { code: '+86', label: '🇨🇳 China (+86)' },
  { code: '+974', label: '🇶🇦 Qatar (+974)' },
  { code: '+965', label: '🇰🇼 Kuwait (+965)' },
  { code: '+968', label: '🇴🇲 Oman (+968)' },
  { code: '+973', label: '🇧🇭 Bahrain (+973)' },
  { code: '+20', label: '🇪🇬 Egypt (+20)' },
  { code: '+234', label: '🇳🇬 Nigeria (+234)' },
  { code: '+27', label: '🇿🇦 South Africa (+27)' },
  { code: '+55', label: '🇧🇷 Brazil (+55)' },
  { code: 'OTHER', label: '🌐 Other Country (+)' },
];

export const AuthView: React.FC<AuthViewProps> = ({
  onBack,
  initialTab = 'login',
  initialInviteCode = '',
}) => {
  const { login, register, showNotification } = useApp();
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);

  // Sign In / Login Form
  const [loginNumber, setLoginNumber] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Sign Up Form (Strictly with Invite Code, International Country Selector)
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [number, setNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [inviteCode, setInviteCode] = useState(initialInviteCode.toUpperCase());

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialInviteCode) {
      setInviteCode(initialInviteCode.toUpperCase());
    }
  }, [initialInviteCode]);

  const buildFullPhoneNumber = (): string => {
    const rawClean = number.trim().replace(/[\s\-().]/g, '');
    if (!rawClean) return '';
    if (countryCode === 'OTHER') {
      if (rawClean.startsWith('00')) return `+${rawClean.slice(2)}`;
      return rawClean.startsWith('+') ? rawClean : `+${rawClean}`;
    }
    if (rawClean.startsWith('+') || rawClean.startsWith('00')) {
      return rawClean.startsWith('00') ? `+${rawClean.slice(2)}` : rawClean;
    }
    const strippedZero = rawClean.startsWith('0') ? rawClean.slice(1) : rawClean;
    return `${countryCode}${strippedZero}`;
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginNumber.trim()) {
      showNotification('Please enter your mobile number or username');
      return;
    }
    if (isPakistaniPhoneNumber(loginNumber.trim())) {
      showNotification('This mobile number or region code is not supported. Please use a supported international number.');
      return;
    }
    if (!loginPassword) {
      showNotification('Please enter your Password');
      return;
    }

    setLoading(true);
    const res = await login(loginNumber, loginPassword);
    setLoading(false);
    if (res.success) {
      onBack();
    } else {
      showNotification(res.message);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Strict validation: Invite code cannot be empty!
    if (!inviteCode.trim()) {
      showNotification('Error: Referral / Invite code is strictly required! You cannot sign up without an invite code.');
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

    const rawTrimmed = number.trim();
    if (!rawTrimmed) {
      showNotification('Please enter your Mobile Number');
      return;
    }

    const fullMobile = buildFullPhoneNumber();
    if (isPakistaniPhoneNumber(rawTrimmed) || isPakistaniPhoneNumber(fullMobile)) {
      showNotification('This mobile number or region code is not supported. Please enter a supported international number.');
      return;
    }

    if (fullMobile.replace(/\D/g, '').length < 7) {
      showNotification('Please enter a valid international mobile number');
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
    const res = await register({
      firstName,
      lastName,
      mobile: fullMobile,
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
  };

  const fillValidCode = () => {
    setInviteCode('EHNMKF');
    showNotification('Valid Referral Code EHNMKF filled!');
  };

  const previewPhone = buildFullPhoneNumber();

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
      <div className="max-w-[500px] w-full mx-auto flex-1 p-5 flex flex-col justify-start perspective-1000">
        {/* 3D Floating Brand Logo & Name */}
        <div className="text-center py-5">
          <div className="inline-flex items-center justify-center w-15 h-15 rounded-2xl bg-gradient-to-tr from-[#067e80] via-[#0bb1b3] to-[#23d7d9] text-white shadow-[0_14px_26px_-6px_rgba(11,177,179,0.5)] font-black text-2xl mb-2.5 animate-float-3d border-2 border-white">
            21
          </div>
          <h1 className="text-xl font-black bg-gradient-to-r from-[#b38728] via-[#e5c158] to-[#aa7c11] bg-clip-text text-transparent font-serif tracking-wide">
            Club Elite 21
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">Exclusive Member Settlement Platform</p>
        </div>

        {/* 3D Tilt Tab Card */}
        <Tilt3D maxTilt={4} scale={1.005} glare={false}>
          <div className="bg-white rounded-3xl p-6 shadow-[0_18px_38px_-12px_rgba(15,23,42,0.16)] border border-slate-200/80 card-3d">
            <div className="flex border-b border-slate-100 mb-6">
              <button
                type="button"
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
                type="button"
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
                      placeholder="e.g. +14155550199 or username"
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
                  className="w-full mt-3 py-3 rounded-full btn-3d-teal text-white font-extrabold text-xs uppercase tracking-wider"
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>

                <div className="text-center pt-1">
                  <span className="text-slate-500">New member? </span>
                  <button
                    type="button"
                    onClick={() => setTab('register')}
                    className="font-extrabold text-[#0bb1b3] hover:underline"
                  >
                    Create an Account (Sign Up)
                  </button>
                </div>
              </form>
            )}

            {/* SIGN UP FORM (First Name, Last Name, Country Code + Mobile, Password, Confirm Password, Invite Code) */}
            {tab === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="space-y-3 text-xs">
                {/* Security Notice */}
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-900 text-[11px] flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Referral Exclusive Registration:</span>
                    <p className="text-[10px] text-amber-800 mt-0.5">
                      Sign up requires a <strong>valid Invite Code</strong>. New member accounts start with <strong>$0.00</strong> balance until credited by Admin.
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

                {/* Country Selector + Mobile Number */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Country & Mobile Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="space-y-2">
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Globe className="w-3.5 h-3.5" />
                      </div>
                      <select
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#0bb1b3] focus:bg-white"
                      >
                        {COUNTRY_CODES.map((c) => (
                          <option key={`${c.code}-${c.label}`} value={c.code}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="relative flex items-center">
                      {countryCode !== 'OTHER' && (
                        <span className="px-3 py-2 bg-slate-100 border border-r-0 border-slate-200 rounded-l-xl text-xs font-mono font-bold text-slate-700 select-none">
                          {countryCode}
                        </span>
                      )}
                      <div className="relative flex-1">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                          <Phone className="w-3.5 h-3.5" />
                        </div>
                        <input
                          type="tel"
                          value={number}
                          onChange={(e) => setNumber(e.target.value)}
                          placeholder={
                            countryCode === 'OTHER'
                              ? 'Full international number with + code'
                              : 'Enter mobile number'
                          }
                          className={`w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#0bb1b3] focus:bg-white ${
                            countryCode !== 'OTHER' ? 'rounded-r-xl' : 'rounded-xl'
                          }`}
                          required
                        />
                      </div>
                    </div>
                  </div>
                  {previewPhone && (
                    <span className="text-[10px] text-[#0bb1b3] font-mono font-semibold block mt-1">
                      Account Mobile ID: {previewPhone}
                    </span>
                  )}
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
                  className="w-full mt-3 py-3 rounded-full btn-3d-teal text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{loading ? 'Creating Account...' : 'Sign Up Account'}</span>
                </button>

                <div className="text-center pt-1">
                  <span className="text-slate-500">Already have an account? </span>
                  <button
                    type="button"
                    onClick={() => setTab('login')}
                    className="font-extrabold text-[#0bb1b3] hover:underline"
                  >
                    Sign In
                  </button>
                </div>
              </form>
            )}
          </div>
        </Tilt3D>
      </div>

      <div className="text-center text-xs text-slate-400 py-4 max-w-[500px] mx-auto w-full">
        © 2026 Club Elite 21. All rights reserved.
      </div>
    </div>
  );
};
