import express from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import { createServer as createViteServer } from 'vite';
import { dbAdapter } from './src/server/dbAdapter';
import { authenticateUser, requireAuth, requireAdmin, AuthenticatedRequest } from './src/server/authMiddleware';
import { createRazorpayOrder, verifyRazorpayPaymentSignature, verifyRazorpayWebhookSignature } from './src/server/razorpay';
import { uploadFileToStorage, getSignedUrlForCustomFile } from './src/server/storage';
import { OrderStatus, PaymentStatus, CustomOrderStatus } from './src/types';
import { getSupabase } from './src/server/supabase';

// Environment Variable Validation on Startup
const requiredEnvVars = ['SUPABASE_URL', 'SUPABASE_ANON_KEY'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
if (missingVars.length > 0) {
  console.warn(`[WARNING] Missing environment variables: ${missingVars.join(', ')}. Ensure they are configured in production.`);
}

// Webhook Idempotency Set
const processedWebhookEvents = new Set<string>();

// Simple in-memory rate limiting map for sensitive endpoints
const rateLimitMap = new Map<string, { count: number; lastReset: number }>();

function rateLimiter(maxRequests = 20, windowMs = 60 * 1000) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const entry = rateLimitMap.get(ip) || { count: 0, lastReset: now };

    if (now - entry.lastReset > windowMs) {
      entry.count = 0;
      entry.lastReset = now;
    }

    entry.count++;
    rateLimitMap.set(ip, entry);

    if (entry.count > maxRequests) {
      return res.status(429).json({ error: 'Too many requests. Please try again later.', code: 'RATE_LIMITED' });
    }

    next();
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Security Headers & Cross Origin Controls
  app.use(helmet({
    contentSecurityPolicy: false, // Vite inline scripts in dev
    crossOriginEmbedderPolicy: false,
  }));

  const allowedOrigin = process.env.ALLOWED_ORIGIN || process.env.APP_URL || true;
  app.use(cors({ origin: allowedOrigin, credentials: true }));

  // Raw body parser for webhook signature verification before json parsing
  app.use('/api/webhooks/razorpay', express.raw({ type: 'application/json' }));

  // Standard JSON & URL-encoded parser
  app.use(express.json({ limit: '25mb' }));
  app.use(express.urlencoded({ extended: true, limit: '25mb' }));

  // Global authentication middleware
  app.use(authenticateUser);

  // --- API ROUTES ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      brand: 'Z Embroidery',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development'
    });
  });

  // Authentication: Signup
  app.post('/api/auth/signup', rateLimiter(10, 60000), async (req, res) => {
    const { email, password, name, phone } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.', code: 'INVALID_INPUT' });
    }

    const supabase = getSupabase();
    if (!supabase) {
      return res.status(500).json({ error: 'Authentication service unavailable.', code: 'AUTH_UNAVAILABLE' });
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name: name || email.split('@')[0], phone: phone || null }
        }
      });

      if (error) {
        return res.status(400).json({ error: error.message, code: 'AUTH_FAILED' });
      }

      const user = data.user;
      if (!user) {
        return res.status(400).json({ error: 'User registration failed.', code: 'AUTH_FAILED' });
      }

      await supabase.from('profiles').upsert({
        id: user.id,
        name: name || email.split('@')[0],
        email,
        phone: phone || null,
        role: 'CUSTOMER',
        updated_at: new Date().toISOString(),
      });

      return res.json({
        user: { id: user.id, email, name: name || email.split('@')[0], role: 'CUSTOMER' },
        token: data.session?.access_token || ''
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Signup failed', code: 'SERVER_ERROR' });
    }
  });

  // Authentication: Login
  app.post('/api/auth/login', rateLimiter(10, 60000), async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.', code: 'INVALID_INPUT' });
    }

    const supabase = getSupabase();
    if (!supabase) {
      return res.status(500).json({ error: 'Authentication service unavailable.', code: 'AUTH_UNAVAILABLE' });
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.user) {
        return res.status(401).json({ error: 'Invalid email or password.', code: 'INVALID_CREDENTIALS' });
      }

      const user = data.user;
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      const role = profile?.role === 'ADMIN' ? 'ADMIN' : 'CUSTOMER';
      const name = profile?.name || email.split('@')[0];

      return res.json({
        id: user.id,
        name,
        email,
        role,
        token: data.session?.access_token || ''
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Login failed', code: 'SERVER_ERROR' });
    }
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json(req.user);
  });

  // Store Settings
  app.get('/api/settings', async (req, res) => {
    try {
      const settings = await dbAdapter.getSettings();
      res.json(settings);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch settings', code: 'SERVER_ERROR' });
    }
  });

  app.put('/api/settings', requireAdmin, async (req, res) => {
    try {
      const updated = await dbAdapter.updateSettings(req.body);
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to update settings', code: 'SERVER_ERROR' });
    }
  });

  // Products API
  app.get('/api/products', async (req, res) => {
    try {
      const { category, collection, search, minPrice, maxPrice, sort } = req.query;
      const products = await dbAdapter.getProducts({
        category: category ? String(category) : undefined,
        collection: collection ? String(collection) : undefined,
        search: search ? String(search) : undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        sort: sort ? String(sort) : undefined,
      });
      res.json(products);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch products', code: 'SERVER_ERROR' });
    }
  });

  app.get('/api/products/:slug', async (req, res) => {
    try {
      const product = await dbAdapter.getProductBySlug(req.params.slug);
      if (!product) {
        return res.status(404).json({ error: 'Product not found', code: 'NOT_FOUND' });
      }
      res.json(product);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch product', code: 'SERVER_ERROR' });
    }
  });

  app.post('/api/products', requireAdmin, async (req, res) => {
    try {
      const newProduct = await dbAdapter.createProduct(req.body);
      res.status(201).json(newProduct);
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to create product', code: 'CREATE_FAILED' });
    }
  });

  app.put('/api/products/:id', requireAdmin, async (req, res) => {
    try {
      const updated = await dbAdapter.updateProduct(req.params.id, req.body);
      if (!updated) return res.status(404).json({ error: 'Product not found', code: 'NOT_FOUND' });
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to update product', code: 'SERVER_ERROR' });
    }
  });

  app.delete('/api/products/:id', requireAdmin, async (req, res) => {
    try {
      const success = await dbAdapter.deleteProduct(req.params.id);
      if (!success) return res.status(404).json({ error: 'Product not found', code: 'NOT_FOUND' });
      res.json({ message: 'Product deleted' });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to delete product', code: 'SERVER_ERROR' });
    }
  });

  // Collections API
  app.get('/api/collections', async (req, res) => {
    try {
      const collections = await dbAdapter.getCollections();
      res.json(collections);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch collections', code: 'SERVER_ERROR' });
    }
  });

  app.post('/api/collections', requireAdmin, async (req, res) => {
    try {
      const newCol = await dbAdapter.createCollection(req.body);
      res.status(201).json(newCol);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to create collection', code: 'SERVER_ERROR' });
    }
  });

  // Custom Orders API
  app.get('/api/custom-orders', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user?.role === 'ADMIN' ? undefined : req.user?.id;
      const customOrders = await dbAdapter.getCustomOrders(userId);
      res.json(customOrders);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch custom orders', code: 'SERVER_ERROR' });
    }
  });

  app.get('/api/custom-orders/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const item = await dbAdapter.getCustomOrderById(req.params.id);
      if (!item) return res.status(404).json({ error: 'Custom request not found', code: 'NOT_FOUND' });

      if (req.user?.role !== 'ADMIN' && item.userId !== req.user?.id && item.customerEmail !== req.user?.email) {
        return res.status(403).json({ error: 'Access denied.', code: 'FORBIDDEN' });
      }

      res.json(item);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch custom order', code: 'SERVER_ERROR' });
    }
  });

  app.post('/api/custom-orders', rateLimiter(10, 60000), async (req: AuthenticatedRequest, res) => {
    try {
      const payload = {
        ...req.body,
        userId: req.user?.id,
      };
      const created = await dbAdapter.submitCustomOrder(payload);
      res.status(201).json(created);
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to submit custom request', code: 'SUBMIT_FAILED' });
    }
  });

  app.put('/api/custom-orders/:id/status', requireAdmin, async (req, res) => {
    try {
      const { status } = req.body;
      const updated = await dbAdapter.updateCustomOrderStatus(req.params.id, status as CustomOrderStatus);
      if (!updated) return res.status(404).json({ error: 'Custom order not found', code: 'NOT_FOUND' });
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to update custom order status', code: 'SERVER_ERROR' });
    }
  });

  app.post('/api/custom-orders/:id/quote', requireAdmin, async (req, res) => {
    try {
      const updated = await dbAdapter.sendCustomQuote(req.params.id, req.body);
      if (!updated) return res.status(404).json({ error: 'Custom order not found', code: 'NOT_FOUND' });
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to send custom quote', code: 'SERVER_ERROR' });
    }
  });

  app.post('/api/custom-orders/:id/message', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { senderName, message } = req.body;
      const senderRole = req.user?.role === 'ADMIN' ? 'ADMIN' : 'CUSTOMER';
      const updated = await dbAdapter.addCustomOrderMessage(
        req.params.id,
        { sender: senderRole, senderName: senderName || req.user?.name || 'User', message }
      );
      if (!updated) return res.status(404).json({ error: 'Custom order not found', code: 'NOT_FOUND' });
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to add message', code: 'SERVER_ERROR' });
    }
  });

  // Razorpay Order Creation Endpoint (Server-Side Price Calculation)
  app.post('/api/payment/create-order', rateLimiter(15, 60000), async (req: AuthenticatedRequest, res) => {
    try {
      const { items, couponCode, customOrderId } = req.body;
      let calculatedSubtotal = 0;

      if (customOrderId) {
        const customOrder = await dbAdapter.getCustomOrderById(customOrderId);
        if (!customOrder || !customOrder.quote) {
          return res.status(400).json({ error: 'Valid custom order quote required for payment.', code: 'INVALID_QUOTE' });
        }
        calculatedSubtotal = customOrder.quote.totalAmount;
      } else if (Array.isArray(items) && items.length > 0) {
        for (const item of items) {
          const product = await dbAdapter.getProductBySlug(item.productId || item.slug || item.id);
          if (product) {
            calculatedSubtotal += product.price * (Number(item.quantity) || 1);
          }
        }
      } else {
        return res.status(400).json({ error: 'Cart items or custom order ID required.', code: 'INVALID_CART' });
      }

      let discount = 0;
      if (couponCode) {
        const couponResult = await dbAdapter.validateCoupon(couponCode, calculatedSubtotal);
        if ('valid' in couponResult && couponResult.valid) {
          discount = couponResult.discountValue;
        }
      }

      const settings = await dbAdapter.getSettings();
      const shippingFee = calculatedSubtotal > (settings.freeShippingThreshold || 2999) ? 0 : (settings.shippingFee || 150);
      const tax = Math.round((calculatedSubtotal - discount) * 0.05);
      const authoritativeTotalInRupees = Math.max(10, calculatedSubtotal - discount + shippingFee + tax);

      const receipt = `rcpt_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

      const order = await createRazorpayOrder({
        amountInRupees: authoritativeTotalInRupees,
        receipt,
        notes: {
          userId: req.user?.id || 'guest',
          customOrderId: customOrderId || '',
        }
      });

      res.json({
        ...order,
        authoritativeTotalInRupees,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to create payment order', code: 'PAYMENT_ERROR' });
    }
  });

  // Razorpay Signature Verification Endpoint
  app.post('/api/payment/verify', rateLimiter(15, 60000), async (req: AuthenticatedRequest, res) => {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderData } = req.body;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({ success: false, error: 'Invalid payment verification payload.', code: 'INVALID_PAYLOAD' });
    }

    const isVerified = verifyRazorpayPaymentSignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    });

    if (!isVerified) {
      return res.status(400).json({ success: false, error: 'Razorpay signature verification failed.', code: 'INVALID_SIGNATURE' });
    }

    try {
      if (orderData?.items && Array.isArray(orderData.items)) {
        await dbAdapter.deductInventory(orderData.items);
      }

      const createdOrder = await dbAdapter.createOrder({
        ...orderData,
        userId: req.user?.id,
        status: 'CONFIRMED',
        paymentStatus: 'PAID',
        paymentMethod: 'ONLINE_RAZORPAY',
      });

      res.json({ success: true, order: createdOrder });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message || 'Payment verification failed on server.', code: 'SERVER_ERROR' });
    }
  });

  // Razorpay Webhook Endpoint
  app.post('/api/webhooks/razorpay', async (req, res) => {
    const signature = req.headers['x-razorpay-signature'] as string;
    const rawBody = req.body;

    if (signature) {
      const isValid = verifyRazorpayWebhookSignature(rawBody, signature);
      if (!isValid) {
        return res.status(400).json({ error: 'Invalid webhook signature' });
      }
    } else {
      return res.status(400).json({ error: 'Missing webhook signature' });
    }

    try {
      const event = JSON.parse(rawBody.toString());
      const eventId = event.event_id || event.payload?.payment?.entity?.id || `${Date.now()}`;

      if (processedWebhookEvents.has(eventId)) {
        return res.json({ status: 'ok', deduplicated: true });
      }

      processedWebhookEvents.add(eventId);

      if (event.event === 'payment.captured' || event.event === 'order.paid') {
        const paymentEntity = event.payload.payment.entity;
        console.log(`Razorpay Webhook Verified: Payment ${paymentEntity.id} captured successfully.`);
      }

      res.json({ status: 'ok' });
    } catch {
      res.status(400).json({ error: 'Invalid webhook payload' });
    }
  });

  // Orders API
  app.get('/api/orders', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user?.role === 'ADMIN' ? undefined : req.user?.id;
      const orders = await dbAdapter.getOrders(userId);
      res.json(orders);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch orders', code: 'SERVER_ERROR' });
    }
  });

  app.get('/api/track/:code', async (req, res) => {
    try {
      const code = req.params.code;
      const order = await dbAdapter.getOrderByNumber(code);
      if (order) {
        return res.json({ type: 'STANDARD_ORDER', order });
      }

      const customOrder = await dbAdapter.getCustomOrderById(code);
      if (customOrder) {
        return res.json({ type: 'CUSTOM_ORDER', customOrder });
      }

      return res.status(404).json({ error: 'Order or request not found', code: 'NOT_FOUND' });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Tracking failed', code: 'SERVER_ERROR' });
    }
  });

  app.get('/api/orders/track/:id', async (req, res) => {
    try {
      const order = await dbAdapter.getOrderByNumber(req.params.id);
      if (!order) return res.status(404).json({ error: 'Order not found', code: 'NOT_FOUND' });
      res.json(order);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Tracking failed', code: 'SERVER_ERROR' });
    }
  });

  app.post('/api/orders', rateLimiter(10, 60000), async (req: AuthenticatedRequest, res) => {
    try {
      const created = await dbAdapter.createOrder({
        ...req.body,
        userId: req.user?.id,
      });
      res.status(201).json(created);
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to create order', code: 'CREATE_FAILED' });
    }
  });

  app.put('/api/orders/:id/status', requireAdmin, async (req, res) => {
    try {
      const { status, paymentStatus, trackingCarrier, trackingNumber, trackingUrl } = req.body;
      const updated = await dbAdapter.updateOrderStatus(req.params.id, {
        status: status as OrderStatus,
        paymentStatus: paymentStatus as PaymentStatus,
        trackingCarrier,
        trackingNumber,
        trackingUrl,
      });
      if (!updated) return res.status(404).json({ error: 'Order not found', code: 'NOT_FOUND' });
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to update order status', code: 'SERVER_ERROR' });
    }
  });

  // Reviews API
  app.get('/api/reviews', async (req, res) => {
    try {
      const { productId } = req.query;
      const reviews = await dbAdapter.getReviews(productId ? String(productId) : undefined);
      res.json(reviews);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch reviews', code: 'SERVER_ERROR' });
    }
  });

  app.post('/api/reviews', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const rev = await dbAdapter.submitReview({
        ...req.body,
        userId: req.user?.id,
      });
      res.status(201).json(rev);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to submit review', code: 'SERVER_ERROR' });
    }
  });

  // Coupons API
  app.get('/api/coupons', async (req, res) => {
    try {
      const coupons = await dbAdapter.getCoupons();
      res.json(coupons);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch coupons', code: 'SERVER_ERROR' });
    }
  });

  app.post('/api/coupons/validate', async (req, res) => {
    try {
      const { code, cartTotal } = req.body;
      const result = await dbAdapter.validateCoupon(code, Number(cartTotal) || 0);
      if ('error' in result) {
        return res.status(400).json({ error: result.error, code: 'INVALID_COUPON' });
      }
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to validate coupon', code: 'SERVER_ERROR' });
    }
  });

  app.post('/api/coupons', requireAdmin, async (req, res) => {
    try {
      const coupon = await dbAdapter.createCoupon(req.body);
      res.status(201).json(coupon);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to create coupon', code: 'SERVER_ERROR' });
    }
  });

  // Gallery API
  app.get('/api/gallery', async (req, res) => {
    try {
      const gallery = await dbAdapter.getGallery();
      res.json(gallery);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch gallery', code: 'SERVER_ERROR' });
    }
  });

  app.post('/api/gallery', requireAdmin, async (req, res) => {
    try {
      const gp = await dbAdapter.createGalleryProject(req.body);
      res.status(201).json(gp);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to create gallery project', code: 'SERVER_ERROR' });
    }
  });

  // Private Signed URL retrieval endpoint for custom designs
  app.get('/api/storage/signed-url', requireAuth, async (req: AuthenticatedRequest, res) => {
    const { path: storagePath } = req.query;
    if (!storagePath || typeof storagePath !== 'string') {
      return res.status(400).json({ error: 'Storage path is required', code: 'INVALID_INPUT' });
    }

    try {
      const signedUrl = await getSignedUrlForCustomFile(storagePath);
      res.json({ signedUrl });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to generate signed URL', code: 'SIGNED_URL_FAILED' });
    }
  });

  // File Upload Endpoint
  app.post('/api/upload', rateLimiter(10, 60000), async (req: AuthenticatedRequest, res) => {
    const { filename, fileData, bucket, isPrivate, customOrderId } = req.body;
    if (!fileData) {
      return res.status(400).json({ error: 'No file data provided', code: 'MISSING_FILE' });
    }

    try {
      const result = await uploadFileToStorage({
        filename: filename || 'file.png',
        fileData,
        bucket: bucket || 'custom-designs',
        userId: req.user?.id,
        customOrderId,
        isPrivate: isPrivate || bucket === 'custom-designs',
      });
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to upload file', code: 'UPLOAD_FAILED' });
    }
  });

  // Audit Logs & Analytics
  app.get('/api/audit-logs', requireAdmin, async (req, res) => {
    try {
      const logs = await dbAdapter.getAuditLogs();
      res.json(logs);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch audit logs', code: 'SERVER_ERROR' });
    }
  });

  app.get('/api/analytics', requireAdmin, async (req, res) => {
    try {
      const analytics = await dbAdapter.getAnalytics();
      res.json(analytics);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch analytics', code: 'SERVER_ERROR' });
    }
  });

  // Order Admin Notes
  app.get('/api/orders/:id/notes', requireAdmin, async (req, res) => {
    try {
      const notes = await dbAdapter.getOrderAdminNotes(req.params.id);
      res.json(notes);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch notes', code: 'SERVER_ERROR' });
    }
  });

  app.post('/api/orders/:id/notes', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const { note } = req.body;
      const created = await dbAdapter.addOrderAdminNote(req.params.id, note, req.user?.id, req.user?.email);
      res.status(201).json(created);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to add note', code: 'SERVER_ERROR' });
    }
  });

  // Inventory Controls & Movements
  app.get('/api/inventory/movements', requireAdmin, async (req, res) => {
    try {
      const movements = await dbAdapter.getInventoryMovements();
      res.json(movements);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch movements', code: 'SERVER_ERROR' });
    }
  });

  app.post('/api/inventory/adjust', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const { productId, variantId, quantity, reason } = req.body;
      const movement = await dbAdapter.logInventoryAdjustment(productId, Number(quantity) || 0, reason || 'Manual Adjustment', variantId, req.user?.id);
      res.status(201).json(movement);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to adjust inventory', code: 'SERVER_ERROR' });
    }
  });

  // Shipments API
  app.post('/api/shipments', requireAdmin, async (req, res) => {
    try {
      const { orderId, carrier, trackingNumber, trackingUrl, status } = req.body;
      const shipment = await dbAdapter.createOrUpdateShipment(orderId, carrier, trackingNumber, trackingUrl, status);
      res.status(201).json(shipment);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to create shipment', code: 'SERVER_ERROR' });
    }
  });

  // Customer CRM API
  app.get('/api/customers', requireAdmin, async (req, res) => {
    try {
      const { search, page, limit } = req.query;
      const result = await dbAdapter.getCustomersCRM(
        search ? String(search) : undefined,
        Number(page) || 1,
        Number(limit) || 10
      );
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch customer directory', code: 'SERVER_ERROR' });
    }
  });

  app.get('/api/customers/:id', requireAdmin, async (req, res) => {
    try {
      const detail = await dbAdapter.getCustomerCRMDetail(req.params.id);
      res.json(detail);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch customer profile', code: 'SERVER_ERROR' });
    }
  });

  // Media Library API
  app.get('/api/media', requireAdmin, async (req, res) => {
    try {
      const media = await dbAdapter.getMediaAssets();
      res.json(media);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch media assets', code: 'SERVER_ERROR' });
    }
  });

  // --- VITE MIDDLEWARE / STATIC PRODUCTION SERVING ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Z Embroidery backend server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
