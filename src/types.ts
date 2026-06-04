/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ServiceCategory = 'pulsa' | 'pln' | 'wallet' | 'game';

export interface Product {
  id: string;
  name: string; // e.g. "Telkomsel 10.000", "Token PLN 50.000"
  provider: string; // e.g. "Telkomsel", "PLN", "DANA", "Mobile Legends"
  cost: number; // Cost price for Admin
  price: number; // Selling price for User
  category: ServiceCategory;
  isActive: boolean;
}

export type PaymentMethodId = 'qris' | 'bca' | 'mandiri' | 'dana';

export interface PaymentMethod {
  id: PaymentMethodId;
  name: string;
  image: string; // Brief visual or emoji
  accountNo?: string;
  accountName?: string;
  instructions: string;
}

export type OrderStatus = 'pending' | 'paid' | 'processing' | 'success' | 'failed';

export interface Order {
  id: string;
  invoiceNo: string;
  category: ServiceCategory;
  provider: string;
  productName: string;
  targetNo: string; // HP number, Account ID, Meter No, or Game User ID
  targetServer?: string; // Optional (e.g. Server ID for Mobile Legends)
  price: number;
  cost: number;
  profit: number;
  paymentMethod: PaymentMethodId;
  status: OrderStatus;
  timestamp: string; // ISO String
  referenceNo: string; // Gateway transaction reference ID
  tokenCode?: string; // Generated on Success for PLN Token
  serialNo?: string; // Generated on Success for Pulsa/Wallet/Game vouchers as proof
}

export interface AdminStats {
  totalSales: number;
  totalCost: number;
  totalProfit: number;
  totalOrders: number;
  successCount: number;
  pendingCount: number;
  failedCount: number;
}
