import { CartItem } from '../types';

// The default WhatsApp number for the business. Users can update this.
export const BUSINESS_WHATSAPP_NUMBER = '94767270603'; // Format: country code + phone without + or spaces

export const formatWhatsAppOrderMessage = (params: {
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  items: CartItem[];
  totalAmount: number;
  orderId?: string;
}): string => {
  const { customerName, customerPhone, shippingAddress, items, totalAmount, orderId } = params;

  let message = `🌟 *NEW ORDER - ART OF THE CHAIN* 🌟\n`;
  message += `-----------------------------------\n`;
  if (orderId) {
    message += `*Order ID:* #${orderId}\n\n`;
  }
  
  message += `*👤 Customer Details:*\n`;
  message += `• *Name:* ${customerName}\n`;
  message += `• *Phone:* ${customerPhone}\n`;
  message += `• *Shipping Address:* ${shippingAddress}\n\n`;

  message += `*🧶 Ordered Crochet Items:*\n`;
  
  items.forEach((item, index) => {
    message += `${index + 1}. *${item.product.name}* x ${item.quantity}\n`;
    message += `   • Price: $${item.product.price.toFixed(2)} each\n`;
    if (item.customizationNotes) {
      message += `   • _Custom details:_ "${item.customizationNotes}"\n`;
    }
  });

  message += `\n-----------------------------------\n`;
  message += `*💰 Total Amount:* $${totalAmount.toFixed(2)}\n\n`;
  message += `Thank you! I am ready to complete my checkout. Please confirm my custom crochet order details. ✨`;

  return message;
};

export const getWhatsAppLink = (message: string, phoneNumber: string = BUSINESS_WHATSAPP_NUMBER): string => {
  const encodedText = encodeURIComponent(message);
  return `https://wa.me/${phoneNumber}?text=${encodedText}`;
};

export const formatWhatsAppCustomCommissionMessage = (params: {
  customerName: string;
  category: string;
  customDescription: string;
}): string => {
  let message = `🧶 *CUSTOM CROCHET REQUEST - ART OF THE CHAIN* 🧶\n`;
  message += `-----------------------------------\n\n`;
  message += `*👤 Name:* ${params.customerName}\n`;
  message += `*📂 Type of doll/decor:* ${params.category}\n\n`;
  message += `*📝 Request details:*\n${params.customDescription}\n\n`;
  message += `I would like to get a quote and share my design references/photos for this custom crochet piece! 😊`;

  return message;
};
