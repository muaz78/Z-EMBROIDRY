import crypto from 'crypto';
import {
  Product,
  Collection,
  CustomOrder,
  CustomQuote,
  Order,
  Review,
  Coupon,
  GalleryProject,
  StoreSettings,
  AuditLog,
  CustomOrderStatus,
  OrderStatus,
  PaymentStatus,
  Address,
  OrderAdminNote,
  InventoryMovement,
  Shipment,
  CustomerProfileSummary
} from '../types';
import { initialStoreSettings } from '../data/initialData';
import { getSupabase } from './supabase';

function requireSupabase() {
  const supabase = getSupabase();
  if (!supabase) {
    throw new Error('Database service unavailable. Supabase PostgreSQL must be configured.');
  }
  return supabase;
}

export const dbAdapter = {
  // STORE SETTINGS
  async getSettings(): Promise<StoreSettings> {
    const supabase = requireSupabase();
    const { data, error } = await supabase.from('store_settings').select('*');
    if (error) {
      console.error('Supabase getSettings error:', error);
      throw new Error(`Failed to fetch store settings: ${error.message}`);
    }

    if (data && data.length > 0) {
      const settingsObj: Record<string, any> = {};
      data.forEach(item => {
        settingsObj[item.key] = item.value;
      });
      return { ...initialStoreSettings, ...settingsObj };
    }

    return initialStoreSettings;
  },

  async updateSettings(newSettings: Partial<StoreSettings>): Promise<StoreSettings> {
    const supabase = requireSupabase();
    for (const [key, value] of Object.entries(newSettings)) {
      const { error } = await supabase
        .from('store_settings')
        .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'key' });
      if (error) {
        throw new Error(`Failed to update setting ${key}: ${error.message}`);
      }
    }

    await this.addAuditLog('ADMIN', 'UPDATE_SETTINGS', 'StoreSettings', '1', JSON.stringify(newSettings));
    return this.getSettings();
  },

  // PRODUCTS
  async getProducts(filters?: {
    category?: string;
    collection?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: string;
  }): Promise<Product[]> {
    const supabase = requireSupabase();
    let query = supabase.from('products').select('*');
    if (filters?.category) query = query.eq('category', filters.category);
    if (filters?.minPrice !== undefined) query = query.gte('price', filters.minPrice);
    if (filters?.maxPrice !== undefined) query = query.lte('price', filters.maxPrice);

    const { data, error } = await query;
    if (error) {
      console.error('Supabase getProducts error:', error);
      throw new Error(`Failed to fetch products: ${error.message}`);
    }

    if (!data || data.length === 0) {
      return [];
    }

    let list: Product[] = data.map(item => ({
      id: item.id,
      name: item.name,
      slug: item.slug,
      description: item.description,
      shortDescription: item.short_description || '',
      price: Number(item.price),
      compareAtPrice: item.compare_at_price ? Number(item.compare_at_price) : undefined,
      sku: item.sku || `ZE-SKU-${item.id.slice(0, 8)}`,
      category: item.category,
      collectionId: item.collection_id,
      collectionName: item.collection_name,
      material: item.material || 'Silk / Cotton',
      embroideryType: item.embroidery_type || 'Zardozi',
      variants: item.variants || [{ id: `v-${item.id}`, size: 'M', color: 'Ivory', stock: item.stock || 10 }],
      sizes: item.sizes || ['Free Size'],
      colors: item.colors || ['Ivory'],
      stock: item.stock || 0,
      images: item.images || [],
      careInstructions: item.care_instructions || 'Dry clean only',
      shippingInfo: item.shipping_information || 'Ships in 3-5 days',
      returnInfo: item.return_information || '7-day return policy',
      tags: item.tags || [],
      isFeatured: Boolean(item.featured),
      isNew: Boolean(item.is_new),
      isBestseller: Boolean(item.is_bestseller),
      isPublished: Boolean(item.published),
      rating: item.rating ? Number(item.rating) : 5.0,
      reviewCount: item.reviews_count || 0,
      createdAt: item.created_at,
    }));

    if (filters?.collection) {
      list = list.filter(
        p => p.collectionName?.toLowerCase() === filters.collection?.toLowerCase() || p.collectionId === filters.collection
      );
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    if (filters?.sort === 'price-low') list.sort((a, b) => a.price - b.price);
    else if (filters?.sort === 'price-high') list.sort((a, b) => b.price - a.price);
    else if (filters?.sort === 'newest')
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    else if (filters?.sort === 'rating') list.sort((a, b) => b.rating - a.rating);

    return list;
  },

  async getProductBySlug(slugOrId: string): Promise<Product | undefined> {
    const supabase = requireSupabase();
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .or(`slug.eq.${slugOrId},id.eq.${slugOrId}`)
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      return undefined;
    }

    return {
      id: data.id,
      name: data.name,
      slug: data.slug,
      description: data.description,
      shortDescription: data.short_description || '',
      price: Number(data.price),
      compareAtPrice: data.compare_at_price ? Number(data.compare_at_price) : undefined,
      sku: data.sku || `ZE-SKU-${data.id.slice(0, 8)}`,
      category: data.category,
      collectionId: data.collection_id,
      collectionName: data.collection_name,
      material: data.material || 'Silk / Cotton',
      embroideryType: data.embroidery_type || 'Zardozi',
      variants: data.variants || [{ id: `v-${data.id}`, size: 'M', color: 'Ivory', stock: data.stock || 10 }],
      sizes: data.sizes || ['Free Size'],
      colors: data.colors || ['Ivory'],
      stock: data.stock || 0,
      images: data.images || [],
      careInstructions: data.care_instructions || 'Dry clean only',
      shippingInfo: data.shipping_information || 'Ships in 3-5 days',
      returnInfo: data.return_information || '7-day return policy',
      tags: data.tags || [],
      isFeatured: Boolean(data.featured),
      isNew: Boolean(data.is_new),
      isBestseller: Boolean(data.is_bestseller),
      isPublished: Boolean(data.published),
      rating: data.rating ? Number(data.rating) : 5.0,
      reviewCount: data.reviews_count || 0,
      createdAt: data.created_at,
    };
  },

  async createProduct(data: Partial<Product>): Promise<Product> {
    const supabase = requireSupabase();
    const id = crypto.randomUUID();
    const slug = data.slug || (data.name ? data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : id);

    const newProd: Product = {
      id,
      name: data.name || 'Custom Embroidered Piece',
      slug,
      description: data.description || '',
      shortDescription: data.shortDescription || '',
      price: Math.round(Number(data.price) || 2499),
      compareAtPrice: data.compareAtPrice ? Math.round(Number(data.compareAtPrice)) : undefined,
      sku: data.sku || `ZE-${id.substring(0, 8).toUpperCase()}`,
      category: data.category || 'Traditional Wear',
      collectionId: data.collectionId,
      collectionName: data.collectionName,
      material: data.material || 'Pure Cotton / Silk',
      embroideryType: data.embroideryType || 'Resham & Zardozi',
      sizes: Array.isArray(data.sizes) ? data.sizes : ['Free Size'],
      colors: Array.isArray(data.colors) ? data.colors : ['Ivory'],
      variants: Array.isArray(data.variants) ? data.variants : [{ id: `v-${id}`, size: 'Free Size', color: 'Ivory', stock: Number(data.stock) || 10 }],
      stock: data.stock !== undefined ? Number(data.stock) : 10,
      images: Array.isArray(data.images) && data.images.length > 0 ? data.images : ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80'],
      careInstructions: data.careInstructions || 'Dry Clean Only',
      shippingInfo: data.shippingInfo || 'Dispatched in 3-5 business days.',
      returnInfo: data.returnInfo || '7-day return policy for unused non-custom items.',
      tags: Array.isArray(data.tags) ? data.tags : ['handcrafted'],
      isFeatured: Boolean(data.isFeatured),
      isNew: Boolean(data.isNew),
      isBestseller: Boolean(data.isBestseller),
      isPublished: data.isPublished !== undefined ? Boolean(data.isPublished) : true,
      rating: 5,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    };

    const { error } = await supabase.from('products').insert([{
      id: newProd.id,
      name: newProd.name,
      slug: newProd.slug,
      description: newProd.description,
      short_description: newProd.shortDescription,
      price: newProd.price,
      compare_at_price: newProd.compareAtPrice,
      sku: newProd.sku,
      category: newProd.category,
      collection_id: newProd.collectionId,
      collection_name: newProd.collectionName,
      material: newProd.material,
      embroidery_type: newProd.embroideryType,
      care_instructions: newProd.careInstructions,
      shipping_information: newProd.shippingInfo,
      return_information: newProd.returnInfo,
      featured: newProd.isFeatured,
      is_new: newProd.isNew,
      is_bestseller: newProd.isBestseller,
      published: newProd.isPublished,
      stock: newProd.stock,
      images: newProd.images,
      sizes: newProd.sizes,
      colors: newProd.colors,
      tags: newProd.tags,
    }]);

    if (error) {
      throw new Error(`Failed to create product in database: ${error.message}`);
    }

    await this.addAuditLog('ADMIN', 'CREATE_PRODUCT', 'Product', newProd.id, newProd.name);
    return newProd;
  },

  async updateProduct(id: string, data: Partial<Product>): Promise<Product | undefined> {
    const supabase = requireSupabase();
    const existing = await this.getProductBySlug(id);
    if (!existing) return undefined;

    const { error } = await supabase.from('products').update({
      name: data.name !== undefined ? data.name : existing.name,
      price: data.price !== undefined ? Math.round(Number(data.price)) : existing.price,
      description: data.description !== undefined ? data.description : existing.description,
      category: data.category !== undefined ? data.category : existing.category,
      stock: data.stock !== undefined ? Number(data.stock) : existing.stock,
      published: data.isPublished !== undefined ? Boolean(data.isPublished) : existing.isPublished,
      images: data.images !== undefined ? data.images : existing.images,
      updated_at: new Date().toISOString(),
    }).eq('id', existing.id);

    if (error) {
      throw new Error(`Failed to update product ${id}: ${error.message}`);
    }

    await this.addAuditLog('ADMIN', 'UPDATE_PRODUCT', 'Product', existing.id, data.name || existing.name);
    return this.getProductBySlug(existing.id);
  },

  async deleteProduct(id: string): Promise<boolean> {
    const supabase = requireSupabase();
    const existing = await this.getProductBySlug(id);
    if (!existing) return false;

    const { error } = await supabase.from('products').delete().eq('id', existing.id);
    if (error) {
      throw new Error(`Failed to delete product ${id}: ${error.message}`);
    }

    await this.addAuditLog('ADMIN', 'DELETE_PRODUCT', 'Product', existing.id, existing.name);
    return true;
  },

  // COLLECTIONS
  async getCollections(): Promise<Collection[]> {
    const supabase = requireSupabase();
    const { data, error } = await supabase.from('collections').select('*');
    if (error) {
      throw new Error(`Failed to fetch collections: ${error.message}`);
    }

    if (!data || data.length === 0) {
      return [];
    }

    return data.map(item => ({
      id: item.id,
      name: item.name || item.title,
      slug: item.slug,
      description: item.description,
      image: item.image_url || '',
      isFeatured: Boolean(item.is_featured),
      isPublished: Boolean(item.is_published),
    }));
  },

  async createCollection(data: Partial<Collection>): Promise<Collection> {
    const supabase = requireSupabase();
    const id = crypto.randomUUID();
    const newCol: Collection = {
      id,
      name: data.name || 'New Collection',
      slug: data.slug || (data.name ? data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : id),
      description: data.description || '',
      image: data.image || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
      isFeatured: Boolean(data.isFeatured),
      isPublished: data.isPublished !== undefined ? Boolean(data.isPublished) : true,
    };

    const { error } = await supabase.from('collections').insert([{
      id: newCol.id,
      title: newCol.name,
      name: newCol.name,
      slug: newCol.slug,
      description: newCol.description,
      image_url: newCol.image,
      is_featured: newCol.isFeatured,
      is_published: newCol.isPublished,
    }]);

    if (error) {
      throw new Error(`Failed to create collection: ${error.message}`);
    }

    await this.addAuditLog('ADMIN', 'CREATE_COLLECTION', 'Collection', newCol.id, newCol.name);
    return newCol;
  },

  // ATOMIC INVENTORY CONCURRENCY
  async deductInventory(items: { productId: string; variantId?: string; quantity: number }[]): Promise<boolean> {
    const supabase = requireSupabase();
    for (const item of items) {
      if (!item.productId) continue;

      const { data: prod, error: prodErr } = await supabase
        .from('products')
        .select('stock, name')
        .eq('id', item.productId)
        .single();

      if (prodErr || !prod) {
        throw new Error(`Product not found for inventory deduction: ${item.productId}`);
      }

      if (prod.stock < item.quantity) {
        throw new Error(`Insufficient stock for "${prod.name}". Available: ${prod.stock}, requested: ${item.quantity}`);
      }

      const { data: updated, error: updateErr } = await supabase
        .from('products')
        .update({ stock: prod.stock - item.quantity })
        .eq('id', item.productId)
        .gte('stock', item.quantity)
        .select();

      if (updateErr || !updated || updated.length === 0) {
        throw new Error(`Concurrency stock update failed for "${prod.name}". Please try again.`);
      }
    }
    return true;
  },

  // ORDERS
  async getOrders(userId?: string): Promise<Order[]> {
    const supabase = requireSupabase();
    let query = supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (userId) query = query.eq('user_id', userId);

    const { data, error } = await query;
    if (error) {
      throw new Error(`Failed to fetch orders: ${error.message}`);
    }

    if (!data) return [];

    return data.map(o => ({
      id: o.id,
      orderNumber: o.order_number,
      userId: o.user_id,
      customerName: o.customer_name,
      customerEmail: o.customer_email,
      customerPhone: o.customer_phone,
      shippingAddress: o.shipping_address,
      items: o.items || [],
      subtotal: Number(o.subtotal),
      discount: Number(o.discount),
      shippingFee: Number(o.shipping_fee),
      tax: Number(o.tax),
      totalAmount: Number(o.total_amount),
      status: o.status as OrderStatus,
      paymentStatus: o.payment_status as PaymentStatus,
      couponCode: o.coupon_code,
      trackingCarrier: o.tracking_carrier,
      trackingNumber: o.tracking_number,
      trackingUrl: o.tracking_url,
      orderType: o.order_type || 'NORMAL',
      timeline: [
        {
          status: o.status as OrderStatus,
          title: 'Order Status Update',
          description: `Current status: ${o.status}`,
          timestamp: o.created_at,
        }
      ],
      createdAt: o.created_at,
      updatedAt: o.updated_at,
    }));
  },

  async getOrderByNumber(codeOrNumber: string): Promise<Order | undefined> {
    const supabase = requireSupabase();
    const clean = codeOrNumber.trim().toUpperCase();

    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .or(`order_number.ilike.${clean},id.eq.${codeOrNumber}`)
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      return undefined;
    }

    return {
      id: data.id,
      orderNumber: data.order_number,
      userId: data.user_id,
      customerName: data.customer_name,
      customerEmail: data.customer_email,
      customerPhone: data.customer_phone,
      shippingAddress: data.shipping_address,
      items: data.items || [],
      subtotal: Number(data.subtotal),
      discount: Number(data.discount),
      shippingFee: Number(data.shipping_fee),
      tax: Number(data.tax),
      totalAmount: Number(data.total_amount),
      status: data.status as OrderStatus,
      paymentStatus: data.payment_status as PaymentStatus,
      couponCode: data.coupon_code,
      trackingCarrier: data.tracking_carrier,
      trackingNumber: data.tracking_number,
      trackingUrl: data.tracking_url,
      orderType: data.order_type || 'NORMAL',
      timeline: [
        {
          status: data.status as OrderStatus,
          title: 'Order Status Update',
          description: `Current status: ${data.status}`,
          timestamp: data.created_at,
        }
      ],
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  },

  async createOrder(data: Partial<Order>): Promise<Order> {
    const supabase = requireSupabase();
    const id = crypto.randomUUID();
    const year = new Date().getFullYear();
    const randomCount = Math.floor(100000 + Math.random() * 900000);
    const orderNumber = `ZE-${year}-${randomCount}`;

    const defaultAddress: Address = {
      fullName: data.customerName || 'Customer',
      phone: data.customerPhone || '+91 9876543210',
      street: '123 Heritage Lane',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110001',
      country: 'India',
    };

    // Historical order item snapshots
    const snapshotItems = (data.items || []).map((item: any) => ({
      productId: item.productId || item.product?.id || item.id || '',
      productNameSnapshot: item.productName || item.product?.name || 'Handcrafted Embroidered Piece',
      skuSnapshot: item.sku || item.product?.sku || 'ZE-SKU',
      variantSnapshot: (item.size || item.selectedSize) && (item.color || item.selectedColor)
        ? `${item.size || item.selectedSize} / ${item.color || item.selectedColor}`
        : 'Free Size',
      priceSnapshot: Math.round(item.unitPrice || item.product?.price || 0),
      quantity: item.quantity || 1,
    }));

    const newOrder: Order = {
      id,
      orderNumber,
      userId: data.userId || undefined,
      customerName: data.customerName || 'Valued Customer',
      customerEmail: data.customerEmail || 'customer@example.com',
      customerPhone: data.customerPhone || '+91 9876543210',
      shippingAddress: data.shippingAddress || defaultAddress,
      items: data.items || [],
      subtotal: Math.round(data.subtotal || 2499),
      discount: Math.round(data.discount || 0),
      shippingFee: Math.round(data.shippingFee !== undefined ? data.shippingFee : 150),
      tax: Math.round(data.tax || 0),
      totalAmount: Math.round(data.totalAmount || 2649),
      status: data.status || 'CONFIRMED',
      paymentStatus: data.paymentStatus || 'PENDING',
      couponCode: data.couponCode,
      orderType: data.orderType || 'NORMAL',
      timeline: [
        {
          status: data.status || 'CONFIRMED',
          title: 'Order Confirmed',
          description: 'Your order was successfully received.',
          timestamp: new Date().toISOString(),
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const { error } = await supabase.from('orders').insert([{
      id: newOrder.id,
      order_number: newOrder.orderNumber,
      user_id: newOrder.userId || null,
      customer_name: newOrder.customerName,
      customer_email: newOrder.customerEmail,
      customer_phone: newOrder.customerPhone,
      shipping_address: newOrder.shippingAddress,
      items: snapshotItems,
      subtotal: newOrder.subtotal,
      discount: newOrder.discount,
      shipping_fee: newOrder.shippingFee,
      tax: newOrder.tax,
      total_amount: newOrder.totalAmount,
      order_type: newOrder.orderType,
      status: newOrder.status,
      payment_status: newOrder.paymentStatus,
      coupon_code: newOrder.couponCode,
    }]);

    if (error) {
      throw new Error(`Failed to create order in database: ${error.message}`);
    }

    await this.addAuditLog('CUSTOMER', 'CREATE_ORDER', 'Order', newOrder.id, `Order ${newOrder.orderNumber} placed for ₹${newOrder.totalAmount}`);
    return newOrder;
  },

  async updateOrderStatus(orderId: string, payload: {
    status: OrderStatus;
    paymentStatus?: PaymentStatus;
    trackingCarrier?: string;
    trackingNumber?: string;
    trackingUrl?: string;
  }): Promise<Order | undefined> {
    const supabase = requireSupabase();
    const existing = await this.getOrderByNumber(orderId);
    if (!existing) return undefined;

    const updatedAt = new Date().toISOString();
    const { error } = await supabase.from('orders').update({
      status: payload.status,
      payment_status: payload.paymentStatus || existing.paymentStatus,
      tracking_carrier: payload.trackingCarrier || existing.trackingCarrier,
      tracking_number: payload.trackingNumber || existing.trackingNumber,
      tracking_url: payload.trackingUrl || existing.trackingUrl,
      updated_at: updatedAt,
    }).eq('id', existing.id);

    if (error) {
      throw new Error(`Failed to update order status: ${error.message}`);
    }

    await this.addAuditLog('ADMIN', 'UPDATE_ORDER_STATUS', 'Order', existing.id, `Status updated to ${payload.status}`);
    return this.getOrderByNumber(existing.id);
  },

  // CUSTOM EMBROIDERY ORDERS
  async getCustomOrders(userId?: string): Promise<CustomOrder[]> {
    const supabase = requireSupabase();
    let query = supabase.from('custom_orders').select('*').order('created_at', { ascending: false });
    if (userId) query = query.eq('user_id', userId);

    const { data, error } = await query;
    if (error) {
      throw new Error(`Failed to fetch custom orders: ${error.message}`);
    }

    if (!data) return [];

    return data.map(co => ({
      id: co.id,
      requestCode: co.request_code,
      userId: co.user_id || undefined,
      customerName: co.customer_name,
      customerEmail: co.customer_email,
      customerPhone: co.customer_phone,
      category: co.category,
      productType: co.product_type,
      size: co.size,
      threadColors: co.thread_colors || [],
      placement: co.placement,
      dimensions: co.dimensions,
      personalizationText: co.personalization_text,
      instructions: co.instructions,
      designFiles: co.design_files || [],
      status: co.status as CustomOrderStatus,
      messages: [],
      createdAt: co.created_at,
      updatedAt: co.updated_at,
    }));
  },

  async getCustomOrderById(id: string): Promise<CustomOrder | undefined> {
    const supabase = requireSupabase();
    const clean = id.trim().toUpperCase();

    const { data, error } = await supabase
      .from('custom_orders')
      .select('*')
      .or(`request_code.ilike.${clean},id.eq.${id}`)
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      return undefined;
    }

    return {
      id: data.id,
      requestCode: data.request_code,
      userId: data.user_id || undefined,
      customerName: data.customer_name,
      customerEmail: data.customer_email,
      customerPhone: data.customer_phone,
      category: data.category,
      productType: data.product_type,
      size: data.size,
      threadColors: data.thread_colors || [],
      placement: data.placement,
      dimensions: data.dimensions,
      personalizationText: data.personalization_text,
      instructions: data.instructions,
      designFiles: data.design_files || [],
      status: data.status as CustomOrderStatus,
      messages: [],
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  },

  async submitCustomOrder(data: Partial<CustomOrder>): Promise<CustomOrder> {
    const supabase = requireSupabase();
    const id = crypto.randomUUID();
    const year = new Date().getFullYear();
    const randomCount = Math.floor(1000 + Math.random() * 9000);
    const requestCode = `ZC-${year}-${randomCount}`;

    const newCustomOrder: CustomOrder = {
      id,
      requestCode,
      userId: data.userId || undefined,
      customerName: data.customerName || 'Valued Client',
      customerEmail: data.customerEmail || 'client@example.com',
      customerPhone: data.customerPhone || '+91 9876543210',
      category: data.category || 'Bridal Dupatta',
      productType: data.productType || data.category || 'Bridal Dupatta',
      size: data.size || 'Custom',
      threadColors: data.threadColors || ['Gold', 'Crimson'],
      placement: data.placement || 'All Over Border',
      dimensions: data.dimensions || '2.5m x 1m',
      personalizationText: data.personalizationText || '',
      instructions: data.instructions || 'Handcrafted bespoke embroidery with premium threads.',
      designFiles: data.designFiles || [],
      status: 'SUBMITTED' as CustomOrderStatus,
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'ADMIN',
          senderName: 'Master Artisan Studio',
          message: `Greetings! We have received your custom embroidery request (${requestCode}). Our head artisan is reviewing your artwork and specifications.`,
          createdAt: new Date().toISOString(),
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const { error } = await supabase.from('custom_orders').insert([{
      id: newCustomOrder.id,
      request_code: newCustomOrder.requestCode,
      user_id: data.userId || null,
      customer_name: newCustomOrder.customerName,
      customer_email: newCustomOrder.customerEmail,
      customer_phone: newCustomOrder.customerPhone,
      category: newCustomOrder.category,
      product_type: newCustomOrder.productType,
      size: newCustomOrder.size,
      thread_colors: newCustomOrder.threadColors,
      placement: newCustomOrder.placement,
      dimensions: newCustomOrder.dimensions,
      personalization_text: newCustomOrder.personalizationText,
      instructions: newCustomOrder.instructions,
      design_files: newCustomOrder.designFiles,
      status: newCustomOrder.status,
    }]);

    if (error) {
      throw new Error(`Failed to submit custom order to database: ${error.message}`);
    }

    await this.addAuditLog('CUSTOMER', 'SUBMIT_CUSTOM_ORDER', 'CustomOrder', id, `Request ${requestCode} submitted.`);
    return newCustomOrder;
  },

  async updateCustomOrderStatus(id: string, status: CustomOrderStatus): Promise<CustomOrder | undefined> {
    const supabase = requireSupabase();
    const customOrder = await this.getCustomOrderById(id);
    if (!customOrder) return undefined;

    const updatedAt = new Date().toISOString();
    const { error } = await supabase.from('custom_orders').update({
      status,
      updated_at: updatedAt,
    }).eq('id', customOrder.id);

    if (error) {
      throw new Error(`Failed to update custom order status: ${error.message}`);
    }

    await this.addAuditLog('ADMIN', 'UPDATE_CUSTOM_ORDER_STATUS', 'CustomOrder', customOrder.id, `Status changed to ${status}`);
    return this.getCustomOrderById(customOrder.id);
  },

  async sendCustomQuote(id: string, quoteData: Partial<CustomQuote>): Promise<CustomOrder | undefined> {
    const supabase = requireSupabase();
    const customOrder = await this.getCustomOrderById(id);
    if (!customOrder) return undefined;

    const quoteId = crypto.randomUUID();
    const quote: CustomQuote = {
      id: quoteId,
      customOrderId: customOrder.id,
      productFee: Math.round(quoteData.productFee || 2000),
      embroideryFee: Math.round(quoteData.embroideryFee || 2500),
      customizationFee: Math.round(quoteData.customizationFee || 500),
      shippingFee: Math.round(quoteData.shippingFee || 150),
      discount: Math.round(quoteData.discount || 0),
      totalAmount: Math.round(quoteData.totalAmount || 5150),
      adminNotes: quoteData.adminNotes || 'Includes artisan digitizing, hand embellishments, and express delivery.',
      validUntil: quoteData.validUntil || new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    const { error } = await supabase.from('quotes').upsert([{
      id: quote.id,
      custom_order_id: customOrder.id,
      subtotal: quote.productFee + quote.embroideryFee + quote.customizationFee,
      discount: quote.discount,
      shipping: quote.shippingFee,
      tax: 0,
      total_amount: quote.totalAmount,
      notes: quote.adminNotes,
      status: 'PENDING',
    }]);

    if (error) {
      throw new Error(`Failed to save quote in database: ${error.message}`);
    }

    await this.updateCustomOrderStatus(customOrder.id, 'QUOTE_SENT' as CustomOrderStatus);

    await this.addAuditLog('ADMIN', 'SEND_QUOTE', 'CustomOrder', customOrder.id, `Quote sent for ₹${quote.totalAmount}`);
    const updatedOrder = await this.getCustomOrderById(customOrder.id);
    if (updatedOrder) {
      updatedOrder.quote = quote;
    }
    return updatedOrder;
  },

  async addCustomOrderMessage(id: string, messageData: { sender: 'CUSTOMER' | 'ADMIN'; senderName: string; message: string }): Promise<CustomOrder | undefined> {
    const supabase = requireSupabase();
    const customOrder = await this.getCustomOrderById(id);
    if (!customOrder) return undefined;

    const { error } = await supabase.from('custom_order_messages').insert([{
      id: crypto.randomUUID(),
      custom_order_id: customOrder.id,
      sender_role: messageData.sender,
      sender_name: messageData.senderName,
      message: messageData.message,
    }]);

    if (error) {
      throw new Error(`Failed to save custom order message: ${error.message}`);
    }

    return this.getCustomOrderById(customOrder.id);
  },

  // REVIEWS
  async getReviews(productId?: string): Promise<Review[]> {
    const supabase = requireSupabase();
    let query = supabase.from('reviews').select('*').order('created_at', { ascending: false });
    if (productId) query = query.eq('product_id', productId);

    const { data, error } = await query;
    if (error) {
      throw new Error(`Failed to fetch reviews: ${error.message}`);
    }

    if (!data) return [];

    return data.map(r => ({
      id: r.id,
      productId: r.product_id,
      productName: r.product_name,
      customerName: r.customer_name,
      customerEmail: r.customer_email || 'collector@zembroidery.com',
      rating: r.rating,
      comment: r.comment,
      isVerifiedPurchase: Boolean(r.is_verified_purchase),
      isApproved: Boolean(r.is_approved),
      createdAt: r.created_at,
    }));
  },

  async submitReview(reviewData: Partial<Review>): Promise<Review> {
    const supabase = requireSupabase();
    const id = crypto.randomUUID();
    const newRev: Review = {
      id,
      productId: reviewData.productId || 'prod-1',
      productName: reviewData.productName || 'Zardozi Embroidery Dupatta',
      customerName: reviewData.customerName || 'Anonymous Collector',
      customerEmail: reviewData.customerEmail || 'collector@example.com',
      rating: reviewData.rating || 5,
      comment: reviewData.comment || 'Exquisite embroidery and premium quality!',
      isVerifiedPurchase: Boolean(reviewData.isVerifiedPurchase),
      isApproved: false,
      createdAt: new Date().toISOString(),
    };

    const { error } = await supabase.from('reviews').insert([{
      id: newRev.id,
      product_id: newRev.productId,
      product_name: newRev.productName,
      customer_name: newRev.customerName,
      customer_email: newRev.customerEmail,
      rating: newRev.rating,
      comment: newRev.comment,
      is_verified_purchase: newRev.isVerifiedPurchase,
      is_approved: newRev.isApproved,
    }]);

    if (error) {
      throw new Error(`Failed to submit review to database: ${error.message}`);
    }

    return newRev;
  },

  // COUPONS
  async getCoupons(): Promise<Coupon[]> {
    const supabase = requireSupabase();
    const { data, error } = await supabase.from('coupons').select('*');
    if (error) {
      throw new Error(`Failed to fetch coupons: ${error.message}`);
    }

    if (!data || data.length === 0) {
      return [];
    }

    return data.map(c => ({
      id: c.id,
      code: c.code,
      discountType: c.discount_type as 'PERCENTAGE' | 'FIXED',
      discountValue: Number(c.discount_value),
      minOrderAmount: Number(c.min_order_amount || 0),
      maxDiscount: c.max_discount ? Number(c.max_discount) : undefined,
      usageLimit: c.usage_limit,
      usedCount: c.times_used || 0,
      expiryDate: c.expiry_date,
      isActive: Boolean(c.is_active),
    }));
  },

  async validateCoupon(code: string, cartTotal: number) {
    const coupons = await this.getCoupons();
    const clean = code.trim().toUpperCase();
    const coupon = coupons.find(c => c.code.toUpperCase() === clean && c.isActive);

    if (!coupon) {
      return { valid: false, error: 'Invalid coupon code.' };
    }

    if (coupon.expiryDate && new Date(coupon.expiryDate).getTime() < Date.now()) {
      return { valid: false, error: 'Coupon code has expired.' };
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return { valid: false, error: 'Coupon usage limit reached.' };
    }

    if (cartTotal < coupon.minOrderAmount) {
      return { valid: false, error: `Minimum order amount of ₹${coupon.minOrderAmount} required for this coupon.` };
    }

    let discountValue = 0;
    if (coupon.discountType === 'PERCENTAGE') {
      discountValue = Math.round((cartTotal * coupon.discountValue) / 100);
      if (coupon.maxDiscount && discountValue > coupon.maxDiscount) {
        discountValue = coupon.maxDiscount;
      }
    } else {
      discountValue = Math.round(coupon.discountValue);
    }

    return {
      valid: true,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue,
      maxDiscount: coupon.maxDiscount,
    };
  },

  async createCoupon(data: Partial<Coupon>): Promise<Coupon> {
    const supabase = requireSupabase();
    const id = crypto.randomUUID();
    const newCoupon: Coupon = {
      id,
      code: (data.code || 'SPECIAL10').toUpperCase(),
      discountType: data.discountType || 'PERCENTAGE',
      discountValue: Math.round(data.discountValue || 10),
      maxDiscount: data.maxDiscount ? Math.round(data.maxDiscount) : 500,
      minOrderAmount: data.minOrderAmount ? Math.round(data.minOrderAmount) : 1000,
      expiryDate: data.expiryDate || new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
      usageLimit: data.usageLimit || 100,
      usedCount: 0,
      isActive: true,
    };

    const { error } = await supabase.from('coupons').insert([{
      id: newCoupon.id,
      code: newCoupon.code,
      discount_type: newCoupon.discountType,
      discount_value: newCoupon.discountValue,
      max_discount: newCoupon.maxDiscount,
      min_order_amount: newCoupon.minOrderAmount,
      expiry_date: newCoupon.expiryDate,
      usage_limit: newCoupon.usageLimit,
      times_used: 0,
      is_active: true,
    }]);

    if (error) {
      throw new Error(`Failed to create coupon in database: ${error.message}`);
    }

    await this.addAuditLog('ADMIN', 'CREATE_COUPON', 'Coupon', id, `Coupon ${newCoupon.code} created.`);
    return newCoupon;
  },

  // GALLERY
  async getGallery(): Promise<GalleryProject[]> {
    const supabase = requireSupabase();
    const { data, error } = await supabase.from('gallery_projects').select('*');
    if (error) {
      throw new Error(`Failed to fetch gallery projects: ${error.message}`);
    }

    if (!data || data.length === 0) {
      return [];
    }

    return data.map(g => ({
      id: g.id,
      title: g.title,
      description: g.description,
      category: g.category,
      image: Array.isArray(g.images) && g.images.length > 0 ? g.images[0] : '',
      imageUrl: Array.isArray(g.images) && g.images.length > 0 ? g.images[0] : '',
      galleryImages: Array.isArray(g.images) ? g.images : [],
      isFeatured: Boolean(g.is_featured),
      isPublished: true,
      createdAt: g.created_at,
    }));
  },

  async createGalleryProject(data: Partial<GalleryProject>): Promise<GalleryProject> {
    const supabase = requireSupabase();
    const id = crypto.randomUUID();
    const defaultImg = data.image || data.imageUrl || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80';
    const proj: GalleryProject = {
      id,
      title: data.title || 'Artisan Embroidery Showcase',
      description: data.description || 'Handcrafted bespoke embroidery masterpiece.',
      category: data.category || 'Bridal Couture',
      image: defaultImg,
      imageUrl: defaultImg,
      galleryImages: Array.isArray(data.galleryImages) && data.galleryImages.length > 0 ? data.galleryImages : [defaultImg],
      isFeatured: Boolean(data.isFeatured),
      isPublished: Boolean(data.isPublished),
      createdAt: new Date().toISOString(),
    };

    const { error } = await supabase.from('gallery_projects').insert([{
      id: proj.id,
      title: proj.title,
      description: proj.description,
      category: proj.category,
      images: proj.galleryImages,
      is_featured: proj.isFeatured,
    }]);

    if (error) {
      throw new Error(`Failed to create gallery project in database: ${error.message}`);
    }

    await this.addAuditLog('ADMIN', 'CREATE_GALLERY', 'GalleryProject', id, proj.title);
    return proj;
  },

  // ANALYTICS & AUDIT LOGS
  async getAnalytics() {
    const orders = await this.getOrders();
    const customOrders = await this.getCustomOrders();
    const products = await this.getProducts();

    const totalRevenue = orders.reduce((sum, o) => sum + (o.paymentStatus === 'PAID' ? o.totalAmount : 0), 0);
    const paidOrders = orders.filter(o => o.paymentStatus === 'PAID');
    const avgOrderValue = paidOrders.length > 0 ? Math.round(totalRevenue / paidOrders.length) : 0;
    const customConverted = customOrders.filter(co => co.status === 'PAID' || co.status === 'IN_PRODUCTION' || co.status === 'SHIPPED');

    return {
      totalRevenue,
      totalOrders: orders.length,
      paidOrdersCount: paidOrders.length,
      avgOrderValue,
      customOrdersCount: customOrders.length,
      customConvertedCount: customConverted.length,
      activeProductsCount: products.filter(p => p.isPublished).length,
      lowStockProducts: products.filter(p => p.stock <= 3),
    };
  },

  async getAuditLogs(): Promise<AuditLog[]> {
    const supabase = requireSupabase();
    const { data, error } = await supabase.from('audit_logs').select('*').order('created_at', { ascending: false });
    if (error) {
      return [];
    }

    return (data || []).map(l => ({
      id: l.id,
      actor: l.actor,
      action: l.action,
      entity: l.entity,
      entityId: l.entity_id,
      timestamp: l.created_at,
      details: l.metadata ? JSON.stringify(l.metadata) : '',
    }));
  },

  async addAuditLog(actor: string, action: string, entity: string, entityId: string, details: string) {
    const supabase = getSupabase();
    if (supabase) {
      try {
        await supabase.from('audit_logs').insert([{
          actor,
          action,
          entity,
          entity_id: entityId,
          metadata: { details },
        }]);
      } catch (err) {
        console.error('Failed to log audit entry:', err);
      }
    }
  },

  // ORDER NOTES
  async getOrderAdminNotes(orderId: string): Promise<OrderAdminNote[]> {
    const supabase = requireSupabase();
    const { data } = await supabase.from('order_admin_notes').select('*').eq('order_id', orderId).order('created_at', { ascending: false });
    return (data || []).map(n => ({
      id: n.id,
      orderId: n.order_id,
      adminId: n.admin_id,
      adminName: n.admin_name || 'Admin Artisan',
      note: n.note,
      createdAt: n.created_at,
    }));
  },

  async addOrderAdminNote(orderId: string, note: string, adminId?: string, adminName?: string): Promise<OrderAdminNote> {
    const supabase = requireSupabase();
    const newNote: OrderAdminNote = {
      id: crypto.randomUUID(),
      orderId,
      adminId,
      adminName: adminName || 'Admin Artisan',
      note,
      createdAt: new Date().toISOString(),
    };
    await supabase.from('order_admin_notes').insert([{
      id: newNote.id,
      order_id: newNote.orderId,
      admin_id: newNote.adminId || null,
      admin_name: newNote.adminName,
      note: newNote.note,
    }]);
    await this.addAuditLog('ADMIN', 'ADD_ORDER_NOTE', 'Order', orderId, `Note added to order ${orderId}`);
    return newNote;
  },

  // INVENTORY MOVEMENTS
  async getInventoryMovements(): Promise<InventoryMovement[]> {
    const supabase = requireSupabase();
    const { data } = await supabase.from('inventory_movements').select('*').order('created_at', { ascending: false });
    return (data || []).map(m => ({
      id: m.id,
      productId: m.product_id,
      productName: m.product_name || 'Catalog Product',
      variantId: m.variant_id,
      quantity: m.quantity,
      reason: m.reason,
      adminId: m.admin_id,
      createdAt: m.created_at,
    }));
  },

  async logInventoryAdjustment(productId: string, quantity: number, reason: string, variantId?: string, adminId?: string): Promise<InventoryMovement> {
    const supabase = requireSupabase();
    const product = await this.getProductById(productId);
    if (product) {
      const newStock = Math.max(0, product.stock + quantity);
      await supabase.from('products').update({ stock: newStock }).eq('id', productId);
    }

    const movement: InventoryMovement = {
      id: crypto.randomUUID(),
      productId,
      productName: product?.name || 'Catalog Product',
      variantId,
      quantity,
      reason,
      adminId,
      createdAt: new Date().toISOString(),
    };

    await supabase.from('inventory_movements').insert([{
      id: movement.id,
      product_id: movement.productId,
      variant_id: movement.variantId || null,
      quantity: movement.quantity,
      reason: movement.reason,
      admin_id: movement.adminId || null,
    }]);

    await this.addAuditLog('ADMIN', 'ADJUST_INVENTORY', 'Product', productId, `Adjusted stock by ${quantity} (${reason})`);
    return movement;
  },

  // SHIPMENTS
  async createOrUpdateShipment(orderId: string, carrier: string, trackingNumber: string, trackingUrl?: string, status: string = 'SHIPPED'): Promise<Shipment> {
    const supabase = requireSupabase();
    const shipment: Shipment = {
      id: crypto.randomUUID(),
      orderId,
      carrier,
      trackingNumber,
      trackingUrl,
      status: status as any,
      shippedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await supabase.from('shipments').insert([{
      id: shipment.id,
      order_id: shipment.orderId,
      carrier: shipment.carrier,
      tracking_number: shipment.trackingNumber,
      tracking_url: shipment.trackingUrl || null,
      status: shipment.status,
      shipped_at: shipment.shippedAt,
    }]);

    await this.updateOrderStatus(orderId, {
      status: 'SHIPPED',
      trackingCarrier: carrier,
      trackingNumber,
      trackingUrl,
    });

    await this.addAuditLog('ADMIN', 'CREATE_SHIPMENT', 'Order', orderId, `Shipment created via ${carrier} (${trackingNumber})`);
    return shipment;
  },

  // CUSTOMER CRM
  async getCustomersCRM(search?: string, page: number = 1, limit: number = 10) {
    const orders = await this.getOrders();
    const customOrders = await this.getCustomOrders();

    const customerMap = new Map<string, CustomerProfileSummary>();

    orders.forEach(o => {
      const email = o.customerEmail.toLowerCase().trim();
      const existing = customerMap.get(email) || {
        id: email,
        name: o.customerName,
        email: o.customerEmail,
        phone: o.shippingAddress?.phone || o.customerPhone || '',
        registrationDate: o.createdAt,
        totalSpend: 0,
        orderCount: 0,
        customOrderCount: 0,
        lastOrderDate: o.createdAt,
      };

      existing.totalSpend += o.totalAmount;
      existing.orderCount += 1;
      if (new Date(o.createdAt) > new Date(existing.lastOrderDate!)) {
        existing.lastOrderDate = o.createdAt;
      }
      customerMap.set(email, existing);
    });

    customOrders.forEach(co => {
      const email = co.customerEmail.toLowerCase().trim();
      const existing = customerMap.get(email) || {
        id: email,
        name: co.customerName,
        email: co.customerEmail,
        phone: co.customerPhone || '',
        registrationDate: co.createdAt,
        totalSpend: 0,
        orderCount: 0,
        customOrderCount: 0,
        lastOrderDate: co.createdAt,
      };
      existing.customOrderCount += 1;
      customerMap.set(email, existing);
    });

    let list = Array.from(customerMap.values());
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(c => c.name.toLowerCase().includes(s) || c.email.toLowerCase().includes(s) || (c.phone && c.phone.includes(s)));
    }

    const totalPages = Math.ceil(list.length / limit) || 1;
    const startIndex = (page - 1) * limit;
    const data = list.slice(startIndex, startIndex + limit);

    return { data, pagination: { page, limit, totalPages, totalCount: list.length } };
  },

  async getCustomerCRMDetail(customerId: string) {
    const email = customerId.toLowerCase().trim();
    const orders = await this.getOrders();
    const customOrders = await this.getCustomOrders();

    const customerOrders = orders.filter(o => o.customerEmail.toLowerCase().trim() === email);
    const customerCustomOrders = customOrders.filter(co => co.customerEmail.toLowerCase().trim() === email);

    return { orders: customerOrders, customOrders: customerCustomOrders };
  },

  // MEDIA ASSETS
  async getMediaAssets() {
    const products = await this.getProducts();
    const gallery = await this.getGallery();

    const assets: { url: string; category: string; name: string }[] = [];

    products.forEach(p => {
      (p.images || []).forEach((img, idx) => {
        assets.push({ url: img, category: 'Product Catalog', name: `${p.name} #${idx + 1}` });
      });
    });

    gallery.forEach(g => {
      (g.galleryImages || []).forEach((img, idx) => {
        assets.push({ url: img, category: 'Gallery Showcase', name: `${g.title} #${idx + 1}` });
      });
    });

    return assets;
  }
};
