import { Product, Collection, GalleryProject, Review, Coupon, StoreSettings, CustomOrder, Order } from '../types';

export const initialStoreSettings: StoreSettings = {
  storeName: "Z Embroidery",
  logoUrl: "",
  heroHeading: "Stitching Elegance, Wearing Art",
  heroSubtitle: "Where every thread tells a story. Exquisite handcrafted embroidery, personalized couture, and custom artisan embroidery services.",
  heroBannerImage: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1600&q=80",
  announcementBarText: "Complimentary Express Shipping across India on orders over ₹2,999 | Code: ZFIRST10 for 10% OFF",
  contactEmail: "care@zembroidery.com",
  contactPhone: "+91 98765 43210",
  whatsappNumber: "919876543210",
  address: "Z Embroidery Studio, Fashion Enclave, MG Road, New Delhi, India 110001",
  shippingFee: 150,
  freeShippingThreshold: 2999,
  instagramUrl: "https://instagram.com/zembroidery_official",
  facebookUrl: "https://facebook.com/zembroidery",
};

export const initialCollections: Collection[] = [
  {
    id: "col-1",
    name: "Traditional Wear",
    slug: "traditional-wear",
    description: "Royal handcrafted Kurtis, Lehengas, and Anarkalis embellished with Zardozi, Resham, and mirror work.",
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
    isFeatured: true,
    isPublished: true,
  },
  {
    id: "col-2",
    name: "Bridal / Wedding",
    slug: "bridal-wedding",
    description: "Opulunt heirloom bridal dupattas, veils, and wedding ensembles intricately embroidered by master artisans.",
    image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80",
    isFeatured: true,
    isPublished: true,
  },
  {
    id: "col-3",
    name: "Personalized Embroidery",
    slug: "personalized-embroidery",
    description: "Custom monogrammed initials, birthdate embroidery, and tailored embroidered gifts made specially for you.",
    image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
    isFeatured: true,
    isPublished: true,
  },
  {
    id: "col-4",
    name: "Casual Wear",
    slug: "casual-wear",
    description: "Subtle floral threadwork on breathable cotton, linen, and silk tops designed for effortless everyday grace.",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80",
    isFeatured: false,
    isPublished: true,
  },
  {
    id: "col-5",
    name: "Home Decor",
    slug: "home-decor",
    description: "Artisanal embroidered cushion covers, wall hoops, table runners, and framed fabric motifs for elegant spaces.",
    image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
    isFeatured: false,
    isPublished: true,
  },
  {
    id: "col-6",
    name: "Accessories & Gifts",
    slug: "accessories-gifts",
    description: "Hand-embroidered potli bags, silk scarves, hair accessories, and keepsake gift boxes.",
    image: "https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?auto=format&fit=crop&w=800&q=80",
    isFeatured: false,
    isPublished: true,
  }
];

