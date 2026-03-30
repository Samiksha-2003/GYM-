const Stripe = require('stripe');

// Initialize Stripe with Secret Key from .env
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2023-10-16', // Use the latest API version
});

module.exports = stripe;