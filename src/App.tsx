/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { UserPortal } from './components/UserPortal';
import { AdminPanel } from './components/AdminPanel';
import { Product, Order, OrderStatus } from './types';
import { INITIAL_PRODUCTS } from './data/products';

// Seed some high-fidelity past transactions so the Admin dashboard is immediately animated with pro metrics
const SEED_ORDERS: Order[] = [
  {
    id: 'seed-1',
    invoiceNo: 'INV-3872190A',
    category: 'pulsa',
    provider: 'Telkomsel',
    productName: 'Pulsa Telkomsel 50.000',
    targetNo: '081298471109',
    price: 51500,
    cost: 49500,
    profit: 2000,
    paymentMethod: 'qris',
    status: 'success',
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(), // 4 hours ago
    referenceNo: 'REF-BCA-9831720193',
    serialNo: 'SN-TSEL-5018290138'
  },
  {
    id: 'seed-2',
    invoiceNo: 'INV-2193820B',
    category: 'pln',
    provider: 'PLN Prabayar',
    productName: 'Token PLN 100.000 (Daya)',
    targetNo: '532918812903',
    price: 101500,
    cost: 100000,
    profit: 1500,
    paymentMethod: 'bca',
    status: 'success',
    timestamp: new Date(Date.now() - 3600000 * 2.5).toISOString(), // 2.5 hours ago
    referenceNo: 'REF-QRIS-381938210',
    tokenCode: '4391-9281-2291-0391-2831'
  },
  {
    id: 'seed-3',
    invoiceNo: 'INV-9021831C',
    category: 'game',
    provider: 'Mobile Legends',
    productName: 'Weekly Diamond Pass',
    targetNo: '872938129',
    targetServer: '2105',
    price: 29500,
    cost: 26000,
    profit: 3500,
    paymentMethod: 'dana',
    status: 'success',
    timestamp: new Date(Date.now() - 3600000 * 1.2).toISOString(), // 1.2 hours ago
    referenceNo: 'REF-DANA-18293710',
    serialNo: 'SN-ML-PASS-9831920'
  }
];

