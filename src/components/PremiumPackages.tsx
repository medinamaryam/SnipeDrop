import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Flame, Check, Zap, Bot, BellRing, Navigation, CheckCircle2, ShieldAlert, QrCode, Wallet, Smartphone, ShieldCheck, HelpCircle, CreditCard } from 'lucide-react';
import { payWithMidtrans } from '../utils/midtrans';
import { UserProfile } from '../types';

interface PremiumPackagesProps {
  isPremium: boolean;
  setIsPremium: (prem: boolean) => void;
  onShowNotification: (title: string, desc: string, type: 'info' | 'success' | 'warn') => void;
  language?: 'ID' | 'EN';
  userProfile?: UserProfile | null;
}

export default function PremiumPackages({ 
  isPremium, 
  setIsPremium, 
  onShowNotification,
  language = 'EN',
  userProfile = null
}: PremiumPackagesProps) {
  const isID = language === 'ID';
  const userKey = userProfile ? `snipe_premium_expiry_${userProfile.id}` : 'snipe_premium_expiry';

  // Config state for Radar Alert channel simulation inputs
  const [telegramHandle, setTelegramHandle] = useState('@my_direct_handle');
  const [enableBrowserPush, setEnableBrowserPush] = useState(true);
  const [enableTelegramWebhook, setEnableTelegramWebhook] = useState(false);

  // Payment Pop-up simulation states
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<'qris' | 'dana' | 'ovo'>('qris');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [checkoutStatus, setCheckoutStatus] = useState<'idle' | 'processing' | 'success'>('idle');
  const [midtransLoading, setMidtransLoading] = useState(false);

  // Countdown timer state
  const [timeLeft, setTimeLeft] = useState<string>('');

  useEffect(() => {
    if (!isPremium) {
      setTimeLeft('');
      return;
    }
    
    // Set target to 30 days from now
    let expiry = localStorage.getItem(userKey);
    if (!expiry) {
      const defaultExpiry = Date.now() + 30 * 24 * 60 * 60 * 1000;
      localStorage.setItem(userKey, defaultExpiry.toString());
      expiry = defaultExpiry.toString();
    }
    
    const targetTime = parseInt(expiry, 10);
    
    const updateTimer = () => {
      const now = Date.now();
      const diff = targetTime - now;
      if (diff <= 0) {
        setTimeLeft(isID ? 'Langganan Berakhir' : 'Subscription Expired');
        setIsPremium(false);
        localStorage.removeItem(userKey);
        return;
      }
      
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 65));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      if (isID) {
        setTimeLeft(`${days} Hari ${hours} Jam ${minutes} Menit ${seconds} Detik`);
      } else {
        setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
      }
    };
    
    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [isPremium, language]);

  const handleMidtransPayment = async () => {
    if (!userProfile) {
      onShowNotification(
        isID ? '🔑 Masuk Terlebih Dahulu' : '🔑 Authentication Required',
        isID ? 'Silakan login terlebih dahulu untuk berlangganan Premium.' : 'Please log in first to purchase a Premium subscription.',
        'warn'
      );
      return;
    }

    setMidtransLoading(true);
    try {
      const orderId = `PREM-VIP-${Date.now()}`;
      await payWithMidtrans({
        amount: 15000,
        orderId: orderId,
        itemName: "SnipeDrop Premium VIP Membership",
        customerName: userProfile.fullName || "Buyer Medina",
        customerEmail: userProfile.email || "medina.maryam300905@gmail.com",
        onSuccess: (result) => {
          const targetExpiry = Date.now() + 30 * 24 * 60 * 60 * 1000;
          localStorage.setItem(userKey, targetExpiry.toString());
          // Persist premium status flag as true for this user
          localStorage.setItem(`is_premium_${userProfile.id}`, 'true');
          setIsPremium(true);
          setShowCheckout(false);
          onShowNotification(
            isID ? '🌟 VIP Premium Aktif!' : '🌟 VIP Premium Activated!',
            isID 
              ? 'Selamat! Pembayaran Midtrans sukses. Fitur early access 10 menit sekarang telah aktif!'
              : 'Congratulations! Midtrans payment successful. 10-minute early drop access privilege is officially active!',
            'success'
          );
        },
        onPending: (result) => {
          onShowNotification(
            isID ? '⏳ Pembayaran Tertunda' : '⏳ Payment Pending',
            isID 
              ? 'Selesaikan pembayaran Anda di halaman/instruksi Midtrans.'
              : 'Complete your pending invoice check manually on the Midtrans instructions.',
            'info'
          );
        },
        onError: (result) => {
          onShowNotification(
            isID ? '❌ Pembayaran Gagal' : '❌ Payment Failed',
            isID ? 'Gagal menyelesaikan pembayaran Midtrans.' : 'Failed to finalize transaction processes via Midtrans integration.',
            'warn'
          );
        },
        onClose: () => {
          onShowNotification(
            isID ? 'ℹ️ Pembayaran Ditutup' : 'ℹ️ Invoice Abandoned',
            isID ? 'Anda menutup jendela pembayaran Midtrans.' : 'You have closed the payment window interface.',
            'info'
          );
        }
      });
    } catch (err: any) {
      onShowNotification(
        '⚠️ Error Midtrans',
        err.message || 'Gagal memproses pembayaran dengan Midtrans.',
        'warn'
      );
    } finally {
      setMidtransLoading(false);
    }
  };

  const premiumFeatures = [
    {
      title: isID ? 'Akses Awal 10 Menit' : '10-Minute Early Access',
      description: isID 
        ? 'Dapatkan prioritas melihat dan memesan lebih cepat. Ketika Carhartt detroit langka atau hoodie vintage rilis, amankan barang tersebut 10 menit penuh sebelum dipublikasikan untuk akun standar.'
        : 'Get first look and reservation priority. When rare Carhartt detroits or vintage hoodies drop, secure them 10 full minutes before they become visible to standard accounts.',
      icon: Flame,
      iconColor: 'text-amber-400'
    },
    {
      title: isID ? 'Tombol Instant Sniper' : 'Instant Sniper Button',
      description: isID
        ? 'Senjata utama penentu kemenangan. Pemesanan 1-klik tanpa delay. Melewati jalur keranjang belanja yang lama, langsung mengunci slot direct pakaian vintage impian Anda dalam hitungan milidetik.'
        : 'The ultimate competition weapon. Zero-latency 1-click reservations. Bypasses checkout baskets, immediately securing the physical thrift item or direct slot in milliseconds.',
      icon: Zap,
      iconColor: 'text-emerald-400'
    },
    {
      title: isID ? 'Notifikasi Radar Siaga' : 'Radar Alert Notifications',
      description: isID
        ? 'Sinkronisasi pemberitahuan langsung. Hubungkan username Telegram Anda untuk menerima peringatan pribadi disertai tautan klaim langsung di detik barang langka diunggah ke sistem.'
        : 'Direct push synchronization. Sync your Telegram username & chat id to receive private notifications with direct secure links the millisecond a rare item is loaded.',
      icon: Bot,
      iconColor: 'text-sky-400'
    }
  ];

  const handleInitPurchase = () => {
    setSelectedMethod('qris');
    setPhoneNumber('');
    setCheckoutStatus('idle');
    setShowCheckout(true);
  };

  const handleCompleteSimulatedPayment = () => {
    if (!userProfile) {
      onShowNotification(
        isID ? '🔑 Masuk Terlebih Dahulu' : '🔑 Authentication Required',
        isID ? 'Silakan login terlebih dahulu untuk mengakses pembayaran.' : 'Please log in first to proceed with the subscription.',
        'warn'
      );
      return;
    }

    if ((selectedMethod === 'dana' || selectedMethod === 'ovo') && !phoneNumber) {
      onShowNotification(
        isID ? '⚠️ Info Kurang' : '⚠️ Info Missing', 
        isID ? 'Masukkan nomor e-wallet yang aktif.' : 'Please enter your active e-wallet mobile number for push request.', 
        'warn'
      );
      return;
    }

    setCheckoutStatus('processing');
    
    // Simulate transaction status polling
    setTimeout(() => {
      setCheckoutStatus('success');
      
      setTimeout(() => {
        const targetExpiry = Date.now() + 30 * 24 * 60 * 60 * 1000;
        localStorage.setItem(userKey, targetExpiry.toString());
        // Persist premium status flag as true for this user
        localStorage.setItem(`is_premium_${userProfile.id}`, 'true');
        setIsPremium(true);
        setShowCheckout(false);
        onShowNotification(
          isID ? '🎉 VIP Premium Aktif!' : '🎉 VIP Premium Activated!',
          isID 
            ? `Berhasil memproses invoice Rp15.000 via ${selectedMethod.toUpperCase()}. Layanan akses awal 10 menit sekarang telah aktif!`
            : `Successfully processed Rp15.000 invoice via ${selectedMethod.toUpperCase()}. Your 10-minute early drop access is officially live!`,
          'success'
        );
      }, 1500);
    }, 2000);
  };

  const handleUnsubscribe = () => {
    setIsPremium(false);
    localStorage.removeItem(userKey);
    if (userProfile) {
      localStorage.removeItem(`is_premium_${userProfile.id}`);
    }
    onShowNotification(
      isID ? 'Langganan Dinonaktifkan' : 'Subscription Suspended',
      isID ? 'Status Anda kembali menjadi tier standar/gratis.' : 'You returned to standard subscription slot limits.',
      'warn'
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      
      {/* Title & Introduction header */}
      <div className="text-center max-w-3xl mx-auto space-y-4 mb-14">
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white uppercase font-sans">
          {isID ? 'PANCARKAN JIWA ' : 'UNLEASH '}
          <span className="text-indigo-400">{isID ? 'SNIPER SEJATI' : 'THE SNIPER'}</span>
          {isID ? ' ANDA' : ' INSIDE YOU'}
        </h2>
        <p className="text-slate-400 text-base sm:text-lg">
          {isID 
            ? 'Hanya seharga secangkir kopi lokal, kalahkan ribuan pemburu vintage luar sana dan aminkan barang buruan legendaris Anda!'
            : 'For just the price of a local coffee cup, out-compete thousands of thrift hunters and guarantee your favorite grails.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Side: Dynamic Membership Card controller */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <motion.div
            whileHover={{ y: -4 }}
            className={`relative rounded-2xl p-6 md:p-8 flex flex-col justify-between h-full bg-slate-950 border transition-all ${
              isPremium 
                ? 'border-indigo-400 shadow-2xl shadow-indigo-950/40 bg-[linear-gradient(to_bottom,rgba(99,102,241,0.03),rgba(15,23,42,0.95))]' 
                : 'border-indigo-950 shadow-md bg-slate-950'
            }`}
          >
            {/* Corner status Badge */}
            <div className="absolute top-4 right-4 font-mono text-[9px] font-bold tracking-widest uppercase py-1 px-3.5 rounded-full border bg-slate-900 shadow">
              {isPremium ? (
                <span className="text-emerald-400 flex items-center gap-1">
                  <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-ping" />
                  {isID ? 'MEMBER AKTIF' : 'ACTIVE MEMBER'}
                </span>
              ) : (
                <span className="text-slate-400">{isID ? 'UJI COBA TERSEDIA' : 'UNRESTRICTED TRIAL AVAILABLE'}</span>
              )}
            </div>

            <div className="space-y-6">
              <div>
                <p className="text-xs font-bold font-mono tracking-widest text-indigo-400 uppercase">{isID ? 'AKSES VIP BULANAN' : 'MONTHLY VIP ACCESS'}</p>
                <h3 className="text-2xl font-black text-white mt-1">SnipeDrop Premium</h3>
              </div>

              {/* Price Details Block */}
              <div className="py-4 border-y border-indigo-950 flex items-baseline space-x-2">
                <span className="text-4xl font-extrabold text-white font-mono">Rp 15.000</span>
                <span className="text-slate-400 text-xs font-mono">/ {isID ? 'Bulan (Berulang)' : 'Month (Recurring)'}</span>
              </div>

              {/* Package included check bullets */}
              <ul className="space-y-3.5 pt-2">
                {premiumFeatures.map((f, i) => (
                  <li key={i} className="flex items-start space-x-3">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span className="text-xs text-slate-300 font-sans leading-relaxed text-left">{f.title}</span>
                  </li>
                ))}
                <li className="flex items-start space-x-3 text-left">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <span className="text-xs text-slate-300 font-sans leading-relaxed">
                    {isID ? 'Bebas hambatan verifikasi bot otomatis' : 'No automated bot verification delays'}
                  </span>
                </li>
                <li className="flex items-start space-x-3 text-left">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <span className="text-xs text-slate-300 font-sans leading-relaxed">
                    {isID ? 'Jaminan 100% uang kembali jika slot gagal' : 'Secure 100% moneyback if slots aren\'t locked'}
                  </span>
                </li>
              </ul>
            </div>

            {/* Dynamic Membership Purchase CTAs */}
            <div className="pt-8 space-y-3">
              {!isPremium ? (
                <div>
                  <button
                    onClick={handleInitPurchase}
                    className="w-full bg-gradient-to-r from-indigo-500 to-indigo-700 hover:from-indigo-600 hover:to-indigo-800 text-white font-black py-4.5 rounded-xl shadow-lg hover:shadow-indigo-950 transition-all font-mono text-sm uppercase cursor-pointer"
                  >
                    🚀 {isID ? 'AKTIFKAN PREMIUM - RP15.000' : 'ACTIVATE PREMIUM FOR RP15.000'}
                  </button>
                  <p className="text-[10px] text-slate-500 text-center font-mono mt-2">
                    {isID 
                      ? 'Konfirmasi instan via scan kode QRIS standar nasional Indonesia, e-wallet DANA, & OVO.'
                      : 'Opens localized instant QRIS, DANA, & OVO checkout simulations.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div className="bg-emerald-950/20 p-3 rounded-lg border border-emerald-500/20 text-center text-xs text-emerald-300 font-semibold flex items-center justify-center space-x-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{isID ? 'Fitur VIP Aktif. Selamat Meraup Vintage!' : 'VIP Enabled. Enjoy 10-Minute Early Drops!'}</span>
                  </div>

                  {/* HIGH-FIDELITY COUNTDOWN FOR 1 MONTH */}
                  <div className="bg-slate-900 border border-indigo-500/20 rounded-xl p-4 space-y-2 text-center">
                    <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest block">
                      {isID ? 'HITUNGAN MUNDUR MASA AKTIF (1 BULAN)' : 'MEMBERSHIP EXPIRE COUNTDOWN (1 MONTH)'}
                    </span>
                    <div className="text-lg sm:text-xl font-mono font-black text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.3)] animate-pulse">
                      {timeLeft || "29 Hari 23 Jam 59 Menit 59 Detik"}
                    </div>
                    <p className="text-[9px] text-slate-400 font-sans">
                      {isID 
                        ? 'Lisensi prioritas early access & instant sniping direct Anda aktif.' 
                        : 'Your early access & instant sniping priority privileges are active.'}
                    </p>
                  </div>

                  <button
                    onClick={handleUnsubscribe}
                    className="w-full bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:text-rose-400 text-slate-400 py-2.5 rounded-lg text-xs font-mono transition-all uppercase"
                  >
                    ✕ {isID ? 'HENTIKAN LANGGANAN UNTUK DEMO' : 'CANCEL MEMBERSHIP FOR TESTING'}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Right Side: Detailed Features Spotlight & Configurable Radar panel */}
        <div className="lg:col-span-7 space-y-6 text-left">
          <div className="bg-slate-950 border border-indigo-950 rounded-2xl p-6 md:p-8 space-y-8 shadow-xl">
            <h4 className="text-lg font-bold text-white tracking-tight uppercase">
              {isID ? 'SOROTAN UTAMA FITUR VIP' : 'FEATURE SPOTLIGHT & ADVANTAGES'}
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {premiumFeatures.map((feat, i) => (
                <div key={i} className="space-y-3 p-4 bg-slate-900/50 rounded-xl border border-indigo-950/60 hover:border-indigo-500/10 transition-all flex flex-col justify-start">
                  <div className="p-2 bg-slate-950 rounded-lg w-fit border border-indigo-950">
                    <feat.icon className={`w-5 h-5 ${feat.iconColor}`} />
                  </div>
                  <h5 className="text-xs font-bold text-white uppercase tracking-wider">{feat.title}</h5>
                  <p className="text-[11px] text-slate-400 leading-relaxed font-sans">{feat.description}</p>
                </div>
              ))}
            </div>

            {/* Simulated Live Radar Alerts Settings Drawer */}
            <div className="pt-6 border-t border-indigo-950 space-y-4">
              <div className="flex items-center space-x-2">
                <BellRing className="w-4 h-4 text-indigo-400 animate-pulse" />
                <span className="text-xs font-bold uppercase text-white tracking-widest font-mono">
                  {isID ? 'Konfigurasi Telemetri Radar Siaga' : 'Radar Alert Telemetry Config'}
                </span>
                <span className="text-[9px] bg-sky-950 text-sky-400 border border-sky-900 px-2 rounded-full uppercase font-bold">PREMIUM VIP</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Telegram Handle inputs */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-400 uppercase">
                    {isID ? 'Target Username Telegram' : 'Telegram Alert Destination'}
                  </label>
                  <div className="flex">
                    <input
                      type="text"
                      value={telegramHandle}
                      onChange={(e) => setTelegramHandle(e.target.value)}
                      disabled={!isPremium}
                      className="w-full bg-slate-900 border border-indigo-950 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-40"
                    />
                  </div>
                </div>

                {/* Sub-toggles push notifications */}
                <div className="flex flex-col justify-end space-y-2">
                  <label className="text-[10px] font-mono text-slate-400 uppercase">{isID ? 'Metode Pengiriman' : 'Dispatch channels'}</label>
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center space-x-2 text-xs text-slate-350 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={enableBrowserPush}
                        onChange={(e) => setEnableBrowserPush(e.target.checked)}
                        disabled={!isPremium}
                        className="rounded border-indigo-950 bg-slate-900 text-indigo-500 accent-indigo-500"
                      />
                      <span>{isID ? 'Toast Sinyal App' : 'In-App Toast Alerts'}</span>
                    </label>

                    <label className="flex items-center space-x-2 text-xs text-slate-350 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={enableTelegramWebhook}
                        onChange={(e) => setEnableTelegramWebhook(e.target.checked)}
                        disabled={!isPremium}
                        className="rounded border-indigo-950 bg-slate-900 text-indigo-500 accent-indigo-500"
                      />
                      <span>Webhook Dispatch</span>
                    </label>
                  </div>
                </div>
              </div>

              {!isPremium ? (
                <div className="p-3 bg-indigo-950/20 border border-indigo-900/30 rounded-lg flex items-start space-x-2">
                  <ShieldAlert className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-slate-450 leading-relaxed font-mono">
                    {isID 
                      ? 'Fitur pengiriman webhook Telegram dan notifikasi Radar membutuhkan lisensi VIP aktif. Silakan tingkatkan ke premium untuk merespons peluncuran kilat.'
                      : 'Telegram webhook dispatcher and Radar notifications require an active Premium VIP subscription key. Go premium to integrate the live alerts engine.'}
                  </p>
                </div>
              ) : (
                <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-lg space-y-1.5 font-mono">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-emerald-400 font-bold">{isID ? '✓ JALUR PENGIRIMAN ONLINE' : '✓ DISPATCHING PIPELINE ONLINE'}</span>
                    <span className="text-slate-400">{isID ? 'Status: Memantau Stok' : 'Status: Listening to catalogs'}</span>
                  </div>
                  <p className="text-[9px] text-slate-400 leading-normal">
                    {isID
                      ? `Tujuan diatur ke: ${telegramHandle}. Gateway akan mengirim ping instan dan memicu notifikasi visual begitu pakaian idaman Anda diunggah.`
                      : `Target destination set: ${telegramHandle}. Our servers will ping you on Telegram and trigger in-app webhook flashes with immediate claim paths whenever items are uploaded.`}
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>

      </div>

      {/* PAYMENT GATEWAY INTERACTIVE SIMULATION POPUP */}
      {showCheckout && (
        <div id="simulated-payment-popup" className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-indigo-400/20 rounded-2xl p-6 max-w-md w-full shadow-2xl relative overflow-hidden text-slate-100 text-left">
            
            {/* Top Close icon */}
            <button 
              onClick={() => setShowCheckout(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white font-mono font-bold hover:bg-slate-800 p-1 rounded-md cursor-pointer"
            >
              ✕
            </button>

            <div className="space-y-5">
              
              {/* Header Title displaying bill details */}
              <div className="border-b border-indigo-950 pb-3">
                <span className="text-[9px] font-mono bg-indigo-900/60 text-indigo-300 font-extrabold border border-indigo-500/20 px-2 py-0.5 rounded uppercase">
                  {isID ? 'Simulasi Gateway Pembayaran Lokal' : 'Local payment gateway simulation'}
                </span>
                <h3 className="text-base font-black text-white uppercase mt-1">{isID ? 'Checkout VIP SnipeDrop' : 'SnipeDrop VIP Checkouts'}</h3>
                <div className="flex justify-between items-baseline mt-1 font-mono">
                  <span className="text-[11px] text-slate-400">{isID ? 'Jumlah Pembayaran Langganan:' : 'Total Subscription Invoice:'}</span>
                  <span className="text-sm font-bold text-emerald-400 font-mono">Rp 15.000</span>
                </div>
              </div>

              {checkoutStatus === 'idle' ? (
                <div className="space-y-4">
                  
                  {/* Local Payment Options Selector Tabs */}
                  <label className="text-[10px] font-mono text-slate-450 uppercase tracking-wider block font-bold">
                    {isID ? 'Pilih Metode Pembayaran E-wallet / QRIS' : 'Select Local Payment Option'}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      id="pay-qris"
                      onClick={() => setSelectedMethod('qris')}
                      className={`p-2.5 rounded-xl border flex flex-col items-center justify-center space-y-1.5 transition-all cursor-pointer ${
                        selectedMethod === 'qris'
                          ? 'bg-indigo-950/60 border-indigo-500 text-white shadow-md'
                          : 'bg-slate-900/30 border-indigo-950/80 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <QrCode className="w-5 h-5 text-indigo-400" />
                      <span className="text-[10px] font-mono font-black">QRIS Code</span>
                    </button>

                    <button
                      type="button"
                      id="pay-dana"
                      onClick={() => setSelectedMethod('dana')}
                      className={`p-2.5 rounded-xl border flex flex-col items-center justify-center space-y-1.5 transition-all cursor-pointer ${
                        selectedMethod === 'dana'
                          ? 'bg-sky-950/60 border-sky-500 text-white shadow-md'
                          : 'bg-slate-900/30 border-indigo-950/80 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Wallet className="w-5 h-5 text-sky-400" />
                      <span className="text-[10px] font-mono font-black">DANA</span>
                    </button>

                    <button
                      type="button"
                      id="pay-ovo"
                      onClick={() => setSelectedMethod('ovo')}
                      className={`p-2.5 rounded-xl border flex flex-col items-center justify-center space-y-1.5 transition-all cursor-pointer ${
                        selectedMethod === 'ovo'
                          ? 'bg-purple-950/65 border-purple-500 text-white shadow-md'
                          : 'bg-slate-900/30 border-indigo-950/80 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Smartphone className="w-5 h-5 text-purple-400" />
                      <span className="text-[10px] font-mono font-black">OVO</span>
                    </button>
                  </div>

                  {/* Dynamic checkout panels based on selection */}
                  {selectedMethod === 'qris' && (
                    <div className="bg-slate-900/90 border border-indigo-950 p-4 rounded-xl flex flex-col items-center space-y-3">
                      <div className="p-2.5 bg-white rounded-lg block shadow-lg">
                        {/* High fidelity looking simulated QR code custom render */}
                        <div className="w-32 h-32 bg-slate-100 flex flex-col justify-between p-1.5 border border-slate-350 relative">
                          <div className="flex justify-between">
                            <div className="w-7 h-7 bg-slate-950 rounded-sm" />
                            <div className="w-7 h-7 bg-slate-950 rounded-sm" />
                          </div>
                          {/* Inner custom QR dots aesthetics */}
                          <div className="absolute inset-0 m-12 bg-slate-950/80 p-1 flex items-center justify-center text-center font-mono text-[8px] text-white font-black rounded-sm">
                            SNIPE
                          </div>
                          <div className="flex justify-between items-end">
                            <div className="w-7 h-7 bg-slate-950 rounded-sm" />
                            <div className="w-7 h-7 bg-slate-950/50 rounded-sm flex items-center justify-center font-black text-[6px]">QR</div>
                          </div>
                        </div>
                      </div>
                      <div className="text-center space-y-1">
                        <p className="text-[10px] font-mono text-indigo-300 font-bold">QRIS NATIONAL STANDARD (IDN)</p>
                        <p className="text-[9px] text-slate-400 max-w-xs leading-normal">
                          {isID 
                            ? 'Scan QRIS ini menggunakan aplikasi mobile banking, ShopeePay, GoPay, OVO, atau LinkAja Anda.'
                            : 'Scan using GPN-supported banking apps, ShopeePay, GoPay, or LinkAja on your device.'}
                        </p>
                      </div>
                    </div>
                  )}

                  {(selectedMethod === 'dana' || selectedMethod === 'ovo') && (
                    <div className="bg-slate-900/90 border border-indigo-950 p-4 rounded-xl space-y-3 text-left">
                      <div className="space-y-1 text-left">
                        <label className="text-[10px] font-mono text-slate-450 uppercase tracking-widest block font-bold">
                          {isID ? `Nomor HP Akun ${selectedMethod.toUpperCase()}` : `${selectedMethod.toUpperCase()} Connected Mobile Number`}
                        </label>
                        <input
                          type="tel"
                          placeholder="e.g. 081234567890"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          className="w-full bg-slate-950 border border-indigo-950 text-white rounded-lg p-2.5 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                      <p className="text-[9px] text-indigo-300 font-mono italic p-1">
                        {isID
                          ? `* Sinyal verifikasi bayar Rp15.000 akan langsung dikirimkan ke aplikasi ${selectedMethod.toUpperCase()} Anda.`
                          : `* A prompt request invoice of Rp15.000 will be instantly dispatched to your ${selectedMethod.toUpperCase()} app ledger.`}
                      </p>
                    </div>
                  )}

                  {/* Guaranteed Security Badge */}
                  <div className="p-3 bg-indigo-950/30 border border-indigo-900/30 rounded-xl flex items-start space-x-2 text-left">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <p className="text-[10px] text-slate-400 leading-normal font-sans">
                      {isID
                        ? 'Enkripsi diamankan oleh Ledger internal Sandbox. Pembayaran ini bersifat simulasi pembelajaran tugas kuliah di localhost.'
                        : 'Encryption check secured by Sandbox Node Ledger. Double box protection active. Your mock tokens will not clear real-world financial assets.'}
                    </p>
                  </div>

                  {/* Midtrans Sandbox Gateway Button Option */}
                  <div className="border-t border-indigo-950/85 pt-4 mt-2">
                    <button
                      type="button"
                      disabled={midtransLoading}
                      onClick={handleMidtransPayment}
                      className="w-full bg-[#002B49] hover:bg-[#004270] text-[#FBF7F0] border border-[#00d2fc]/50 font-black py-3 rounded-xl flex items-center justify-center space-x-2 shadow-lg transition-all text-xs uppercase cursor-pointer disabled:opacity-50 font-mono"
                    >
                      {midtransLoading ? (
                        <div className="w-4 h-4 border-2 border-[#FBF7F0]/20 border-t-[#FBF7F0] rounded-full animate-spin" />
                      ) : (
                        <CreditCard className="w-4.5 h-4.5 text-[#00d2fc]" />
                      )}
                      <span>🇮🇩 {isID ? 'BAYAR DENGAN MIDTRANS SANDBOX' : 'PAY WITH MIDTRANS SANDBOX'}</span>
                    </button>
                    <p className="text-[9px] text-[#00d2fc]/85 text-center font-mono mt-1">
                      {isID ? '*Mendukung QRIS Asli, DANA, OVO, ShopeePay, GoPay, CC, dll.' : '*Supports live real QRIS, DANA, OVO, ShopeePay, GoPay, CC, etc.'}
                    </p>
                  </div>

                  {/* Submit pay buttons */}
                  <div className="flex space-x-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowCheckout(false)}
                      className="px-4 py-2 bg-slate-900 text-slate-400 font-bold font-mono text-xs rounded-lg border border-indigo-950/80 flex-1 hover:bg-slate-800"
                    >
                      {isID ? 'Batal' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCompleteSimulatedPayment}
                      className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-extrabold text-xs uppercase rounded-lg shadow-lg flex-1 font-mono tracking-wider hover:from-emerald-600 cursor-pointer"
                    >
                      ✓ {isID ? 'Simulasi Bayar' : 'Check Pay'}
                    </button>
                  </div>
                  
                </div>
              ) : checkoutStatus === 'processing' ? (
                <div className="py-12 flex flex-col items-center justify-center space-y-4">
                  {/* Spinner */}
                  <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                  <div className="text-center space-y-1 text-slate-100">
                    <p className="text-xs font-bold uppercase font-mono">
                      {isID ? 'Menghubungkan ke Saluran Gateway...' : 'Calling Gateway Ledger Endpoint...'}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {isID ? 'Memproses pencatatan transaksi secara real-time.' : 'Simulating settlement sequence. Standard lock latency check.'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="py-12 flex flex-col items-center justify-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 animate-pulse">
                    <Check className="w-6 h-6 stroke-[3]" />
                  </div>
                  <div className="text-center space-y-1 text-slate-100">
                    <p className="text-xs font-black text-emerald-400 uppercase font-mono tracking-widest">
                      {isID ? 'TRANSAKSI SELESAI' : 'TRANSACTION IS COMPLETE'}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {isID ? 'Saldo sistem mutasi diperbarui. Lisensi premium VIP aktif!' : 'Ledger balance updated. Backing VIP access key online.'}
                    </p>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
