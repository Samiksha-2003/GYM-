import api from '../services/api';
import { loadRazorpayScript } from '../utils/loadRazorpay';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const { user } = useContext(AuthContext);

const startRazorpayPayment = async (amount) => {
  try {
    // 1) Create order on server (server returns order id + paise amount + keyId)
    const res = await api.post('/payments/razorpay/order', { amount });
    const { orderId, amount: orderAmount, currency, keyId } = res.data;
 
    // 2) Load SDK
    await loadRazorpayScript();

    // 3) Configure options
    const options = {
      key: keyId,
      amount: orderAmount, // paise
      currency,
  name: 'GYMPRO',
      description: 'Membership / Plan Payment',
      order_id: orderId,
      handler: async function (response) {
        // send response to server to verify & save payment record
        try {
          await api.post('/payments/razorpay/verify', {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            amount: orderAmount,
            type: 'membership'
          });
          // success UI (toast, refresh list, etc.)
          window.location.reload(); // or re-fetch payments
        } catch (err) {
          console.error('Verification failed', err);
          // show error (toast)
        }
      },
      prefill: {
        name: user?.name || '',
        email: user?.email || '',
      },
      theme: { color: '#3399cc' }
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', function (resp) {
      console.error('Payment failed', resp.error);
      // show error to user
    });
    rzp.open();
  } catch (err) {
    console.error('Error starting payment', err);
  }
};