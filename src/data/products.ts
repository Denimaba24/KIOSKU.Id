/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, ServiceCategory } from '../types';

export const PROVIDERS_BY_CATEGORY: Record<ServiceCategory, { name: string; logo: string }[]> = {
  pulsa: [
    { name: 'Telkomsel', logo: '🔴' },
    { name: 'Indosat Ooredoo', logo: '🟡' },
    { name: 'XL Axiata', logo: '🔵' },
    { name: 'Tri Indonesia', logo: '🟣' },
    { name: 'Smartfren', logo: '🔴' },
    { name: 'Axis', logo: '🟪' }
  ],
  pln: [
    { name: 'PLN Prabayar', logo: '⚡' }
  ],
  wallet: [
    { name: 'DANA', logo: '🔷' },
    { name: 'GoPay', logo: '🟢' },
    { name: 'OVO', logo: '🟣' },
    { name: 'LinkAja', logo: '🔴' },
    { name: 'ShopeePay', logo: '🟠' }
  ],
  game: [
    { name: 'Mobile Legends', logo: '⚔️' },
    { name: 'Free Fire', logo: '🔥' },
    { name: 'PUBG Mobile', logo: '🪂' },
    { name: 'Genshin Impact', logo: '✨' },
    { name: 'Valorant', logo: '🎯' }
  ]
};

