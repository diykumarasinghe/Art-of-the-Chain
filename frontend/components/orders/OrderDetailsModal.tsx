import React, { useState, useEffect } from 'react';
import { X, MapPin, Phone, MessageSquare, Heart, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Order, OrderStatus } from '../../types';
import OrderStatusBadge from './OrderStatusBadge';
import { getWhatsAppLink } from '../../utils/whatsapp';

interface OrderDetailsModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onContactWhatsApp: (order: Order) => void;
  isAdmin?: boolean;
  onUpdateOrderDetails?: (id: string, fields: Partial<Order>) => void;
}

export default function OrderDetailsModal({
  order,
  isOpen,
  onClose,
  onContactWhatsApp,
  isAdmin = false,
  onUpdateOrderDetails,
}: OrderDetailsModalProps) {
  const [canMake, setCanMake] = useState<boolean | null>(null);
  const [itemPrice, setItemPrice] = useState('');
  const [deliveryCharge, setDeliveryCharge] = useState('');
  const [estDate, setEstDate] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    if (order) {
      setCanMake(null);
      setItemPrice(order.itemPrice ? order.itemPrice.toString() : '');
      setDeliveryCharge(order.deliveryCharge ? order.deliveryCharge.toString() : '');
      setEstDate(order.estimatedDeliveryDate || '');
      setRejectReason(order.rejectReason || '');
    }
  }, [order]);

  if (!isOpen || !order) return null;

  const handleSendQuote = () => {
    const base = parseFloat(itemPrice);
    const deliv = parseFloat(deliveryCharge);
    if (isNaN(base) || isNaN(deliv) || base < 0 || deliv < 0 || !estDate) {
      alert('Please fill out Item Price, Delivery Charge, and Estimated Date.');
      return;
    }

    const total = base + deliv;
    
    // Call parent handler
    onUpdateOrderDetails?.(order.id, {
      itemPrice: base,
      deliveryCharge: deliv,
      totalAmount: total,
      estimatedDeliveryDate: estDate,
      status: 'QUOTE_SENT',
    });

    // Auto-fill WhatsApp quote message
    const message = `Hi ${order.customerName}! We have reviewed your custom amigurumi request for "${order.dollType || 'Custom Order'}". We are happy to inform you that we can craft this!
Quote details:
- Item Price: LKR ${base.toLocaleString()}
- Delivery Charge: LKR ${deliv.toLocaleString()}
- Total Amount: LKR ${total.toLocaleString()}
- Estimated Delivery: ${new Date(estDate).toLocaleDateString()}
Please head to your customer dashboard to review and confirm the quote!`;

    window.open(getWhatsAppLink(message), '_blank');
    onClose();
  };

  const handleRejectOrder = () => {
    if (!rejectReason.trim()) {
      alert('Please provide a reason for rejecting the order request.');
      return;
    }

    onUpdateOrderDetails?.(order.id, {
      status: 'REJECTED',
      rejectReason,
    });

    // Auto-fill WhatsApp reject message
    const message = `Hi ${order.customerName}, regarding your custom crochet order reference "${order.id.toUpperCase()}". Unfortunately, we are unable to fulfill this custom request.
Reason: ${rejectReason}
Thank you for your interest, and we hope to craft another item for you in the future!`;

    window.open(getWhatsAppLink(message), '_blank');
    onClose();
  };

  const handleSendDispatchWhatsApp = () => {
    const message = `Hi ${order.customerName}! Great news! Your custom amigurumi "${order.dollType || 'Custom Order'}" has been crafted with love and is now dispatched!
- Order Reference: ${order.id.toUpperCase()}
- Track Status: http://localhost:3000/track-order?id=${order.id}
Thank you for choosing Art of the Chain! 🧶`;

    window.open(getWhatsAppLink(message), '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-purple-dark/40 backdrop-blur-md transition-opacity" 
        onClick={onClose}
      />
      
      {/* Modal Card */}
      <div 
        className="relative w-full max-w-2xl bg-cream border border-lilac rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col z-10"
        style={{
          borderColor: '#F3D7FF',
        }}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 bg-white border-b flex justify-between items-center" style={{ borderColor: '#F3D7FF' }}>
          <div>
            <h3 className="font-display text-lg font-bold text-purple-text">
              Order Details: {order.id.toUpperCase()}
            </h3>
            <span className="text-[10px] font-bold text-purple-text/45 uppercase tracking-wide">
              Placed on {new Date(order.createdAt).toLocaleString()}
            </span>
          </div>
          <button 
            onClick={onClose}
            className="h-8 w-8 rounded-full border border-lilac flex items-center justify-center text-purple-text hover:bg-lavender/30 cursor-pointer transition-colors"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* Custom Specifications Display */}
          {order.dollType && (
            <div className="p-4 rounded-2xl bg-[#F5EAF8]/40 border border-lilac space-y-2">
              <h4 className="text-[10px] font-extrabold uppercase text-purple-primary tracking-wider">Custom Amigurumi Request Specs</h4>
              <div className="text-xs font-semibold grid grid-cols-2 gap-2 text-purple-text/85">
                <div><b>Doll Type:</b> {order.dollType}</div>
                <div><b>Size:</b> {order.size || 'Medium'}</div>
                <div><b>Colors:</b> {order.colors || 'To be discussed'}</div>
                <div><b>Accessories:</b> {order.accessories || 'None'}</div>
                {order.specialNotes && (
                  <div className="col-span-2 border-t pt-2 mt-1" style={{ borderColor: '#F3D7FF/40' }}>
                    <b>Special Notes:</b> {order.specialNotes}
                  </div>
                )}
                {order.referenceImages && order.referenceImages.length > 0 && (
                  <div className="col-span-2 pt-1.5 space-y-1">
                    <b>Reference Images ({order.referenceImages.length}):</b>
                    <div className="flex gap-2">
                      {order.referenceImages.map((img, i) => (
                        <span key={i} className="px-2.5 py-1 bg-white border border-lilac text-[10px] rounded-lg font-bold text-purple-text">
                          📎 {img}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Delivery & Contact Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white border space-y-2" style={{ borderColor: '#F3D7FF' }}>
              <h4 className="text-xs font-bold text-purple-text/50 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-purple-primary" /> Delivery Address
              </h4>
              <p className="text-xs text-purple-text leading-relaxed font-semibold">
                {order.shippingAddress}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white border space-y-2" style={{ borderColor: '#F3D7FF' }}>
              <h4 className="text-xs font-bold text-purple-text/50 uppercase tracking-wider flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-purple-primary" /> Contact Details
              </h4>
              <div className="text-xs text-purple-text font-semibold space-y-0.5">
                <div><b>Name:</b> {order.customerName}</div>
                <div><b>Email:</b> {order.customerEmail}</div>
                <div><b>WhatsApp:</b> {order.customerPhone}</div>
              </div>
            </div>
          </div>

          {/* Payment Details */}
          {order.paymentType && (
            <div className="p-4 rounded-2xl bg-white border space-y-2" style={{ borderColor: '#F3D7FF' }}>
              <h4 className="text-xs font-bold text-purple-text/50 uppercase tracking-wider">
                💳 Payment Information
              </h4>
              <div className="text-xs text-purple-text font-semibold space-y-1">
                <div><b>Payment Method:</b> {order.paymentType === 'ONLINE' ? 'Card / Online Payment' : 'Bank Transfer'}</div>
                {order.paymentType === 'BANK_TRANSFER' && (
                  <>
                    <div>
                      <b>Payment Slip:</b>{' '}
                      {order.paymentSlipUrl ? (
                        <span className="text-pink-accent underline font-bold cursor-pointer" onClick={() => alert(`Viewing Payment Slip: ${order.paymentSlipUrl}`)}>
                          {order.paymentSlipUrl} (Click to View)
                        </span>
                      ) : (
                        <span className="text-red-500 font-bold">Not uploaded yet</span>
                      )}
                    </div>
                  </>
                )}
                <div>
                  <b>Verification:</b>{' '}
                  {order.paymentVerified ? (
                    <span className="text-emerald-600 font-bold bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full text-[10px] uppercase">Verified ✓</span>
                  ) : (
                    <span className="text-amber-600 font-bold bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full text-[10px] uppercase">Pending Verification</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Pricing Totals */}
          <div className="p-4 rounded-2xl bg-white border space-y-1.5" style={{ borderColor: '#F3D7FF' }}>
            <div className="flex justify-between text-xs font-semibold text-purple-text/60">
              <span>Item Price:</span>
              <span>LKR {(order.itemPrice || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-xs font-semibold text-purple-text/60">
              <span>Shipping &amp; Delivery:</span>
              <span>LKR {(order.deliveryCharge || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-purple-text border-t pt-2 mt-1" style={{ borderColor: '#F3D7FF' }}>
              <span>Total Amount:</span>
              <span className="text-purple-primary">LKR {order.totalAmount.toLocaleString()}</span>
            </div>
          </div>

          {/* Order Status History Log */}
          <div className="p-4 rounded-2xl bg-white border space-y-3 animate-fadeIn" style={{ borderColor: '#F3D7FF' }}>
            <h4 className="text-xs font-bold text-purple-text/50 uppercase tracking-wider">
              📅 Order Milestones & Dates
            </h4>
            <div className="text-xs text-purple-text font-semibold space-y-2 grid grid-cols-1 sm:grid-cols-2 gap-x-4">
              <div><b>Placed Date:</b> {new Date(order.createdAt).toLocaleString('en-GB')}</div>
              <div><b>Last Updated:</b> {new Date(order.updatedAt || order.createdAt).toLocaleString('en-GB')}</div>
              {order.paymentVerifiedAt && (
                <div><b>Payment Confirmed:</b> {new Date(order.paymentVerifiedAt).toLocaleString('en-GB')}</div>
              )}
              {order.statusHistory && order.statusHistory.length > 0 && (
                <div><b>Latest Status Modified:</b> {new Date(order.statusHistory[order.statusHistory.length - 1].changedAt).toLocaleString('en-GB')}</div>
              )}
            </div>
            
            {order.statusHistory && order.statusHistory.length > 0 && (
              <div className="border-t border-lilac/30 pt-3 mt-2 space-y-2">
                <span className="text-[10px] font-bold text-purple-text/40 uppercase tracking-wider block">Status History Log</span>
                <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                  {order.statusHistory.map((h, idx) => (
                    <div key={idx} className="text-[11px] text-purple-text/80 bg-cream/15 p-2.5 rounded-xl border border-lilac/25">
                      <div className="flex justify-between items-center font-bold">
                        <span className="text-[#9B4DE0]">{h.status.replace(/_/g, ' ')}</span>
                        <span className="text-[9px] text-purple-text/40">{new Date(h.changedAt).toLocaleString('en-GB')}</span>
                      </div>
                      {h.note && <p className="text-[10px] text-purple-text/60 mt-0.5 font-semibold">{h.note}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Admin Decision Console */}
          {isAdmin && order.status === 'PENDING_REVIEW' && (
            <div className="p-4.5 rounded-2xl border border-dashed border-[#F3D7FF] bg-white space-y-4">
              <h4 className="text-[10px] font-extrabold text-purple-primary uppercase tracking-wider">Admin Decision Box</h4>
              
              <div className="flex gap-4">
                <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-purple-text">
                  <input 
                    type="radio" 
                    name="canMake" 
                    checked={canMake === true}
                    onChange={() => setCanMake(true)}
                    className="accent-purple-primary"
                  />
                  <span>Yes, Can Make Order</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-purple-text">
                  <input 
                    type="radio" 
                    name="canMake" 
                    checked={canMake === false}
                    onChange={() => setCanMake(false)}
                    className="accent-purple-primary"
                  />
                  <span>No, Reject Request</span>
                </label>
              </div>

              {canMake === true && (
                <div className="space-y-3 pt-2">
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[9px] font-bold text-purple-text/50 uppercase mb-1">Item Price (LKR)</label>
                      <input 
                        type="number" 
                        placeholder="6500"
                        value={itemPrice}
                        onChange={e => setItemPrice(e.target.value)}
                        className="w-full rounded-lg border border-lilac p-2 text-xs font-bold text-purple-text"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-purple-text/50 uppercase mb-1">Delivery (LKR)</label>
                      <input 
                        type="number" 
                        placeholder="300"
                        value={deliveryCharge}
                        onChange={e => setDeliveryCharge(e.target.value)}
                        className="w-full rounded-lg border border-lilac p-2 text-xs font-bold text-purple-text"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-purple-text/50 uppercase mb-1">Est. Delivery Date</label>
                      <input 
                        type="date"
                        value={estDate}
                        onChange={e => setEstDate(e.target.value)}
                        className="w-full rounded-lg border border-lilac p-2 text-xs font-bold text-purple-text"
                      />
                    </div>
                  </div>
                  <button 
                    onClick={handleSendQuote}
                    className="w-full py-2.5 bg-purple-primary hover:opacity-90 text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Send Quotation to Client
                  </button>
                </div>
              )}

              {canMake === false && (
                <div className="space-y-3 pt-2">
                  <div>
                    <label className="block text-[9px] font-bold text-purple-text/50 uppercase mb-1">Reason for Rejection</label>
                    <textarea 
                      placeholder="e.g. Out of stock on requested custom colors, or tight delivery timeline..."
                      value={rejectReason}
                      onChange={e => setRejectReason(e.target.value)}
                      className="w-full rounded-lg border border-lilac p-2 text-xs font-semibold text-purple-text resize-none"
                      rows={2}
                    />
                  </div>
                  <button 
                    onClick={handleRejectOrder}
                    className="w-full py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Reject Order Request
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Admin Dispatch Quick Button */}
          {isAdmin && order.status === 'DISPATCHED' && (
            <div className="p-4 rounded-2xl border border-dashed border-[#F3D7FF] bg-white flex justify-between items-center text-xs font-bold">
              <span>WhatsApp Tracking Notification Alert</span>
              <button 
                onClick={handleSendDispatchWhatsApp}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl cursor-pointer"
              >
                Send Courier Alert to Client
              </button>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-white border-t flex gap-3 justify-end" style={{ borderColor: '#F3D7FF' }}>
          <button 
            onClick={() => onContactWhatsApp(order)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border text-xs font-bold text-[#25D366] bg-[#25D366]/5 border-[#25D366]/20 cursor-pointer hover:bg-[#25D366]/10 transition-colors"
          >
            <MessageSquare className="h-4 w-4" />
            Contact WhatsApp
          </button>
          <button 
            onClick={onClose}
            className="px-5 py-2.5 bg-purple-primary text-white rounded-full text-xs font-bold cursor-pointer hover:opacity-90 transition-all"
          >
            Close details
          </button>
        </div>

      </div>
    </div>
  );
}