export const initialProducts: Product[] = [
  {
    id: "prod-1",
    name: "Royal Rose Silk Hand-Embroidered Kurti",
    slug: "royal-rose-silk-hand-embroidered-kurti",
    description: "Handcrafted from pure chanderi silk, this exquisite kurti features intricate botanical rose motif embroidery in dusty rose and sage green threads, accented with subtle French knots and delicate gold zardozi along the neckline and sleeves.",
    shortDescription: "Chanderi silk kurti with delicate hand-embroidered rose motifs and gold thread accents.",
    price: 3499,
    compareAtPrice: 4299,
    sku: "ZE-KUR-001",
    category: "Traditional Wear",
    collectionId: "col-1",
    collectionName: "Traditional Wear",
    material: "Pure Chanderi Silk with Organic Cotton Lining",
    embroideryType: "Aari & French Knot Threadwork",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    colors: ["Ivory White", "Blush Pink", "Sage Green"],
    variants: [
      { id: "v1-s", size: "S", color: "Ivory White", stock: 8 },
      { id: "v1-m", size: "M", color: "Ivory White", stock: 12 },
      { id: "v1-l", size: "L", color: "Ivory White", stock: 5 },
      { id: "v1-xl", size: "XL", color: "Blush Pink", stock: 4 }
    ],
    stock: 29,
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80"
    ],
    careInstructions: "Dry clean only. Store in muslin cloth away from direct sunlight.",
    shippingInfo: "Ships within 3-5 business days across India with full tracking.",
    returnInfo: "Easy 7-day return and exchange policy for standard non-customized sizes.",
    tags: ["Kurti", "Floral", "Silk", "Festival", "Traditional"],
    isFeatured: true,
    isNew: true,
    isBestseller: true,
    isPublished: true,
    rating: 4.9,
    reviewCount: 28,
    createdAt: "2026-07-15T10:00:00Z"
  },
  {
    id: "prod-2",
    name: "Zardozi Embroidered Velvet Bridal Dupatta",
    slug: "zardozi-embroidered-velvet-bridal-dupatta",
    description: "An heirloom crimson velvet dupatta encrusted with heavy hand-worked gold Zardozi, dori embroidery, and pearl embellishments. Perfect for wedding ceremonies and bridal trousseaus.",
    shortDescription: "Heirloom crimson velvet dupatta with gold Zardozi and pearl embroidery.",
    price: 8999,
    compareAtPrice: 10999,
    sku: "ZE-DUP-002",
    category: "Bridal / Wedding",
    collectionId: "col-2",
    collectionName: "Bridal / Wedding",
    material: "Micro Velvet with Satin Border",
    embroideryType: "Heavy Zardozi & Dabka Work",
    sizes: ["Free Size (2.5 Meters)"],
    colors: ["Deep Red", "Maroon", "Emerald Green"],
    variants: [
      { id: "v2-free", size: "Free Size", color: "Deep Red", stock: 6 }
    ],
    stock: 6,
    images: [
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1000&q=80"
    ],
    careInstructions: "Professional dry clean only.",
    shippingInfo: "Handcrafted on order. Ships within 7-10 business days.",
    returnInfo: "Non-returnable item due to luxury handmade wedding nature.",
    tags: ["Bridal", "Dupatta", "Zardozi", "Velvet", "Wedding"],
    isFeatured: true,
    isNew: false,
    isBestseller: true,
    isPublished: true,
    rating: 5.0,
    reviewCount: 19,
    createdAt: "2026-06-20T10:00:00Z"
  },
  {
    id: "prod-3",
    name: "Personalized Monogram Embroidered Potli Bag",
    slug: "personalized-monogram-embroidered-potli-bag",
    description: "Luxury velvet potli pouch adorned with intricate floral bullion embroidery and custom gold thread initials of your choice.",
    shortDescription: "Hand-crafted velvet potli bag customizable with personalized monogram initials.",
    price: 1899,
    compareAtPrice: 2299,
    sku: "ZE-ACC-003",
    category: "Accessories & Gifts",
    collectionId: "col-6",
    collectionName: "Accessories & Gifts",
    material: "Rich Velvet with Pearl Drawstring Tassels",
    embroideryType: "Gold Metallic Thread & Bullion Knot",
    sizes: ["Standard"],
    colors: ["Ivory", "Dusty Rose", "Black Gold"],
    variants: [
      { id: "v3-std", size: "Standard", color: "Ivory", stock: 15 }
    ],
    stock: 15,
    images: [
      "https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?auto=format&fit=crop&w=1000&q=80"
    ],
    careInstructions: "Spot clean with damp cloth.",
    shippingInfo: "Dispatched within 3 days. Mention monogram initials during checkout notes.",
    returnInfo: "Non-returnable if personalized with custom initials.",
    tags: ["Potli", "Gift", "Monogram", "Personalized", "Accessories"],
    isFeatured: true,
    isNew: true,
    isBestseller: false,
    isPublished: true,
    rating: 4.8,
    reviewCount: 14,
    createdAt: "2026-07-28T10:00:00Z"
  },
  {
    id: "prod-4",
    name: "Botanical Meadow Hand-Embroidered Cushion Cover Set",
    slug: "botanical-meadow-hand-embroidered-cushion-cover-set",
    description: "Set of 2 natural linen cushion covers featuring delicate wildflower motifs lovingly hand-stitched by female artisans in rural India.",
    shortDescription: "Set of 2 linen cushion covers with hand-stitched floral meadow threadwork.",
    price: 2499,
    compareAtPrice: 2999,
    sku: "ZE-DEC-004",
    category: "Home Decor",
    collectionId: "col-5",
    collectionName: "Home Decor",
    material: "100% Pure Organic Linen",
    embroideryType: "Satin Stitch & Stem Stitch",
    sizes: ["16x16 inches", "18x18 inches"],
    colors: ["Natural Linen Beige", "Soft Olive"],
    variants: [
      { id: "v4-16", size: "16x16 inches", color: "Natural Linen Beige", stock: 10 },
      { id: "v4-18", size: "18x18 inches", color: "Natural Linen Beige", stock: 8 }
    ],
    stock: 18,
    images: [
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=80"
    ],
    careInstructions: "Gentle handwash in cold water. Iron on reverse side.",
    shippingInfo: "Ships within 24-48 hours.",
    returnInfo: "7-day hassle free return policy.",
    tags: ["Home Decor", "Cushion", "Linen", "Floral", "Handmade"],
    isFeatured: false,
    isNew: true,
    isBestseller: false,
    isPublished: true,
    rating: 4.9,
    reviewCount: 9,
    createdAt: "2026-08-01T10:00:00Z"
  },
  {
    id: "prod-5",
    name: "Ethereal Pastel Floral Linen Shirt",
    slug: "ethereal-pastel-floral-linen-shirt",
    description: "A breezy relaxed-fit linen shirt embroidered with delicate lavender, peach, and soft gold floral sprigs across the pocket and collar.",
    shortDescription: "Relaxed linen shirt with subtle hand-embroidered floral accents on pocket and collar.",
    price: 2799,
    compareAtPrice: 3299,
    sku: "ZE-CAS-005",
    category: "Casual Wear",
    collectionId: "col-4",
    collectionName: "Casual Wear",
    material: "Pure European Flax Linen",
    embroideryType: "Fine Needle Threadwork",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Off White", "Sky Blue"],
    variants: [
      { id: "v5-m", size: "M", color: "Off White", stock: 14 },
      { id: "v5-l", size: "L", color: "Off White", stock: 7 }
    ],
    stock: 21,
    images: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1000&q=80"
    ],
    careInstructions: "Hand wash gently. Hang dry in shade.",
    shippingInfo: "Ships in 2-4 business days.",
    returnInfo: "7 days returnable.",
    tags: ["Casual", "Linen", "Shirt", "Summer", "Floral"],
    isFeatured: false,
    isNew: true,
    isBestseller: true,
    isPublished: true,
    rating: 4.7,
    reviewCount: 31,
    createdAt: "2026-08-03T10:00:00Z"
  }
];

