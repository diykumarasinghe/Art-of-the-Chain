'use client';

import React from 'react';
import { Mail, Phone, Eye } from 'lucide-react';

export interface CustomerProfile {
  name: string;
  email: string;
  phone: string;
  orderCount: number;
  totalSpent: number;
  lastOrderDate: string;
}

interface AdminCustomersTableProps {
  customers: CustomerProfile[];
  onViewCustomerOrders: (email: string, name: string) => void;
}

export default function AdminCustomersTable({
  customers,
  onViewCustomerOrders,
}: AdminCustomersTableProps) {
  return (
    <div className="bg-white border rounded-3xl shadow-sm overflow-hidden" style={{ borderColor: '#F3D7FF' }}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b text-purple-text/50 font-bold uppercase tracking-wider bg-cream/35" style={{ borderColor: '#F3D7FF' }}>
              <th className="p-4 font-semibold">Customer Profile</th>
              <th className="p-4 font-semibold">Contact Email</th>
              <th className="p-4 font-semibold">Phone Contact</th>
              <th className="p-4 font-semibold">Orders Count</th>
              <th className="p-4 font-semibold">Total Spent</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="font-medium text-purple-text">
            {customers.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-6 text-purple-text/45 font-bold uppercase">No customers registered yet.</td>
              </tr>
            ) : (
              customers.map((cust, idx) => (
                <tr key={idx} className="border-b last:border-b-0 hover:bg-cream/10" style={{ borderColor: '#F3D7FF/30' }}>
                  <td className="p-4">
                    <div className="font-bold text-sm">{cust.name}</div>
                    <div className="text-[10px] text-purple-text/45 mt-0.5">Last Active: {new Date(cust.lastOrderDate).toLocaleDateString()}</div>
                  </td>
                  <td className="p-4 flex items-center gap-1.5 py-6">
                    <Mail className="h-3.5 w-3.5 text-purple-primary" />
                    <span>{cust.email}</span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-pink-accent" />
                      <span>{cust.phone}</span>
                    </div>
                  </td>
                  <td className="p-4">{cust.orderCount} order(s)</td>
                  <td className="p-4 font-bold text-purple-primary">LKR {cust.totalSpent.toLocaleString()}</td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => onViewCustomerOrders(cust.email, cust.name)}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-full border border-lilac bg-cream text-purple-text hover:bg-lavender/35 transition-colors cursor-pointer text-[10px] font-bold"
                    >
                      <Eye className="h-3 w-3" />
                      View Orders
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
