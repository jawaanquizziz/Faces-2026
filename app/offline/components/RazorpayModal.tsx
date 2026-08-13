'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    contact: string;
  };
  theme: {
    color: string;
  };
  handler: (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => void;
  modal: {
    ondismiss: () => void;
  };
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => { open(): void };
  }
}

interface RazorpayModalProps {
  isOpen: boolean;
  studentName: string;
  studentPhone: string;
  rollNo: string;
  eventId: string;
  eventTitle: string;
  amount: number;
  onSuccess: () => void;
  onClose: () => void;
}

export default function RazorpayModal({
  isOpen,
  studentName,
  studentPhone,
  rollNo,
  eventId,
  eventTitle,
  amount,
  onSuccess,
  onClose,
}: RazorpayModalProps) {
  const scriptLoaded = useRef(false);
  const loadingRef = useRef(false);

  // Load Razorpay script once
  useEffect(() => {
    if (scriptLoaded.current) return;
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      scriptLoaded.current = true;
    };
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (!isOpen || loadingRef.current) return;

    const startPayment = async () => {
      loadingRef.current = true;
      try {
        // Create order
        const res = await fetch('/api/offline/razorpay/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rollNo, eventId, amount, eventTitle }),
        });

        const data = await res.json();

        if (!res.ok) {
          alert(data.error || 'Failed to create payment order. Check Razorpay configuration.');
          onClose();
          loadingRef.current = false;
          return;
        }

        // Wait for Razorpay script to load
        let retries = 0;
        while (!window.Razorpay && retries < 20) {
          await new Promise((r) => setTimeout(r, 200));
          retries++;
        }

        if (!window.Razorpay) {
          alert('Razorpay failed to load. Please check your internet connection.');
          onClose();
          loadingRef.current = false;
          return;
        }

        const options: RazorpayOptions = {
          key: data.keyId,
          amount: data.amount,
          currency: data.currency,
          name: 'FACES 2026',
          description: `${eventTitle} — Registration Fee`,
          order_id: data.orderId,
          prefill: {
            name: studentName,
            contact: studentPhone,
          },
          theme: { color: '#E99C05' },
          handler: async (response) => {
            try {
              // Verify payment signature server-side
              const verifyRes = await fetch('/api/offline/razorpay/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  rollNo,
                  eventId,
                }),
              });
              const verifyData = await verifyRes.json();
              if (verifyData.success) {
                onSuccess();
              } else {
                alert(verifyData.error || 'Payment verification failed. Contact support.');
              }
            } catch {
              alert('Payment verification failed. Please contact support.');
            } finally {
              loadingRef.current = false;
            }
          },
          modal: {
            ondismiss: () => {
              loadingRef.current = false;
              onClose();
            },
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } catch (err: any) {
        alert(err.message || 'Failed to initiate payment.');
        loadingRef.current = false;
        onClose();
      }
    };

    void startPayment();
  }, [isOpen, rollNo, eventId, amount, eventTitle, studentName, studentPhone, onSuccess, onClose]);

  // This component has no DOM of its own — Razorpay renders its own overlay
  return null;
}