export const initialReviews: Review[] = [
  {
    id: "rev-1",
    productId: "prod-1",
    productName: "Royal Rose Silk Hand-Embroidered Kurti",
    customerName: "Ananya Sharma",
    customerEmail: "ananya@example.com",
    rating: 5,
    comment: "The hand embroidery detail on this kurti is beyond breathtaking! You can feel the craftsmanship and love in every single stitch. Wore it to my sister's engagement and received endless compliments.",
    isVerifiedPurchase: true,
    isApproved: true,
    createdAt: "2026-07-25T14:30:00Z"
  },
  {
    id: "rev-2",
    productId: "prod-2",
    productName: "Zardozi Embroidered Velvet Bridal Dupatta",
    customerName: "Pooja Malhotra",
    customerEmail: "pooja@example.com",
    rating: 5,
    comment: "The Zardozi embroidery weight and pearl finishing are pure royal luxury. Truly an heirloom piece that I will pass down for generations.",
    isVerifiedPurchase: true,
    isApproved: true,
    createdAt: "2026-07-10T11:15:00Z"
  },
  {
    id: "rev-3",
    productId: "prod-3",
    productName: "Personalized Monogram Embroidered Potli Bag",
    customerName: "Radhika Verma",
    customerEmail: "radhika@example.com",
    rating: 5,
    comment: "Ordered custom initials potli bags as bridesmaid return gifts. The Z Embroidery team delivered them beautifully packed and right on schedule!",
    isVerifiedPurchase: true,
    isApproved: true,
    createdAt: "2026-08-02T16:00:00Z"
  }
];

export const initialGalleryProjects: GalleryProject[] = [
  {
    id: "gal-1",
    title: "Heritage Peacock & Lotus Bridal Lehenga",
    description: "Custom bridal ensemble with over 350 hours of hand-worked Zardozi, Dabka, and French knot floral gardens.",
    category: "Bridal",
    image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80",
    galleryImages: [
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1000&q=80"
    ],
    customerCredit: "Custom Bridal Order for Dr. Sunita K.",
    isFeatured: true,
    isPublished: true,
    createdAt: "2026-06-15T10:00:00Z"
  },
  {
    id: "gal-2",
    title: "Custom Monogrammed Silk Robes & Keepsakes",
    description: "Artisan gold bullion embroidered crests and intimate name initials crafted for a luxury wedding party.",
    category: "Personalized",
    image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80",
    galleryImages: [
      "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80"
    ],
    customerCredit: "Wedding Party Commission",
    isFeatured: true,
    isPublished: true,
    createdAt: "2026-07-01T10:00:00Z"
  },
  {
    id: "gal-3",
    title: "Botanical Wildflower Wall Tapestry",
    description: "Frame-mounted raw silk canvas depicting hand-stitched native Indian flora in organic silk threads.",
    category: "Home Decor",
    image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=80",
    galleryImages: [
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=80"
    ],
    customerCredit: "Interior Design Studio Project",
    isFeatured: false,
    isPublished: true,
    createdAt: "2026-07-20T10:00:00Z"
  }
];

