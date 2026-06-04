/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  ShoppingCart, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Search, 
  Settings, 
  Edit3, 
  Check, 
  Trash2, 
  RefreshCw, 
  Sliders, 
  AlertCircle, 
  ShieldCheck,
  Package,
  Activity
} from 'lucide-react';
import { Product, Order, AdminStats, ServiceCategory, OrderStatus } from '../types';

interface AdminPanelProps {
  orders: Order[];
  products: Product[];
  onUpdateProduct: (product: Product) => void;
  onBulkUpdateProducts: (updatedProducts: Product[]) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
  onResetDatabase: () => void;
  autoProcess: boolean;
  onToggleAutoProcess: () => void;
  qrisMerchant: string;
  onUpdateQrisMerchant: (name: string) => void;
}

export function AdminPanel({
  orders,
  products,
  onUpdateProduct,
  onBulkUpdateProducts,
  onUpdateOrderStatus,
  onDeleteOrder,
  onResetDatabase,
  autoProcess,
  onToggleAutoProcess,
  qrisMerchant,
  onUpdateQrisMerchant,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'transactions' | 'products' | 'settings'>('transactions');
  
  // Search & Filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>('all');
  
  // Product edit modal state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editedCost, setEditedCost] = useState<number>(0);
  const [editedPrice, setEditedPrice] = useState<number>(0);
  const [editedIsActive, setEditedIsActive] = useState<boolean>(true);

  // Settings state
  const [tempMerchant, setTempMerchant] = useState(qrisMerchant);
  const [showMerchantSaved, setShowMerchantSaved] = useState(false);

  // DigiFlazz H2H Connection & Price Sync Simulation
  const [digiflazzUsername, setDigiflazzUsername] = useState('kiosku_h2h');
  const [digiflazzApiKey, setDigiflazzApiKey] = useState('df_live_9438201b29df998f0293a98eef');
  const [isSyncing, setIsSyncing] = useState(false);
  const [markupType, setMarkupType] = useState<'flat' | 'percent'>('flat');
  const [markupValue, setMarkupValue] = useState<number>(1500);
  const [syncLogs, setSyncLogs] = useState<string[]>([]);

  // Simulated DigiFlazz dynamic price updater
  const handleSimulateDigiflazzSync = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSyncing(true);
    setSyncLogs([]);
    
    const logs = [
      'Menghubungkan ke API DigiFlazz H2H (https://api.digiflazz.com/v1/price-list)...',
      `Otentikasi berhasil menggunakan akun seller: "${digiflazzUsername}"...`,
      'Mengunduh lembaran pricelist produk aktif dari pelacak Digiflazz...',
      'Mendapatkan data produk Pulsa/Data dari mitra provider...',
      'Mendapatkan data produk PLN Token Listrik & E-Wallet...',
      'Menghitung penyesuaian margin keuntungan (Markup) baru...',
      'Menyeleraskan data produk lokal dengan harga modal Digiflazz...'
    ];

    let logIndex = 0;
    const interval = setInterval(() => {
      if (logIndex < logs.length) {
        setSyncLogs(prev => [...prev, logs[logIndex]]);
        logIndex++;
      } else {
        clearInterval(interval);
        
        // Apply pricing changes across products
        const updatedProducts = products.map(product => {
          // Adjust cost with a tiny random variation for raw realistic DigiFlazz pricing feel
          const variation = 0.96 + Math.random() * 0.05; // 96% to 101% of current baseline cost
          const newCost = Math.round((product.cost * variation) / 100) * 100;
          
          let newPrice = product.price;
          if (markupType === 'flat') {
            newPrice = newCost + markupValue;
          } else {
            newPrice = Math.round((newCost * (1 + markupValue / 100)) / 100) * 100;
          }
          
          return {
            ...product,
            cost: newCost,
            price: newPrice
          };
        });

        onBulkUpdateProducts(updatedProducts);
        setSyncLogs(prev => [
          ...prev, 
          `✓ SUKSES INTEGRASI: ${updatedProducts.length} Produk berhasil disinkronkan dengan harga modal DigiFlazz!`,
          `✓ Rumus keuntungan telah diterapkan: ${markupType === 'flat' ? `+Rp ${markupValue.toLocaleString('id-ID')} flat per transaksi` : `+${markupValue}% persentase keuntungan`}.`
        ]);
        setIsSyncing(false);
      }
    }, 450);
  };

  // Calculate statistics
  const stats = useMemo(() => {
    let sales = 0;
    let cost = 0;
    let profit = 0;
    let success = 0;
    let pending = 0;
    let failed = 0;

    orders.forEach(order => {
      if (order.status === 'success') {
        sales += order.price;
        cost += order.cost;
        profit += order.profit;
        success++;
      } else if (order.status === 'pending' || order.status === 'paid' || order.status === 'processing') {
        pending++;
      } else if (order.status === 'failed') {
        failed++;
      }
    });

    return {
      totalSales: sales,
      totalCost: cost,
      totalProfit: profit,
      totalOrders: orders.length,
      successCount: success,
      pendingCount: pending,
      failedCount: failed
    };
  }, [orders]);

  // Handle product edit start
  const handleStartEdit = (product: Product) => {
    setEditingProduct(product);
    setEditedCost(product.cost);
    setEditedPrice(product.price);
    setEditedIsActive(product.isActive);
  };

  // Handle product edit save
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    onUpdateProduct({
      ...editingProduct,
      cost: Number(editedCost),
      price: Number(editedPrice),
      isActive: editedIsActive
    });
    setEditingProduct(null);
  };

  // Handle Merchant Info Save
  const handleSaveMerchant = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateQrisMerchant(tempMerchant);
    setShowMerchantSaved(true);
    setTimeout(() => setShowMerchantSaved(false), 3000);
  };

  // Filtered orders
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = 
        order.invoiceNo.toLowerCase().includes(orderSearch.toLowerCase()) ||
        order.targetNo.includes(orderSearch) ||
        order.productName.toLowerCase().includes(orderSearch.toLowerCase()) ||
        order.provider.toLowerCase().includes(orderSearch.toLowerCase());
      
      const matchesStatus = orderStatusFilter === 'all' ? true : order.status === orderStatusFilter;
      
      return matchesSearch && matchesStatus;
    }).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [orders, orderSearch, orderStatusFilter]);

  // Filtered products
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = 
        product.name.toLowerCase().includes(productSearch.toLowerCase()) ||
        product.provider.toLowerCase().includes(productSearch.toLowerCase());
      
      const matchesCategory = productCategoryFilter === 'all' ? true : product.category === productCategoryFilter;
      
      return matchesSearch && matchesCategory;
    });
  }, [products, productSearch, productCategoryFilter]);

  // Format currency
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(num);
  };

  return (
    <div className="space-y-6" id="admin-panel-root">
      {/* Banner Admin */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold tracking-wider uppercase mb-1">
            <ShieldCheck className="w-5 h-5" />
            Panel Kontrol Administrator
          </div>
          <h1 className="text-2xl font-bold text-white font-sans tracking-tight">KiosKu Administrator Hub</h1>
          <p className="text-slate-400 text-xs mt-1">
            Pantau performa bisnis, sesuaikan margin keuntungan, dan simulasikan status rute pembayaran.
          </p>
        </div>
        
        {/* Auto Process Toggle */}
        <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl flex items-center gap-3">
          <div className="text-left">
            <div className="text-xs text-slate-400 font-medium">Auto-Gateway Simulator</div>
            <div className={`text-xs font-semibold ${autoProcess ? 'text-emerald-400' : 'text-amber-400'}`}>
              {autoProcess ? 'AKTIF (Proses Instan)' : 'NONAKTIF (Verifikasi Manual)'}
            </div>
          </div>
          <button 
            onClick={onToggleAutoProcess}
            className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-all duration-300 ${autoProcess ? 'bg-emerald-500' : 'bg-slate-700'}`}
          >
            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-all duration-300 ${autoProcess ? 'translate-x-6' : 'translate-x-0'}`} />
          </button>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="flex justify-between items-start text-xs text-slate-400 font-medium mb-1">
            TOTAL PENJUALAN (SUKSES)
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-lg md:text-xl font-bold text-white">{formatIDR(stats.totalSales)}</div>
          <div className="text-[10px] text-slate-500 mt-1">Dari omset transaksi sukses</div>
        </div>
        
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="flex justify-between items-start text-xs text-slate-400 font-medium mb-1">
            KEUNTUNGAN NETTO
            <Activity className="w-4 h-4 text-emerald-500 font-bold" />
          </div>
          <div className="text-lg md:text-xl font-bold text-emerald-400">{formatIDR(stats.totalProfit)}</div>
          <div className="text-[10px] text-emerald-500/80 mt-1">Margin laba bersih terkumpul</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="flex justify-between items-start text-xs text-slate-400 font-medium mb-1">
            STATISTIK TRANSAKSI
            <ShoppingCart className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-lg md:text-xl font-bold text-white">{stats.totalOrders} <span className="text-xs text-slate-400 font-normal">Order</span></div>
          <div className="flex gap-2 text-[10px] mt-1">
            <span className="text-emerald-400">{stats.successCount} Sukses</span>
            <span className="text-amber-400">{stats.pendingCount} Proses</span>
            <span className="text-rose-400">{stats.failedCount} Gagal</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="flex justify-between items-start text-xs text-slate-400 font-medium mb-1">
            SUCCESS RATE
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-lg md:text-xl font-bold text-white">
            {stats.totalOrders > 0 ? Math.round((stats.successCount / stats.totalOrders) * 100) : 0}%
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Rasio kesuksesan pengiriman</div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-800">
        <button
          onClick={() => setActiveTab('transactions')}
          className={`px-4 py-3 text-xs md:text-sm font-semibold tracking-wider uppercase border-b-2 transition-all ${
            activeTab === 'transactions' 
              ? 'border-emerald-500 text-emerald-400' 
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          Monitor Transaksi ({filteredOrders.length})
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`px-4 py-3 text-xs md:text-sm font-semibold tracking-wider uppercase border-b-2 transition-all ${
            activeTab === 'products' 
              ? 'border-emerald-500 text-emerald-400' 
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          Atur Harga Produk ({products.length})
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-3 text-xs md:text-sm font-semibold tracking-wider uppercase border-b-2 transition-all ${
            activeTab === 'settings' 
              ? 'border-emerald-500 text-emerald-400' 
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          Konfigurasi Gate & Reset
        </button>
      </div>

      {/* Tab: Transactions */}
      {activeTab === 'transactions' && (
        <div className="space-y-4">
          {/* Seach and Filters bar */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Cari Invoice, No Handphone, atau Produk..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 placeholder-slate-500"
              />
            </div>
            
            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-slate-300 text-xs rounded-xl px-4 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="all">Semua Status</option>
              <option value="pending">Menunggu Pembayaran</option>
              <option value="paid">Sudah Dibayar</option>
              <option value="processing">Sedang Diproses/Kirim</option>
              <option value="success">Sukses</option>
              <option value="failed">Gagal</option>
            </select>
          </div>

          {/* Orders Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              {filteredOrders.length === 0 ? (
                <div className="p-12 text-center text-slate-500 text-xs">
                  Tidak ada transaksi yang cocok atau belum ada transaksi masuk.
                </div>
              ) : (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                      <th className="p-4">Tanggal / Invoice</th>
                      <th className="p-4">Tujuan / Provider</th>
                      <th className="p-4">Produk</th>
                      <th className="p-4">Pembayaran</th>
                      <th className="p-4 text-right">Harga Jual</th>
                      <th className="p-4 text-right">Laba Jual</th>
                      <th className="p-4 text-center">Status</th>
                      <th className="p-4 text-right">Aksi Kontrol</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {filteredOrders.map((order) => {
                      // Status styling
                      let statusBadge = '';
                      switch (order.status) {
                        case 'pending':
                          statusBadge = 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
                          break;
                        case 'paid':
                          statusBadge = 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
                          break;
                        case 'processing':
                          statusBadge = 'bg-purple-500/10 text-purple-400 border border-purple-500/20';
                          break;
                        case 'success':
                          statusBadge = 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
                          break;
                        case 'failed':
                          statusBadge = 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
                          break;
                      }

                      return (
                        <tr key={order.id} className="hover:bg-slate-850/50 transition-colors">
                          <td className="p-4 whitespace-nowrap">
                            <div className="font-semibold text-white">{order.invoiceNo}</div>
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              {new Date(order.timestamp).toLocaleString('id-ID')}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="font-medium text-slate-200 font-mono text-[11px]">
                              {order.targetNo} {order.targetServer ? `(${order.targetServer})` : ''}
                            </div>
                            <div className="text-[10px] text-slate-500 uppercase mt-0.5">{order.provider}</div>
                          </td>
                          <td className="p-4 font-medium text-slate-200">
                            {order.productName}
                          </td>
                          <td className="p-4 uppercase text-[10px] font-semibold text-slate-400">
                            {order.paymentMethod}
                          </td>
                          <td className="p-4 text-right font-semibold text-slate-200 whitespace-nowrap">
                            {formatIDR(order.price)}
                          </td>
                          <td className="p-4 text-right font-medium text-emerald-400 whitespace-nowrap">
                            {order.status === 'success' ? formatIDR(order.profit) : 'Rp 0'}
                          </td>
                          <td className="p-4 text-center whitespace-nowrap">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase ${statusBadge}`}>
                              {order.status === 'pending' ? 'Belum Bayar' : 
                               order.status === 'paid' ? 'Dibayar' : 
                               order.status === 'processing' ? 'Proses Kirim' : 
                               order.status === 'success' ? 'Sukses' : 'Gagal'}
                            </span>
                          </td>
                          <td className="p-4 text-right whitespace-nowrap">
                            <div className="flex justify-end gap-1.5">
                              {/* If Pending, allow manually Marking Paid */}
                              {order.status === 'pending' && (
                                <button
                                  onClick={() => onUpdateOrderStatus(order.id, 'paid')}
                                  title="Konfirmasi Sudah Bayar"
                                  className="p-1 px-2 text-[10px] bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-md transition"
                                >
                                  Bayar
                                </button>
                              )}
                              
                              {/* If Paid or Processing, allow Success */}
                              {(order.status === 'paid' || order.status === 'processing') && (
                                <button
                                  onClick={() => onUpdateOrderStatus(order.id, 'success')}
                                  title="Tandai Sukses & Kirim SN/Voucher"
                                  className="p-1 px-2 text-[10px] bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-md transition"
                                >
                                  Sukseskan
                                </button>
                              )}

                              {/* Allow marking as Failed from active state */}
                              {order.status !== 'success' && order.status !== 'failed' && (
                                <button
                                  onClick={() => onUpdateOrderStatus(order.id, 'failed')}
                                  title="Batalkan / Tandai Gagal"
                                  className="p-1 px-2 text-[10px] bg-rose-900/40 hover:bg-rose-800 text-rose-300 font-semibold rounded-md transition"
                                >
                                  Gagal
                                </button>
                              )}

                              {/* Delete option for log tidiness */}
                              <button
                                onClick={() => {
                                  if (confirm('Hapus log transaksi ini?')) {
                                    onDeleteOrder(order.id);
                                  }
                                }}
                                title="Hapus Log Transaksi"
                                className="p-1 text-slate-500 hover:text-rose-400 rounded transition"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Products */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Cari Produk atau Induk Provider..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 placeholder-slate-500"
              />
            </div>
            
            <select
              value={productCategoryFilter}
              onChange={(e) => setProductCategoryFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-slate-300 text-xs rounded-xl px-4 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="all">Semua Kategori</option>
              <option value="pulsa">Pulsa / Data</option>
              <option value="pln">Token PLN</option>
              <option value="wallet">E-Wallet</option>
              <option value="game">Game Top Up</option>
            </select>
          </div>

          {/* Product pricing Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                    <th className="p-4">Kategori</th>
                    <th className="p-4">Provider / Operator</th>
                    <th className="p-4">Nama Produk</th>
                    <th className="p-4 text-right">Modal Pokok (Cost)</th>
                    <th className="p-4 text-right">Harga Jual (Price)</th>
                    <th className="p-4 text-right text-emerald-400">Untung Bersih (Margin)</th>
                    <th className="p-4 text-center">Status Jual</th>
                    <th className="p-4 text-right">Kelola Harga</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {filteredProducts.map((product) => {
                    const margin = product.price - product.cost;
                    const marginPercent = Math.round((margin / product.cost) * 100);
                    
                    return (
                      <tr key={product.id} className="hover:bg-slate-850/40 transition-colors">
                        <td className="p-4 uppercase font-semibold text-slate-400 text-[10px]">
                          {product.category}
                        </td>
                        <td className="p-4 font-semibold text-white">
                          {product.provider}
                        </td>
                        <td className="p-4 text-slate-200">
                          {product.name}
                        </td>
                        <td className="p-4 text-right font-mono text-slate-300">
                          {formatIDR(product.cost)}
                        </td>
                        <td className="p-4 text-right font-mono font-semibold text-white">
                          {formatIDR(product.price)}
                        </td>
                        <td className="p-4 text-right font-mono font-semibold text-emerald-400 whitespace-nowrap">
                          {formatIDR(margin)} <span className="text-[10px] text-slate-400">({marginPercent}%)</span>
                        </td>
                        <td className="p-4 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            product.isActive ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-800 text-slate-500 border border-slate-700'
                          }`}>
                            {product.isActive ? 'AKTIF' : 'OFF'}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleStartEdit(product)}
                            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded transition inline-flex items-center gap-1"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Settings */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* QRIS & Payment Instructions Config */}
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
              <h3 className="text-sm font-semibold text-white tracking-widest uppercase flex items-center gap-2">
                <Sliders className="w-5 h-5 text-emerald-400" />
                Pengaturan QRIS Merchant
              </h3>
              <p className="text-xs text-slate-400">
                Ubah rincian identitas merchant yang muncul di halaman pembayaran QRIS user untuk simulasi transfer otomatis berjalan lancar.
              </p>

              <form onSubmit={handleSaveMerchant} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1.5">Nama Layanan Merchant QRIS</label>
                  <input
                    type="text"
                    value={tempMerchant}
                    onChange={(e) => setTempMerchant(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold p-2.5 rounded-xl text-xs w-full transition flex items-center justify-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    Simpan Konfigurasi
                  </button>
                </div>

                {showMerchantSaved && (
                  <div className="text-emerald-400 text-xs text-center font-medium bg-emerald-950/40 p-2 rounded-lg border border-emerald-900/50">
                    Konfigurasi berhasil disimpan!
                  </div>
                )}
              </form>
            </div>

            {/* Database System Cleanup & Sandbox Reset */}
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white tracking-widest uppercase flex items-center gap-2 text-rose-400">
                  <AlertCircle className="w-5 h-5" />
                  Sistem Reset Database
                </h3>
                <p className="text-xs text-slate-400 mt-2">
                  Simulasi ini menggunakan penyimpanan lokal (LocalStorage). Jika Anda membutuhkan pengembalian harga produk-produk ke setingan default pabrikan serta menghapus seluruh log transaksi simulasi, gunakan pembersihan ini.
                </p>
              </div>

              <div className="space-y-4 pt-4">
                <button
                  onClick={() => {
                    if (confirm('Tindakan ini akan mengembalikan seluruh harga product ke setingan catalog pabrik serta menghapus seluruh database transaksi log Anda. Lanjutkan reset?')) {
                      onResetDatabase();
                      alert('Database telah diatur ulang ke konfigurasi default!');
                    }
                  }}
                  className="bg-rose-950/80 hover:bg-rose-900 border border-rose-500/30 text-rose-200 font-bold p-3 rounded-xl text-xs w-full transition flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Reset Semua Data & Harga Jual
                </button>
                <div className="text-[10px] text-slate-500 text-center">
                  Tindakan tidak dapat dibatalkan. KiosKu akan me-reload database browser.
                </div>
              </div>
            </div>
          </div>

          {/* DigiFlazz H2H Integration Panel */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 pb-2 border-b border-slate-800/80">
              <div>
                <h3 className="text-sm font-semibold text-white tracking-widest uppercase flex items-center gap-2">
                  <Activity className="w-5 h-5 text-emerald-400 animate-pulse" />
                  Integrasi Sinkronisasi Harga DigiFlazz H2H
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Sesuaikan otomatis harga beli/modal KiosKu secara real-time dengan harga distributor nasional (DigiFlazz) beserta perhitungan persentase laba kotor.
                </p>
              </div>
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full text-[10px] font-bold">
                DIGIFLAZZ INTEGRATED
              </span>
            </div>

            <form onSubmit={handleSimulateDigiflazzSync} className="grid md:grid-cols-3 gap-6 pt-2">
              {/* API Credentials */}
              <div className="space-y-4">
                <div className="text-xs font-bold text-slate-350 uppercase tracking-wider">Kredensial API DigiFlazz</div>
                
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Username / ID Akun DigiFlazz</label>
                  <input
                    type="text"
                    value={digiflazzUsername}
                    onChange={(e) => setDigiflazzUsername(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Production API Key (Secret)</label>
                  <input
                    type="password"
                    value={digiflazzApiKey}
                    onChange={(e) => setDigiflazzApiKey(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    required
                  />
                </div>
              </div>

              {/* Global Markup Logic */}
              <div className="space-y-4">
                <div className="text-xs font-bold text-slate-350 uppercase tracking-wider">Metode Set Harga Jual (Markup)</div>
                
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Rumus Margin Laba</label>
                  <div className="flex bg-slate-950 rounded-xl p-1 border border-slate-800">
                    <button
                      type="button"
                      onClick={() => { setMarkupType('flat'); setMarkupValue(1500); }}
                      className={`flex-1 py-1 px-3 text-xs font-semibold rounded-lg transition ${
                        markupType === 'flat' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Nominal Flat (Rp)
                    </button>
                    <button
                      type="button"
                      onClick={() => { setMarkupType('percent'); setMarkupValue(3); }}
                      className={`flex-1 py-1 px-3 text-xs font-semibold rounded-lg transition ${
                        markupType === 'percent' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Persentase (%)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                    {markupType === 'flat' ? 'Nilai Laba Ditambahkan (Rupiah)' : 'Persentase Laba Ditambahkan (%)'}
                  </label>
                  <div className="relative">
                    {markupType === 'flat' && <span className="absolute left-3 top-2 text-xs text-slate-500 font-semibold">Rp</span>}
                    <input
                      type="number"
                      value={markupValue}
                      onChange={(e) => setMarkupValue(Math.max(0, Number(e.target.value)))}
                      className={`w-full bg-slate-950 border border-slate-800 rounded-xl ${markupType === 'flat' ? 'pl-9' : 'pl-3'} pr-3 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:ring-1 focus:ring-emerald-500`}
                      required
                    />
                    {markupType === 'percent' && <span className="absolute right-3 top-2 text-xs text-slate-500 font-semibold">%</span>}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1.5">
                    {markupType === 'flat' 
                      ? `Semua produk akan dijual sebesar: Harga Modal DigiFlazz + Rp ${markupValue.toLocaleString('id-ID')}`
                      : `Semua produk akan dijual sebesar: Harga Modal DigiFlazz + ${markupValue}% margin keuntungan`}
                  </p>
                </div>
              </div>

              {/* Sync Controls & Dynamic Logger Panel */}
              <div className="space-y-4 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-350 uppercase tracking-wider mb-2">Aksi Pengambilan Pricelist</div>
                  <button
                    type="submit"
                    disabled={isSyncing}
                    className={`w-full text-xs font-bold py-3 px-4 rounded-xl transition flex items-center justify-center gap-2 ${
                      isSyncing 
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                        : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white cursor-pointer shadow-lg shadow-emerald-950/25'
                    }`}
                  >
                    <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                    {isSyncing ? 'Menghubungkan H2H...' : 'Sinkronkan Dengan DigiFlazz'}
                  </button>
                </div>

                <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl min-h-[110px] max-h-[110px] overflow-y-auto font-mono text-[9px] text-slate-400 space-y-1 scrollbar-thin">
                  {syncLogs.length === 0 ? (
                    <span className="text-slate-600">Lakukan simulasi sinkronisasi untuk melihat log request API DigiFlazz di sini...</span>
                  ) : (
                    syncLogs.map((log, idx) => (
                      <div key={idx} className={log.startsWith('✓') ? 'text-emerald-400 font-semibold' : ''}>
                        {log}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Product Price Modal */}
      {editingProduct && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-sm w-full space-y-4">
            <div>
              <div className="text-xs text-emerald-400 font-bold uppercase tracking-wider mb-1">EDIT HARGA JUAL</div>
              <h3 className="text-lg font-bold text-white leading-tight">{editingProduct.name}</h3>
              <p className="text-slate-500 text-xs mt-1">Provider: {editingProduct.provider}</p>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1.5">Harga Modal Pelacak (Admin Cost)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs font-semibold text-slate-500">Rp</span>
                  <input
                    type="number"
                    value={editedCost}
                    onChange={(e) => setEditedCost(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs font-mono text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1.5">Harga Jual Konsumen (Selling Price)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs font-semibold text-slate-500">Rp</span>
                  <input
                    type="number"
                    value={editedPrice}
                    onChange={(e) => setEditedPrice(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    required
                  />
                </div>
                <div className="text-[10px] text-right text-emerald-400 font-semibold mt-1">
                  Margin Laba: {formatIDR(editedPrice - editedCost)}
                </div>
              </div>

              <div className="flex items-center gap-3 bg-slate-950 p-3 rounded-xl border border-slate-850">
                <input
                  type="checkbox"
                  id="product-active"
                  checked={editedIsActive}
                  onChange={(e) => setEditedIsActive(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-800 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-slate-900 bg-slate-900"
                />
                <label htmlFor="product-active" className="text-xs text-slate-300 cursor-pointer">
                  Produk Tersedia untuk Dijual
                </label>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold p-2.5 rounded-xl text-xs transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold p-2.5 rounded-xl text-xs transition"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
