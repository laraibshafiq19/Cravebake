import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'cravebake-db.json');
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

type UserRole = 'customer' | 'admin' | 'staff' | 'rider';
type ProductCategory =
  | 'Cakes'
  | 'Mithai'
  | 'Biscuits'
  | 'Breads'
  | 'Cupcakes'
  | 'Pastries'
  | 'Donuts'
  | 'Brownies'
  | 'Desserts';

interface StoredUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  addresses: any[];
  wishlist: string[];
  emailNotifications: boolean;
  smsNotifications: boolean;
  createdAt: string;
}

interface DBState {
  users: StoredUser[];
  products: any[];
  categories: any[];
  orders: any[];
  riders: any[];
  staff: any[];
  inventoryLogs: any[];
  notifications: any[];
  discountSettings: {
    signInDiscountEnabled: boolean;
    signInDiscountRate: number;
    specialOrderDiscountEnabled: boolean;
    specialOrderDiscountMinSubtotal: number;
    specialOrderDiscountRate: number;
  };
  websiteSettings: {
    bakeryName: string;
    tagline: string;
    contactPhone: string;
    contactEmail: string;
    address: string;
    deliveryFee: number;
    freeDeliveryThreshold: number;
    announcementText: string;
  };
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, originalHash] = stored.split(':');
  if (!salt || !originalHash) return false;
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(originalHash, 'hex'));
}

const IMG_CAKE_FUDGE = '/src/assets/images/cake_belgian_fudge_1796459616068.jpg';
const IMG_CAKE_VELVET = '/src/assets/images/cake_red_velvet_1796459616642.jpg';
const IMG_MITHAI = '/src/assets/images/mithai_royal_box_1796459617822.jpg';
const IMG_PASTRY = '/src/assets/images/pastry_cupcakes_assortment_1796459617581.jpg';
const IMG_COOKIES = '/src/assets/images/cookies_brownies_platter_1796459617582.jpg';
const IMG_HERO = '/src/assets/images/hero_artisan_bakery_1796459616767.jpg';

