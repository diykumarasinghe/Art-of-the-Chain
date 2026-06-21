import { Product, Category, Order } from '../types';
import { SAMPLE_PRODUCTS } from '../data/sampleProducts';
import { CATEGORIES } from '../constants/categories';

// Helper to check client side
const isClient = typeof window !== 'undefined';

const getHeaders = () => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (isClient) {
    const token = localStorage.getItem('aotc_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
};

// Map backend Order document structure to frontend Order model
const mapBackendToFrontendOrder = (o: any): Order => {
  const custom = o.customOrder || {};
  const delivery = o.delivery || {};
  const pricing = o.pricing || {};
  const payment = o.payment || {};
  const user = typeof o.userId === 'object' && o.userId !== null ? o.userId : {};
  const userIdVal = typeof o.userId === 'string' ? o.userId : (user._id || user.id);

  const mappedItems = [
    {
      productId: 'custom-doll',
      name: `Handmade Crochet Doll - ${custom.dollType || 'Request'}`,
      price: pricing.itemPrice || 0,
      quantity: 1,
      imageUrl: custom.referenceImages?.[0] || '/logo/logo.jpeg',
      customizationNotes: custom.specialRequests || '',
    }
  ];

  const requestTitle = custom.dollType ? `Handmade Crochet Doll - ${custom.dollType}` : 'Custom Crochet Request';

  return {
    id: o.orderId || o._id,
    _id: o._id,
    orderId: o.orderId,
    userId: userIdVal,
    customer: userIdVal,
    customerName: user.name || 'Customer',
    customerEmail: user.email || '',
    customerPhone: user.phone || custom.whatsappNumber || '',
    shippingAddress: delivery.address || '',
    lineItems: mappedItems,
    items: mappedItems,
    customRequestTitle: requestTitle,
    itemTitle: requestTitle,
    title: requestTitle,
    total: pricing.totalPrice || 0,
    quoteAmount: pricing.totalPrice || 0,
    totalAmount: pricing.totalPrice || 0,
    status: o.status,
    paymentStatus: payment.status || 'PENDING',
    payment: {
      status: payment.status || 'PENDING',
      paymentStatus: payment.paymentStatus || payment.status || 'PENDING',
      paymentType: payment.paymentType,
      paymentSlipUrl: payment.paymentSlipUrl,
      paymentVerifiedAt: payment.paymentVerifiedAt,
      paymentReceiptNumber: payment.paymentReceiptNumber,
    },
    paymentType: payment.paymentType || (payment.stripeSessionId ? 'ONLINE' : undefined),
    paymentSlipUrl: payment.paymentSlipUrl,
    paymentVerified: payment.status === 'PAID',
    paymentVerifiedAt: payment.paymentVerifiedAt,
    paymentReceiptNumber: payment.paymentReceiptNumber,
    dollType: custom.dollType,
    colors: custom.color,
    accessories: custom.accessories,
    size: custom.size,
    specialNotes: custom.specialRequests,
    referenceImages: custom.referenceImages,
    requestedDate: custom.preferredDeliveryDate,
    district: delivery.district,
    whatsappNumber: custom.whatsappNumber,
    rejectReason: o.rejectReason,
    estimatedDeliveryDate: o.quoteExpiresAt ? new Date(o.quoteExpiresAt).toISOString() : undefined,
    deliveryCharge: pricing.deliveryCharge,
    itemPrice: pricing.itemPrice,
    assignedTo: o.assignedTo,
    progress: o.progress,
    estimatedCompletionDate: o.estimatedCompletionDate,
    statusHistory: o.statusHistory?.map((h: any) => ({
      status: h.status,
      changedAt: h.changedAt,
      changedBy: h.changedBy,
      note: h.note,
    })) || [],
    createdAt: o.createdAt || new Date().toISOString(),
    updatedAt: o.updatedAt || o.createdAt || new Date().toISOString(),
    whatsappMessageSent: true,
  };
};

let tempOrderBuffer: {
  createInput: any;
  tempId: string;
} | null = null;

// Local storage persistence helper functions
const categoryMapping: Record<string, string> = {
  'graduation-dolls': 'crochet-dolls',
  'custom-dolls': 'custom-orders',
  'profession-dolls': 'crochet-dolls',
  'crochet-flowers': 'bouquets',
  'key-tags': 'keychains',
  'frames-decor': 'home-decor',
  'gift-sets': 'gift-boxes'
};

const loadPersistedProducts = (): Product[] => {
  if (!isClient) return SAMPLE_PRODUCTS;
  const cached = localStorage.getItem('aotc_products');
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (e) {
      console.error('Failed to parse cached products', e);
    }
  }

  // Initialize and apply category mapping + statuses
  const mapped = SAMPLE_PRODUCTS.map((p, idx) => {
    let newCategory = p.category;
    if (categoryMapping[p.category]) {
      newCategory = categoryMapping[p.category];
    }

    let status: Product['status'] = 'ACTIVE';
    if (p.stock === 0) {
      status = 'OUT_OF_STOCK';
    } else if (newCategory === 'custom-orders') {
      status = 'CUSTOM_ONLY';
    } else if (idx % 12 === 0) {
      status = 'HIDDEN';
    }

    const isBestSeller = p.isBestSeller;
    const isNewArrival = idx % 5 === 0;
    const day = String((idx % 28) + 1).padStart(2, '0');
    const createdAt = `2026-06-${day}`;

    return {
      ...p,
      category: newCategory,
      status: p.status || status,
      isBestSeller: p.isBestSeller !== undefined ? p.isBestSeller : isBestSeller,
      isNewArrival: p.isNewArrival !== undefined ? p.isNewArrival : isNewArrival,
      createdAt: p.createdAt || createdAt
    };
  });

  localStorage.setItem('aotc_products', JSON.stringify(mapped));
  return mapped;
};