export const initialCoupons: Coupon[] = [
  {
    id: "coup-1",
    code: "ZFIRST10",
    discountType: "PERCENTAGE",
    discountValue: 10,
    minOrderAmount: 1000,
    maxDiscount: 1000,
    usedCount: 42,
    isActive: true,
  },
  {
    id: "coup-2",
    code: "LUXURY500",
    discountType: "FIXED",
    discountValue: 500,
    minOrderAmount: 4999,
    usedCount: 18,
    isActive: true,
  }
];

export const initialCustomOrders: CustomOrder[] = [
  {
    id: "custom-1",
    requestCode: "ZC-2026-000042",
    customerName: "Meera Kapoor",
    customerEmail: "meera.kapoor@example.com",
    customerPhone: "+91 98765 11223",
    category: "Traditional Wear",
    productType: "Custom Organza Dupatta",
    size: "Free Size (2.5 Meters)",
    threadColors: ["Dusty Pink", "Gold Metallic", "Champagne"],
    placement: "All over border & corner bouquets",
    dimensions: "90 x 36 inches",
    personalizationText: "M & S - 28.11.2026",
    instructions: "Please stitch our wedding date in delicate script font inside the corner floral bouquet.",
    designFiles: ["https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80"],
    status: "QUOTE_SENT",
    quote: {
      id: "quote-1",
      customOrderId: "custom-1",
      productFee: 1500,
      embroideryFee: 1200,
      customizationFee: 300,
      shippingFee: 150,
      discount: 0,
      totalAmount: 3150,
      adminNotes: "Includes organza base fabric, metallic thread embroidery, and customized script date.",
      validUntil: "2026-08-30T23:59:59Z",
      status: "PENDING",
      createdAt: "2026-08-08T12:00:00Z"
    },
    messages: [
      {
        id: "msg-1",
        sender: "CUSTOMER",
        senderName: "Meera Kapoor",
        message: "Hello! I uploaded my wedding logo motif. Can you please check if this thread palette matches?",
        createdAt: "2026-08-08T09:00:00Z"
      },
      {
        id: "msg-2",
        sender: "ADMIN",
        senderName: "Z Embroidery Master Studio",
        message: "Hi Meera, yes! Dusty pink and champagne gold will look stunning on organza. We have generated your formal quote.",
        createdAt: "2026-08-08T12:05:00Z"
      }
    ],
    createdAt: "2026-08-08T08:30:00Z",
    updatedAt: "2026-08-08T12:05:00Z"
  }
];

export const initialOrders: Order[] = [
  {
    id: "ord-1",
    orderNumber: "ZE-2026-000104",
    orderType: "NORMAL",
    customerName: "Sanya Gupta",
    customerEmail: "sanya@example.com",
    customerPhone: "+91 99887 76655",
    shippingAddress: {
      fullName: "Sanya Gupta",
      phone: "+91 99887 76655",
      street: "Flat 402, Lotus Apartments, Indiranagar",
      city: "Bengaluru",
      state: "Karnataka",
      pincode: "560038",
      country: "India"
    },
    items: [
      {
        productId: "prod-1",
        productName: "Royal Rose Silk Hand-Embroidered Kurti",
        slug: "royal-rose-silk-hand-embroidered-kurti",
        image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80",
        unitPrice: 3499,
        quantity: 1,
        size: "M",
        color: "Ivory White",
        totalPrice: 3499
      }
    ],
    subtotal: 3499,
    discount: 349.9,
    couponCode: "ZFIRST10",
    shippingFee: 0,
    tax: 157.45,
    totalAmount: 3306.55,
    status: "IN_PRODUCTION",
    paymentStatus: "PAID",
    razorpayOrderId: "order_KzX8910aBCd",
    razorpayPaymentId: "pay_KzX8910aXYZ",
    trackingCarrier: "BlueDart Express",
    trackingNumber: "BD98273615IN",
    trackingUrl: "https://www.bluedart.com/tracking",
    timeline: [
      { status: "CONFIRMED", title: "Order Confirmed", description: "Your order was successfully received.", timestamp: "2026-08-07T10:00:00Z" },
      { status: "PAID", title: "Payment Received", description: "Razorpay Payment Verified: ₹3,306.55", timestamp: "2026-08-07T10:02:00Z" },
      { status: "IN_PRODUCTION", title: "Production & Embroidery Started", description: "Master artisans are hand-stitching your piece.", timestamp: "2026-08-08T09:00:00Z" }
    ],
    createdAt: "2026-08-07T10:00:00Z",
    updatedAt: "2026-08-08T09:00:00Z"
  }
];