function createInitialDB(): DBState {
  const today = new Date().toISOString().split('T')[0];
  return {
    users: [
      {
        id: 'usr-admin-1',
        name: 'Hamza Tariq',
        email: 'admin@cravebake.com',
        phone: '+92 300 5550100',
        passwordHash: hashPassword('Admin@123'),
        role: 'admin',
        addresses: [],
        wishlist: [],
        emailNotifications: true,
        smsNotifications: true,
        createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
      },
      {
        id: 'usr-staff-1',
        name: 'Chef Usman Ali',
        email: 'chef@cravebake.com',
        phone: '+92 301 5550101',
        passwordHash: hashPassword('Staff@123'),
        role: 'staff',
        addresses: [],
        wishlist: [],
        emailNotifications: true,
        smsNotifications: true,
        createdAt: new Date(Date.now() - 86400000 * 25).toISOString(),
      },
      {
        id: 'usr-rider-1',
        name: 'Saad Raza',
        email: 'rider1@cravebake.com',
        phone: '+92 321 5550201',
        passwordHash: hashPassword('Rider@123'),
        role: 'rider',
        addresses: [],
        wishlist: [],
        emailNotifications: true,
        smsNotifications: true,
        createdAt: new Date(Date.now() - 86400000 * 20).toISOString(),
      },
      {
        id: 'usr-rider-2',
        name: 'Faisal Mehmood',
        email: 'rider2@cravebake.com',
        phone: '+92 322 5550202',
        passwordHash: hashPassword('Rider@123'),
        role: 'rider',
        addresses: [],
        wishlist: [],
        emailNotifications: true,
        smsNotifications: true,
        createdAt: new Date(Date.now() - 86400000 * 18).toISOString(),
      },
      {
        id: 'usr-cust-1',
        name: 'Ayesha Khan',
        email: 'ayesha@cravebake.com',
        phone: '+92 300 1234567',
        passwordHash: hashPassword('Customer@123'),
        role: 'customer',
        addresses: [
          {
            id: 'addr-1',
            label: 'Home',
            street: 'House 42, Block C, Gulberg III',
            city: 'Lahore',
            phone: '+92 300 1234567',
            isDefault: true,
          },
          {
            id: 'addr-2',
            label: 'Office',
            street: 'Suite 8, Executive Tower, Blue Area',
            city: 'Islamabad',
            phone: '+92 300 1234567',
            isDefault: false,
          },
        ],
        wishlist: ['prod-1', 'prod-3'],
        emailNotifications: true,
        smsNotifications: true,
        createdAt: new Date(Date.now() - 86400000 * 15).toISOString(),
      },
    ],
    categories: [
      { id: 'cat-1', name: 'Cakes', description: 'Bespoke celebration and signature layer cakes', active: true },
      { id: 'cat-2', name: 'Mithai', description: 'Handcrafted pure desi ghee traditional sweets', active: true },
      { id: 'cat-3', name: 'Biscuits', description: 'Artisanal butter biscuits and chocolate chip cookies', active: true },
      { id: 'cat-4', name: 'Breads', description: 'Freshly baked sourdough, brioche, and baguettes', active: true },
      { id: 'cat-5', name: 'Cupcakes', description: 'Swirled gourmet cupcakes in gift boxes', active: true },
      { id: 'cat-6', name: 'Pastries', description: 'Flaky French-inspired tarts and layered pastries', active: true },
      { id: 'cat-7', name: 'Donuts', description: 'Hand-glazed brioche ring donuts and filled bomboloni', active: true },
      { id: 'cat-8', name: 'Brownies', description: 'Rich dark chocolate walnut and hazelnut brownies', active: true },
      { id: 'cat-9', name: 'Desserts', description: 'Tiramisu tubs, tres leches, and plated desserts', active: true },
    ],
    products: [
      {
        id: 'prod-1',
        name: 'Belgian Chocolate Fudge Cake',
        category: 'Cakes',
        basePrice: 2200,
        stock: 18,
        lowStockThreshold: 5,
        available: true,
        featured: true,
        bestSeller: true,
        image: IMG_CAKE_FUDGE,
        description: 'Moist dark cocoa sponge layered with silky 54% Belgian chocolate ganache and edible gold leaf.',
        customizable: true,
        rating: 4.9,
      },
      {
        id: 'prod-2',
        name: 'Royal Red Velvet Cake',
        category: 'Cakes',
        basePrice: 2050,
        stock: 14,
        lowStockThreshold: 5,
        available: true,
        featured: true,
        bestSeller: true,
        image: IMG_CAKE_VELVET,
        description: 'Crimson velvet sponge finished with whipped mascarpone cream cheese frosting and fresh raspberries.',
        customizable: true,
        rating: 4.9,
      },
      {
        id: 'prod-3',
        name: 'Royal Assorted Mithai Box (1 Kg)',
        category: 'Mithai',
        basePrice: 1850,
        stock: 25,
        lowStockThreshold: 6,
        available: true,
        featured: true,
        bestSeller: true,
        image: IMG_MITHAI,
        description: 'Handcrafted saffron Motichoor Ladoo, Pistachio Barfi, and rose-garnished Gulab Jamun in pure desi ghee.',
        customizable: true,
        rating: 4.9,
      },
      {
        id: 'prod-4',
        name: 'Saffron Pistachio Barfi (1 Kg)',
        category: 'Mithai',
        basePrice: 1650,
        stock: 4,
        lowStockThreshold: 5,
        available: true,
        featured: false,
        bestSeller: true,
        image: IMG_MITHAI,
        description: 'Slow-simmered khoya fudge infused with Kashmiri saffron and roasted green pistachios.',
        customizable: true,
        rating: 4.8,
      },
      {
        id: 'prod-5',
        name: 'Belgian Chocolate Cupcakes (Box of 6)',
        category: 'Cupcakes',
        basePrice: 950,
        stock: 22,
        lowStockThreshold: 6,
        available: true,
        featured: true,
        bestSeller: false,
        image: IMG_PASTRY,
        description: 'Six rich chocolate cupcakes crowned with dark fudge swirls and Belgian cocoa shavings.',
        customizable: true,
        rating: 4.8,
      },
      {
        id: 'prod-6',
        name: 'Salted Caramel Puff Pastries (Box of 4)',
        category: 'Pastries',
        basePrice: 1100,
        stock: 16,
        lowStockThreshold: 5,
        available: true,
        featured: false,
        bestSeller: false,
        image: IMG_PASTRY,
        description: 'Laminated French butter puff pastries glazed with sea-salted caramel and praline.',
        customizable: true,
        rating: 4.7,
      },
      {
        id: 'prod-7',
        name: 'Walnut Fudge Brownies (Box of 6)',
        category: 'Brownies',
        basePrice: 1250,
        stock: 20,
        lowStockThreshold: 5,
        available: true,
        featured: true,
        bestSeller: true,
        image: IMG_COOKIES,
        description: 'Dense, crackly-top dark chocolate brownies studded with toasted California walnuts and sea salt.',
        customizable: true,
        rating: 4.9,
      },
      {
        id: 'prod-8',
        name: 'Artisan Choc-Chip Biscuits (Pack of 12)',
        category: 'Biscuits',
        basePrice: 890,
        stock: 30,
        lowStockThreshold: 8,
        available: true,
        featured: false,
        bestSeller: true,
        image: IMG_COOKIES,
        description: 'Cultured butter bakery biscuits packed with caramelized milk and dark chocolate chunks.',
        customizable: true,
        rating: 4.8,
      },
      {
        id: 'prod-9',
        name: 'Country Crust Sourdough Loaf',
        category: 'Breads',
        basePrice: 680,
        stock: 3,
        lowStockThreshold: 5,
        available: true,
        featured: false,
        bestSeller: false,
        image: IMG_HERO,
        description: '36-hour cold-fermented artisan sourdough boule with blistered golden crust and open crumb.',
        customizable: true,
        rating: 4.8,
      },
      {
        id: 'prod-10',
        name: 'Brioche Vanilla Glazed Donuts (Box of 6)',
        category: 'Donuts',
        basePrice: 1050,
        stock: 15,
        lowStockThreshold: 5,
        available: true,
        featured: false,
        bestSeller: false,
        image: IMG_PASTRY,
        description: 'Pillow-soft brioche ring donuts dipped in Madagascar vanilla bean and dark chocolate glaze.',
        customizable: true,
        rating: 4.7,
      },
      {
        id: 'prod-11',
        name: 'Classic Espresso Tiramisu Tub',
        category: 'Desserts',
        basePrice: 1450,
        stock: 12,
        lowStockThreshold: 4,
        available: true,
        featured: true,
        bestSeller: false,
        image: IMG_CAKE_FUDGE,
        description: 'Layered savoiardi biscuits soaked in Arabica espresso with whipped mascarpone and cocoa dust.',
        customizable: true,
        rating: 4.9,
      },
    ],
    riders: [
      {
        id: 'rider-1',
        name: 'Saad Raza',
        email: 'rider1@cravebake.com',
        phone: '+92 321 5550201',
        vehicle: 'Honda CD-70 Insulated Box',
        available: true,
        completedDeliveries: 42,
      },
      {
        id: 'rider-2',
        name: 'Faisal Mehmood',
        email: 'rider2@cravebake.com',
        phone: '+92 322 5550202',
        vehicle: 'Suzuki GD-110 Chilled Carrier',
        available: true,
        completedDeliveries: 29,
      },
    ],
    staff: [
      {
        id: 'staff-1',
        name: 'Chef Usman Ali',
        email: 'chef@cravebake.com',
        phone: '+92 301 5550101',
        roleTitle: 'Head Pastry Chef',
        active: true,
        checkedIn: true,
        lastCheckIn: new Date(Date.now() - 3600000 * 4).toISOString(),
        attendanceLog: [
          {
            id: 'att-1',
            date: today,
            checkIn: new Date(Date.now() - 3600000 * 4).toISOString(),
            status: 'Present',
          },
        ],
      },
      {
        id: 'staff-2',
        name: 'Master Zubair',
        email: 'zubair@cravebake.com',
        phone: '+92 302 5550102',
        roleTitle: 'Mithai Artisan',
        active: true,
        checkedIn: true,
        lastCheckIn: new Date(Date.now() - 3600000 * 3).toISOString(),
        attendanceLog: [
          {
            id: 'att-2',
            date: today,
            checkIn: new Date(Date.now() - 3600000 * 3).toISOString(),
            status: 'Present',
          },
        ],
      },
    ],
    orders: [
      {
        id: 'ORD-9821',
        customerId: 'usr-cust-1',
        customerName: 'Ayesha Khan',
        customerEmail: 'ayesha@cravebake.com',
        customerPhone: '+92 300 1234567',
        address: 'House 42, Block C, Gulberg III, Lahore',
        items: [
          {
            productId: 'prod-1',
            productName: 'Belgian Chocolate Fudge Cake (Customized)',
            category: 'Cakes',
            basePrice: 2200,
            quantity: 1,
            isCustom: true,
            customization: {
              cakeType: 'Fudge Chocolate Sponge',
              flavor: 'Belgian Chocolate Fudge',
              size: '2 Pounds (+PKR 1,000)',
              shape: 'Heart (+PKR 150)',
              color: 'Deep Burgundy & Antique Gold',
              frosting: 'Chocolate Ganache',
              creamType: 'Fresh Whipped Dairy Cream',
              customText: 'Happy Birthday Zara!',
              decoration: 'Edible Gold Leaf & Fresh Berries',
              specialInstructions: 'Please deliver chilled before 5 PM.',
              deliveryDate: '2026-12-10',
              customizationCharges: 1550,
            },
            itemTotal: 3750,
          },
        ],
        originalProductSubtotal: 2200,
        customizationChargesTotal: 1550,
        subtotal: 3750,
        isSignedIn: true,
        signInDiscount: 225,
        specialOrderDiscount: 150,
        deliveryCharges: 200,
        finalTotal: 3575,
        paymentMethod: 'Cash on Delivery',
        paymentStatus: 'Pending',
        status: 'Preparing',
        customizationStatus: 'Accepted',
        assignedStaffId: 'staff-1',
        assignedStaffName: 'Chef Usman Ali',
        deliveryOtp: '4829',
        source: 'online',
        adminNotes: 'Custom design approved by head pastry chef.',
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      },
      {
        id: 'ORD-9820',
        customerId: 'usr-cust-1',
        customerName: 'Ayesha Khan',
        customerEmail: 'ayesha@cravebake.com',
        customerPhone: '+92 300 1234567',
        address: 'House 42, Block C, Gulberg III, Lahore',
        items: [
          {
            productId: 'prod-3',
            productName: 'Royal Assorted Mithai Box (1 Kg)',
            category: 'Mithai',
            basePrice: 1850,
            quantity: 2,
            isCustom: false,
            itemTotal: 3700,
          },
        ],
        originalProductSubtotal: 3700,
        customizationChargesTotal: 0,
        subtotal: 3700,
        isSignedIn: true,
        signInDiscount: 222,
        specialOrderDiscount: 148,
        deliveryCharges: 200,
        finalTotal: 3530,
        paymentMethod: 'Card',
        paymentStatus: 'Paid',
        status: 'Delivered',
        customizationStatus: 'N/A',
        assignedStaffId: 'staff-2',
        assignedStaffName: 'Master Zubair',
        assignedRiderId: 'rider-1',
        assignedRiderName: 'Saad Raza',
        deliveryOtp: '7193',
        source: 'online',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: 'ORD-9822',
        customerName: 'Bilal Ahmed',
        customerEmail: 'bilal@example.com',
        customerPhone: '+92 321 9876543',
        address: 'Apartment 12B, Clifton Block 5, Karachi',
        items: [
          {
            productId: 'prod-3',
            productName: 'Royal Assorted Mithai Box (1 Kg) (Customized)',
            category: 'Mithai',
            basePrice: 1850,
            quantity: 1,
            isCustom: true,
            customization: {
              mithaiType: 'Pure Badam & Pistachio Barfi (+PKR 200)',
              quantityOrWeight: '2 Kg (+PKR 1,400)',
              packaging: 'Luxury Gold Stamped Gift Box (+PKR 250)',
              specialInstructions: 'Include brass gift card.',
              deliveryDate: '2026-12-11',
              customizationCharges: 1850,
            },
            itemTotal: 3700,
          },
        ],
        originalProductSubtotal: 1850,
        customizationChargesTotal: 1850,
        subtotal: 3700,
        isSignedIn: false,
        signInDiscount: 0,
        specialOrderDiscount: 148,
        deliveryCharges: 200,
        finalTotal: 3752,
        paymentMethod: 'Cash on Delivery',
        paymentStatus: 'Pending',
        status: 'Pending',
        customizationStatus: 'Pending Review',
        deliveryOtp: '6304',
        source: 'online',
        createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
      },
    ],
    inventoryLogs: [
      {
        id: 'inv-1',
        productId: 'prod-4',
        productName: 'Saffron Pistachio Barfi (1 Kg)',
        change: -3,
        newStock: 4,
        reason: 'Low stock alert triggered after morning batch',
        actor: 'Chef Usman Ali',
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
      },
      {
        id: 'inv-2',
        productId: 'prod-9',
        productName: 'Country Crust Sourdough Loaf',
        change: -4,
        newStock: 3,
        reason: 'Walk-in bakery counter sales',
        actor: 'POS Counter',
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      },
    ],
    notifications: [
      {
        id: 'notif-1',
        targetRole: 'admin',
        title: 'Low Stock Alert: Country Crust Sourdough Loaf',
        message: 'Only 3 units remaining in stock (threshold: 5).',
        read: false,
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      },
      {
        id: 'notif-2',
        targetRole: 'customer',
        targetUserId: 'usr-cust-1',
        title: 'Custom Cake Approved',
        message: 'Order #ORD-9821 custom design has been accepted and is now Preparing.',
        read: false,
        createdAt: new Date(Date.now() - 3600000).toISOString(),
      },
    ],
    discountSettings: {
      signInDiscountEnabled: true,
      signInDiscountRate: 0.06,
      specialOrderDiscountEnabled: true,
      specialOrderDiscountMinSubtotal: 2000,
      specialOrderDiscountRate: 0.04,
    },
    websiteSettings: {
      bakeryName: 'CraveBake',
      tagline: 'Artisanal Cakes, Pure Desi Ghee Mithai & Fine Patisserie',
      contactPhone: '+92 42 3578 9012',
      contactEmail: 'concierge@cravebake.com',
      address: '44-B MM Alam Road, Gulberg III, Lahore',
      deliveryFee: 200,
      freeDeliveryThreshold: 5000,
      announcementText: '6% Sign-In Member Discount + 4% Special Order Discount on orders PKR 2,000+',
    },
  };
}

