import React, { useState, useRef } from 'react';
import { Trash2, Edit3, Plus, Settings, Upload, Image, ShieldAlert, Check, RefreshCw, AlertCircle, Clock, Sliders } from 'lucide-react';
import { ThriftDropItem } from '../types';

interface AdminPanelProps {
  language: 'ID' | 'EN';
  drops: ThriftDropItem[];
  setDrops: React.Dispatch<React.SetStateAction<ThriftDropItem[]>>;
  earlyAccessMinutes: number;
  setEarlyAccessMinutes: (min: number) => void;
  onShowNotification: (title: string, desc: string, type: 'info' | 'success' | 'warn') => void;
}

const PRESET_IMAGES = [
  { url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&q=80&w=600', name: 'Vintage Jacket' },
  { url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=600', name: 'Vintage Crewneck' },
  { url: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=600', name: 'Vintage Denim' },
  { url: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&q=80&w=600', name: 'Warm Fleece' },
  { url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=600', name: 'Rock Band Tee' },
  { url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=600', name: 'Classic Blouse' }
];

export default function AdminPanel({
  language,
  drops,
  setDrops,
  earlyAccessMinutes,
  setEarlyAccessMinutes,
  onShowNotification
}: AdminPanelProps) {
  // Translate dictionary
  const isID = language === 'ID';
  const dict = {
    title: isID ? 'SELLER PORTAL & SETTING KATALOG' : 'SELLER PORTAL & CATALOG SETTING',
    subtitle: isID 
      ? 'Panel kendali utama pemegang kendali direct untuk peremajaan katalog, unggah foto, dan pengaturan timer regulasi.'
      : 'Central command panel for managing catalogs, uploading photos, and configuring system access countdown timers.',
    cooldownSection: isID ? 'PENGATURAN AKSES VIP / PREMIUM' : 'VIP / PREMIUM ACCESS CONFIGURATION',
    cooldownDesc: isID 
      ? 'Atur selisih waktu (countdown delay) dalam menit bagi pengguna Non-VIP/Gratisan untuk dapat menjambret produk. Selama durasi ini, produk hanya bisa di-snipe oleh member Premium VIP.'
      : 'Configure the early access advantage duration (lockout cooldown) in minutes. During this period, catalogs are exclusively lockable by Premium VIP snipers.',
    cooldownLabel: isID ? 'Selisih Cooldown Akses Awal' : 'Early Access Lockout Offset',
    minutes: isID ? 'Menit' : 'Minutes',
    addNewTitle: isID ? 'UNGGAH KATALOG BARU' : 'UPLOAD NEW CATALOG ITEM',
    editTitle: isID ? 'EDIT PRODUK KATALOG' : 'EDIT CATALOG ITEM DETAILS',
    fieldTitle: isID ? 'Nama Pakaian / Judul' : 'Garment Name / Title',
    fieldBrand: isID ? 'Merek / Brand' : 'Brand name',
    fieldCategory: isID ? 'Kategori' : 'Category',
    fieldSize: isID ? 'Ukuran / Size' : 'Garment Size',
    fieldCondition: isID ? 'Kondisi Pakaian' : 'Garment Condition',
    fieldPrice: isID ? 'Harga Direct (Rp)' : 'Direct Pricing (Rp)',
    fieldTags: isID ? 'Tags (pisahkan dengan koma)' : 'Tags (comma-separated)',
    fieldDropTime: isID ? 'Rilis Baru Dalam (Menit dari sekarang)' : 'Drop Launch in (Minutes from now)',
    fieldImage: isID ? 'Silakan Unggah Foto atau Masukkan URL' : 'Upload Catalog Photo or Enter URL',
    orUsePreset: isID ? 'Atau gunakan preset estetik Unsplash:' : 'Or use aesthetic Unsplash presets:',
    btnUpload: isID ? 'Pilih Berkas Lokal' : 'Choose Local File',
    btnSubmit: isID ? 'TAMBAH KE KATALOG' : 'UPLOAD TO CATALOG',
    btnSaveEdit: isID ? 'SIMPAN PERUBAHAN' : 'SAVE UPDATES',
    btnCancel: isID ? 'BATAL' : 'CANCEL',
    inventoryTitle: isID ? 'DAFTAR INVENTARIS SEKARANG' : 'CURRENT ACTIVE INVENTORY',
    deleteConfirm: isID ? 'Yakin ingin menghapus item ini dari katalog?' : 'Are you sure you want to delete this item?',
    editSuccess: isID ? 'Berhasil! Detail item katalog diperbarui.' : 'Success! Catalog item details updated.',
    addSuccess: isID ? 'Berhasil! Item vintage baru diunggah ke katalog.' : 'Success! New vintage item added to active catalog.',
    delSuccess: isID ? 'Berhasil! Item dihapus dari sirkulasi.' : 'Success! Item removed from active catalogs.',
    savedText: isID ? 'Tersimpan' : 'Saved',
    configSuccess: isID ? 'Konfigurasi cooldown non-VIP berhasil disetel!' : 'Non-VIP cooldown lockout updated successfully!',
    claimedStatus: isID ? 'Terjual / Di-snipe' : 'Sold / Sniped',
    availableStatus: isID ? 'Tersedia' : 'Available',
    launchInText: isID ? 'Rilis dalam' : 'Launch in'
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Adding Item Form States
  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<'jackets' | 'tees' | 'sweaters' | 'pants' | 'sneakers' | 'blouses' | 'cardigans' | 'skirts'>('jackets');
  const [size, setSize] = useState('');
  const [condition, setCondition] = useState('9/10 Mint');
  const [priceRp, setPriceRp] = useState<number>(350000);
  const [imageUrl, setImageUrl] = useState(PRESET_IMAGES[0].url);
  const [tagsInput, setTagsInput] = useState('');
  const [dropDelayMinutes, setDropDelayMinutes] = useState<number>(10);

  // Edit Item States
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  // Database phpMyAdmin Integration State definitions
  const [dbStatus, setDbStatus] = useState<{ connected: boolean; message: string; config?: any } | null>(null);
  const [dbOrders, setDbOrders] = useState<any[]>([]);
  const [loadingDb, setLoadingDb] = useState(false);

  const checkDatabaseStatus = async () => {
    setLoadingDb(true);
    try {
      const resStatus = await fetch('/api/database/status');
      const dataStatus = await resStatus.json();
      setDbStatus(dataStatus);

      const resOrders = await fetch('/api/database/orders');
      const dataOrders = await resOrders.json();
      if (dataOrders.success) {
        setDbOrders(dataOrders.orders || []);
      }
    } catch (err: any) {
      setDbStatus({
        connected: false,
        message: 'Koneksi gagal ke Express database status API.'
      });
    } finally {
      setLoadingDb(false);
    }
  };

  React.useEffect(() => {
    checkDatabaseStatus();
  }, []);

  // File Upload to Base64 logic so dynamic files can be viewed!
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setImageUrl(reader.result);
          onShowNotification(
            isID ? 'Foto Berhasil Dimuat' : 'Photo Loaded Successfully',
            isID ? 'File lokal Anda terkonversi dengan aman untuk ditampilkan.' : 'Local catalog snapshot converted to base64 successfully.',
            'success'
          );
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit / Save actions
  const handleSubmitNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !brand || !size) {
      onShowNotification(
        isID ? 'Data Tidak Lengkap' : 'Form Incomplete',
        isID ? 'Harap isi kolom nama, merek, dan ukuran.' : 'Please enter title, brand, and size.',
        'warn'
      );
      return;
    }

    const computedDropTime = new Date(Date.now() + dropDelayMinutes * 60 * 1000).toISOString();
    const splitTags = tagsInput ? tagsInput.split(',').map(t => t.trim()).filter(Boolean) : [brand, category];

    const newItem: ThriftDropItem = {
      id: `drop_admin_${Date.now()}`,
      title,
      brand,
      category,
      size,
      condition,
      priceRp: Number(priceRp) || 120000,
      imageUrl: imageUrl || PRESET_IMAGES[2].url,
      dropTime: computedDropTime,
      isClaimed: false,
      tags: splitTags
    };

    setDrops(prev => [newItem, ...prev]);
    onShowNotification('🏪 ' + dict.addSuccess, title, 'success');

    // Reset Form Fields
    setTitle('');
    setBrand('');
    setTagsInput('');
    setSize('');
    setCondition('9/10 Vintage');
    setPriceRp(350000);
    setDropDelayMinutes(10);
  };

  // Edit Triggering
  const startEditing = (item: ThriftDropItem) => {
    setEditingItemId(item.id);
    setTitle(item.title);
    setBrand(item.brand);
    setCategory(item.category);
    setSize(item.size);
    setCondition(item.condition);
    setPriceRp(item.priceRp);
    setImageUrl(item.imageUrl);
    setTagsInput(item.tags.join(', '));
    
    // Estimate delay from now to dropTime
    const msDiff = new Date(item.dropTime).getTime() - Date.now();
    const mins = Math.max(0, Math.floor(msDiff / 60 / 1000));
    setDropDelayMinutes(mins);

    // Scroll to form smoothly
    const formElt = document.getElementById('admin-form-anchor');
    if (formElt) {
      formElt.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItemId) return;

    const computedDropTime = new Date(Date.now() + dropDelayMinutes * 60 * 1000).toISOString();
    const splitTags = tagsInput ? tagsInput.split(',').map(t => t.trim()).filter(Boolean) : [brand, category];

    setDrops(prev => prev.map(item => {
      if (item.id === editingItemId) {
        return {
          ...item,
          title,
          brand,
          category,
          size,
          condition,
          priceRp: Number(priceRp),
          imageUrl,
          dropTime: computedDropTime,
          tags: splitTags
        };
      }
      return item;
    }));

    onShowNotification('✍️ ' + dict.editSuccess, title, 'success');
    cancelEditing();
  };

  const cancelEditing = () => {
    setEditingItemId(null);
    setTitle('');
    setBrand('');
    setTagsInput('');
    setSize('');
    setCondition('9/10 Vintage');
    setPriceRp(350000);
    setImageUrl(PRESET_IMAGES[0].url);
  };

  // Delete Action handler
  const handleDeleteItem = (id: string, itemTitle: string) => {
    if (window.confirm(`${dict.deleteConfirm}\n"${itemTitle}"`)) {
      setDrops(prev => prev.filter(item => item.id !== id));
      onShowNotification('🗑️ ' + dict.delSuccess, itemTitle, 'warn');
    }
  };

  return (
    <div className="space-y-6 w-full text-left">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Controls, Upload Forms and Cooldown Lock Config */}
        <div className="xl:col-span-7 space-y-6">
          
          {/* 1. Countdown/Lockout Setting for non-VIPs */}
          <div className="bg-slate-900/85 border border-indigo-950 p-6 rounded-2xl shadow-xl backdrop-blur-md space-y-4">
            <div className="flex items-center space-x-3 text-white border-b border-indigo-950/50 pb-3">
              <Sliders className="w-5 h-5 text-indigo-400" />
              <h3 className="text-xs font-black tracking-wider uppercase font-mono">{dict.cooldownSection}</h3>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed">
              {dict.cooldownDesc}
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex justify-between text-xs font-mono font-bold">
                <span className="text-slate-300">{dict.cooldownLabel}:</span>
                <span className="text-indigo-400 text-sm">{earlyAccessMinutes} {dict.minutes}</span>
              </div>
              
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="0"
                  max="60"
                  value={earlyAccessMinutes}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setEarlyAccessMinutes(val);
                  }}
                  className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-indigo-505"
                />
                <button
                  onClick={() => {
                    onShowNotification('⚙️ ' + dict.configSuccess, `${isID ? 'Diset ke' : 'Set to'} ${earlyAccessMinutes} ${dict.minutes}`, 'success');
                  }}
                  className="px-3 py-1.5 bg-indigo-950 hover:bg-indigo-900 border border-indigo-505/30 text-indigo-300 rounded-lg text-[10px] font-mono font-bold uppercase cursor-pointer"
                >
                  Apply
                </button>
              </div>

              {/* Information pill */}
              <div className="p-3 bg-indigo-950/20 border border-indigo-505/10 rounded-xl text-[11px] text-slate-450 leading-relaxed font-sans flex gap-2">
                <Clock className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span>
                  {isID 
                    ? `Saat ini, barang dengan countdown akan rilis bagi Premium VIP ${earlyAccessMinutes} menit lebih awal dibandingkan member gratisan / biasa.`
                    : `Currently, imminent catalog items are unlockable by Premium VIP snipers ${earlyAccessMinutes} minutes earlier than standard free-tier users.`}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Upload / Edit Form Area */}
          <div id="admin-form-anchor" className="bg-slate-900/85 border border-indigo-950 p-6 rounded-2xl shadow-xl backdrop-blur-md space-y-6">
            <div className="flex items-center justify-between border-b border-indigo-950/50 pb-3">
              <div className="flex items-center space-x-2 text-white">
                <Plus className="w-5 h-5 text-indigo-400" />
                <h3 className="text-xs font-black tracking-wider uppercase font-mono">
                  {editingItemId ? dict.editTitle : dict.addNewTitle}
                </h3>
              </div>
              {editingItemId && (
                <span className="text-[10px] font-mono font-bold bg-amber-950 text-amber-400 border border-amber-500/25 px-2 py-0.5 rounded uppercase">
                  ID: {editingItemId.slice(0, 8)}
                </span>
              )}
            </div>

            <form onSubmit={editingItemId ? handleSaveEdit : handleSubmitNewItem} className="space-y-4 text-left">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Garment Name field */}
                <div className="space-y-1.5 col-span-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">{dict.fieldTitle}</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vintage 1993 Nirvana In Utero Tee"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-indigo-950 text-xs text-white rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Brand and Size in 2 columns */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">{dict.fieldBrand}</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Nirvana / Brockum"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full bg-slate-950 border border-indigo-950 text-xs text-white rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">{dict.fieldSize}</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. L / XL or 32/34"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    className="w-full bg-slate-950 border border-indigo-950 text-xs text-white rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Category Selector and Condition */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">{dict.fieldCategory}</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full bg-slate-955 border border-indigo-950 text-xs text-white rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="jackets">Jackets & Coats</option>
                    <option value="sweaters">Sweaters & Fleeces</option>
                    <option value="pants">Pants & Denim</option>
                    <option value="tees">Vintage Tees</option>
                    <option value="sneakers">Retro Sneaks</option>
                    <option value="blouses">Vintage Blouses</option>
                    <option value="cardigans">Cardigans & Knits</option>
                    <option value="skirts">Vintage Skirts</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">{dict.fieldCondition}</label>
                  <input
                    type="text"
                    placeholder="e.g. 9.5/10 Mint Fade"
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                    className="w-full bg-slate-950 border border-indigo-950 text-xs text-white rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Price and Countdown delay setting */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">{dict.fieldPrice}</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="350000"
                    value={priceRp}
                    onChange={(e) => setPriceRp(Number(e.target.value))}
                    className="w-full bg-slate-955 border border-indigo-950 text-xs text-white rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  />
                  <div className="flex justify-between items-center text-[9px] font-mono font-bold pt-1 px-1">
                    <span className="text-slate-500">Pajak Admin (10%): <span className="text-rose-400">Rp {Math.floor(priceRp * 0.1).toLocaleString('id-ID')}</span></span>
                    <span className="text-slate-400 text-right">Pendapatan Bersih: <span className="text-emerald-400">Rp {Math.floor(priceRp * 0.9).toLocaleString('id-ID')}</span></span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">{dict.fieldDropTime}</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="10"
                    value={dropDelayMinutes}
                    onChange={(e) => setDropDelayMinutes(Number(e.target.value))}
                    className="w-full bg-slate-955 border border-indigo-950 text-xs text-white rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  />
                </div>

                {/* Tags field */}
                <div className="space-y-1.5 col-span-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">{dict.fieldTags}</label>
                  <input
                    type="text"
                    placeholder="e.g. Single Stitch, USA Made, Grunge, Rare"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full bg-slate-955 border border-indigo-950 text-xs text-white rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Image Upload Area with File upload or text URL input */}
                <div className="space-y-3 col-span-1 sm:col-span-2 border-t border-indigo-950/50 pt-4">
                  <label className="text-[10px] font-bold text-[#FBF7F0] font-mono uppercase tracking-wider block">
                    {dict.fieldImage}
                  </label>
                  
                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    {/* Image preview frame */}
                    <div className="h-24 w-24 shrink-0 bg-slate-955 border border-indigo-950 rounded-xl overflow-hidden flex items-center justify-center relative">
                      {imageUrl ? (
                        <img src={imageUrl} alt="preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <Image className="w-8 h-8 text-slate-600" />
                      )}
                    </div>
                    
                    {/* URL text input + Upload trigger file input */}
                    <div className="flex-grow w-full space-y-2">
                      <input
                        type="text"
                        placeholder="https://images.unsplash.com/photo-..."
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        className="w-full bg-slate-950 border border-indigo-950 text-xs text-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                      />
                      
                      <div className="flex gap-2">
                        {/* Hidden Native File Input */}
                        <input
                          type="file"
                          ref={fileInputRef}
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center space-x-1 px-3 py-1.5 bg-slate-950 hover:bg-slate-900 border border-indigo-950 text-[10px] text-slate-350 hover:text-white rounded-lg transition-colors cursor-pointer font-mono font-bold uppercase"
                        >
                          <Upload className="w-3.5 h-3.5 text-indigo-400" />
                          <span>{dict.btnUpload}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Preset Quick Images */}
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-mono text-slate-500 uppercase">{dict.orUsePreset}</span>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {PRESET_IMAGES.map((img, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setImageUrl(img.url);
                          }}
                          className={`h-11 rounded-lg border overflow-hidden relative group/btn transition-all cursor-pointer ${
                            imageUrl === img.url ? 'border-indigo-400 ring-1 ring-indigo-500/20' : 'border-indigo-950/60 opacity-60 hover:opacity-100'
                          }`}
                        >
                          <img src={img.url} className="w-full h-full object-cover" alt="preset preview" referrerPolicy="no-referrer" />
                          <div className="absolute inset-0 bg-slate-950/20 group-hover/btn:bg-transparent" />
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-indigo-950/40">
                {editingItemId && (
                  <button
                    type="button"
                    onClick={cancelEditing}
                    className="px-4 py-3 bg-slate-950 hover:bg-slate-900 border border-indigo-950 text-[#FBF7F0] font-black text-xs font-mono rounded-xl uppercase tracking-wider cursor-pointer"
                  >
                    {dict.btnCancel}
                  </button>
                )}
                
                <button
                  type="submit"
                  className="flex-1 px-5 py-3.5 bg-[#FBF7F0] hover:bg-white text-slate-950 font-black text-xs font-mono rounded-xl text-center uppercase tracking-widest cursor-pointer hover:shadow-glow transition-all"
                >
                  {editingItemId ? dict.btnSaveEdit : dict.btnSubmit}
                </button>
              </div>

            </form>
          </div>

        </div>

        {/* RIGHT COLUMN: Interactive Live Catalog inventory data lists (Edit & Destroy) */}
        <div className="xl:col-span-5 space-y-6">
          <div className="bg-slate-900/85 border border-indigo-950 p-5 rounded-2xl shadow-xl backdrop-blur-md space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-indigo-950/40 pb-3">
              <h3 className="text-xs font-black tracking-widest text-[#FBF7F0] font-mono uppercase">
                {dict.inventoryTitle} ({drops.length})
              </h3>
            </div>

            {/* List wrapper */}
            <div className="space-y-3.5 max-h-[650px] overflow-y-auto pr-1">
              {drops.map((item) => (
                <div 
                  key={item.id}
                  className={`flex gap-3 p-3 bg-slate-950 border rounded-xl hover:border-indigo-455/35 transition-colors ${
                    editingItemId === item.id ? 'border-yellow-405 ring-1 ring-yellow-400/20' : 'border-indigo-950'
                  }`}
                >
                  {/* Photo Thumbnail */}
                  <div className="h-14 w-14 rounded-lg shrink-0 overflow-hidden bg-slate-900 border border-indigo-950 relative">
                    <img src={item.imageUrl} className="w-full h-full object-cover" alt="thrift thumbnail" referrerPolicy="no-referrer" />
                    {item.isClaimed && (
                      <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center text-[8px] font-bold text-white font-mono uppercase tracking-tight">
                        SOLD
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-grow min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-1">
                        <h4 className="text-[11px] font-black text-white leading-tight truncate min-h-[14px]">
                          {item.title}
                        </h4>
                        
                        {/* Sold flag indicator */}
                        <div className="shrink-0 flex items-center space-x-1.5">
                          {item.isClaimed ? (
                            <span className="text-[8px] text-rose-400 border border-rose-500/20 bg-rose-950/30 px-1 py-0.5 rounded font-mono font-bold leading-none shrink-0 truncate max-w-[80px]">
                              {dict.claimedStatus}
                            </span>
                          ) : (
                            <span className="text-[8px] text-emerald-400 border border-emerald-500/20 bg-emerald-950/30 px-1 py-0.5 rounded font-mono font-bold leading-none shrink-0 truncate max-w-[80px]">
                              {dict.availableStatus}
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="text-[9px] font-mono text-slate-500 leading-none mt-1">
                        {item.brand.toUpperCase()} • Size {item.size} • {item.condition}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-indigo-950/30">
                      <span className="text-[10px] font-mono font-extrabold text-indigo-305">
                        Rp {item.priceRp.toLocaleString('id-ID')}
                      </span>

                      {/* Controls rows: Edit & Delete */}
                      <div className="flex space-x-2">
                        <button
                          type="button"
                          onClick={() => startEditing(item)}
                          className="p-1 px-2.5 bg-indigo-950/40 hover:bg-indigo-900 border border-indigo-505/20 hover:border-indigo-400 text-slate-350 hover:text-white rounded-md text-[9px] font-mono font-bold flex items-center gap-1 transition-colors cursor-pointer"
                          title="Edit details"
                        >
                          <Edit3 className="w-2.5 h-2.5" />
                          <span>EDIT</span>
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id, item.title)}
                          className="p-1 px-2.5 bg-rose-950/20 hover:bg-rose-950 text-rose-450 hover:text-white border border-rose-900/30 rounded-md text-[9px] font-mono font-bold flex items-center gap-1 transition-colors cursor-pointer"
                          title="Delete catalog item"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              ))}
            </div>

            {/* --- academic phpMyAdmin / MySQL Database status panel --- */}
            <div className="border-t border-indigo-950/80 pt-6 mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-black text-white tracking-wider flex items-center gap-1.5 uppercase font-mono">
                    <Settings className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
                    INTEGRASI DATABASE phpMyAdmin (MySQL)
                  </h4>
                  <p className="text-[10px] text-slate-400 font-mono">PANEL DOSEN / MAHASISWA UNTUK PRESENTASI TUGAS AKHIR & UTS/UAS</p>
                </div>
                
                <button
                  type="button"
                  disabled={loadingDb}
                  onClick={checkDatabaseStatus}
                  className="px-2.5 py-1.5 bg-indigo-955 hover:bg-indigo-900 border border-indigo-505/30 hover:border-indigo-400 text-indigo-300 font-mono text-[9px] uppercase rounded flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${loadingDb ? 'animate-spin' : ''}`} />
                  Check Conn
                </button>
              </div>

              {/* Status Alert Box */}
              {dbStatus && (
                <div className={`p-4 rounded-xl border text-xs leading-relaxed space-y-1 ${
                  dbStatus.connected 
                    ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300 animate-pulse'
                    : 'bg-indigo-950/15 border-indigo-900/40 text-slate-400'
                }`}>
                  <div className="flex items-start justify-between">
                    <span className="font-bold text-[11px] block">{dbStatus.message}</span>
                    <span className={`text-[8px] uppercase font-mono px-1.5 py-0.5 rounded ${
                      dbStatus.connected ? 'bg-emerald-500 text-slate-950 font-black' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {dbStatus.connected ? 'ACTIVE CONNECTION' : 'SANDBOX SIMULATED'}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Aplikasi ini dirancang full-stack dengan driver driver <code className="bg-slate-900 px-1 py-0.5 rounded font-mono text-indigo-305 text-[9px]">mysql2</code>.
                    Ketika Anda mengekspor kode ini atau menjalankan di localhost menggunakan XAMPP/MAMP/WAMP, aplikasi akan menghubungkan query SQL ke phpMyAdmin secara real-time berdasarkan setelan <code className="bg-slate-900 px-1 py-0.5 rounded font-mono text-indigo-305 text-[9px]">.env</code>!
                  </p>
                  
                  {/* Print settings */}
                  <div className="pt-2 border-t border-indigo-950/40 grid grid-cols-3 gap-2 text-[9px] font-mono text-indigo-300">
                    <div>DB HOST: <span className="text-white">{dbStatus.config?.host}</span></div>
                    <div>DATABASE: <span className="text-white">{dbStatus.config?.database}</span></div>
                    <div>USERNAME: <span className="text-white">{dbStatus.config?.user}</span></div>
                  </div>
                </div>
              )}

              {/* Database dump file pointer info help */}
              <div className="bg-indigo-950/10 border border-indigo-950/45 p-3 rounded-lg text-slate-300 space-y-1 text-[11px] leading-normal font-sans">
                <p className="font-bold text-white text-[11px] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 block shrink-0" />
                  Bagaimana cara mengimpor database untuk dosen?
                </p>
                <p className="text-slate-400 text-[10px]">
                  Kami telah menyertakan berkas database siap pakai bernama <span className="font-mono text-[#00d2fc] font-bold bg-slate-900 px-1 py-0.5 rounded text-[9px]">/snipedrop_database.sql</span> di folder proyek ini. 
                  Dosen Anda dapat langsung mengimpor file SQL tersebut di phpMyAdmin Anda untuk membuat seluruh tabel (<code className="font-mono text-[9px]">users</code>, <code className="font-mono text-[9px]">thrift_drops</code>, <code className="font-mono text-[9px]">direct_orders</code>) dengan data sampel instan!
                </p>
              </div>

              {/* Live query transactions saved from catalog */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase tracking-wider">
                  Live Query Log Tabel: <code className="text-indigo-400">SELECT * FROM direct_orders</code> ({dbOrders.length})
                </span>
                
                {dbOrders.length === 0 ? (
                  <p className="text-[10px] text-slate-500 font-mono italic">Belum ada transaksi terekam saat ini.</p>
                ) : (
                  <div className="space-y-2 max-h-[170px] overflow-y-auto pr-1">
                    {dbOrders.map((ord: any) => (
                      <div key={ord.order_id} className="p-2.5 bg-slate-900 border border-indigo-950 rounded-lg text-[10px] font-mono space-y-1">
                        <div className="flex justify-between text-indigo-300">
                          <span className="font-bold">{ord.order_id}</span>
                          <span className="text-emerald-400 font-black uppercase text-[9px]">{ord.payment_status}</span>
                        </div>
                        <div className="text-slate-400">
                          Item ID: <span className="text-white">{ord.drop_item_id}</span> | Nilai: <span className="text-white">Rp {parseInt(ord.amount).toLocaleString('id-ID')}</span>
                        </div>
                        <div className="text-slate-500 flex justify-between">
                          <span>Ref: {ord.payment_method}</span>
                          <span>Voucher: {ord.voucher_code}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
