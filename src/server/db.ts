import { dbAdapter } from './dbAdapter';

// Backward compatibility bridge redirecting all legacy dbStore operations to async production dbAdapter
export const dbStore = {
  getSettings: () => dbAdapter.getSettings(),
  updateSettings: (s: any) => dbAdapter.updateSettings(s),
  getProducts: () => dbAdapter.getProducts(),
  getProductBySlug: (s: string) => dbAdapter.getProductBySlug(s),
  createProduct: (p: any) => dbAdapter.createProduct(p),
  updateProduct: (id: string, p: any) => dbAdapter.updateProduct(id, p),
  deleteProduct: (id: string) => dbAdapter.deleteProduct(id),
  getCollections: () => dbAdapter.getCollections(),
  createCollection: (c: any) => dbAdapter.createCollection(c),
  getCustomOrders: () => dbAdapter.getCustomOrders(),
  getCustomOrderById: (id: string) => dbAdapter.getCustomOrderById(id),
  getCustomOrderByCode: (code: string) => dbAdapter.getCustomOrderById(code),
  createCustomOrder: (c: any) => dbAdapter.submitCustomOrder(c),
  updateCustomOrderStatus: (id: string, status: any) => dbAdapter.updateCustomOrderStatus(id, status),
  createQuoteForCustomOrder: (id: string, quote: any) => dbAdapter.sendCustomQuote(id, quote),
  addCustomOrderMessage: (id: string, sender: any, senderName: string, message: string) =>
    dbAdapter.addCustomOrderMessage(id, { sender, senderName, message }),
  getOrders: () => dbAdapter.getOrders(),
  getOrderByNumber: (n: string) => dbAdapter.getOrderByNumber(n),
  createOrder: (o: any) => dbAdapter.createOrder(o),
  updateOrderStatus: (id: string, status: any, paymentStatus?: any, carrier?: string, num?: string, url?: string) =>
    dbAdapter.updateOrderStatus(id, { status, paymentStatus, trackingCarrier: carrier, trackingNumber: num, trackingUrl: url }),
  getReviews: () => dbAdapter.getReviews(),
  createReview: (r: any) => dbAdapter.submitReview(r),
  getCoupons: () => dbAdapter.getCoupons(),
  validateCoupon: (code: string, total: number) => dbAdapter.validateCoupon(code, total),
  createCoupon: (c: any) => dbAdapter.createCoupon(c),
  getGallery: () => dbAdapter.getGallery(),
  createGalleryProject: (g: any) => dbAdapter.createGalleryProject(g),
  getAuditLogs: () => dbAdapter.getAuditLogs(),
};
