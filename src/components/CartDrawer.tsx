import React, { useState } from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, Sparkles, Tag, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface CartDrawerProps {
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onCheckout }) => {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    subtotal,
    appliedCoupon,
    setAppliedCoupon,
    discountAmount,
    validateCartWithServer
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [isValidating, setIsValidating] = useState(false);

  if (!isCartOpen) return null;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponError('');
    setIsValidating(true);

    try {
      setAppliedCoupon(couponInput.trim().toUpperCase());
      await validateCartWithServer();
      setCouponInput('');
    } catch (err: any) {
      setCouponError(err.message || 'Invalid coupon code');
      setAppliedCoupon(null);
    } finally {
      setIsValidating(false);
    }
  };

  const handleProceedCheckout = async () => {
    try {
      await validateCartWithServer();
      setIsCartOpen(false);
      onCheckout();
    } catch (err: any) {
      setCouponError(err.message || 'Stock or price validation failed.');
    }
  };

  const freeShippingThreshold = 2999;
  const progressToFreeShipping = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer content */}
      <div className="relative w-full max-w-md bg-[#FAF8F5] text-[#2C221E] h-full shadow-2xl flex flex-col z-10 animate-slide-left">
        
        {/* Drawer Header */}
        <div className="p-6 border-b border-[#E8D8CE] flex items-center justify-between bg-[#F4EFEA]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#8C6D58]" />
            <h2 className="text-lg font-serif tracking-tight font-medium">Your Shopping Bag ({items.length})</h2>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-2 text-[#68584E] hover:text-[#2C221E] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div className="bg-[#2C221E] text-[#FAF8F5] p-3 text-xs">
          {subtotal >= freeShippingThreshold ? (
            <p className="flex items-center justify-center gap-1.5 text-[#D4AF37] font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> Congratulations! You unlocked Free Shipping!
            </p>
          ) : (
            <div className="space-y-1.5">
              <p className="text-center text-[#E8D8CE]">
                Add <span className="font-bold text-[#FAF8F5]">₹{(freeShippingThreshold - subtotal).toLocaleString('en-IN')}</span> more for Free Express Shipping!
              </p>
              <div className="w-full bg-[#3B2C24] h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-[#D4AF37] h-full transition-all duration-500 rounded-full"
                  style={{ width: `${progressToFreeShipping}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {items.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#F4EFEA] flex items-center justify-center text-[#8C6D58]">
                <ShoppingBag className="w-8 h-8 opacity-60" />
              </div>
              <h3 className="text-base font-serif text-[#2C221E]">Your cart is currently empty</h3>
              <p className="text-xs text-[#8C6D58] max-w-xs mx-auto">
                Discover our handcrafted embroidery collections or submit a custom embroidery design request.
              </p>
              <button
                onClick={() => setIsCartOpen(false)}
                className="mt-4 px-6 py-2.5 bg-[#8C6D58] text-white text-xs uppercase tracking-widest rounded-sm hover:bg-[#2C221E] transition-colors"
              >
                Browse Shop
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex gap-4 pb-4 border-b border-[#E8D8CE]/60">
                <img
                  src={item.image}
                  alt={item.productName}
                  className="w-20 h-24 object-cover rounded-sm bg-[#F4EFEA]"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-start">
                    <h4 className="text-xs font-semibold text-[#2C221E] line-clamp-1">{item.productName}</h4>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-[#8C6D58] hover:text-red-700 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-[#8C6D58]">
                    Size: <span className="font-medium text-[#2C221E]">{item.size}</span> | Color: <span className="font-medium text-[#2C221E]">{item.color}</span>
                  </p>
                  <p className="text-xs font-semibold text-[#2C221E] pt-1">
                    ₹{item.unitPrice.toLocaleString('en-IN')}
                  </p>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center border border-[#D8C3B5] rounded bg-white">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="px-2 py-0.5 text-xs text-[#2C221E] hover:bg-[#F4EFEA]"
                      >
                        -
                      </button>
                      <span className="px-2 text-xs font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="px-2 py-0.5 text-xs text-[#2C221E] hover:bg-[#F4EFEA]"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-xs font-bold text-[#8C6D58]">
                      ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Checkout Summary */}
        {items.length > 0 && (
          <div className="p-6 border-t border-[#E8D8CE] bg-[#F4EFEA] space-y-4">
            {/* Coupon Code Section */}
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 absolute left-3 top-3 text-[#8C6D58]" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon code (e.g. ZFIRST10)"
                  className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-[#D8C3B5] rounded text-[#2C221E] uppercase tracking-wider focus:outline-none focus:border-[#8C6D58]"
                />
              </div>
              <button
                type="submit"
                disabled={isValidating}
                className="px-4 py-2 bg-[#3B2C24] text-white text-xs uppercase tracking-wider rounded font-medium hover:bg-[#2C221E] transition-colors"
              >
                Apply
              </button>
            </form>

            {couponError && (
              <p className="text-[11px] text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {couponError}
              </p>
            )}

            {appliedCoupon && (
              <div className="flex justify-between items-center text-xs text-green-800 bg-green-50 p-2 rounded border border-green-200">
                <span>Coupon Applied: <strong>{appliedCoupon}</strong></span>
                <button
                  type="button"
                  onClick={() => { setAppliedCoupon(null); setCouponError(''); }}
                  className="text-xs text-red-600 underline"
                >
                  Remove
                </button>
              </div>
            )}

            {/* Calculations */}
            <div className="space-y-1.5 text-xs border-t border-[#D8C3B5]/50 pt-3">
              <div className="flex justify-between text-[#68584E]">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-green-700 font-medium">
                  <span>Discount</span>
                  <span>- ₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-[#68584E]">
                <span>Shipping</span>
                <span>{subtotal >= freeShippingThreshold ? 'FREE' : 'Calculated at checkout'}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#2C221E] pt-2 border-t border-[#D8C3B5]">
                <span>Total</span>
                <span>₹{Math.max(0, subtotal - discountAmount).toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Checkout CTA */}
            <button
              onClick={handleProceedCheckout}
              className="w-full py-3.5 bg-[#2C221E] hover:bg-[#8C6D58] text-[#FAF8F5] text-xs uppercase tracking-widest font-semibold rounded-sm transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              Proceed to Secure Checkout <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
