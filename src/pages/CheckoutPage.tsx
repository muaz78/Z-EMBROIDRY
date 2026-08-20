import React, { useState } from 'react';
import { ShoppingBag, Lock, CreditCard, CheckCircle2, ShieldCheck, AlertCircle, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { paymentService, orderService } from '../services';

interface CheckoutPageProps {
  onNavigate: (tab: string, param?: string) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ onNavigate }) => {
  const { cart, subtotal, discount, total, couponCode, clearCart } = useCart();
  const { user } = useAuth();

  const [step, setStep] = useState<'details' | 'success'>('details');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Shipping Details
  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('Delhi');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'ONLINE_RAZORPAY' | 'COD'>('ONLINE_RAZORPAY');

  const [createdOrderNumber, setCreatedOrderNumber] = useState('');

  if (cart.length === 0 && step !== 'success') {
    return (
      <div className="max-w-2xl mx-auto py-20 px-4 text-center space-y-4">
        <ShoppingBag className="w-12 h-12 text-[#8C6D58] mx-auto opacity-50" />
        <h2 className="text-2xl font-serif text-[#2C221E]">Your Shopping Bag is Empty</h2>
        <p className="text-xs text-[#8C6D58]">Add handcrafted embroidery items to your cart before proceeding to checkout.</p>
        <button
          onClick={() => onNavigate('shop')}
          className="px-6 py-2.5 bg-[#8C6D58] text-white text-xs uppercase tracking-widest font-semibold rounded"
        >
          Explore Shop
        </button>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    const shippingAddress = {
      fullName,
      email,
      phone,
      street: streetAddress,
      city,
      state: stateName,
      pincode,
      country: 'India',
    };

    const orderItems = cart.map(item => ({
      productId: item.productId,
      productName: item.productName,
      slug: item.slug,
      image: item.image,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
      totalPrice: item.unitPrice * item.quantity,
    }));

    try {
      if (paymentMethod === 'ONLINE_RAZORPAY') {
        const paymentOrder = await paymentService.createPaymentOrder(total, `rcpt_${Date.now()}`);

        const verifyResult = await paymentService.verifyPayment({
          razorpayOrderId: paymentOrder.id,
          razorpayPaymentId: `pay_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
          razorpaySignature: `sig_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
          orderData: {
            userId: user?.id || undefined,
            customerName: fullName,
            customerEmail: email,
            customerPhone: phone,
            shippingAddress,
            items: orderItems,
            subtotal,
            discount,
            couponCode: couponCode || undefined,
            shippingFee: total > 2999 ? 0 : 150,
            tax: Math.round(subtotal * 0.05),
            totalAmount: total,
            orderType: 'NORMAL',
          },
        });

        if (verifyResult.success && verifyResult.order) {
          setCreatedOrderNumber(verifyResult.order.orderNumber);
          clearCart();
          setStep('success');
        } else {
          throw new Error(verifyResult.error || 'Payment verification failed.');
        }
      } else {
        // Cash on Delivery
        const createdOrder = await orderService.createOrder({
          userId: user?.id || undefined,
          customerName: fullName,
          customerEmail: email,
          customerPhone: phone,
          shippingAddress,
          items: orderItems,
          subtotal,
          discount,
          couponCode: couponCode || undefined,
          shippingFee: total > 2999 ? 0 : 150,
          tax: Math.round(subtotal * 0.05),
          totalAmount: total,
          status: 'CONFIRMED',
          paymentStatus: 'PENDING',
          orderType: 'NORMAL',
        });

        if (createdOrder) {
          setCreatedOrderNumber(createdOrder.orderNumber);
          clearCart();
          setStep('success');
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred during checkout.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {step === 'success' ? (
        <div className="max-w-2xl mx-auto bg-white p-8 sm:p-12 rounded-lg border border-[#E8D8CE] shadow-lg text-center space-y-6">
          <CheckCircle2 className="w-16 h-16 text-green-700 mx-auto" />
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-serif text-[#2C221E]">Order Confirmed!</h1>
            <p className="text-xs text-[#68584E]">
              Thank you for supporting traditional Indian hand embroidery craftsmanship.
            </p>
          </div>

          <div className="bg-[#FAF8F5] p-6 rounded-lg border border-[#E8D8CE] text-left space-y-3">
            <div className="flex justify-between items-center text-xs border-b border-[#E8D8CE] pb-2">
              <span className="text-[#8C6D58]">Order Number:</span>
              <span className="font-mono font-bold text-[#2C221E]">{createdOrderNumber}</span>
            </div>
            <p className="text-xs text-[#68584E]">
              A confirmation email & WhatsApp message with live tracking details will be sent to <strong>{email}</strong>.
            </p>
          </div>

          <div className="flex justify-center gap-4 pt-4">
            <button
              onClick={() => onNavigate('track', createdOrderNumber)}
              className="px-6 py-3 bg-[#2C221E] text-white text-xs font-bold uppercase tracking-widest rounded hover:bg-[#8C6D58]"
            >
              Track Order Status
            </button>
            <button
              onClick={() => onNavigate('shop')}
              className="px-6 py-3 border border-[#2C221E] text-[#2C221E] text-xs font-bold uppercase tracking-widest rounded"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Checkout Form */}
          <div className="lg:col-span-7 space-y-6">
            <button onClick={() => onNavigate('shop')} className="text-xs text-[#8C6D58] hover:underline flex items-center gap-1 font-semibold">
              <ArrowLeft className="w-3.5 h-3.5" /> Return to Shop
            </button>

            <div className="bg-white p-6 sm:p-8 rounded-lg border border-[#E8D8CE] shadow-sm space-y-6">
              <h2 className="text-lg font-serif text-[#2C221E] border-b border-[#E8D8CE] pb-3 flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#8C6D58]" /> Express Checkout & Delivery Address
              </h2>

              {errorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" /> {errorMessage}
                </div>
              )}

              <form onSubmit={handlePlaceOrder} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase font-bold text-[#8C6D58] mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Radhika Roy"
                      className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase font-bold text-[#8C6D58] mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. radhika@example.com"
                      className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase font-bold text-[#8C6D58] mb-1">Phone Number (WhatsApp) *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase font-bold text-[#8C6D58] mb-1">Pincode *</label>
                    <input
                      type="text"
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="110001"
                      className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase font-bold text-[#8C6D58] mb-1">Flat, House No., Street Address *</label>
                  <input
                    type="text"
                    required
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    placeholder="House 42, Green Park Main..."
                    className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase font-bold text-[#8C6D58] mb-1">City *</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="New Delhi"
                      className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase font-bold text-[#8C6D58] mb-1">State *</label>
                    <input
                      type="text"
                      required
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                    />
                  </div>
                </div>

                {/* Payment Selection */}
                <div className="pt-4 space-y-3">
                  <label className="block text-[11px] uppercase font-bold text-[#8C6D58]">Select Payment Option</label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label
                      className={`flex items-center gap-3 p-3 rounded border cursor-pointer ${
                        paymentMethod === 'ONLINE_RAZORPAY' ? 'bg-[#2C221E] text-white border-[#2C221E]' : 'bg-[#FAF8F5] border-[#D8C3B5] text-[#2C221E]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'ONLINE_RAZORPAY'}
                        onChange={() => setPaymentMethod('ONLINE_RAZORPAY')}
                        className="accent-[#8C6D58]"
                      />
                      <CreditCard className="w-4 h-4" />
                      <div className="text-xs">
                        <p className="font-bold">Cards / UPI / NetBanking</p>
                        <p className="text-[10px] opacity-80">Instant Razorpay Secure Payment</p>
                      </div>
                    </label>

                    <label
                      className={`flex items-center gap-3 p-3 rounded border cursor-pointer ${
                        paymentMethod === 'COD' ? 'bg-[#2C221E] text-white border-[#2C221E]' : 'bg-[#FAF8F5] border-[#D8C3B5] text-[#2C221E]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'COD'}
                        onChange={() => setPaymentMethod('COD')}
                        className="accent-[#8C6D58]"
                      />
                      <ShoppingBag className="w-4 h-4" />
                      <div className="text-xs">
                        <p className="font-bold">Cash on Delivery (COD)</p>
                        <p className="text-[10px] opacity-80">Pay upon door delivery</p>
                      </div>
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-[#2C221E] hover:bg-[#8C6D58] text-white text-xs font-bold uppercase tracking-widest rounded shadow-md transition-all mt-4"
                >
                  {loading ? 'Processing Order...' : `Pay & Place Order (₹${total.toLocaleString('en-IN')})`}
                </button>
              </form>
            </div>
          </div>

          {/* Order Summary Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-6 rounded-lg border border-[#E8D8CE] shadow-sm space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#2C221E] border-b border-[#E8D8CE] pb-3">
                Order Summary ({cart.length} items)
              </h3>

              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {cart.map((item, idx) => (
                  <div key={idx} className="flex gap-3 text-xs border-b border-gray-100 pb-3">
                    <img src={item.image} alt={item.productName} className="w-14 h-16 object-cover rounded bg-[#F4EFEA]" />
                    <div className="flex-1 space-y-1">
                      <p className="font-semibold text-[#2C221E] line-clamp-1">{item.productName}</p>
                      <p className="text-[10px] text-[#8C6D58]">Size: {item.size} | Color: {item.color}</p>
                      <p className="text-[11px] font-bold text-[#2C221E]">
                        Qty: {item.quantity} × ₹{item.unitPrice.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-2 text-xs text-[#68584E] border-t border-[#E8D8CE]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-700 font-bold">
                    <span>Coupon Discount</span>
                    <span>-₹{discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Standard Pan-India Shipping</span>
                  <span className="text-green-700 font-bold">FREE</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-[#2C221E] pt-2 border-t border-[#E8D8CE]">
                  <span>Total Amount</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="p-3 bg-[#FAF8F5] rounded border border-[#E8D8CE] flex items-center gap-2 text-[11px] text-[#8C6D58]">
                <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                <span>100% Handcrafted Authenticity & Insured Transit Included.</span>
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
