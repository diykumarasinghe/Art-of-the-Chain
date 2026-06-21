import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Order } from '../models/Order.js';

export const seedDevUsers = async (): Promise<void> => {
  try {
    // 1. Check if admin exists
    const adminExists = await User.findOne({ email: 'admin@artofthechain.com' });
    if (!adminExists) {
      await User.create({
        name: 'Owner (Admin)',
        email: 'admin@artofthechain.com',
        password: 'password123',
        phone: '0770000000',
        whatsappNumber: 'whatsapp:+94770000000',
        role: 'ADMIN'
      });
      console.log('[seeder]: Admin user seeded successfully.');
    }

    // 2. Check if jane customer exists
    const janeExists = await User.findOne({ email: 'jane@example.com' });
    if (!janeExists) {
      await User.create({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'password123',
        phone: '0767270603',
        whatsappNumber: 'whatsapp:+94767270603',
        role: 'USER'
      });
      console.log('[seeder]: Demo customer user Jane Doe seeded successfully.');
    }
  } catch (err) {
    console.error('[seeder]: Failed to seed dev users:', err);
  }
};

export const seedDevOrders = async (): Promise<void> => {
  try {
    // Only run when NODE_ENV is development and SEED_DEMO_ORDERS is true
    if (process.env.NODE_ENV !== 'development' || process.env.SEED_DEMO_ORDERS !== 'true') {
      console.log('[seeder]: Skipping demo orders seeding (conditions not met).');
      return;
    }

    console.log('[seeder]: Seeding development orders...');

    // Define customers details to seed/find
    const customersData = [
      { email: 'nimal@example.com', name: 'Nimal Perera', phone: '0771234567', whatsappNumber: 'whatsapp:+94771234567' },
      { email: 'samanthi@example.com', name: 'Samanthi Silva', phone: '0772345678', whatsappNumber: 'whatsapp:+94772345678' },
      { email: 'kasun@example.com', name: 'Kasun Fernando', phone: '0773456789', whatsappNumber: 'whatsapp:+94773456789' },
      { email: 'tharushi@example.com', name: 'Tharushi Jayasuriya', phone: '0774567890', whatsappNumber: 'whatsapp:+94774567890' },
      { email: 'dilshan@example.com', name: 'Dilshan Madushanka', phone: '0775678901', whatsappNumber: 'whatsapp:+94775678901' }
    ];

    const customerMap: { [email: string]: any } = {};

    for (const customer of customersData) {
      let user = await User.findOne({ email: customer.email });
      if (!user) {
        user = await User.create({
          name: customer.name,
          email: customer.email,
          password: 'password123',
          phone: customer.phone,
          whatsappNumber: customer.whatsappNumber,
          role: 'USER'
        });
        console.log(`[seeder]: Seeded customer user ${customer.name}`);
      }
      customerMap[customer.email] = user;
    }

    // Now seed the orders if they don't already exist
    const ordersData = [
      {
        orderId: 'ATC-20260621-80N1',
        email: 'nimal@example.com',
        status: 'PROCESSING',
        progress: 60,
        assignedTo: 'Tharushi J. / Crochet Artist',
        estimatedCompletionDate: new Date('2026-06-25'),
        customOrder: {
          dollType: 'Crochet Doll - Custom Girl',
          color: 'Pastel Purple & White',
          accessories: 'Mini Hat and Handbag',
          size: 'Medium (8 inches)',
          referenceImages: [],
          specialRequests: 'Include small purple ribbon on hair',
          preferredDeliveryDate: new Date('2026-06-27'),
          whatsappNumber: '0771234567'
        },
        delivery: {
          address: '45/2 Galle Road, Bambalapitiya',
          district: 'Colombo'
        },
        pricing: {
          itemPrice: 4200,
          deliveryCharge: 350,
          totalPrice: 4550
        },
        payment: {
          status: 'PAID',
          paymentStatus: 'PAID',
          paymentType: 'ONLINE',
          paymentVerifiedAt: new Date()
        }
      },
      {
        orderId: 'ATC-20260620-79M2',
        email: 'samanthi@example.com',
        status: 'QUALITY_CHECK',
        progress: 90,
        assignedTo: 'Kasun F. / Quality Inspector',
        estimatedCompletionDate: new Date('2026-06-21'),
        customOrder: {
          dollType: 'Crochet Doll - Custom Baby Boy',
          color: 'Soft Pink & Light Blue',
          accessories: 'Baby Booties & Pacifier',
          size: 'Small (6 inches)',
          referenceImages: [],
          specialRequests: 'Soft cotton yarn only',
          preferredDeliveryDate: new Date('2026-06-23'),
          whatsappNumber: '0772345678'
        },
        delivery: {
          address: '12 Main Street, Negombo',
          district: 'Gampaha'
        },
        pricing: {
          itemPrice: 3800,
          deliveryCharge: 400,
          totalPrice: 4200
        },
        payment: {
          status: 'PAID',
          paymentStatus: 'PAID',
          paymentType: 'BANK_TRANSFER',
          paymentVerifiedAt: new Date()
        }
      },
      {
        orderId: 'ATC-20260619-78K3',
        email: 'kasun@example.com',
        status: 'READY_FOR_PICKUP',
        progress: 100,
        assignedTo: 'Dilshan M. / Packing Team',
        estimatedCompletionDate: new Date('2026-06-20'),
        customOrder: {
          dollType: 'Crochet Bag - Lavender Tote',
          color: 'Lavender',
          accessories: 'Pearl Button and Shoulder Strap',
          size: 'Large (12x10 inches)',
          referenceImages: [],
          specialRequests: 'Durable inner lining',
          preferredDeliveryDate: new Date('2026-06-22'),
          whatsappNumber: '0773456789'
        },
        delivery: {
          address: '88 Kandy Road, Peradeniya',
          district: 'Kandy'
        },
        pricing: {
          itemPrice: 5500,
          deliveryCharge: 450,
          totalPrice: 5950
        },
        payment: {
          status: 'PAID',
          paymentStatus: 'PAID',
          paymentType: 'ONLINE',
          paymentVerifiedAt: new Date()
        }
      },
      {
        orderId: 'ATC-20260618-77J4',
        email: 'tharushi@example.com',
        status: 'PENDING_REVIEW',
        progress: 0,
        assignedTo: 'Unassigned',
        estimatedCompletionDate: undefined,
        customOrder: {
          dollType: 'Crochet Bouquet - Rose & Lavender Mix',
          color: 'Red Roses, Purple Lavender',
          accessories: 'Pink Wrapping & Silk Ribbon',
          size: 'Medium Bouquet',
          referenceImages: [],
          specialRequests: 'Add a small handmade greeting card',
          preferredDeliveryDate: new Date('2026-06-25'),
          whatsappNumber: '0774567890'
        },
        delivery: {
          address: '204 High Level Road, Maharagama',
          district: 'Colombo'
        },
        pricing: {},
        payment: {
          status: 'PENDING',
          paymentStatus: 'PENDING'
        }
      },
      {
        orderId: 'ATC-20260617-76H5',
        email: 'dilshan@example.com',
        status: 'PROCESSING',
        progress: 40,
        assignedTo: 'Tharushi J. / Crochet Artist',
        estimatedCompletionDate: new Date('2026-06-24'),
        customOrder: {
          dollType: 'Crochet Doll - Amigurumi Cat',
          color: 'Calico (White, Orange, Black)',
          accessories: 'Red Collar with Tiny Bell',
          size: 'Small (6 inches)',
          referenceImages: [],
          specialRequests: 'Yellow eyes please',
          preferredDeliveryDate: new Date('2026-06-26'),
          whatsappNumber: '0775678901'
        },
        delivery: {
          address: '15/A Beach Road, Hikkaduwa',
          district: 'Galle'
        },
        pricing: {
          itemPrice: 3200,
          deliveryCharge: 500,
          totalPrice: 3700
        },
        payment: {
          status: 'PAID',
          paymentStatus: 'PAID',
          paymentType: 'ONLINE',
          paymentVerifiedAt: new Date()
        }
      }
    ];

    for (const orderData of ordersData) {
      const orderExists = await Order.findOne({ orderId: orderData.orderId });
      if (!orderExists) {
        const user = customerMap[orderData.email];
        await Order.create({
          orderId: orderData.orderId,
          userId: user._id,
          status: orderData.status,
          progress: orderData.progress,
          assignedTo: orderData.assignedTo,
          estimatedCompletionDate: orderData.estimatedCompletionDate,
          customOrder: orderData.customOrder,
          delivery: orderData.delivery,
          pricing: orderData.pricing,
          payment: orderData.payment,
          statusHistory: [
            {
              status: orderData.status,
              changedAt: new Date(),
              note: 'Initial seed order state'
            }
          ]
        });
        console.log(`[seeder]: Seeded order ${orderData.orderId} for customer ${orderData.email}`);
      } else {
        console.log(`[seeder]: Order ${orderData.orderId} already exists, skipping creation.`);
      }
    }
  } catch (err) {
    console.error('[seeder]: Failed to seed dev orders:', err);
  }
};

export const connectDB = async (retries = 5, delay = 5000): Promise<void> => {
  const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/art-of-the-chain';
  
  // Mask password in logs
  const maskedConnStr = connStr.replace(/:([^:@]+)@/, ':****@');
  
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(`[database]: Connecting to ${maskedConnStr} (Attempt ${attempt}/${retries})...`);
      
      // Set mongoose options
      mongoose.set('strictQuery', true);
      
      const conn = await mongoose.connect(connStr);
      console.log(`[database]: MongoDB connected successfully to: ${conn.connection.host}`);
      
      // Seed development users
      await seedDevUsers();
      // Seed development orders conditionally
      await seedDevOrders();
      return; // Successfully connected, exit function
    } catch (error) {
      console.error(`[database]: MongoDB connection attempt ${attempt} failed:`, error);
      if (attempt === retries) {
        console.error(`[database]: Max connection attempts reached. Exiting...`);
        process.exit(1);
      }
      console.log(`[database]: Retrying in ${delay / 1000}s...`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
};