export const INITIAL_PRODUCTS: Product[] = [
  // PULSA TELKOMSEL
  { id: 'p-t-5', name: 'Pulsa Telkomsel 5.000', provider: 'Telkomsel', cost: 5120, price: 5500, category: 'pulsa', isActive: true },
  { id: 'p-t-10', name: 'Pulsa Telkomsel 10.000', provider: 'Telkomsel', cost: 10090, price: 11000, category: 'pulsa', isActive: true },
  { id: 'p-t-20', name: 'Pulsa Telkomsel 20.000', provider: 'Telkomsel', cost: 19850, price: 20500, category: 'pulsa', isActive: true },
  { id: 'p-t-50', name: 'Pulsa Telkomsel 50.000', provider: 'Telkomsel', cost: 49100, price: 50500, category: 'pulsa', isActive: true },
  { id: 'p-t-100', name: 'Pulsa Telkomsel 100.000', provider: 'Telkomsel', cost: 97350, price: 98500, category: 'pulsa', isActive: true },

  // PULSA INDOSAT
  { id: 'p-i-5', name: 'Pulsa Indosat 5.000', provider: 'Indosat Ooredoo', cost: 5150, price: 5500, category: 'pulsa', isActive: true },
  { id: 'p-i-10', name: 'Pulsa Indosat 10.000', provider: 'Indosat Ooredoo', cost: 10120, price: 11000, category: 'pulsa', isActive: true },
  { id: 'p-i-25', name: 'Pulsa Indosat 25.000', provider: 'Indosat Ooredoo', cost: 24500, price: 25500, category: 'pulsa', isActive: true },
  { id: 'p-i-50', name: 'Pulsa Indosat 50.000', provider: 'Indosat Ooredoo', cost: 48750, price: 50000, category: 'pulsa', isActive: true },
  { id: 'p-i-100', name: 'Pulsa Indosat 100.000', provider: 'Indosat Ooredoo', cost: 96800, price: 98000, category: 'pulsa', isActive: true },

  // PULSA XL
  { id: 'p-x-5', name: 'Pulsa XL Axiata 5.000', provider: 'XL Axiata', cost: 5200, price: 5500, category: 'pulsa', isActive: true },
  { id: 'p-x-10', name: 'Pulsa XL Axiata 10.000', provider: 'XL Axiata', cost: 10180, price: 11000, category: 'pulsa', isActive: true },
  { id: 'p-x-25', name: 'Pulsa XL Axiata 25.000', provider: 'XL Axiata', cost: 24600, price: 25500, category: 'pulsa', isActive: true },
  { id: 'p-x-50', name: 'Pulsa XL Axiata 50.000', provider: 'XL Axiata', cost: 48900, price: 50000, category: 'pulsa', isActive: true },
  { id: 'p-x-100', name: 'Pulsa XL Axiata 100.000', provider: 'XL Axiata', cost: 97100, price: 98500, category: 'pulsa', isActive: true },

  // TOKEN PLN PRABAYAR
  { id: 'pln-20', name: 'Token PLN 20.000 (Daya)', provider: 'PLN Prabayar', cost: 20000, price: 21500, category: 'pln', isActive: true },
  { id: 'pln-50', name: 'Token PLN 50.000 (Daya)', provider: 'PLN Prabayar', cost: 50000, price: 51500, category: 'pln', isActive: true },
  { id: 'pln-100', name: 'Token PLN 100.000 (Daya)', provider: 'PLN Prabayar', cost: 100000, price: 101500, category: 'pln', isActive: true },
  { id: 'pln-200', name: 'Token PLN 200.000 (Daya)', provider: 'PLN Prabayar', cost: 200000, price: 201500, category: 'pln', isActive: true },
  { id: 'pln-500', name: 'Token PLN 500.000 (Daya)', provider: 'PLN Prabayar', cost: 500000, price: 501500, category: 'pln', isActive: true },

  // WALLET DANA
  { id: 'w-d-10', name: 'Top Up DANA Rp 10.000', provider: 'DANA', cost: 10100, price: 11500, category: 'wallet', isActive: true },
  { id: 'w-d-20', name: 'Top Up DANA Rp 20.000', provider: 'DANA', cost: 20100, price: 21500, category: 'wallet', isActive: true },
  { id: 'w-d-50', name: 'Top Up DANA Rp 50.000', provider: 'DANA', cost: 50100, price: 51500, category: 'wallet', isActive: true },
  { id: 'w-d-100', name: 'Top Up DANA Rp 100.000', provider: 'DANA', cost: 100100, price: 101500, category: 'wallet', isActive: true },
  { id: 'w-d-200', name: 'Top Up DANA Rp 200.000', provider: 'DANA', cost: 200100, price: 201500, category: 'wallet', isActive: true },

  // WALLET GOPAY
  { id: 'w-g-10', name: 'GoPay Rp 10.000', provider: 'GoPay', cost: 10150, price: 11500, category: 'wallet', isActive: true },
  { id: 'w-g-25', name: 'GoPay Rp 25.000', provider: 'GoPay', cost: 25150, price: 26500, category: 'wallet', isActive: true },
  { id: 'w-g-50', name: 'GoPay Rp 50.000', provider: 'GoPay', cost: 50150, price: 51500, category: 'wallet', isActive: true },
  { id: 'w-g-100', name: 'GoPay Rp 100.000', provider: 'GoPay', cost: 100150, price: 101500, category: 'wallet', isActive: true },

  // WALLET OVO
  { id: 'w-o-20', name: 'OVO Rp 20.000', provider: 'OVO', cost: 20200, price: 21800, category: 'wallet', isActive: true },
  { id: 'w-o-50', name: 'OVO Rp 50.000', provider: 'OVO', cost: 50200, price: 51800, category: 'wallet', isActive: true },
  { id: 'w-o-100', name: 'OVO Rp 100.000', provider: 'OVO', cost: 100200, price: 101800, category: 'wallet', isActive: true },

  // MOBILE LEGENDS
  { id: 'g-ml-86', name: '86 Diamonds', provider: 'Mobile Legends', cost: 18500, price: 21000, category: 'game', isActive: true },
  { id: 'g-ml-172', name: '172 Diamonds', provider: 'Mobile Legends', cost: 36800, price: 41000, category: 'game', isActive: true },
  { id: 'g-ml-257', name: '257 Diamonds', provider: 'Mobile Legends', cost: 55000, price: 61500, category: 'game', isActive: true },
  { id: 'g-ml-706', name: '706 Diamonds', provider: 'Mobile Legends', cost: 147000, price: 159000, category: 'game', isActive: true },
  { id: 'g-ml-wpass', name: 'Weekly Diamond Pass', provider: 'Mobile Legends', cost: 26000, price: 29500, category: 'game', isActive: true },

  // FREE FIRE
  { id: 'g-ff-50', name: '50 Diamonds', provider: 'Free Fire', cost: 6500, price: 8000, category: 'game', isActive: true },
  { id: 'g-ff-140', name: '140 Diamonds', provider: 'Free Fire', cost: 18000, price: 20500, category: 'game', isActive: true },
  { id: 'g-ff-355', name: '355 Diamonds', provider: 'Free Fire', cost: 44500, price: 49000, category: 'game', isActive: true },
  { id: 'g-ff-720', name: '720 Diamonds', provider: 'Free Fire', cost: 88900, price: 97000, category: 'game', isActive: true },

  // PUBG MOBILE
  { id: 'g-pubg-60', name: '60 UC', provider: 'PUBG Mobile', cost: 12800, price: 15000, category: 'game', isActive: true },
  { id: 'g-pubg-325', name: '325 UC', provider: 'PUBG Mobile', cost: 64000, price: 71000, category: 'game', isActive: true },
  { id: 'g-pubg-660', name: '660 UC', provider: 'PUBG Mobile', cost: 127000, price: 139000, category: 'game', isActive: true }
];