const savePersistedProducts = (products: Product[]) => {
  if (isClient) {
    localStorage.setItem('aotc_products', JSON.stringify(products));
  }
};

export const api = {
  // Static Catalog API Operations
  getProducts: async (): Promise<Product[]> => {
    return loadPersistedProducts();
  },

  getProductById: async (id: string): Promise<Product | undefined> => {
    const products = await api.getProducts();
    return products.find((p) => p.id === id);
  },

  getProductsByCategory: async (categorySlug: string): Promise<Product[]> => {
    const products = await api.getProducts();
    const targetSlug = categoryMapping[categorySlug] || categorySlug;
    return products.filter((p) => p.category === targetSlug);
  },

  getCategories: async (): Promise<Category[]> => {
    return [...CATEGORIES];
  },

  getBestSellers: async (): Promise<Product[]> => {
    const products = await api.getProducts();
    return products.filter((p) => p.isBestSeller);
  },

  // Admin Catalog Helpers (mock for compatibility)
  addProduct: async (product: Omit<Product, 'id' | 'rating'>): Promise<Product> => {
    const products = await api.getProducts();
    const newProduct: Product = {
      ...product,
      id: `p-${Date.now()}`,
      rating: 5.0,
      createdAt: new Date().toISOString().slice(0, 10),
      status: product.status || 'ACTIVE',
      isNewArrival: product.isNewArrival !== undefined ? product.isNewArrival : true,
      isBestSeller: product.isBestSeller !== undefined ? product.isBestSeller : false,
    };
    const updated = [...products, newProduct];
    savePersistedProducts(updated);
    return newProduct;
  },

  updateProduct: async (id: string, updatedFields: Partial<Product>): Promise<Product> => {
    const products = await api.getProducts();
    let updatedProduct: Product | undefined;
    const updated = products.map(p => {
      if (p.id === id) {
        updatedProduct = { ...p, ...updatedFields };
        return updatedProduct;
      }
      return p;
    });
    if (!updatedProduct) {
      throw new Error('Product not found');
    }
    savePersistedProducts(updated);
    return updatedProduct;
  },

  deleteProduct: async (id: string): Promise<boolean> => {
    const products = await api.getProducts();
    const updated = products.filter(p => p.id !== id);
    savePersistedProducts(updated);
    return true;
  },

  // Authentication API Operations
  login: async (payload: any): Promise<any> => {
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Login failed');
    }

    const data = await response.json();
    if (data.success && data.token) {
      localStorage.setItem('aotc_token', data.token);
      const userMapped = {
        id: data.user._id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role === 'ADMIN' ? 'admin' : 'customer',
      };
      localStorage.setItem('aotc_user', JSON.stringify(userMapped));
      return { success: true, user: userMapped };
    }
    throw new Error('Invalid login response');
  },

  register: async (payload: any): Promise<any> => {
    const response = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Registration failed');
    }

    const data = await response.json();
    if (data.success && data.token) {
      localStorage.setItem('aotc_token', data.token);
      const userMapped = {
        id: data.user._id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role === 'ADMIN' ? 'admin' : 'customer',
      };
      localStorage.setItem('aotc_user', JSON.stringify(userMapped));
      return { success: true, user: userMapped };
    }
    throw new Error('Invalid registration response');
  },

  // Orders API Operations connected to MongoDB
  getOrders: async (): Promise<Order[]> => {
    let role = 'customer';
    if (isClient) {
      const savedUser = localStorage.getItem('aotc_user');
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          role = parsed.role;
        } catch (e) {}
      }
    }

    const url = role === 'admin' 
      ? 'http://localhost:5000/api/admin/orders'
      : 'http://localhost:5000/api/orders/my';

    const response = await fetch(url, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to fetch orders');
    }

    const data = await response.json();
    const rawOrders = data.orders || [];
    return rawOrders.map(mapBackendToFrontendOrder);
  },

  getCustomerOrders: async (): Promise<Order[]> => {
    const response = await fetch('http://localhost:5000/api/orders/my', {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Failed to fetch customer orders' }));
      throw new Error(err.message || 'Failed to fetch customer orders');
    }

    const data = await response.json();
    const rawOrders = data.orders || [];
    return rawOrders.map(mapBackendToFrontendOrder);
  },

  createOrder: async (orderInput: any): Promise<any> => {
    // Generate temporary ID to buffer with detailedSpecs update
    const tempId = `temp-${Date.now()}`;
    tempOrderBuffer = {
      createInput: orderInput,
      tempId,
    };
    return {
      id: tempId,
      customerName: orderInput.customerName,
      customerEmail: orderInput.customerEmail,
      customerPhone: orderInput.customerPhone,
      shippingAddress: orderInput.shippingAddress,
      items: orderInput.items,
      totalAmount: 0,
      status: 'PENDING_REVIEW',
      createdAt: new Date().toISOString(),
      whatsappMessageSent: false,
    };
  },

  updateOrderStatus: async (
    id: string,
    status: Order['status'],
    trackingFields?: { progress?: number; assignedTo?: string; estimatedCompletionDate?: string | null }
  ): Promise<Order> => {
    const response = await fetch(`http://localhost:5000/api/orders/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status, ...trackingFields }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to update order status');
    }

    const data = await response.json();
    return mapBackendToFrontendOrder(data.order);
  },

  updateOrderDetails: async (id: string, updatedFields: any): Promise<Order> => {
    // Buffer flow for new orders creation
    if (tempOrderBuffer && id === tempOrderBuffer.tempId) {
      const createInput = tempOrderBuffer.createInput;
      tempOrderBuffer = null;

      const rawAddress = createInput.shippingAddress || '';
      const district = updatedFields.district || 'Colombo';
      let address = rawAddress;
      if (rawAddress.endsWith(`, ${district}`)) {
        address = rawAddress.slice(0, rawAddress.length - `, ${district}`.length);
      }

      const payload = {
        dollType: updatedFields.dollType,
        color: updatedFields.colors || 'Mixed',
        accessories: updatedFields.accessories || 'None',
        size: updatedFields.size || 'Medium (~15-20cm)',
        specialRequests: updatedFields.specialNotes || '',
        preferredDeliveryDate: updatedFields.requestedDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        deliveryAddress: address,
        district: district,
        whatsappNumber: updatedFields.whatsappNumber || createInput.customerPhone,
        referenceImages: updatedFields.referenceImages || [],
      };

      const response = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Failed to create order on backend');
      }

      const data = await response.json();
      return mapBackendToFrontendOrder(data.order);
    }

    // Direct REST endpoints mapping
    const orderId = id;
    let url = `http://localhost:5000/api/orders/${orderId}/status`;
    let method = 'PATCH';
    let bodyPayload: any = { status: updatedFields.status };

    if (updatedFields.paymentType === 'BANK_TRANSFER') {
      url = `http://localhost:5000/api/orders/${orderId}/bank-transfer`;
      method = 'PATCH';
      bodyPayload = {
        paymentSlipUrl: updatedFields.paymentSlipUrl,
      };
    } else if (updatedFields.status === 'QUOTE_SENT') {
      url = `http://localhost:5000/api/admin/orders/${orderId}/quote`;
      method = 'POST';
      bodyPayload = {
        itemPrice: updatedFields.itemPrice,
        deliveryCharge: updatedFields.deliveryCharge,
      };
    } else if (updatedFields.status === 'REJECTED') {
      url = `http://localhost:5000/api/admin/orders/${orderId}/reject`;
      method = 'POST';
      bodyPayload = {
        reason: updatedFields.rejectReason || 'Custom constraints rejection',
      };
    } else if (updatedFields.status === 'DISPATCHED') {
      url = `http://localhost:5000/api/admin/orders/${orderId}/dispatch`;
      method = 'POST';
      bodyPayload = {
        courierName: updatedFields.courierName || 'Local Courier Service',
        trackingNumber: updatedFields.trackingNumber || '',
      };
    } else if (updatedFields.adminNotes !== undefined) {
      url = `http://localhost:5000/api/admin/orders/${orderId}/notes`;
      method = 'POST';
      bodyPayload = {
        notes: updatedFields.adminNotes,
      };
    }

    const response = await fetch(url, {
      method: method,
      headers: getHeaders(),
      body: JSON.stringify(bodyPayload),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to update order details');
    }

    const data = await response.json();
    return mapBackendToFrontendOrder(data.order);
  },

  // Payment Operations
  payOrder: async (orderId: string): Promise<any> => {
    const response = await fetch(`http://localhost:5000/api/orders/${orderId}/pay`, {
      method: 'POST',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to create Stripe payment session');
    }

    return await response.json();
  },

  verifyPayment: async (orderId: string): Promise<Order> => {
    const response = await fetch(`http://localhost:5000/api/orders/${orderId}/verify-payment`, {
      method: 'POST',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to verify payment status');
    }

    const data = await response.json();
    return mapBackendToFrontendOrder(data.order);
  },

  downloadPaymentConfirmation: async (orderId: string): Promise<void> => {
    const response = await fetch(`http://localhost:5000/api/orders/${orderId}/payment-confirmation/download`, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Failed to download receipt' }));
      throw new Error(err.message || 'Failed to download receipt');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Art-of-the-Chain-Payment-Receipt-${orderId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
    window.URL.revokeObjectURL(url);
  },

  getAdminMonthlyIncome: async (month: number, year: number): Promise<any> => {
    const response = await fetch(`http://localhost:5000/api/admin/reports/monthly-income?month=${month}&year=${year}`, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Failed to fetch monthly income' }));
      throw new Error(err.message || 'Failed to fetch monthly income');
    }

    return await response.json();
  },

  downloadAdminOrdersPdf: async (month?: number, year?: number): Promise<void> => {
    let url = 'http://localhost:5000/api/admin/orders/report/pdf';
    const params = new URLSearchParams();
    if (month !== undefined) params.append('month', String(month));
    if (year !== undefined) params.append('year', String(year));
    const queryStr = params.toString();
    if (queryStr) {
      url += `?${queryStr}`;
    }

    const response = await fetch(url, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Failed to download orders PDF' }));
      throw new Error(err.message || 'Failed to download orders PDF');
    }

    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.setAttribute('download', 'Art-of-the-Chain-Orders-Report.pdf');
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  },

  getNotifications: async (): Promise<any> => {
    const response = await fetch('http://localhost:5000/api/notifications', {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Failed to fetch notifications' }));
      throw new Error(err.message || 'Failed to fetch notifications');
    }

    return await response.json();
  },

  markNotificationAsRead: async (id: string): Promise<any> => {
    const response = await fetch(`http://localhost:5000/api/notifications/${id}/read`, {
      method: 'PATCH',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Failed to mark notification as read' }));
      throw new Error(err.message || 'Failed to mark notification as read');
    }

    return await response.json();
  },

  markAllNotificationsAsRead: async (): Promise<any> => {
    const response = await fetch('http://localhost:5000/api/notifications/read-all', {
      method: 'PATCH',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Failed to mark all notifications as read' }));
      throw new Error(err.message || 'Failed to mark all notifications as read');
    }

    return await response.json();
  },
};
