// ============================================
// Payment Hook — Razorpay Native Checkout
// Uses react-native-razorpay (dev build required)
// ============================================

import { useState } from 'react';
import { Alert, Platform } from 'react-native';
import RazorpayCheckout from 'react-native-razorpay';
import paymentService from '../services/payment.service';
import useAuthStore from '../store/authStore';

export const usePayment = () => {
  const [processing, setProcessing] = useState(false);
  const user = useAuthStore((s) => s.user);

  // ============================================
  // Initiate Razorpay Payment
  // ============================================
  const initiatePayment = async (pkg) => {
    if (processing) {
      console.log('⏳ Payment already in progress');
      return { success: false, reason: 'ALREADY_PROCESSING' };
    }

    setProcessing(true);

    try {
      // ============================================
      // 1. Create order on backend
      // ============================================
      console.log('💳 Creating Razorpay order for package:', pkg.id);

      const orderRes = await paymentService.createOrder(pkg.id);
      const orderData = orderRes.data?.data || orderRes.data;

      const {
        orderId,
        amount,      // in paise
        currency,
        keyId,
        coins,
      } = orderData;

      if (!orderId || !amount || !keyId) {
        throw new Error('Invalid order response from server');
      }

      console.log('✅ Order created:', orderId);

      // ============================================
      // 2. Open Razorpay Checkout
      // ============================================
      const options = {
        description: `${coins} Coins Purchase`,
        image: 'https://i.imgur.com/3g7nmJC.png', // optional logo
        currency: currency || 'INR',
        key: keyId,
        amount: String(amount),   // in paise
        name: 'Bond',
        order_id: orderId,
        prefill: {
          email: user?.email || '',
          contact: user?.phone ? `+91${user.phone}` : '',
          name: user?.name || '',
        },
        notes: {
          userId: user?.id || user?._id,
          packageId: pkg.id,
          coins: String(coins),
        },
        theme: { color: '#7C3AED' },
        modal: {
          backdropclose: false,
          escape: true,
          handleback: true,
          confirm_close: true,
          ondismiss: () => {
            console.log('⚠️ Payment cancelled by user');
          },
        },
      };

      console.log('🚀 Opening Razorpay checkout...');

      const paymentData = await RazorpayCheckout.open(options);

      console.log('✅ Payment success:', paymentData);

      // ============================================
      // 3. Verify payment on backend
      // ============================================
      const verifyRes = await paymentService.verifyPayment({
        razorpay_order_id: paymentData.razorpay_order_id,
        razorpay_payment_id: paymentData.razorpay_payment_id,
        razorpay_signature: paymentData.razorpay_signature,
      });

      const verifyData = verifyRes.data?.data || verifyRes.data;

      if (verifyRes.data?.success || verifyData?.success) {
        const coinsCredited = verifyData?.coinsCredited || coins;

        Alert.alert(
          'Payment Successful! 🎉',
          `${coinsCredited} coins added to your wallet`,
          [{ text: 'OK' }]
        );

        return { success: true, data: verifyData };
      } else {
        throw new Error(verifyData?.message || 'Payment verification failed');
      }
    } catch (error) {
      console.error('❌ Payment error:', error);

      // Razorpay error structure
      const code = error?.code || error?.response?.data?.error?.code;
      const description =
        error?.description ||
        error?.response?.data?.message ||
        error?.message ||
        'Payment failed';

      // User cancelled
      if (code === 0 || code === 'PAYMENT_CANCELLED' || description?.includes('cancel')) {
        console.log('⚠️ User cancelled payment');
        return { success: false, cancelled: true };
      }

      Alert.alert('Payment Failed', description, [{ text: 'OK' }]);
      return { success: false, error: description };
    } finally {
      setProcessing(false);
    }
  };

  return { processing, initiatePayment };
};

export default usePayment;