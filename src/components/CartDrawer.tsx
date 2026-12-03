import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, MapPin, ShoppingBag, Trash2, Users, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from './SafeImage';

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const {
    cartItems,
    removeFromCart,
    clearCart,
    isCartOpen,
    setIsCartOpen,
    cartTotalSar,
    formatPrice,
    startCartCheckout,
    getVehicle,
  } = useApp();

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    startCartCheckout();
    navigate('/booking');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Ride Booking Cart">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 border-l border-gray-100 animate-panel-in">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-[#F4F8F5]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#064B3B] text-[#F39A35] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#064B3B]">Your Ride Cart</h2>
              <p className="text-xs text-gray-500">
                {cartItems.length} {cartItems.length === 1 ? 'journey' : 'journeys'} queued
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close ride cart"
            className="w-9 h-9 rounded-full hover:bg-white flex items-center justify-center text-gray-500 hover:text-[#064B3B] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cartItems.length === 0 ? (
            <div className="text-center py-12 px-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#EBF5F0] text-[#064B3B] flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#064B3B] mb-2">Your ride cart is empty</h3>
              <p className="text-xs text-gray-500 leading-relaxed mb-6">
                Bundle multiple rides—such as Jeddah Airport pickup, Makkah Ziyarat, and Makkah to Madinah—into one booking.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/booking');
                }}
                className="inline-flex items-center gap-2 bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs px-5 py-2.5 rounded-full transition cursor-pointer"
              >
                <span>Plan a Journey</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            cartItems.map((item) => {
              const vehicle = getVehicle(item.vehicleId);
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-gray-200 p-4 bg-[#FAFDFB] flex flex-col gap-3 hover:shadow-md hover:border-emerald-200 transition-all duration-200"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <SafeImage
                        src={vehicle.images[0]}
                        alt={vehicle.name}
                        className="w-16 h-12 rounded-lg object-cover border border-gray-100 bg-white shrink-0"
                      />
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#F39A35]">
                          {vehicle.name}
                        </span>
                        <h3 className="text-sm font-bold text-[#064B3B] leading-snug">
                          {item.title}
                        </h3>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="text-gray-400 hover:text-red-600 p-1 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-xs text-gray-600 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#064B3B] shrink-0" />
                      <span className="truncate">
                        {item.pickupLocation} → {item.dropoffLocation}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {item.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {item.time}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" /> {item.passengers} pax
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-[11px] text-gray-500">Estimated Fare</span>
                    <span className="text-sm font-extrabold text-[#064B3B] tabular-nums">
                      {formatPrice(item.fareSar)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Actions */}
        {cartItems.length > 0 && (
          <div className="p-6 border-t border-gray-100 bg-white space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-gray-600">Estimated Total</span>
              <span className="text-lg font-extrabold text-[#064B3B] tabular-nums">
                {formatPrice(cartTotalSar)}
              </span>
            </div>
            <p className="text-[11px] text-gray-500">
              Demo booking flow — fare confirmed before dispatch, pay on pickup.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={clearCart}
                className="px-4 py-3 rounded-full border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleCheckout}
                className="flex-1 bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs sm:text-sm py-3 px-5 rounded-full shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
