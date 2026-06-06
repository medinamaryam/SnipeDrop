import React from 'react';
import { Target, Shield, CreditCard, Flame, Menu, X, Users, User, LogIn, LogOut, Globe } from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  isPremium: boolean;
  setIsPremium: (prem: boolean) => void;
  userProfile: UserProfile | null;
  onLogout: () => void;
  onOpenAuth: () => void;
  language: 'ID' | 'EN';
  setLanguage: (lang: 'ID' | 'EN') => void;
  onShowNotification?: (title: string, desc: string, type?: 'info' | 'success' | 'warn') => void;
}

export default function Navbar({ 
  currentTab, 
  setCurrentTab, 
  isPremium, 
  setIsPremium,
  userProfile,
  onLogout,
  onOpenAuth,
  language,
  setLanguage,
  onShowNotification
}: NavbarProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const menuItems = [
    { id: 'home', label: language === 'ID' ? 'BERANDA' : 'HOME' },
    { id: 'catalog', label: language === 'ID' ? 'KATALOG DROP' : 'DROP CATALOG' },
    { id: 'premium', label: 'PREMIUM' },
    { id: 'about', label: language === 'ID' ? 'TENTANG KAMI' : 'ABOUT US' }
  ];

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/90 border-b border-indigo-950/80 shadow-xl px-4 sm:px-6 lg:px-8 py-2 md:py-0">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between md:h-20 h-16 gap-4">
          {/* Logo */}
          <div 
            className="flex items-center cursor-pointer space-x-3 group shrink-0"
            onClick={() => setCurrentTab('home')}
          >
            <div className="relative p-2 bg-indigo-900/60 border border-indigo-500/30 rounded-xl group-hover:scale-105 transition-all">
              <Target className="w-5 h-5 text-[#FBF7F0] group-hover:text-white" />
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#FBF7F0] rounded-full animate-ping" />
            </div>
            <div>
              <span className="font-black text-xl tracking-tighter text-white flex items-center">
                SNIPE<span className="text-[#FBF7F0] ml-0.5">DROP</span>
              </span>
              <p className="text-[9px] text-white/90 font-mono tracking-widest leading-none">REAL-TIME THRIFT</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-0.5 lg:space-x-1.5 xl:space-x-2.5 mx-0.5 lg:mx-2">
            {menuItems.map((item) => {
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`px-1.5 lg:px-2.5 py-1.5 rounded-lg font-bold text-[10px] lg:text-xs xl:text-sm tracking-wide transition-all duration-200 ${
                    isActive
                       ? 'bg-white/10 text-white border-b-2 border-[#FBF7F0]'
                       : 'text-white/80 hover:text-white hover:bg-slate-900/40'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            
            {userProfile && (
              <button
                onClick={() => setCurrentTab('profile')}
                className={`px-1.5 lg:px-2.5 py-1.5 rounded-lg font-black text-[10px] lg:text-xs xl:text-sm tracking-wide transition-all duration-200 shrink-0 ${
                  currentTab === 'profile'
                    ? 'bg-white/10 text-white border-b-2 border-[#FBF7F0]'
                    : 'text-white/85 hover:text-white hover:bg-slate-900/40'
                }`}
              >
                {language === 'ID' ? 'DASHBOARD SAYA' : 'MY DASHBOARD'}
              </button>
            )}
          </div>

          {/* User Tier Status + Auth Controls */}
          <div className="hidden md:flex items-center space-x-1 md:space-x-1.5 lg:space-x-2 xl:space-x-3 shrink-0">
            
            {/* Language Selection Toggle */}
            <div className="flex items-center bg-slate-900 rounded-full p-0.5 border border-indigo-950/80 text-[10px] font-mono font-bold shrink-0">
              <span className="p-0.5 text-slate-500 hidden xl:inline-block">
                <Globe className="w-3.5 h-3.5 text-indigo-400" />
              </span>
              <button
                type="button"
                onClick={() => {
                  setLanguage('ID');
                  onShowNotification?.('Bahasa Diubah', 'Aplikasi sekarang menggunakan Bahasa Indonesia.', 'info');
                }}
                className={`px-1 lg:px-2 py-0.5 rounded-full text-[8.5px] lg:text-[10px] transition-all duration-200 cursor-pointer ${
                  language === 'ID'
                    ? 'bg-[#FBF7F0] text-slate-950 shadow-md font-black'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => {
                  setLanguage('EN');
                  onShowNotification?.('Language Switched', 'Application matches English locale.', 'info');
                }}
                className={`px-1 lg:px-2 py-0.5 rounded-full text-[8.5px] lg:text-[10px] transition-all duration-200 cursor-pointer ${
                  language === 'EN'
                    ? 'bg-[#FBF7F0] text-slate-950 shadow-md font-black'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            {/* User Membership Status Display */}
            {userProfile && (
              isPremium ? (
                <div className="flex items-center space-x-1 px-2.5 py-1 bg-gradient-to-r from-amber-500/10 to-amber-600/10 border border-amber-500/40 rounded-full shadow-[0_0_12px_rgba(245,158,11,0.15)] shrink-0 select-none">
                  <Flame className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                  <span className="text-[9.5px] font-black text-amber-400 uppercase tracking-wider font-mono">★ Premium VIP</span>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setCurrentTab('premium');
                  }}
                  className="flex items-center space-x-1 px-2.5 py-1 bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/30 rounded-full transition-all shrink-0 cursor-pointer text-left"
                >
                  <div className="w-1.5 h-1.5 bg-slate-500 rounded-full" />
                  <span className="text-[9.5px] font-bold text-slate-400 hover:text-indigo-400 uppercase tracking-wider font-mono">
                    {language === 'ID' ? 'Status: Free' : 'Status: Free'}
                  </span>
                  <span className="text-[9px] text-indigo-400 font-bold ml-1 hover:underline">
                    {language === 'ID' ? '(Upgrade)' : '(Upgrade)'}
                  </span>
                </button>
              )
            )}

            {/* Authentic User Authenticate state logic */}
            {userProfile ? (
              <div className="flex items-center space-x-1 lg:space-x-2 bg-slate-900/95 border border-indigo-950 px-1.5 lg:px-2 py-0.5 lg:py-1 rounded-xl transition-all shadow-md shrink-0">
                <div 
                  className="flex items-center space-x-1 cursor-pointer group"
                  onClick={() => setCurrentTab('profile')}
                  title="View Profile Dashboard"
                >
                  <div className="w-5.5 h-5.5 lg:w-7 lg:h-7 rounded-lg bg-gradient-to-br from-[#FBF7F0] via-indigo-300 to-indigo-500 text-slate-950 flex items-center justify-center font-black text-[9px] lg:text-xs relative overflow-hidden shrink-0">
                    <span className="relative z-10 text-slate-950 font-black">
                      {userProfile.fullName ? userProfile.fullName.substring(0,2).toUpperCase() : 'ME'}
                    </span>
                  </div>
                  
                  <div className="flex flex-col text-left max-w-[50px] lg:max-w-[100px] hidden sm:flex">
                    <span className="text-[9px] lg:text-[11px] text-[#FBF7F0] font-sans font-black truncate leading-none group-hover:text-white transition-colors">
                      {userProfile.fullName.split(' ')[0]}
                    </span>
                    <span className="text-[7px] lg:text-[8px] font-mono text-indigo-400 font-bold uppercase tracking-wider mt-0.5 truncate leading-none">
                      {userProfile.role === 'buyer' ? 'Hunter' : 'Store'}
                    </span>
                  </div>
                </div>
                
                <div className="h-3.5 w-[1px] bg-indigo-950 mx-0.5 lg:mx-1" />

                <button
                  onClick={onLogout}
                  className="text-slate-500 hover:text-rose-455 p-0.5 rounded-lg transition-colors cursor-pointer shrink-0"
                  title="Sign out"
                >
                  <LogOut className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="bg-[#FBF7F0] hover:bg-white text-slate-950 px-2 lg:px-3 py-1 lg:py-2 rounded-xl text-[9px] lg:text-xs font-black uppercase tracking-widest shadow-md transition-all flex items-center space-x-0.5 lg:space-x-1.5 z-10 cursor-pointer shrink-0"
              >
                <LogIn className="w-2.5 h-2.5 lg:w-3.5 lg:h-3.5 stroke-[2.5]" />
                <span>Join</span>
              </button>
            )}

          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            {/* Quick Mobile Auth Badge */}
            {userProfile ? (
              <div 
                className="w-7 h-7 rounded-full bg-indigo-700 text-white flex items-center justify-center font-bold text-xs ring-1 ring-indigo-500/50"
                onClick={() => setCurrentTab('profile')}
              >
                {userProfile.fullName ? userProfile.fullName.substring(0, 2).toUpperCase() : 'ME'}
              </div>
            ) : (
              <span 
                onClick={onOpenAuth}
                className="text-[10px] px-2.5 py-1 rounded bg-indigo-900 text-white font-mono uppercase font-bold cursor-pointer"
              >
                JOIN
              </span>
            )}

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-400 hover:text-white hover:bg-slate-900 p-2 rounded-lg"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Open Drawer/Dropdown */}
      {isOpen && (
        <div className="md:hidden bg-slate-950 border-b border-indigo-950/60 py-3 px-4 space-y-2">
          {menuItems.map((item) => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${
                  isActive
                    ? 'bg-indigo-900/30 text-white border-l-4 border-indigo-400 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900/50'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          {userProfile && (
            <button
              onClick={() => {
                setCurrentTab('profile');
                setIsOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-lg font-bold text-sm transition-all ${
                currentTab === 'profile'
                  ? 'bg-rose-950/30 text-rose-300 border-l-4 border-rose-500'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900/50'
              }`}
            >
              {language === 'ID' ? 'Dashboard Profil Saya' : 'My Profile Dashboard'}
            </button>
          )}
          
          <div className="pt-2 border-t border-indigo-950/60 space-y-3">
            <p className="text-[10px] text-slate-500 font-mono uppercase px-4 mb-0.5">Language / Bahasa:</p>
            <div className="grid grid-cols-2 gap-2 px-4">
              <button
                type="button"
                onClick={() => {
                  setLanguage('ID');
                  setIsOpen(false);
                  onShowNotification?.('Bahasa Diubah', 'Aplikasi menggunakan Bahasa Indonesia.', 'info');
                }}
                className={`py-1.5 text-xs font-semibold rounded-md ${
                  language === 'ID' ? 'bg-[#FBF7F0] text-slate-950 font-black' : 'bg-slate-900/50 text-slate-400'
                }`}
              >
                Indonesia (ID)
              </button>
              <button
                type="button"
                onClick={() => {
                  setLanguage('EN');
                  setIsOpen(false);
                  onShowNotification?.('Language Switched', 'Application set to English.', 'info');
                }}
                className={`py-1.5 text-xs font-semibold rounded-md ${
                  language === 'EN' ? 'bg-[#FBF7F0] text-slate-950 font-black' : 'bg-slate-900/50 text-slate-400'
                }`}
              >
                English (EN)
              </button>
            </div>

            {userProfile && (
              <>
                <p className="text-[10px] text-slate-500 font-mono uppercase px-4 mb-0.5">
                  {language === 'ID' ? 'Status Keanggotaan:' : 'Membership status:'}
                </p>
                <div className="px-4 pb-2">
                  {isPremium ? (
                    <div className="py-2.5 px-3 bg-gradient-to-r from-amber-500/10 to-amber-600/10 border border-amber-500/30 rounded-xl flex items-center justify-center space-x-1.5 select-none">
                      <Flame className="w-4 h-4 text-amber-500 animate-pulse" />
                      <span className="text-xs font-black text-amber-400 uppercase tracking-widest font-mono">★ Premium VIP</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setCurrentTab('premium');
                        setIsOpen(false);
                      }}
                      className="w-full py-2.5 px-3 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between text-left text-xs font-mono text-slate-400 hover:text-white cursor-pointer"
                    >
                      <span className="font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-slate-500 rounded-full" />
                        Standard Tier
                      </span>
                      <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">
                        {language === 'ID' ? 'Tingkatkan \u2192' : 'Upgrade \u2192'}
                      </span>
                    </button>
                  )}
                </div>
              </>
            )}

            {userProfile && (
              <div className="px-4 pt-1">
                <button
                  onClick={() => {
                    onLogout();
                    setIsOpen(false);
                  }}
                  className="w-full py-2 bg-rose-950/50 text-rose-450 hover:bg-rose-900 hover:text-white transition-all text-xs font-bold rounded-lg border border-rose-900/30 flex items-center justify-center space-x-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out of @{userProfile.username}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
