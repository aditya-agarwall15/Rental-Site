const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const List = require('../models/list'); // Import the List model

// Initialize Razorpay instance
const razorpay = new Razorpay({
  key_id: 'rzp_test_6q67ZyI236ppC8',  // Replace with your Razorpay key ID
  key_secret: 'eqluXJrHEU8Pk5Sy8SV1STWN'  // Replace with your Razorpay key secret
});

router.post('/api/payment/initiate', (req, res) => {
  const { amount, currency } = req.body;

  const options = {
    amount: amount * 100,  // Amount should be in the smallest unit (paise, for INR)
    currency: currency,
    receipt: 'order_rcptid_11',
    payment_capture: 1
  };

  razorpay.orders.create(options, function(err, order) {
    if (err) {
      return res.status(500).json({ error: err });
    }

    res.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency
    });
  });
});

// Route to verify payment
router.post('/verify', (req, res) => {
  const { paymentId, orderId, signature } = req.body;

  // Verify the payment signature
  const crypto = require('crypto');
  const generatedSignature = crypto.createHmac('sha256', 'Gd8GDS43fpjfTIyZ7in6Pk40')
    .update(orderId + '|' + paymentId)
    .digest('hex');

  if (generatedSignature === signature) {
    res.json({ success: true, message: 'Payment verified successfully' });
  } else {
    res.status(400).json({ success: false, message: 'Payment verification failed' });
  }
});

// Route to display the list of items
router.get('/List', async (req, res) => {
    try {
        const items = await List.find(); // Fetch all items from the database
        const isAdmin = req.session.isAdmin || false; // Determine if the user is an admin
        res.render('html/List', { items, isLoggedIn: req.session.userEmail, isAdmin, datas: items }); // Render the List view with datas
    } catch (error) {
        console.error("Error fetching items:", error);
        res.status(500).send('Internal Server Error');
    }
});

module.exports = router;
