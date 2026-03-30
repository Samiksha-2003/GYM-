// utils/loadRazorpay.js
export function loadRazorpayScript() {
  return new Promise((resolve, reject) => {
    const existing = document.getElementById('razorpay-script');
    if (existing) return resolve(true);
    const script = document.createElement('script');
    script.id = 'razorpay-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error('Razorpay SDK failed to load.'));
    document.body.appendChild(script);
  });
}