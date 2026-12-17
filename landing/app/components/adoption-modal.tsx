'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, TreePine, Loader2, ChevronRight, Leaf, CreditCard } from 'lucide-react';
import Image from 'next/image';
import { useLanguage } from '@/lib/language-context';
import { giftPriceFor } from '@/lib/plans';

interface Tree {
  id: string;
  name: string;
  description: string;
  image: string;
}

interface AdoptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  tree: Tree | null;
}

export default function AdoptionModal({ isOpen, onClose, tree }: AdoptionModalProps) {
  const { t, isRTL } = useLanguage();
  const [selectedPackage, setSelectedPackage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // One-off trees, priced like the cart: the server sets the real price (10 € pino/ciprés,
  // 25 € the rest), so the modal shows that same price and offers no discount it cannot honour.
  const packages = [
    { quantity: 1, label: `1 ${t('adoption.tree')}`, discount: 0 },
    { quantity: 3, label: `3 ${t('adoption.trees')}`, discount: 0, popular: true },
    { quantity: 10, label: `10 ${t('adoption.trees')}`, discount: 0 },
  ];
  const currency = { symbol: '€' };
  const calculatePrice = (quantity: number) => giftPriceFor(tree?.id) * quantity;

  const handleAdopt = async () => {
    if (!tree) return;

    setIsLoading(true);
    setError('');

    try {
      // Same route as the cart: one-off trees, price set on the server.
      const response = await fetch('/api/checkout/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{ treeId: tree.id, treeName: tree.name, quantity: selectedPackage }],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || t('payment.processingError'));
      }

      // Redirect to Stripe Checkout
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error(t('payment.noPaymentUrl'));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t('payment.connectionError'));
      setIsLoading(false);
    }
  };

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedPackage(1);
      setError('');
      setIsLoading(false);
    }
  }, [isOpen]);

  if (!tree) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4 ${isRTL ? 'rtl' : 'ltr'}`}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
          >
            {/* Header with tree image */}
            <div className="relative h-48 bg-gradient-to-br from-quetz-green/20 to-green-100">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative w-32 h-32">
                  <Image
                    src={tree.image}
                    alt={tree.name}
                    fill
                    className="object-cover rounded-full shadow-lg"
                    sizes="128px"
                  />
                </div>
              </div>
              <button
                onClick={onClose}
                className={`absolute top-4 w-10 h-10 bg-white/80 hover:bg-white rounded-full flex items-center justify-center transition-colors ${isRTL ? 'left-4' : 'right-4'}`}
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900">{t('adoption.title')}: {tree.name}</h3>
                <p className="text-gray-600 italic">{tree.description}</p>
              </div>

              {/* Package selection */}
              <div className="space-y-3 mb-6">
                <p className="text-sm font-medium text-gray-700 mb-2">{t('adoption.selectPackage')}:</p>
                {packages.map((pkg) => (
                  <button
                    key={pkg.quantity}
                    onClick={() => setSelectedPackage(pkg.quantity)}
                    disabled={isLoading}
                    className={`w-full p-4 rounded-xl border-2 transition-all flex items-center justify-between ${isRTL ? 'flex-row-reverse' : ''} ${isLoading ? 'opacity-50 cursor-not-allowed' : ''} ${
                      selectedPackage === pkg.quantity
                        ? 'border-quetz-green bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        selectedPackage === pkg.quantity
                          ? 'border-quetz-green bg-quetz-green'
                          : 'border-gray-300'
                      }`}>
                        {selectedPackage === pkg.quantity && (
                          <Leaf className="w-3 h-3 text-white" />
                        )}
                      </div>
                      <div className={isRTL ? 'text-right' : 'text-left'}>
                        <span className="font-semibold text-gray-900">{pkg.label}</span>
                        {pkg.discount > 0 && (
                          <span className={`text-xs bg-quetz-green/10 text-quetz-green px-2 py-0.5 rounded-full ${isRTL ? 'mr-2' : 'ml-2'}`}>
                            -{pkg.discount}% {t('adoption.discount')}
                          </span>
                        )}
                        {pkg.popular && (
                          <span className={`text-xs bg-quetz-blue/10 text-quetz-blue px-2 py-0.5 rounded-full ${isRTL ? 'mr-2' : 'ml-2'}`}>
                            {t('adoption.popular')}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-lg font-bold text-quetz-green">
                      {currency.symbol}{calculatePrice(pkg.quantity).toFixed(0)}
                    </span>
                  </button>
                ))}
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                  {error}
                </div>
              )}

              {/* Stripe badge */}
              <div className="flex items-center justify-center gap-2 mb-4 text-gray-500 text-sm">
                <CreditCard className="w-4 h-4" />
                <span>{t('payment.secureStripe') || 'Pago seguro con Stripe'}</span>
              </div>

              {/* CTA Button */}
              <button
                onClick={handleAdopt}
                disabled={isLoading}
                className={`w-full bg-quetz-green hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${isRTL ? 'flex-row-reverse' : ''}`}
              >
                {isLoading ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> {t('adoption.processing') || 'Procesando...'}</>
                ) : (
                  <><TreePine className="w-5 h-5" /> {t('payment.payNow') || 'Pagar ahora'} - {currency.symbol}{calculatePrice(selectedPackage).toFixed(0)}<ChevronRight className={`w-5 h-5 ${isRTL ? 'rotate-180' : ''}`} /></>
                )}
              </button>

            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