let db: DBState;
try {
  if (fs.existsSync(DB_FILE)) {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    db = JSON.parse(raw);
  } else {
    db = createInitialDB();
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  }
} catch {
  db = createInitialDB();
}

const sseClients = new Set<express.Response>();
function broadcastEvent(topic: string) {
  const payload = `data: ${JSON.stringify({ topic, timestamp: Date.now() })}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(payload);
    } catch {
      sseClients.delete(client);
    }
  }
}

function saveDB(topic = 'sync') {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (err) {
    console.error('Failed to persist DB:', err);
  }
  broadcastEvent(topic);
}

const sessions = new Map<string, { userId: string; role: UserRole }>();

function sanitizeUser(u: StoredUser) {
  const { passwordHash: _, ...rest } = u;
  return rest;
}

function getAuthUser(req: express.Request): StoredUser | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7);
  const sess = sessions.get(token);
  if (!sess) return null;
  return db.users.find(u => u.id === sess.userId) || null;
}

function computeServerCustomizationCharges(category: ProductCategory, c?: any): number {
  if (!c) return 0;
  let charges = 0;
  if (category === 'Cakes') {
    charges += 300;
    if (c.size?.includes('2 Pounds')) charges += 1000;
    else if (c.size?.includes('3 Pounds')) charges += 1800;
    else if (c.size?.includes('4+ Pounds')) charges += 2800;

    if (c.shape?.includes('Tiered')) charges += 600;
    else if (c.shape?.includes('3D')) charges += 1200;
    else if (c.shape?.includes('Heart')) charges += 150;

    if (c.frosting?.includes('Fondant')) charges += 400;
    if (c.customText && String(c.customText).trim().length > 0) charges += 100;
    if (c.referenceImage && String(c.referenceImage).trim().length > 0) charges += 250;
  } else if (category === 'Mithai') {
    if (c.quantityOrWeight?.includes('2 Kg')) charges += 1400;
    else if (c.quantityOrWeight?.includes('5 Kg')) charges += 3600;
    else if (c.quantityOrWeight?.includes('0.5 Kg')) charges -= 400;
    if (c.packaging?.includes('Luxury')) charges += 250;
    if (c.mithaiType?.includes('Badam & Pistachio')) charges += 200;
  } else if (category === 'Cupcakes') {
    if (c.packSize?.includes('12')) charges += 850;
    else if (c.packSize?.includes('24')) charges += 1800;
    if (c.toppingOrDrizzle?.includes('Premium')) charges += 150;
    if (c.packaging?.includes('Gift')) charges += 150;
    if (c.customText && String(c.customText).trim().length > 0) charges += 100;
  } else if (category === 'Pastries') {
    if (c.packSize?.includes('Box of 6')) charges += 500;
    if (c.fillingOrGlaze?.includes('Belgian') || c.fillingOrGlaze?.includes('Lotus')) charges += 120;
    if (c.packaging?.includes('Gift')) charges += 100;
  } else if (category === 'Brownies') {
    if (c.packSize?.includes('Box of 12')) charges += 1100;
    if (c.toppingOrDrizzle?.includes('Nutella') || c.toppingOrDrizzle?.includes('Lotus')) charges += 150;
    if (c.packaging?.includes('Gift')) charges += 120;
  } else {
    if (c.packSize?.includes('24') || c.packSize?.includes('Family')) charges += 650;
    if (c.toppingOrDrizzle?.includes('Belgian') || c.toppingOrDrizzle?.includes('Gold')) charges += 200;
    if (c.packaging?.includes('Gift') || c.packaging?.includes('Tin')) charges += 200;
  }
  return Math.max(0, charges);
}

function validateAndPriceItems(rawItems: any[], allowSyntheticTest = false) {
  const validatedItems: any[] = [];
  let originalProductSubtotal = 0;
  let customizationChargesTotal = 0;

  if (!Array.isArray(rawItems)) {
    return { validatedItems, originalProductSubtotal: 0, customizationChargesTotal: 0, subtotal: 0 };
  }

  for (const raw of rawItems) {
    const qty = Math.max(1, Math.min(50, Math.floor(Number(raw.quantity) || 1)));
    const catalogProduct = db.products.find(p => p.id === raw.productId);

    let unitBasePrice = 0;
    let category: ProductCategory = 'Cakes';
    let productName = 'Custom Bakery Item';
    let productId = String(raw.productId || 'custom');

    if (catalogProduct) {
      unitBasePrice = catalogProduct.basePrice;
      category = catalogProduct.category;
      productName = raw.isCustom ? `${catalogProduct.name} (Customized)` : catalogProduct.name;
      productId = catalogProduct.id;
    } else if (allowSyntheticTest && typeof raw.basePrice === 'number' && raw.basePrice >= 0) {
      unitBasePrice = Math.round(raw.basePrice);
      category = raw.category || 'Cakes';
      productName = raw.productName || 'Test Product';
    } else {
      continue;
    }

    const isCustom = Boolean(raw.isCustom && raw.customization);
    let unitCustomCharges = 0;
    let sanitizedCustomization: any;

    if (isCustom && raw.customization) {
      if (catalogProduct) {
        unitCustomCharges = computeServerCustomizationCharges(category, raw.customization);
      } else if (allowSyntheticTest && typeof raw.customization.customizationCharges === 'number') {
        unitCustomCharges = Math.max(0, Math.round(raw.customization.customizationCharges));
      }
      sanitizedCustomization = {
        ...raw.customization,
        customizationCharges: unitCustomCharges,
      };
    }

    const lineBase = unitBasePrice * qty;
    const lineCustom = unitCustomCharges * qty;
    const itemTotal = lineBase + lineCustom;

    originalProductSubtotal += lineBase;
    customizationChargesTotal += lineCustom;

    validatedItems.push({
      productId,
      productName,
      category,
      basePrice: unitBasePrice,
      quantity: qty,
      isCustom,
      customization: sanitizedCustomization,
      itemTotal,
    });
  }

  return {
    validatedItems,
    originalProductSubtotal,
    customizationChargesTotal,
    subtotal: originalProductSubtotal + customizationChargesTotal,
  };
}

function calculateDiscountsAndTotals(subtotal: number, isSignedIn: boolean, isWalkIn = false) {
  const ds = db.discountSettings;
  const ws = db.websiteSettings;
  let signInDiscount = 0;
  let specialOrderDiscount = 0;
  let signInMessage = '';
  let specialOrderMessage = '';

  const signInDiscountEligible = ds.signInDiscountEnabled && Boolean(isSignedIn) && subtotal > 0;
  const specialOrderDiscountEligible = ds.specialOrderDiscountEnabled && subtotal >= ds.specialOrderDiscountMinSubtotal;

  if (signInDiscountEligible) {
    signInDiscount = Math.round(subtotal * ds.signInDiscountRate);
    signInMessage = 'Congratulations! You received a 6% Sign-In Discount.';
  } else if (!isSignedIn && ds.signInDiscountEnabled) {
    signInMessage = 'Sign in to your CraveBake account to receive a 6% Sign-In Discount.';
  } else if (!ds.signInDiscountEnabled) {
    signInMessage = 'Sign-In Discount is currently paused by Admin.';
  }

  if (specialOrderDiscountEligible) {
    specialOrderDiscount = Math.round(subtotal * ds.specialOrderDiscountRate);
    specialOrderMessage = 'Congratulations! You received a 4% Special Order Discount.';
  } else if (ds.specialOrderDiscountEnabled && subtotal < ds.specialOrderDiscountMinSubtotal) {
    const diff = ds.specialOrderDiscountMinSubtotal - subtotal;
    specialOrderMessage = `Add PKR ${diff.toLocaleString()} more to unlock the 4% Special Order Discount.`;
  } else if (!ds.specialOrderDiscountEnabled) {
    specialOrderMessage = 'Special Order Discount is currently paused by Admin.';
  }

  const deliveryCharges = isWalkIn || subtotal === 0 ? 0 : subtotal >= ws.freeDeliveryThreshold ? 0 : ws.deliveryFee;
  const finalTotal = Math.max(0, subtotal - (signInDiscount + specialOrderDiscount) + deliveryCharges);

  return {
    signInDiscount,
    signInMessage,
    specialOrderDiscount,
    specialOrderMessage,
    deliveryCharges,
    finalTotal,
    signInDiscountEligible,
    specialOrderDiscountEligible,
    signInDiscountEnabled: ds.signInDiscountEnabled,
    specialOrderDiscountEnabled: ds.specialOrderDiscountEnabled,
  };
}

function attemptAutoAssignRider(order: any) {
  const availableRider = db.riders.find(r => r.available);
  if (availableRider) {
    order.assignedRiderId = availableRider.id;
    order.assignedRiderName = availableRider.name;
    order.status = 'Rider Assigned';
    availableRider.available = false;

    db.notifications.unshift({
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      targetRole: 'rider',
      title: `New Delivery Assigned: ${order.id}`,
      message: `Pickup ready for ${order.customerName} (${order.address}).`,
      read: false,
      createdAt: new Date().toISOString(),
    });
    db.notifications.unshift({
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      targetRole: 'admin',
      title: `Rider Auto-Assigned to ${order.id}`,
      message: `${availableRider.name} has been assigned to deliver ${order.id}.`,
      read: false,
      createdAt: new Date().toISOString(),
    });
  } else {
    db.notifications.unshift({
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      targetRole: 'admin',
      title: `No Rider Available for ${order.id}`,
      message: `Order ${order.id} is Ready for Pickup, but all riders are currently busy. Please assign manually.`,
      read: false,
      createdAt: new Date().toISOString(),
    });
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));
  app.use('/uploads', express.static(UPLOAD_DIR));

  // Real-time SSE stream
  app.get('/api/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    sseClients.add(res);
    req.on('close', () => sseClients.delete(res));
  });

  // File Upload endpoint (persists images to /uploads)
  app.post('/api/uploads', (req, res) => {
    const { dataUrl, filename } = req.body;
    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Invalid image payload.' });
    }
    const matches = dataUrl.match(/^data:image\/(\w+);base64,(.+)$/);
    if (!matches) {
      return res.status(400).json({ error: 'Malformed image data URL.' });
    }
    const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
    const safeName = `${Date.now()}_${crypto.randomBytes(4).toString('hex')}_${(filename || 'img').replace(/[^a-zA-Z0-9._-]/g, '')}.${ext}`;
    const filePath = path.join(UPLOAD_DIR, safeName);
    fs.writeFileSync(filePath, Buffer.from(matches[2], 'base64'));
    res.json({ url: `/uploads/${safeName}` });
  });

  // Auth: Customer Signup (Customers ONLY, never Admin)
  app.post('/api/auth/signup', (req, res) => {
    const { name, email, phone, password, confirmPassword, termsAccepted } = req.body;
    if (!name || !email || !phone || !password || !confirmPassword) {
      return res.status(400).json({ error: 'All fields are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }
    if (!termsAccepted) {
      return res.status(400).json({ error: 'Please accept the Terms and Conditions.' });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    if (db.users.some(u => u.email.toLowerCase() === normalizedEmail)) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const newUser: StoredUser = {
      id: `usr-${Date.now()}`,
      name: String(name).trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      passwordHash: hashPassword(password),
      role: 'customer',
      addresses: [],
      wishlist: [],
      emailNotifications: true,
      smsNotifications: true,
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveDB('users');

    const token = crypto.randomBytes(24).toString('hex');
    sessions.set(token, { userId: newUser.id, role: newUser.role });
    res.status(201).json({ token, user: sanitizeUser(newUser) });
  });

  // Auth: Customer Login
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const user = db.users.find(u => u.email.toLowerCase() === String(email).trim().toLowerCase());
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    if (user.role !== 'customer') {
      return res.status(403).json({ error: 'Please use the dedicated Admin / Staff / Rider login portal.' });
    }
    const token = crypto.randomBytes(24).toString('hex');
    sessions.set(token, { userId: user.id, role: user.role });
    res.json({ token, user: sanitizeUser(user) });
  });

  // Auth: Separate Admin Login
  app.post('/api/auth/admin-login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Admin email and password are required.' });
    }
    const user = db.users.find(u => u.email.toLowerCase() === String(email).trim().toLowerCase());
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid administrator credentials.' });
    }
    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Only authorized Admin accounts can access the Admin Dashboard.' });
    }
    const token = crypto.randomBytes(24).toString('hex');
    sessions.set(token, { userId: user.id, role: 'admin' });
    res.json({ token, user: sanitizeUser(user) });
  });

  // Auth: Staff or Rider Portal Login
  app.post('/api/auth/portal-login', (req, res) => {
    const { email, password, expectedRole } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const user = db.users.find(u => u.email.toLowerCase() === String(email).trim().toLowerCase());
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }
    if (expectedRole && user.role !== expectedRole) {
      return res.status(403).json({ error: `This login is restricted to ${expectedRole} accounts.` });
    }
    if (user.role !== 'staff' && user.role !== 'rider' && user.role !== 'admin') {
      return res.status(403).json({ error: 'Customers cannot access operations portals.' });
    }
    const token = crypto.randomBytes(24).toString('hex');
    sessions.set(token, { userId: user.id, role: user.role });
    res.json({ token, user: sanitizeUser(user) });
  });

  app.post('/api/auth/forgot-password', (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Please enter your email address.' });
    res.json({
      success: true,
      message: `If an account exists for ${email}, password reset instructions have been dispatched.`,
    });
  });

  app.get('/api/auth/me', (req, res) => {
    const user = getAuthUser(req);
    if (!user) return res.status(401).json({ error: 'Not authenticated' });
    res.json({ user: sanitizeUser(user) });
  });

  app.post('/api/auth/logout', (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      sessions.delete(authHeader.slice(7));
    }
    res.json({ success: true });
  });

  app.patch('/api/auth/profile', (req, res) => {
    const user = getAuthUser(req);
    if (!user) return res.status(401).json({ error: 'Authentication required' });
    const { name, phone, addresses, wishlist, emailNotifications, smsNotifications } = req.body;
    if (name !== undefined) user.name = String(name).trim();
    if (phone !== undefined) user.phone = String(phone).trim();
    if (Array.isArray(addresses)) user.addresses = addresses;
    if (Array.isArray(wishlist)) user.wishlist = wishlist;
    if (typeof emailNotifications === 'boolean') user.emailNotifications = emailNotifications;
    if (typeof smsNotifications === 'boolean') user.smsNotifications = smsNotifications;
    saveDB('users');
    res.json({ user: sanitizeUser(user) });
  });

  // Products & Categories
  app.get('/api/products', (_req, res) => res.json(db.products));

  app.post('/api/products', (req, res) => {
    const user = getAuthUser(req);
    if (!user || user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
    const { name, category, basePrice, stock, lowStockThreshold, image, description, available, featured, bestSeller } = req.body;
    if (!name || !category || basePrice === undefined) {
      return res.status(400).json({ error: 'Name, category, and price are required.' });
    }
    const newProduct = {
      id: `prod-${Date.now()}`,
      name: String(name).trim(),
      category,
      basePrice: Number(basePrice),
      stock: Number(stock ?? 15),
      lowStockThreshold: Number(lowStockThreshold ?? 5),
      available: available ?? true,
      featured: Boolean(featured),
      bestSeller: Boolean(bestSeller),
      image: image || IMG_CAKE_FUDGE,
      description: description || 'Handcrafted daily at CraveBake.',
      customizable: true,
      rating: 4.9,
    };
    db.products.unshift(newProduct);
    saveDB('products');
    res.status(201).json(newProduct);
  });

  app.patch('/api/products/:id', (req, res) => {
    const user = getAuthUser(req);
    if (!user || user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
    const prod = db.products.find(p => p.id === req.params.id);
    if (!prod) return res.status(404).json({ error: 'Product not found' });
    Object.assign(prod, req.body);
    saveDB('products');
    res.json(prod);
  });

  app.delete('/api/products/:id', (req, res) => {
    const user = getAuthUser(req);
    if (!user || user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
    db.products = db.products.filter(p => p.id !== req.params.id);
    saveDB('products');
    res.json({ success: true });
  });

  app.get('/api/categories', (_req, res) => res.json(db.categories));

  app.post('/api/categories', (req, res) => {
    const user = getAuthUser(req);
    if (!user || user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ error: 'Category name is required.' });
    const cat = { id: `cat-${Date.now()}`, name, description: description || '', active: true };
    db.categories.push(cat);
    saveDB('categories');
    res.status(201).json(cat);
  });

  app.patch('/api/categories/:id', (req, res) => {
    const user = getAuthUser(req);
    if (!user || user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
    const cat = db.categories.find(c => c.id === req.params.id);
    if (!cat) return res.status(404).json({ error: 'Category not found' });
    Object.assign(cat, req.body);
    saveDB('categories');
    res.json(cat);
  });

  // Discounts & Website Settings
  app.get('/api/discounts/settings', (_req, res) => res.json(db.discountSettings));

  app.post('/api/discounts/settings', (req, res) => {
    const user = getAuthUser(req);
    if (!user || user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
    const { signInDiscountEnabled, specialOrderDiscountEnabled, specialOrderDiscountMinSubtotal } = req.body;
    if (typeof signInDiscountEnabled === 'boolean') db.discountSettings.signInDiscountEnabled = signInDiscountEnabled;
    if (typeof specialOrderDiscountEnabled === 'boolean') db.discountSettings.specialOrderDiscountEnabled = specialOrderDiscountEnabled;
    if (typeof specialOrderDiscountMinSubtotal === 'number' && specialOrderDiscountMinSubtotal >= 0) {
      db.discountSettings.specialOrderDiscountMinSubtotal = specialOrderDiscountMinSubtotal;
    }
    saveDB('discounts');
    res.json({ success: true, discountSettings: db.discountSettings });
  });

  app.post('/api/discounts/calculate', (req, res) => {
    const authUser = getAuthUser(req);
    const { items, isSignedIn, isTestScenario } = req.body;
    const effectiveSignedIn = Boolean(isTestScenario ? isSignedIn : authUser || isSignedIn);
    const priced = validateAndPriceItems(items, Boolean(isTestScenario));
    const calc = calculateDiscountsAndTotals(priced.subtotal, effectiveSignedIn);
    res.json({
      originalProductSubtotal: priced.originalProductSubtotal,
      customizationChargesTotal: priced.customizationChargesTotal,
      subtotal: priced.subtotal,
      ...calc,
    });
  });

  app.get('/api/settings', (_req, res) => res.json(db.websiteSettings));

  app.post('/api/settings', (req, res) => {
    const user = getAuthUser(req);
    if (!user || user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
    Object.assign(db.websiteSettings, req.body);
    saveDB('settings');
    res.json({ success: true, websiteSettings: db.websiteSettings });
  });

  // Orders & POS
  app.get('/api/orders', (req, res) => {
    const user = getAuthUser(req);
    if (!user) {
      return res.json([]);
    }
    if (user.role === 'customer') {
      return res.json(db.orders.filter(o => o.customerId === user.id || o.customerEmail.toLowerCase() === user.email.toLowerCase()));
    }
    res.json(db.orders);
  });

  app.post('/api/orders', (req, res) => {
    const authUser = getAuthUser(req);
    const { customerName, customerEmail, customerPhone, address, items, paymentMethod, isSignedIn } = req.body;
    if (!customerName || !customerPhone || !address || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Please complete all delivery and contact details.' });
    }
    const priced = validateAndPriceItems(items, false);
    if (priced.validatedItems.length === 0) {
      return res.status(400).json({ error: 'No valid products found in order.' });
    }

    const effectiveSignedIn = Boolean(authUser || isSignedIn);
    const calc = calculateDiscountsAndTotals(priced.subtotal, effectiveSignedIn);
    const hasCustomItems = priced.validatedItems.some(i => i.isCustom);
    const otp = String(Math.floor(1000 + Math.random() * 9000));

    // Update stock & log inventory
    for (const item of priced.validatedItems) {
      const prod = db.products.find(p => p.id === item.productId);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - item.quantity);
        db.inventoryLogs.unshift({
          id: `inv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          productId: prod.id,
          productName: prod.name,
          change: -item.quantity,
          newStock: prod.stock,
          reason: 'Online Order Placement',
          actor: customerName,
          createdAt: new Date().toISOString(),
        });
        if (prod.stock <= prod.lowStockThreshold) {
          db.notifications.unshift({
            id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            targetRole: 'admin',
            title: `Low Stock Alert: ${prod.name}`,
            message: `Stock dropped to ${prod.stock} units.`,
            read: false,
            createdAt: new Date().toISOString(),
          });
        }
      }
    }

    const newOrder = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customerId: authUser?.id,
      customerName: String(customerName).trim(),
      customerEmail: String(customerEmail || authUser?.email || 'guest@cravebake.com').trim(),
      customerPhone: String(customerPhone).trim(),
      address: String(address).trim(),
      items: priced.validatedItems,
      originalProductSubtotal: priced.originalProductSubtotal,
      customizationChargesTotal: priced.customizationChargesTotal,
      subtotal: priced.subtotal,
      isSignedIn: effectiveSignedIn,
      signInDiscount: calc.signInDiscount,
      specialOrderDiscount: calc.specialOrderDiscount,
      deliveryCharges: calc.deliveryCharges,
      finalTotal: calc.finalTotal,
      paymentMethod: paymentMethod || 'Cash on Delivery',
      paymentStatus: paymentMethod === 'Card' ? 'Paid' : 'Pending',
      status: 'Pending',
      customizationStatus: hasCustomItems ? 'Pending Review' : 'N/A',
      deliveryOtp: otp,
      source: 'online',
      createdAt: new Date().toISOString(),
    };

    db.orders.unshift(newOrder);
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      targetRole: 'admin',
      title: `New Order ${newOrder.id}`,
      message: `${newOrder.customerName} placed an order for PKR ${newOrder.finalTotal.toLocaleString()}.`,
      read: false,
      createdAt: new Date().toISOString(),
    });
    saveDB('orders');
    res.status(201).json({ success: true, order: newOrder });
  });

  // POS Walk-In Order
  app.post('/api/pos/orders', (req, res) => {
    const user = getAuthUser(req);
    if (!user || (user.role !== 'admin' && user.role !== 'staff')) {
      return res.status(403).json({ error: 'Staff or Admin access required' });
    }
    const { customerName, customerPhone, items, paymentMethod, applyMemberDiscount } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Select at least one product for POS billing.' });
    }
    const priced = validateAndPriceItems(items, false);
    const calc = calculateDiscountsAndTotals(priced.subtotal, Boolean(applyMemberDiscount), true);

    for (const item of priced.validatedItems) {
      const prod = db.products.find(p => p.id === item.productId);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - item.quantity);
        db.inventoryLogs.unshift({
          id: `inv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          productId: prod.id,
          productName: prod.name,
          change: -item.quantity,
          newStock: prod.stock,
          reason: 'POS Walk-in Sale',
          actor: user.name,
          createdAt: new Date().toISOString(),
        });
      }
    }

    const posOrder = {
      id: `POS-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: customerName || 'Walk-in Guest',
      customerEmail: 'walkin@cravebake.com',
      customerPhone: customerPhone || 'In-Store Counter',
      address: 'In-Store Pickup',
      items: priced.validatedItems,
      originalProductSubtotal: priced.originalProductSubtotal,
      customizationChargesTotal: priced.customizationChargesTotal,
      subtotal: priced.subtotal,
      isSignedIn: Boolean(applyMemberDiscount),
      signInDiscount: calc.signInDiscount,
      specialOrderDiscount: calc.specialOrderDiscount,
      deliveryCharges: 0,
      finalTotal: calc.finalTotal,
      paymentMethod: paymentMethod || 'POS Cash',
      paymentStatus: 'Paid',
      status: 'Delivered',
      customizationStatus: 'N/A',
      deliveryOtp: '0000',
      source: 'pos',
      createdAt: new Date().toISOString(),
    };

    db.orders.unshift(posOrder);
    saveDB('orders');
    res.status(201).json({ success: true, order: posOrder });
  });

  // Update Order Status / Customization / Staff / Rider Assignment
  app.patch('/api/orders/:id/status', (req, res) => {
    const user = getAuthUser(req);
    if (!user || user.role === 'customer') {
      return res.status(403).json({ error: 'Operations access required' });
    }
    const order = db.orders.find(o => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const { status, customizationStatus, adminNotes, assignedStaffId, assignedRiderId, paymentStatus } = req.body;

    if (customizationStatus) {
      order.customizationStatus = customizationStatus;
      if (order.customerId) {
        db.notifications.unshift({
          id: `notif-${Date.now()}`,
          targetRole: 'customer',
          targetUserId: order.customerId,
          title: `Customization Update (${order.id})`,
          message: `Your custom request was marked: ${customizationStatus}.${adminNotes ? ` Note: ${adminNotes}` : ''}`,
          read: false,
          createdAt: new Date().toISOString(),
        });
      }
    }
    if (adminNotes !== undefined) order.adminNotes = adminNotes;
    if (paymentStatus) order.paymentStatus = paymentStatus;

    if (assignedStaffId) {
      const staff = db.staff.find(s => s.id === assignedStaffId);
      if (staff) {
        order.assignedStaffId = staff.id;
        order.assignedStaffName = staff.name;
      }
    }

    if (assignedRiderId) {
      const rider = db.riders.find(r => r.id === assignedRiderId);
      if (rider) {
        order.assignedRiderId = rider.id;
        order.assignedRiderName = rider.name;
        rider.available = false;
        order.status = 'Rider Assigned';
        db.notifications.unshift({
          id: `notif-${Date.now()}`,
          targetRole: 'rider',
          title: `Delivery Assigned: ${order.id}`,
          message: `You have been manually assigned Order ${order.id}.`,
          read: false,
          createdAt: new Date().toISOString(),
        });
      }
    }

    if (status) {
      order.status = status;
      if (status === 'Confirmed') {
        db.notifications.unshift({
          id: `notif-${Date.now()}`,
          targetRole: 'staff',
          title: `New Kitchen Ticket: ${order.id}`,
          message: `Order ${order.id} confirmed for preparation.`,
          read: false,
          createdAt: new Date().toISOString(),
        });
      }
      if (status === 'Ready for Pickup' && !order.assignedRiderId && order.source !== 'pos') {
        attemptAutoAssignRider(order);
      }
    }

    order.updatedAt = new Date().toISOString();
    saveDB('orders');
    res.json({ success: true, order });
  });

  // Delivery OTP Verification by Rider
  app.post('/api/orders/:id/verify-delivery', (req, res) => {
    const user = getAuthUser(req);
    if (!user || (user.role !== 'rider' && user.role !== 'admin')) {
      return res.status(403).json({ error: 'Rider or Admin access required' });
    }
    const order = db.orders.find(o => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const { otp } = req.body;
    if (String(otp).trim() !== String(order.deliveryOtp)) {
      return res.status(400).json({ error: 'Invalid Delivery OTP. Please confirm the 4-digit code with the customer.' });
    }

    order.status = 'Delivered';
    order.paymentStatus = 'Paid';
    order.updatedAt = new Date().toISOString();

    if (order.assignedRiderId) {
      const rider = db.riders.find(r => r.id === order.assignedRiderId);
      if (rider) {
        rider.completedDeliveries += 1;
        rider.available = true;
      }
    }

    if (order.customerId) {
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        targetRole: 'customer',
        targetUserId: order.customerId,
        title: `Order ${order.id} Delivered`,
        message: `Thank you for ordering from CraveBake! Enjoy your fresh treats.`,
        read: false,
        createdAt: new Date().toISOString(),
      });
    }

    saveDB('orders');
    res.json({ success: true, order });
  });

  // Riders & Staff Management
  app.get('/api/riders', (_req, res) => res.json(db.riders));

  app.post('/api/riders', (req, res) => {
    const user = getAuthUser(req);
    if (!user || user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
    const { name, email, phone, vehicle, password } = req.body;
    if (!name || !email || !phone) return res.status(400).json({ error: 'Name, email, and phone required.' });

    const rider = {
      id: `rider-${Date.now()}`,
      name,
      email: email.toLowerCase(),
      phone,
      vehicle: vehicle || 'Insulated Delivery Bike',
      available: true,
      completedDeliveries: 0,
    };
    db.riders.push(rider);

    if (!db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      db.users.push({
        id: `usr-${Date.now()}`,
        name,
        email: email.toLowerCase(),
        phone,
        passwordHash: hashPassword(password || 'Rider@123'),
        role: 'rider',
        addresses: [],
        wishlist: [],
        emailNotifications: true,
        smsNotifications: true,
        createdAt: new Date().toISOString(),
      });
    }
    saveDB('riders');
    res.status(201).json(rider);
  });

  app.patch('/api/riders/:id', (req, res) => {
    const user = getAuthUser(req);
    if (!user || (user.role !== 'admin' && user.role !== 'rider')) {
      return res.status(403).json({ error: 'Rider or Admin access required' });
    }
    const rider = db.riders.find(r => r.id === req.params.id);
    if (!rider) return res.status(404).json({ error: 'Rider not found' });
    Object.assign(rider, req.body);
    saveDB('riders');
    res.json(rider);
  });

  app.get('/api/staff', (_req, res) => res.json(db.staff));

  app.post('/api/staff', (req, res) => {
    const user = getAuthUser(req);
    if (!user || user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
    const { name, email, phone, roleTitle, password } = req.body;
    if (!name || !email) return res.status(400).json({ error: 'Name and email required.' });
    const member = {
      id: `staff-${Date.now()}`,
      name,
      email: email.toLowerCase(),
      phone: phone || '',
      roleTitle: roleTitle || 'Bakery Staff',
      active: true,
      checkedIn: false,
      attendanceLog: [],
    };
    db.staff.push(member);
    if (!db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      db.users.push({
        id: `usr-${Date.now()}`,
        name,
        email: email.toLowerCase(),
        phone: phone || '',
        passwordHash: hashPassword(password || 'Staff@123'),
        role: 'staff',
        addresses: [],
        wishlist: [],
        emailNotifications: true,
        smsNotifications: true,
        createdAt: new Date().toISOString(),
      });
    }
    saveDB('staff');
    res.status(201).json(member);
  });

  app.post('/api/staff/:id/attendance', (req, res) => {
    const user = getAuthUser(req);
    if (!user || (user.role !== 'admin' && user.role !== 'staff')) {
      return res.status(403).json({ error: 'Staff or Admin access required' });
    }
    const member = db.staff.find(s => s.id === req.params.id);
    if (!member) return res.status(404).json({ error: 'Staff member not found' });
    const now = new Date().toISOString();
    const today = now.split('T')[0];

    if (!member.checkedIn) {
      member.checkedIn = true;
      member.lastCheckIn = now;
      member.attendanceLog.unshift({
        id: `att-${Date.now()}`,
        date: today,
        checkIn: now,
        status: 'Present',
      });
    } else {
      member.checkedIn = false;
      const openEntry = member.attendanceLog.find((e: any) => !e.checkOut);
      if (openEntry) {
        openEntry.checkOut = now;
        openEntry.status = 'Completed';
      }
    }
    saveDB('staff');
    res.json(member);
  });

  // Customers list for Admin
  app.get('/api/customers', (req, res) => {
    const user = getAuthUser(req);
    if (!user || user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
    res.json(db.users.filter(u => u.role === 'customer').map(sanitizeUser));
  });

  // Inventory logs & adjustments
  app.get('/api/inventory/logs', (req, res) => {
    const user = getAuthUser(req);
    if (!user || (user.role !== 'admin' && user.role !== 'staff')) {
      return res.status(403).json({ error: 'Admin or Staff access required' });
    }
    res.json(db.inventoryLogs);
  });

  app.post('/api/inventory/adjust', (req, res) => {
    const user = getAuthUser(req);
    if (!user || (user.role !== 'admin' && user.role !== 'staff')) {
      return res.status(403).json({ error: 'Admin or Staff access required' });
    }
    const { productId, delta, reason } = req.body;
    const prod = db.products.find(p => p.id === productId);
    if (!prod) return res.status(404).json({ error: 'Product not found' });

    const change = Number(delta) || 0;
    prod.stock = Math.max(0, prod.stock + change);
    const log = {
      id: `inv-${Date.now()}`,
      productId: prod.id,
      productName: prod.name,
      change,
      newStock: prod.stock,
      reason: reason || 'Manual Stock Adjustment',
      actor: user.name,
      createdAt: new Date().toISOString(),
    };
    db.inventoryLogs.unshift(log);
    saveDB('inventory');
    res.json({ product: prod, log });
  });

  // Notifications
  app.get('/api/notifications', (req, res) => {
    const user = getAuthUser(req);
    if (!user) return res.json([]);
    const list = db.notifications.filter(
      n => n.targetRole === 'all' || n.targetRole === user.role || n.targetUserId === user.id
    );
    res.json(list);
  });

  app.patch('/api/notifications/:id/read', (req, res) => {
    const notif = db.notifications.find(n => n.id === req.params.id);
    if (notif) notif.read = true;
    saveDB('notifications');
    res.json({ success: true });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const portArgIndex = process.argv.indexOf('--port');
  const cliPort = portArgIndex !== -1 ? Number(process.argv[portArgIndex + 1]) : undefined;
  const port = cliPort || (isProduction ? Number(process.env.PORT) || 3000 : 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`CraveBake server running on http://localhost:${port}`);
  });
}

startServer();