export default function App() {
  const [currentRole, setCurrentRole] = useState<'user' | 'admin'>('user');
  
  // Products storage (Local Storage enabled)
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('kiosku_products');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Product[];
        const hasOldPricing = parsed.some(p => p.id === 'p-t-5' && p.price === 6500);
        if (hasOldPricing) {
          localStorage.setItem('kiosku_products', JSON.stringify(INITIAL_PRODUCTS));
          return INITIAL_PRODUCTS;
        }
        return parsed;
      } catch (e) {
        return INITIAL_PRODUCTS;
      }
    }
    return INITIAL_PRODUCTS;
  });

  // Orders store (Local Storage enabled with seed fallbacks)
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('kiosku_orders');
    return saved ? JSON.parse(saved) : SEED_ORDERS;
  });

  // Auto processing toggle state (simulated smart gateway)
  const [autoProcess, setAutoProcess] = useState<boolean>(() => {
    const saved = localStorage.getItem('kiosku_autoprocess');
    return saved ? JSON.parse(saved) === 'true' : true;
  });

  // QRIS configuration settings override
  const [qrisMerchant, setQrisMerchant] = useState<string>(() => {
    return localStorage.getItem('kiosku_qris_merchant') || 'KiosKu Gateway Instant';
  });

  // Persist edits to localStorage
  useEffect(() => {
    localStorage.setItem('kiosku_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('kiosku_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('kiosku_autoprocess', autoProcess ? 'true' : 'false');
  }, [autoProcess]);

  useEffect(() => {
    localStorage.setItem('kiosku_qris_merchant', qrisMerchant);
  }, [qrisMerchant]);

  // Handle single product update from Admin Pricing table
  const handleUpdateProduct = (updated: Product) => {
    setProducts(prev => prev.map(p => p.id === updated.id ? updated : p));
  };

  // Handle bulk update of products (e.g. from DigiFlazz integration simulator)
  const handleBulkUpdateProducts = (updatedProducts: Product[]) => {
    setProducts(updatedProducts);
  };

  // Handle single Order Status manual update from Admin Control Hub
  const handleUpdateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders(prev => prev.map(order => {
      if (order.id !== orderId) return order;

      const updated = { ...order, status: newStatus };
      
      // If marked success, generate the required assets if they do not exist
      if (newStatus === 'success') {
        if (order.category === 'pln' && !order.tokenCode) {
          updated.tokenCode = generatePlnToken();
        } else if (order.category !== 'pln' && !order.serialNo) {
          updated.serialNo = generateSerialNumber(order.provider);
        }
      }
      return updated;
    }));
  };

  // Remove/Purge order log
  const handleDeleteOrder = (orderId: string) => {
    setOrders(prev => prev.filter(o => o.id !== orderId));
  };

  // Re-seed system parameters
  const handleResetDatabase = () => {
    localStorage.removeItem('kiosku_products');
    localStorage.removeItem('kiosku_orders');
    localStorage.removeItem('kiosku_autoprocess');
    localStorage.removeItem('kiosku_qris_merchant');
    
    setProducts(INITIAL_PRODUCTS);
    setOrders(SEED_ORDERS);
    setAutoProcess(true);
    setQrisMerchant('KiosKu Gateway Instant');
    
    setTimeout(() => {
      window.location.reload();
    }, 400);
  };

  // Generate PLN numerical token mock code
  const generatePlnToken = (): string => {
    const chunk = () => Math.floor(1000 + Math.random() * 9000).toString();
    return `${chunk()}-${chunk()}-${chunk()}-${chunk()}-${chunk()}`;
  };

  // Generate generic digital SN mock serial
  const generateSerialNumber = (provider: string): string => {
    const prefix = provider.substring(0, 3).toUpperCase().replace(/\s+/g, '');
    const rand = Math.floor(100000000 + Math.random() * 900000000);
    return `SN-${prefix}-${rand}`;
  };

  // 3. SECURE TRANSACTIONS CREATOR WIZARD
  const handleCreateOrder = (payload: Omit<Order, 'id' | 'invoiceNo' | 'timestamp' | 'referenceNo' | 'status'>) => {
    // Generate order IDs
    const randomSuffix = Math.floor(100000 + Math.random() * 900000).toString();
    const invoiceNo = `INV-${randomSuffix}`;
    const id = `order-${Date.now()}`;
    const referenceNo = `REF-${payload.paymentMethod.toUpperCase()}-${Math.floor(100000000 + Math.random() * 900000000)}`;

    const newOrder: Order = {
      ...payload,
      id,
      invoiceNo,
      timestamp: new Date().toISOString(),
      referenceNo,
      status: 'pending' // Transaction starts here
    };

    setOrders(prev => [newOrder, ...prev]);
    return newOrder;
  };

  // 4. THE MAGIC AUTOMATED GATEWAY SIMULATOR PIPELINE
  // Triggered when client submits "BAYAR"
  const handleSimulatePaymentTrigger = (invoiceNo: string) => {
    // Update state to paid (Sinyal dana masuk)
    setOrders(prev => prev.map(o => o.invoiceNo === invoiceNo ? { ...o, status: 'paid' } : o));

    // If autoProcess configuration is ON, run pipeline stages automatically
    if (autoProcess) {
      // Stage 1: Paid ➔ Processing/Sending (Est: 2.5 seconds)
      setTimeout(() => {
        setOrders(prev => prev.map(o => {
          if (o.invoiceNo === invoiceNo && o.status === 'paid') {
            return { ...o, status: 'processing' };
          }
          return o;
        }));

        // Stage 2: Processing ➔ Success (Est: 3.5 seconds)
        setTimeout(() => {
          setOrders(prev => prev.map(o => {
            if (o.invoiceNo === invoiceNo && o.status === 'processing') {
              const successOrder = { ...o, status: 'success' as const };
              
              // Generate dynamic token/SN assets
              if (o.category === 'pln') {
                successOrder.tokenCode = generatePlnToken();
              } else {
                successOrder.serialNo = generateSerialNumber(o.provider);
              }
              return successOrder;
            }
            return o;
          }));
        }, 3500);

      }, 2500);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased pb-12" id="app">
      {/* Header Navigation Menu bar */}
      <Navbar 
        currentRole={currentRole} 
        onChangeRole={setCurrentRole} 
      />

      {/* Main Container workspace */}
      <main className="max-w-7xl mx-auto px-4 pt-6">
        
        {/* Dynamic screen display */}
        {currentRole === 'user' ? (
          <div className="space-y-6">
            {/* Informational intro header */}
            <div className="text-left py-2">
              <h1 className="text-xl md:text-3xl font-black text-white tracking-tight font-sans">
                Layanan Top Up Digital Tercepat <span className="text-emerald-400">#KiosKu</span>
              </h1>
              <p className="text-slate-450 text-xs md:text-sm mt-1 mb-2 font-medium max-w-2xl">
                Beli pulsa HP, token PLN listrik, isi ulang saldo GoPay/DANA, atau koin game instan favoritmu dengan checkout QRIS aman seketika.
              </p>
            </div>

            {/* Shopping Wizard layout */}
            <UserPortal
              products={products}
              orders={orders}
              onCreateOrder={handleCreateOrder}
              onSimulatePaymentTrigger={handleSimulatePaymentTrigger}
              qrisMerchant={qrisMerchant}
            />
          </div>
        ) : (
          /* Administration suite screen */
          <AdminPanel
            orders={orders}
            products={products}
            onUpdateProduct={handleUpdateProduct}
            onBulkUpdateProducts={handleBulkUpdateProducts}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onDeleteOrder={handleDeleteOrder}
            onResetDatabase={handleResetDatabase}
            autoProcess={autoProcess}
            onToggleAutoProcess={() => setAutoProcess(!autoProcess)}
            qrisMerchant={qrisMerchant}
            onUpdateQrisMerchant={setQrisMerchant}
          />
        )}

      </main>
    </div>
  );
}
