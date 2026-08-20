export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'IN_PRODUCTION'
  | 'QUALITY_CHECK'
  | 'PACKED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export type CustomOrderStatus =
  | 'NEW'
  | 'UNDER_REVIEW'
  | 'NEED_INFO'
  | 'QUOTE_SENT'
  | 'AWAITING_CUSTOMER'
  | 'APPROVED'
  | 'PAYMENT_PENDING'
  | 'PAID'
  | 'IN_PRODUCTION'
  | 'QUALITY_CHECK'
  | 'READY_TO_SHIP'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REJECTED';

export type PaymentStatus =
  | 'CREATED'
  | 'PENDING'
  | 'AUTHORIZED'
  | 'PAID'
  | 'FAILED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED';

export type UserRole = 'CUSTOMER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  token?: string;
  createdAt: string;
}

export interface Address {
  fullName: string;
  phone: string;
  street: string;
  apartment?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface ProductVariant {
  id: string;
  size: string;
  color: string;
  stock: number;
  priceOffset?: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  price: number;
  compareAtPrice?: number;
  sku: string;
  category: string;
  collectionId?: string;
  collectionName?: string;
  material: string;
  embroideryType: string;
  sizes: string[];
  colors: string[];
  variants: ProductVariant[];
  stock: number;
  images: string[];
  videoUrl?: string;
  careInstructions: string;
  shippingInfo: string;
  returnInfo: string;
  tags: string[];
  isFeatured: boolean;
  isNew: boolean;
  isBestseller: boolean;
  isPublished: boolean;
  rating: number;
  reviewCount: number;
  createdAt: string;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  isFeatured: boolean;
  isPublished: boolean;
  productCount?: number;
}

export interface CustomOrderMessage {
  id: string;
  sender: 'CUSTOMER' | 'ADMIN';
  senderName: string;
  message: string;
  attachments?: string[];
  createdAt: string;
}

export interface CustomQuote {
  id: string;
  customOrderId: string;
  productFee: number;
  embroideryFee: number;
  customizationFee: number;
  shippingFee: number;
  discount: number;
  totalAmount: number;
  adminNotes?: string;
  validUntil: string;
  status: 'PENDING' | 'ACCEPTED' | 'CHANGES_REQUESTED' | 'DECLINED';
  createdAt: string;
}

export interface CustomOrder {
  id: string;
  requestCode: string; // e.g. ZC-2026-000042
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  category: string;
  productType: string;
  size: string;
  threadColors: string[];
  placement: string;
  dimensions?: string;
  personalizationText?: string;
  instructions: string;
  designFiles: string[];
  referenceFiles?: string[];
  status: CustomOrderStatus;
  quote?: CustomQuote;
  messages: CustomOrderMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  id: string; // unique cart item id
  productId: string;
  productName: string;
  slug: string;
  image: string;
  unitPrice: number;
  quantity: number;
  size: string;
  color: string;
  customizationDetails?: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  slug: string;
  image: string;
  unitPrice: number;
  quantity: number;
  size: string;
  color: string;
  totalPrice: number;
}

export interface OrderTimeline {
  status: OrderStatus | CustomOrderStatus;
  title: string;
  description: string;
  timestamp: string;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. ZE-2026-000104
  orderType: 'NORMAL' | 'CUSTOM';
  customOrderId?: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: Address;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  shippingFee: number;
  tax: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  trackingCarrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  timeline: OrderTimeline[];
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  productId: string;
  productName?: string;
  customerName: string;
  customerEmail: string;
  rating: number;
  comment: string;
  imageUrl?: string;
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number;
  usageLimit?: number;
  usedCount: number;
  expiryDate?: string;
  isActive: boolean;
}

export interface GalleryProject {
  id: string;
  title: string;
  description: string;
  category: string;
  image: string;
  imageUrl?: string;
  galleryImages: string[];
  customerCredit?: string;
  isFeatured: boolean;
  isPublished: boolean;
  createdAt: string;
}

export type GalleryItem = GalleryProject;

export interface OrderStatusHistory {
  id: string;
  orderId: string;
  oldStatus?: string;
  newStatus: string;
  changedBy: string;
  note?: string;
  createdAt: string;
}

export interface OrderAdminNote {
  id: string;
  orderId: string;
  adminId?: string;
  adminName: string;
  note: string;
  createdAt: string;
}

export interface InventoryMovement {
  id: string;
  productId?: string;
  variantId?: string;
  productName?: string;
  quantity: number;
  reason: string;
  adminId?: string;
  adminName?: string;
  createdAt: string;
}

export interface Shipment {
  id: string;
  orderId: string;
  carrier: string;
  trackingNumber: string;
  trackingUrl?: string;
  status: 'PENDING' | 'LABEL_CREATED' | 'SHIPPED' | 'IN_TRANSIT' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'EXCEPTION';
  shippedAt?: string;
  deliveredAt?: string;
  estimatedDelivery?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface CustomerProfileSummary {
  id: string;
  name: string;
  email: string;
  phone?: string;
  registrationDate: string;
  orderCount: number;
  totalSpend: number;
  lastOrderDate?: string;
  customOrderCount: number;
}

export interface StoreSettings {
  storeName: string;
  logoUrl: string;
  heroHeading: string;
  heroSubtitle: string;
  heroBannerImage: string;
  primaryCtaText?: string;
  primaryCtaLink?: string;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
  announcementBarText: string;
  announcementActive?: boolean;
  featuredCollectionId?: string;
  featuredProductIds?: string[];
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  address: string;
  shippingFee: number;
  freeShippingThreshold: number;
  instagramUrl: string;
  facebookUrl: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  entity: string;
  entityId?: string;
  timestamp: string;
  details?: string;
}
