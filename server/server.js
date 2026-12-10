require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.post('/api/create-checkout-session', async (req, res) => {
  if (!process.env.STRIPE_SECRET_KEY) {
    return res.status(500).json({ error: 'STRIPE_SECRET_KEY is missing. Copy .env.example to .env and add a Stripe test key.' });
  }

  try {
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: 'JAMB+ Monthly Access', description: 'Monthly JAMB preparation subscription' },
          recurring: { interval: 'month' },
          unit_amount: 500
        },
        quantity: 1
      }],
      success_url: `${req.protocol}://${req.get('host')}/dashboard.html?success=true`,
      cancel_url: `${req.protocol}://${req.get('host')}/index.html?canceled=true`
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error('Stripe checkout error:', error.message);
    res.status(500).json({ error: 'Unable to create Stripe checkout session.' });
  }
});

app.listen(PORT, () => {
  console.log(`JAMB+ is running at http://localhost:${PORT}`);
  if (!process.env.STRIPE_SECRET_KEY) console.log('Stripe test key not configured. Add it to .env before testing payment.');
});
