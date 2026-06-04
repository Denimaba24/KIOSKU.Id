/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Phone, 
  Zap, 
  Wallet, 
  Gamepad2, 
  Search, 
  ArrowRight, 
  ChevronRight, 
  Copy, 
  CheckCircle, 
  Clock, 
  Download, 
  HelpCircle, 
  QrCode, 
  Info,
  Calendar,
  ExternalLink,
  Users
} from 'lucide-react';
import { Product, Order, PaymentMethodId, ServiceCategory } from '../types';
import { PROVIDERS_BY_CATEGORY } from '../data/products';

interface UserPortalProps {
  products: Product[];
  orders: Order[];
  onCreateOrder: (order: Omit<Order, 'id' | 'invoiceNo' | 'timestamp' | 'referenceNo' | 'status'>) => Order;
  onSimulatePaymentTrigger: (invoiceNo: string) => void;
  qrisMerchant: string;
}

export function UserPortal({
  products,
  orders,
  onCreateOrder,
  onSimulatePaymentTrigger,
  qrisMerchant,
}: UserPortalProps) {
  // Service Category Tabs
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('pulsa');
  
  // Form input states
  const [targetNo, setTargetNo] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [targetServer, setTargetServer] = useState(''); // MLBB Server ID
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('qris');
  
  // Custom Validation Simulated States
  const [isVerifyingTarget, setIsVerifyingTarget] = useState(false);
  const [verifiedName, setVerifiedName] = useState<string | null>(null);

  // Active Transaction State (After order is created)
  const [currentInvoiceNo, setCurrentInvoiceNo] = useState<string | null>(null);
  const [activeSearchInvoice, setActiveSearchInvoice] = useState('');

  // QRIS Countdown Timer State
  const [countdown, setCountdown] = useState(300); // 5 Minutes
  
  // Track user copies
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Copy helper
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // 1. AUTO-OPERATOR DETECTOR FOR PULSA
  useEffect(() => {
    if (activeCategory !== 'pulsa') return;
    
    const cleanNo = targetNo.replace(/[^0-9]/g, '');
    if (cleanNo.length >= 4) {
      const prefix = cleanNo.substring(0, 4);
      let detected = '';
      
      if (['0811', '0812', '0813', '0821', '0822', '0852', '0853'].includes(prefix)) {
        detected = 'Telkomsel';
      } else if (['0814', '0815', '0816', '0855', '0856', '0857', '0858'].includes(prefix)) {
        detected = 'Indosat Ooredoo';
      } else if (['0817', '0818', '0819', '0859', '0877', '0878'].includes(prefix)) {
        detected = 'XL Axiata';
      } else if (['0895', '0896', '0897', '0898', '0899'].includes(prefix)) {
        detected = 'Tri Indonesia';
      } else if (['0881', '0882', '0883', '0884', '0885', '0886'].includes(prefix)) {
        detected = 'Smartfren';
      } else if (['0831', '0832', '0833', '0838'].includes(prefix)) {
        detected = 'Axis';
      }

      if (detected) {
        setSelectedProvider(detected);
      }
    }
  }, [targetNo, activeCategory]);

  // 2. SIMULATE CUSTOMER VALIDATION (For Token PLN and E-Wallets)
  useEffect(() => {
    if ((activeCategory === 'pln' && targetNo.length >= 10) || 
        (activeCategory === 'wallet' && targetNo.length >= 10 && selectedProvider)) {
      
      setIsVerifyingTarget(true);
      const timer = setTimeout(() => {
        setIsVerifyingTarget(false);
        const demoNames = [
          'AGUS SETIAWAN', 'BUDI SANTOSO', 'DEWI ANGGRAENI', 
          'DENY CHANDRA', 'RATNA INDAH', 'YUDI NUGROHO', 
          'REZA REVALDI', 'MEI SHINTA WULAN'
        ];
        const randomIndex = Math.floor(Math.random() * demoNames.length);
        setVerifiedName(demoNames[randomIndex]);
      }, 700);

      return () => clearTimeout(timer);
    } else {
      setVerifiedName(null);
    }
  }, [targetNo, activeCategory, selectedProvider]);

  // Reset selected product when category or provider changes
  useEffect(() => {
    setSelectedProduct(null);
  }, [activeCategory, selectedProvider]);

  // Restart countdown if current invoice changes
  useEffect(() => {
    if (currentInvoiceNo) {
      setCountdown(300);
    }
  }, [currentInvoiceNo]);

  // Tick countdown timer
  useEffect(() => {
    if (!currentInvoiceNo) return;
    const interval = setInterval(() => {
      setCountdown(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [currentInvoiceNo]);

  // Find active invoice order
  const activeOrder = useMemo(() => {
    if (!currentInvoiceNo) return null;
    return orders.find(o => o.invoiceNo === currentInvoiceNo) || null;
  }, [orders, currentInvoiceNo]);

  // Filter products by category and provider
  const availableProducts = useMemo(() => {
    return products.filter(p => p.isActive && p.category === activeCategory && 
      (selectedProvider ? p.provider === selectedProvider : true)
    );
  }, [products, activeCategory, selectedProvider]);

  // Filter providers based on current Category
  const providers = useMemo(() => {
    return PROVIDERS_BY_CATEGORY[activeCategory];
  }, [activeCategory]);

  // Generate QRIS instructions and bank specifications
  const getPaymentDetails = (method: PaymentMethodId, amount: number) => {
    switch (method) {
      case 'qris':
        return {
          instructions: 'Scan QRIS di bawah menggunakan aplikasi pembayaran favorit Anda seperti GoPay, OVO, DANA, LinkAja, atau Mobile Banking.',
          accountNo: 'MERCHANT_ID_' + qrisMerchant.toUpperCase().replace(/\s+/g, '_'),
          accountName: qrisMerchant
        };
      case 'bca':
        return {
          instructions: 'Silakan transfer tepat sesuai total nominal ke nomor rekening di bawah melalui ATM, Mobile Banking, atau internet banking.',
          accountNo: '3120-9118-20',
          accountName: 'PT KIOSKU PORTAL UTAMA'
        };
      case 'mandiri':
        return {
          instructions: 'Silakan lakukan transfer ke Bank Mandiri dengan rincian berikut. Konfirmasi dilakukan secara otomatis.',
          accountNo: '137-00-21820-983',
          accountName: 'PT KIOSKU PORTAL UTAMA'
        };
      case 'dana':
        return {
          instructions: 'Kirim saldo DANA Anda langsung ke nomor HP utama penampung merchant kami di bawah.',
          accountNo: '0857-8172-3901',
          accountName: 'KIOSKU DANA GATEWAY'
        };
    }
  };

  // Form submit to initiate payment
  const handleCheckoutInit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    
    // Validate form based on category
    if (!targetNo || targetNo.length < 5) {
      alert('Mohon masukkan Nomor HP, ID Pelanggan atau ID Tujuan yang valid!');
      return;
    }

    if (activeCategory === 'game' && !selectedProvider) {
      alert('Mohon pilih game target!');
      return;
    }

    const created = onCreateOrder({
      category: activeCategory,
      provider: selectedProduct.provider,
      productName: selectedProduct.name,
      targetNo: targetNo,
      targetServer: activeCategory === 'game' ? targetServer : undefined,
      price: selectedProduct.price,
      cost: selectedProduct.cost,
      profit: selectedProduct.price - selectedProduct.cost,
      paymentMethod: paymentMethod
    });

    setCurrentInvoiceNo(created.invoiceNo);
  };

  // Convert seconds to mm:ss
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(num);
  };

  // Handle invoice searching
  const handleFindInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const found = orders.find(o => o.invoiceNo.toLowerCase() === activeSearchInvoice.trim().toLowerCase());
    if (found) {
      setCurrentInvoiceNo(found.invoiceNo);
      setActiveSearchInvoice('');
    } else {
      alert('Invoice tidak ditemukan! Periksa kecocokan nomor invoice Anda.');
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6" id="user-portal-root">
      
      {/* LEFT COLUMN: Shopping Form / Active Receipt */}
      <div className="lg:col-span-8 space-y-6">
        
        {!activeOrder ? (
          /* SECTION A: PRODUCT ORDER WIZARD */
          <div className="premium-card rounded-3xl p-5 md:p-8 space-y-6">
            
            {/* Category selection */}
            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={() => { setActiveCategory('pulsa'); setSelectedProvider(''); }}
                className={`py-3 px-2 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer ${
                  activeCategory === 'pulsa' 
                    ? 'bg-gradient-to-br from-emerald-500 to-teal-650 text-white shadow-xl shadow-emerald-500/20 scale-102 font-bold ring-1 ring-emerald-450' 
                    : 'bg-slate-950/60 hover:bg-slate-900 text-slate-400 hover:text-white border border-slate-800/40'
                }`}
              >
                <Phone className="w-5 h-5 text-emerald-400" />
                <span className="text-[10px] md:text-xs font-semibold tracking-wide">Pulsa / Data</span>
              </button>
              
              <button
                onClick={() => { setActiveCategory('pln'); setSelectedProvider('PLN Prabayar'); }}
                className={`py-3 px-2 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer ${
                  activeCategory === 'pln' 
                    ? 'bg-gradient-to-br from-emerald-500 to-teal-650 text-white shadow-xl shadow-emerald-500/20 scale-102 font-bold ring-1 ring-emerald-450' 
                    : 'bg-slate-950/60 hover:bg-slate-900 text-slate-400 hover:text-white border border-slate-800/40'
                }`}
              >
                <Zap className="w-5 h-5 text-yellow-400" />
                <span className="text-[10px] md:text-xs font-semibold tracking-wide">Token PLN</span>
              </button>

              <button
                onClick={() => { setActiveCategory('wallet'); setSelectedProvider(''); }}
                className={`py-3 px-2 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer ${
                  activeCategory === 'wallet' 
                    ? 'bg-gradient-to-br from-emerald-500 to-teal-650 text-white shadow-xl shadow-emerald-500/20 scale-102 font-bold ring-1 ring-emerald-450' 
                    : 'bg-slate-950/60 hover:bg-slate-900 text-slate-400 hover:text-white border border-slate-800/40'
                }`}
              >
                <Wallet className="w-5 h-5 text-cyan-400" />
                <span className="text-[10px] md:text-xs font-semibold tracking-wide">E-Wallet</span>
              </button>

              <button
                onClick={() => { setActiveCategory('game'); setSelectedProvider(''); }}
                className={`py-3 px-2 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer ${
                  activeCategory === 'game' 
                    ? 'bg-gradient-to-br from-emerald-500 to-teal-650 text-white shadow-xl shadow-emerald-500/20 scale-102 font-bold ring-1 ring-emerald-450' 
                    : 'bg-slate-950/60 hover:bg-slate-900 text-slate-400 hover:text-white border border-slate-800/40'
                }`}
              >
                <Gamepad2 className="w-5 h-5 text-fuchsia-400" />
                <span className="text-[10px] md:text-xs font-semibold tracking-wide">Top Up Game</span>
              </button>
            </div>

            {/* STEP 1: DESTINATION INPUT */}
            <div className="space-y-3.5 bg-slate-950/45 p-4 rounded-2xl border border-slate-850">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold tracking-widest uppercase text-slate-400 flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-emerald-950 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-[10px]">1</span>
                  Input Data Tujuan & Informasi Akun
                </h3>
                {isVerifyingTarget && (
                  <span className="text-[10px] text-emerald-400 italic flex items-center gap-1 animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-ping"></span>
                    Mencari Pelanggan...
                  </span>
                )}
              </div>

              {/* Sub-fields depending on Category */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1.5">
                    {activeCategory === 'pulsa' && 'Masukkan No. Handphone'}
                    {activeCategory === 'pln' && 'Nomor Meter / ID Pelanggan'}
                    {activeCategory === 'wallet' && 'Nomor Handphone Terdaftar'}
                    {activeCategory === 'game' && 'User ID / Player ID'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={
                      activeCategory === 'pulsa' ? 'Contoh: 081234567890' :
                      activeCategory === 'pln' ? 'Contoh: 532101928372' :
                      activeCategory === 'wallet' ? 'Dana/GoPay: 0857...xx' : 'Contoh: MLID 62917382 (Zone 2109)'
                    }
                    value={targetNo}
                    onChange={(e) => setTargetNo(e.target.value.replace(/[^0-9 a-zA-Z()-]/g, ''))}
                    className="w-full premium-input rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 font-mono tracking-wider focus:outline-none"
                  />
                </div>

                {/* Additional parameters for Server-Game or Token Client */}
                {activeCategory === 'game' && (
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1.5">Zone ID / Server ID (Opsional)</label>
                    <input
                      type="text"
                      placeholder="Contoh: 2014"
                      value={targetServer}
                      onChange={(e) => setTargetServer(e.target.value)}
                      className="w-full premium-input rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 font-mono focus:outline-none"
                    />
                  </div>
                )}

                {/* Display operator logo for Pulsa automatically detected */}
                {activeCategory === 'pulsa' && selectedProvider && (
                  <div className="flex items-center gap-2 bg-emerald-950/20 border border-emerald-900/40 p-2.5 rounded-xl">
                    <span className="text-base">{providers.find(p => p.name === selectedProvider)?.logo || '📱'}</span>
                    <div className="text-left">
                      <div className="text-[9px] text-slate-400 uppercase font-semibold tracking-wider">Operator Terdeteksi</div>
                      <div className="text-xs font-bold text-emerald-400">{selectedProvider}</div>
                    </div>
                  </div>
                )}

                {/* Verified name indicator for PLN/Wallet */}
                {verifiedName && (
                  <div className="flex items-center gap-2 bg-emerald-950/30 border border-emerald-900/40 p-2.5 rounded-xl">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <div className="text-left">
                      <div className="text-[9px] text-slate-400 uppercase font-semibold tracking-wider">Nama Akun Terverifikasi</div>
                      <div className="text-xs font-bold text-white font-mono">{verifiedName}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* STEP 2: PROVIDER SELECTION FOR GAMES/WALLETS */}
            {activeCategory !== 'pln' && activeCategory !== 'pulsa' && (
              <div className="space-y-3 bg-slate-950/45 p-4 rounded-2xl border border-slate-850">
                <h3 className="text-xs font-bold tracking-widest uppercase text-slate-400 flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-emerald-950 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-[10px]">2</span>
                  Pilih Brand Provider / Merchant Layanan
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                  {providers.map((prov) => (
                    <button
                      key={prov.name}
                      type="button"
                      onClick={() => setSelectedProvider(prov.name)}
                      className={`p-3 rounded-xl flex flex-col items-center justify-center gap-1 transition ${
                        selectedProvider === prov.name 
                          ? 'bg-emerald-950/60 border border-emerald-500/50 text-white' 
                          : 'bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300'
                      }`}
                    >
                      <span className="text-xl md:text-2xl">{prov.logo}</span>
                      <span className="text-[10px] font-bold text-center leading-tight">{prov.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 3: PRODUCT ITEM SELECTION */}
            {((activeCategory === 'pulsa' && selectedProvider) || activeCategory === 'pln' || (activeCategory !== 'pulsa' && selectedProvider)) && (
              <div className="space-y-3 bg-slate-950/45 p-4 rounded-2xl border border-slate-850">
                <h3 className="text-xs font-bold tracking-widest uppercase text-slate-400 flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-emerald-950 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-[10px]">
                    {activeCategory === 'pln' ? '2' : '3'}
                  </span>
                  Pilih Paket Pembelian / Nominal
                </h3>

                {availableProducts.length === 0 ? (
                  <div className="text-slate-500 text-xs py-4 text-center">
                    Maaf, saat ini item untuk {selectedProvider || 'kategori ini'} belum ada atau sedang gangguan.
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {availableProducts.map((p) => {
                      const isSelected = selectedProduct?.id === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSelectedProduct(p)}
                          className={`p-4 rounded-2xl text-left transition-all relative overflow-hidden group ${
                            isSelected 
                              ? 'bg-gradient-to-br from-emerald-600 to-emerald-700 text-white shadow-xl shadow-emerald-950/20' 
                              : 'bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300'
                          }`}
                        >
                          <div className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${isSelected ? 'text-emerald-100' : 'text-slate-400'}`}>
                            {p.provider}
                          </div>
                          <div className="text-xs font-bold line-clamp-1">{p.name}</div>
                          <div className={`text-sm font-mono font-bold mt-2.5 ${isSelected ? 'text-white' : 'text-emerald-400'}`}>
                            {formatIDR(p.price)}
                          </div>
                          
                          {/* Inner check bubble */}
                          {isSelected && (
                            <span className="absolute top-2.5 right-2.5 w-4 h-4 bg-white text-emerald-600 rounded-full flex items-center justify-center text-[9px] font-bold">✓</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* STEP 4: PAYMENT METHOD SELECTOR */}
            {selectedProduct && (
              <div className="space-y-4 bg-slate-950/45 p-4 rounded-2xl border border-slate-850">
                <h3 className="text-xs font-bold tracking-widest uppercase text-slate-400 flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-emerald-950 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-[10px]">
                    {activeCategory === 'pln' ? '3' : '4'}
                  </span>
                  Pilih Saluran Pembayaran (Payment Gateway)
                </h3>

                <div className="grid sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('qris')}
                    className={`p-3.5 rounded-xl border flex items-center justify-between text-left transition-all ${
                      paymentMethod === 'qris' 
                        ? 'bg-slate-900 border-emerald-500 text-white shadow-lg' 
                        : 'bg-slate-900/50 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="text-lg bg-emerald-950 border border-emerald-500/10 p-1.5 rounded-lg text-emerald-400 font-mono">QRIS</div>
                      <div>
                        <div className="text-xs font-bold">QRIS Instant Merchant</div>
                        <div className="text-[9px] text-emerald-400/90 font-medium tracking-wide">Paling Cepat / Verifikasi Otomatis</div>
                      </div>
                    </div>
                    <span className="w-3.5 h-3.5 border-2 rounded-full border-slate-700 flex items-center justify-center p-0.5">
                      <span className={`w-full h-full rounded-full ${paymentMethod === 'qris' ? 'bg-emerald-500' : 'bg-transparent'}`} />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bca')}
                    className={`p-3.5 rounded-xl border flex items-center justify-between text-left transition-all ${
                      paymentMethod === 'bca' 
                        ? 'bg-slate-900 border-emerald-500 text-white shadow-lg' 
                        : 'bg-slate-900/50 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="text-xs font-mono font-bold bg-blue-950 border border-blue-500/10 p-2 text-white rounded-lg">BCA</div>
                      <div>
                        <div className="text-xs font-bold">Transfer Bank BCA</div>
                        <div className="text-[10px] text-slate-500">Verifikasi manual / otomatis</div>
                      </div>
                    </div>
                    <span className="w-3.5 h-3.5 border-2 rounded-full border-slate-700 flex items-center justify-center p-0.5">
                      <span className={`w-full h-full rounded-full ${paymentMethod === 'bca' ? 'bg-emerald-500' : 'bg-transparent'}`} />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('mandiri')}
                    className={`p-3.5 rounded-xl border flex items-center justify-between text-left transition-all ${
                      paymentMethod === 'mandiri' 
                        ? 'bg-slate-900 border-emerald-500 text-white shadow-lg' 
                        : 'bg-slate-900/50 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="text-xs font-mono font-bold bg-amber-950 border border-amber-500/10 p-2 text-white rounded-lg">MANDIRI</div>
                      <div>
                        <div className="text-xs font-bold">Transfer Bank Mandiri</div>
                        <div className="text-[10px] text-slate-500">Verifikasi manual / otomatis</div>
                      </div>
                    </div>
                    <span className="w-3.5 h-3.5 border-2 rounded-full border-slate-700 flex items-center justify-center p-0.5">
                      <span className={`w-full h-full rounded-full ${paymentMethod === 'mandiri' ? 'bg-emerald-500' : 'bg-transparent'}`} />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('dana')}
                    className={`p-3.5 rounded-xl border flex items-center justify-between text-left transition-all ${
                      paymentMethod === 'dana' 
                        ? 'bg-slate-900 border-emerald-500 text-white shadow-lg' 
                        : 'bg-slate-900/50 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="text-xs font-bold bg-blue-900 border border-blue-500/10 p-2 text-white rounded-lg">DANA</div>
                      <div>
                        <div className="text-xs font-bold">DANA Send to Gateway</div>
                        <div className="text-[10px] text-slate-500">Kirim langsung via saldo Dana</div>
                      </div>
                    </div>
                    <span className="w-3.5 h-3.5 border-2 rounded-full border-slate-700 flex items-center justify-center p-0.5">
                      <span className={`w-full h-full rounded-full ${paymentMethod === 'dana' ? 'bg-emerald-500' : 'bg-transparent'}`} />
                    </span>
                  </button>
                </div>

                {/* Terms notification */}
                <div className="flex gap-2 text-[10px] text-slate-500 bg-slate-950 p-2.5 rounded-lg">
                  <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Setiap pembelian mematuhi standar hukum perlindungan konsumen & garansi sukses dana kembali.</span>
                </div>

                {/* CHECKOUT ACTION BUTTON */}
                <div className="pt-2">
                  <button
                    onClick={handleCheckoutInit}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold uppercase text-xs md:text-sm tracking-wider p-4 rounded-2xl transition-all shadow-xl shadow-emerald-950/20 cursor-pointer duration-300 transform hover:scale-[1.01]"
                  >
                    Proses Pembelian Sekarang & Buka Gate →
                  </button>
                </div>
              </div>
            )}

          </div>
        ) : (
          /* SECTION B: BILLING SCREEN / ACTIVE RECEIPT DOCKED */
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-8 space-y-6">
            
            {/* Header / Invoice Banner */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-950/80 border border-slate-850 p-5 rounded-2xl">
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Halaman Tagihan Pembayaran</div>
                <h3 className="text-base font-bold text-white font-mono mt-1 flex items-center gap-1.5">
                  Invoice: {activeOrder.invoiceNo}
                  <button 
                    onClick={() => handleCopy(activeOrder.invoiceNo, 'invoice')}
                    className="text-slate-500 hover:text-white transition"
                    title="Salin No Invoice"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </h3>
                <p className="text-slate-500 text-[10px] mt-0.5">Dibuat pada: {new Date(activeOrder.timestamp).toLocaleString('id-ID')}</p>
              </div>

              {/* Status banner */}
              <div className="text-left md:text-right">
                <div className="text-[10px] text-slate-500 uppercase font-semibold">Status Tagihan</div>
                <div className="mt-1">
                  {activeOrder.status === 'pending' && (
                    <span className="px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold rounded-full tracking-wide inline-flex items-center gap-1.5 animate-pulse">
                      <Clock className="w-3.5 h-3.5" /> MENUNGGU PEMBAYARAN
                    </span>
                  )}
                  {activeOrder.status === 'paid' && (
                    <span className="px-3 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-bold rounded-full tracking-wide inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400 inline-block animate-ping"></span> SUDAH DIBAYAR (DIVERIFIKASI)
                    </span>
                  )}
                  {activeOrder.status === 'processing' && (
                    <span className="px-3 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs font-bold rounded-full tracking-wide inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400 inline-block animate-ping"></span> PROSES PENGIRIMAN
                    </span>
                  )}
                  {activeOrder.status === 'success' && (
                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold rounded-full tracking-wide inline-flex items-center gap-1.5">
                      ✓ TRANSAKSI SUKSES
                    </span>
                  )}
                  {activeOrder.status === 'failed' && (
                    <span className="px-3 py-1 bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-bold rounded-full tracking-wide inline-flex items-center gap-1.5">
                      ✕ TRANSAKSI BATAL / GAGAL
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* IF TRANSACTION IS PENDING: DISPLAY DETAILED GATEWAY */}
            {activeOrder.status === 'pending' && (
              <div className="grid md:grid-cols-2 gap-6 pt-2">
                {/* Visual Scanner Screen */}
                <div className="bg-slate-950 p-6 rounded-2xl border border-slate-850 flex flex-col items-center justify-center text-center space-y-4">
                  {paymentMethod === 'qris' ? (
                    <>
                      <div className="text-xs font-bold uppercase tracking-widest text-emerald-400">INSTANT QRIS MERCHANT</div>
                      
                      {/* Dynamic mock QR */}
                      <div className="bg-white p-4 rounded-xl shadow-lg relative group">
                        <img 
                          src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=https://kiosku-merchant-gateway.com/invoice/INV-29381&color=030712"
                          alt="QRIS Code KiosKu"
                          className="w-40 h-40 filter contrast-125"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-transparent" /> {/* Guard layer */}
                      </div>

                      <div className="text-[10px] text-slate-500">
                        Scan QR di atas untuk membayar <span className="font-semibold text-slate-300">{formatIDR(activeOrder.price)}</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-xs font-bold uppercase tracking-widest text-emerald-400">TRANSFER BANK TARGET</div>
                      
                      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl w-full text-center space-y-3 font-mono">
                        <div className="text-[10px] text-slate-500">TUJUAN REKENING TRANSFER:</div>
                        <div className="text-lg font-bold text-white tracking-wider flex items-center justify-center gap-2">
                          {getPaymentDetails(paymentMethod, activeOrder.price).accountNo}
                          <button 
                            onClick={() => handleCopy(getPaymentDetails(paymentMethod, activeOrder.price).accountNo || '', 'rekening')}
                            className="text-slate-500 hover:text-white transition"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="text-xs text-slate-300 font-semibold uppercase">{getPaymentDetails(paymentMethod, activeOrder.price).accountName}</div>
                      </div>

                      <div className="text-[10px] text-slate-500">
                        Silakan kirimkan transfer Anda menggunakan bank apa saja.
                      </div>
                    </>
                  )}

                  {/* Countdown timer */}
                  <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-850 w-full flex items-center justify-center gap-3">
                    <Clock className="w-4 h-4 text-amber-400 animate-spin" />
                    <div className="text-left">
                      <div className="text-[9px] text-slate-500 font-medium tracking-wide uppercase">Batas Penyerahan Bayar</div>
                      <div className="text-sm font-mono font-bold text-white">{formatTime(countdown)}</div>
                    </div>
                  </div>

                  {/* SIMULATE PAYMENT BUTTON (Indispensable for automatic gateway showcase) */}
                  <div className="w-full pt-2">
                    <button
                      onClick={() => onSimulatePaymentTrigger(activeOrder.invoiceNo)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[11px] p-3 rounded-xl w-full cursor-pointer transition flex items-center justify-center gap-2 uppercase tracking-wider"
                    >
                      💡 SIMULASI BAYAR (SUDAH TRANSFER)
                    </button>
                    <p className="text-[9px] text-slate-500 mt-1.5 italic">
                      Gunakan tombol simulasi di atas untuk langsung mengirim sinyal bayar aman ke auto-checking API gateway.
                    </p>
                  </div>
                </div>

                {/* Text guides */}
                <div className="space-y-4 text-left flex flex-col justify-between">
                  <div className="space-y-3.5">
                    <h4 className="text-xs font-semibold text-white tracking-wider uppercase flex items-center gap-1">
                      <Info className="w-4 h-4 text-emerald-400" />
                      Langkah Instruksi Pembayaran:
                    </h4>
                    
                    <p className="text-xs text-slate-400 leading-relaxed bg-slate-950 p-3.5 rounded-xl border border-slate-850/60 font-mono text-[11px]">
                      {getPaymentDetails(paymentMethod, activeOrder.price).instructions}
                    </p>

                    <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 space-y-2.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500 font-medium">Beli Produk:</span>
                        <span className="text-slate-300 font-semibold">{activeOrder.productName}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500 font-medium">No Tujuan:</span>
                        <span className="text-slate-300 font-mono font-bold">{activeOrder.targetNo}</span>
                      </div>
                      {activeOrder.targetServer && (
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-500 font-medium">Server ID:</span>
                          <span className="text-slate-300 font-mono">{activeOrder.targetServer}</span>
                        </div>
                      )}
                      <hr className="border-slate-850" />
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500 font-medium">Subtotal Tagihan:</span>
                        <span className="text-slate-300 font-mono">{formatIDR(activeOrder.price)}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500 font-medium">Kode Unik Transfer:</span>
                        <span className="text-emerald-400 font-mono font-bold">Terverifikasi</span>
                      </div>
                      <div className="flex justify-between items-center text-sm bg-slate-900 border border-slate-850/80 p-2.5 rounded-lg">
                        <span className="text-emerald-400 font-extrabold uppercase text-[10px] tracking-wider">TOTAL TRANSFER:</span>
                        <span className="text-white font-mono font-black text-xs md:text-sm">{formatIDR(activeOrder.price)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850 text-[10px] text-slate-400">
                    Sistem Gateway KiosKu memonitor transaksi 24 jam non-stop dengan enkripsi SSL Aman.
                  </div>
                </div>
              </div>
            )}

            {/* IF TRANSACTION IS IN PROGRESS (PAID / PROCESSING) */}
            {(activeOrder.status === 'paid' || activeOrder.status === 'processing') && (
              <div className="bg-slate-950 p-8 rounded-2xl border border-slate-850 text-center space-y-5">
                <div className="w-16 h-16 bg-blue-950/70 border border-blue-500/20 text-blue-400 rounded-full flex items-center justify-center text-2xl mx-auto animate-pulse">
                  ⌛
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">Sinyal Pembayaran Diterima dengan Aman</h4>
                  <p className="text-xs text-slate-400 mt-2 max-w-md mx-auto">
                    KiosKu Gateway telah melacak tanda dana masuk. Saat ini, sistem sedang mendistribusikan saldo/pulsa ke nomor tujuan Anda secara otomatis.
                  </p>
                </div>
                
                {/* Simulated loader bar */}
                <div className="max-w-xs mx-auto">
                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 animate-infinite-loading rounded-full" style={{ width: '60%' }} />
                  </div>
                  <div className="text-[10px] text-slate-500 mt-2 font-mono">ESTIMASI SELESAI: ~30 DETIK...</div>
                </div>

                <div className="pt-2">
                  <p className="text-[10px] text-slate-500">
                    Anda juga dapat mengecek status terupdate transaksi di dashboard Admin.
                  </p>
                </div>
              </div>
            )}

            {/* IF TRANSACTION IS SUCCESS: DISPLAY DETAILED RECEIPT */}
            {activeOrder.status === 'success' && (
              <div className="space-y-6 pt-2">
                <div className="text-center font-sans">
                  <div className="w-12 h-12 bg-emerald-950/70 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-xl mx-auto mb-3">
                    ✓
                  </div>
                  <h4 className="text-lg font-black text-white tracking-tight uppercase">Transaksi Berhasil Mengirim!</h4>
                  <p className="text-slate-400 text-xs mt-1">E-Receipt resmi KiosKu telah diterbitkan di bawah.</p>
                </div>

                {/* THE THERMAL STYLE CUSTOM RECEIPT */}
                <div className="bg-white text-slate-800 p-5 sm:p-7 rounded-sm shadow-2xl relative border-t-8 border-emerald-500 max-w-md mx-auto font-mono text-[11px] leading-relaxed">
                  
                  {/* Decorative invoice header */}
                  <div className="text-center border-b border-dashed border-slate-300 pb-4 space-y-1">
                    <div className="text-sm font-black tracking-widest text-slate-900 font-sans">KIOSKU PORTAL</div>
                    <div className="text-[9px] text-slate-500 uppercase tracking-wider">Gate Pembayaran & TopUp Sukses</div>
                    <div className="text-[9px] text-slate-500">{new Date(activeOrder.timestamp).toLocaleString('id-ID')}</div>
                  </div>

                  {/* Body receipt details */}
                  <div className="py-4 space-y-2 border-b border-dashed border-slate-300">
                    <div className="flex justify-between">
                      <span>No. Invoice:</span>
                      <span className="font-bold text-slate-900">{activeOrder.invoiceNo}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Metode Bayar:</span>
                      <span className="uppercase text-slate-900 font-bold">{activeOrder.paymentMethod}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Referensi ID:</span>
                      <span className="text-slate-900 truncate max-w-[180px]">{activeOrder.referenceNo}</span>
                    </div>
                    <hr className="border-dashed border-slate-200" />
                    
                    <div className="flex justify-between">
                      <span>Provider:</span>
                      <span className="font-bold text-slate-900">{activeOrder.provider}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Layanan/Produk:</span>
                      <span className="font-bold text-slate-900">{activeOrder.productName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>No. Target/ID:</span>
                      <span className="font-bold text-slate-900 font-sans font-semibold">{activeOrder.targetNo}</span>
                    </div>
                    {activeOrder.targetServer && (
                      <div className="flex justify-between">
                        <span>Server ID:</span>
                        <span className="text-slate-900">{activeOrder.targetServer}</span>
                      </div>
                    )}
                  </div>

                  {/* DYNAMIC KEY PRODUCT VOUCHER OR PLN TOKEN CODES */}
                  <div className="py-3 bg-slate-100 rounded p-3 text-center my-3 border border-slate-200">
                    {activeOrder.category === 'pln' ? (
                      <>
                        <div className="text-[9px] uppercase font-bold text-slate-500 mb-1">NO. SN / TOKEN PELANGGAN</div>
                        <div className="text-base text-slate-900 font-black tracking-widest font-sans selection:bg-emerald-100 select-all leading-tight">
                          {activeOrder.tokenCode || '5381-1902-8371-2910-1829'}
                        </div>
                        <div className="text-[8px] text-slate-400 mt-1">Masukkan angka di atas ke meteran kWH listrik rumah Anda</div>
                      </>
                    ) : (
                      <>
                        <div className="text-[9px] uppercase font-bold text-slate-500 mb-1">SERIAL NUMBER SUKSES (SN)</div>
                        <div className="text-xs font-bold text-slate-900 font-sans selection:bg-emerald-100 select-all font-semibold uppercase tracking-wider select-all">
                          {activeOrder.serialNo || 'SN-KOSKY29183019283'}
                        </div>
                        <div className="text-[8px] text-slate-400 mt-1">Sinyal pulsa telah dinyatakan terkirim oleh Operator partner</div>
                      </>
                    )}
                  </div>

                  {/* Billing calculation */}
                  <div className="py-3 space-y-1.5 border-t border-dashed border-slate-300">
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>TOTAL BAYAR:</span>
                      <span>{formatIDR(activeOrder.price)}</span>
                    </div>
                  </div>

                  {/* Footer note */}
                  <div className="text-center pt-3 text-[9px] text-slate-400 leading-tight border-t border-dashed border-slate-300">
                    Terima kasih telah bertransaksi di KiosKu.<br />
                    Simpan E-Receipt ini sebagai bukti sah pembelian.
                  </div>
                </div>

                {/* Print/Download layout buttons & reset */}
                <div className="flex gap-3 justify-center max-w-sm mx-auto">
                  <button
                    onClick={() => handleCopy(`INVOICE: ${activeOrder.invoiceNo}\nPRODUK: ${activeOrder.productName}\nNO TUJUAN: ${activeOrder.targetNo}\nSTATUS: SUKSES\nSN/TOKEN: ${activeOrder.category === 'pln' ? activeOrder.tokenCode : activeOrder.serialNo}\nHARGA: ${formatIDR(activeOrder.price)}\nTERIMA KASIH TELAH BERTRANSAKSI DI KIOSKU`, 'copy-receipt')}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs p-3 rounded-xl w-full transition flex items-center justify-center gap-1.5"
                  >
                    Salin Teks Nota
                  </button>

                  <button
                    onClick={() => {
                      window.print();
                    }}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs p-3 rounded-xl w-full transition flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-4 h-4" /> Cetak / PDF
                  </button>
                </div>
              </div>
            )}

            {/* IF TRANSACTION FAILED */}
            {activeOrder.status === 'failed' && (
              <div className="bg-slate-950 p-8 rounded-2xl border border-slate-850 text-center space-y-4">
                <div className="w-12 h-12 bg-rose-950/70 border border-rose-500/20 text-rose-400 rounded-full flex items-center justify-center text-xl mx-auto">
                  ✕
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">Transaksi Gagal / Batalkan</h4>
                  <p className="text-xs text-slate-400 mt-2 max-w-md mx-auto">
                    Mohon maaf, transaksi dibatalkan oleh sistem atau administrator. Silakan hubungi admin kami untuk tindak refund atau ganti rute paket dana.
                  </p>
                </div>
              </div>
            )}

            {/* BUTTON TO SHOP AGAIN/CLOSE ACTIVE VIEW */}
            <div className="pt-2 text-center">
              <button
                onClick={() => {
                  setCurrentInvoiceNo(null);
                  setSelectedProduct(null);
                  setTargetNo('');
                  setTargetServer('');
                }}
                className="text-emerald-400 hover:text-emerald-300 hover:underline text-xs font-semibold py-2 transition inline-flex items-center gap-1 cursor-pointer"
              >
                ← Beli Produk Lain (Buka Formulir Baru)
              </button>
            </div>
            
          </div>
        )}

      </div>

      {/* RIGHT COLUMN: SEARCH INVOICES, USER HISTORY, TESTIMONY */}
      <div className="lg:col-span-4 space-y-6">

        {/* widget 0: ACTIVE AGENT PARTNERSHIP LEVEL CARD */}
        <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-emerald-500/30 p-5 rounded-3xl space-y-4 shadow-xl shadow-emerald-950/10">
          <div className="flex justify-between items-start">
            <div>
              <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full text-[9px] font-bold tracking-widest uppercase">
                AKUN AGEN AKTIF
              </span>
              <h4 className="text-xs font-black text-white tracking-wider uppercase mt-2">
                Kemitraan KiosKu H2H DigiFlazz
              </h4>
            </div>
            <span className="text-2xl animate-pulse">👑</span>
          </div>

          <div className="text-[11px] text-slate-350 space-y-2 leading-relaxed">
            <p>
              Selamat! Akun Anda telah terintegrasi sebagai <strong className="text-emerald-400">Agen Utama (Tarif H2H)</strong>. 
              Harga pulsa telah disinkronkan langsung dengan server DigiFlazz agar jauh lebih murah.
            </p>
            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 space-y-1 font-mono text-[10px]">
              <div className="flex justify-between text-slate-400">
                <span>Pulsa 5.000:</span>
                <span className="text-emerald-400 font-bold">Rp 5.500</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Pulsa 10.000:</span>
                <span className="text-emerald-400 font-bold">Rp 11.000</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>PLN 20.000:</span>
                <span className="text-emerald-400 font-bold">Rp 21.500</span>
              </div>
            </div>
            <p className="text-[10px] text-slate-500 italic">
              * Anda bebas menjual kembali dengan mencetak E-Receipt nota sendiri atau menyesuaikan margin laba flat Anda melalui Panel Admin.
            </p>
          </div>
        </div>
        
        {/* widget 1: SEARCH YOUR ACTIVE TRANSACTIONS LOG */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-3">
          <h4 className="text-xs font-bold text-white tracking-wider uppercase flex items-center gap-1.5">
            <Search className="w-4 h-4 text-emerald-400" />
            Lacak Manual Invoice Anda
          </h4>
          <p className="text-[11px] text-slate-400">
            Punya No. Invoice lama? Masukkan untuk mengecek status pembayaran & token SN terupdate.
          </p>

          <form onSubmit={handleFindInvoice} className="relative">
            <input
              type="text"
              required
              placeholder="Contoh: INV-823901..."
              value={activeSearchInvoice}
              onChange={(e) => setActiveSearchInvoice(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3 pr-10 py-2.5 text-xs text-white uppercase font-mono tracking-wider focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="absolute right-2 top-2 p-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* widget 2: PERSISTENT TRANSACTION HISTORY LOG */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-bold text-white tracking-wider uppercase flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-emerald-400" />
              Riwayat Transaksi Saya
            </h4>
            <span className="text-[10px] bg-slate-950 font-mono px-2 py-0.5 rounded-full text-slate-400 font-semibold">{orders.length}</span>
          </div>

          <div className="divide-y divide-slate-800/80 space-y-3 overflow-y-auto max-h-[300px] pr-1 scrollbar-thin">
            {orders.length === 0 ? (
              <div className="text-slate-500 text-center text-xs py-8">
                Belum ada transaksi terekam di browser Anda.
              </div>
            ) : (
              orders.map((o) => {
                let badge = '';
                switch (o.status) {
                  case 'pending': badge = 'text-amber-400'; break;
                  case 'paid': badge = 'text-blue-400'; break;
                  case 'processing': badge = 'text-purple-400'; break;
                  case 'success': badge = 'text-emerald-400'; break;
                  case 'failed': badge = 'text-rose-400'; break;
                }

                return (
                  <button
                    key={o.id}
                    onClick={() => setCurrentInvoiceNo(o.invoiceNo)}
                    className="w-full text-left py-2.5 pr-2 flex justify-between items-center group hover:bg-slate-800/20 rounded-lg transition"
                  >
                    <div>
                      <div className="text-[11px] font-bold text-slate-200 group-hover:text-emerald-400 transition font-mono leading-tight">
                        {o.invoiceNo}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-1 truncate max-w-[150px]">
                        {o.productName} ({o.targetNo})
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-[11px] font-mono font-bold text-white">{formatIDR(o.price)}</div>
                      <div className={`text-[9px] font-bold mt-0.5 uppercase ${badge}`}>
                        {o.status === 'pending' ? 'Belum bayar' : 
                         o.status === 'paid' ? 'Paid' : 
                         o.status === 'processing' ? 'Proses' : 
                         o.status === 'success' ? 'Sukses' : 'Gagal'}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* widget 3: DYNAMIC ACCREDITATION / LIVE SPEED FEEDBACK */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl space-y-3">
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-emerald-400" />
            <h4 className="text-xs font-bold text-white tracking-wider uppercase">Keunggulan KiosKu Gate</h4>
          </div>
          
          <ul className="space-y-2.5 pt-1 text-[11px] text-slate-400">
            <li className="flex items-start gap-2">
              <span className="text-emerald-400 font-bold shrink-0">✔</span>
              <span><strong>Gateway Otomatis</strong>: Bayar via QRIS terverifikasi instan tanpa submit bukti transfer manual.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-400 font-bold shrink-0">✔</span>
              <span><strong>Kecepatan Kiriman</strong>: Rata-rata 10-30 detik sistem partner langsung mendistribusikan token dan pulsa.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-400 font-bold shrink-0">✔</span>
              <span><strong>Pengaturan Admin</strong>: Penyelarasan pricing dan auto-simulasi yang dikontrol penuh secara mandiri.</span>
            </li>
          </ul>
        </div>

      </div>

      {copiedText && (
        <div className="fixed bottom-4 right-4 bg-emerald-500 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg border border-emerald-400/20 z-50 animate-bounce">
          ✓ Berhasil menyalin data {copiedText}!
        </div>
      )}

    </div>
  );
}
