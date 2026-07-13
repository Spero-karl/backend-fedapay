require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();

// Security middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting to prevent abuse
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { error: 'Too many requests from this IP, please try again later.' }
});
app.use('/api/', apiLimiter);

const FEDAPAY_SECRET_KEY = process.env.FEDAPAY_SECRET_KEY;
const FEDAPAY_API_URL = 'https://sandbox-api.fedapay.com/v1';

// 1. Route to create a payment transaction and get a payment link
app.post('/api/pay', async (req, res) => {
  try {
    const { amount, description } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    // Call FedaPay API to create a transaction
    const response = await axios.post(`${FEDAPAY_API_URL}/transactions`, {
      description: description || 'Paiement TechStore',
      amount: amount,
      currency: { iso: 'XOF' },
      // Redirect Android WebView here upon success
      callback_url: 'https://success.fedapay.android/',
    }, {
      headers: {
        'Authorization': `Bearer ${FEDAPAY_SECRET_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 15000 // 15 seconds timeout
    });

    const transaction = response.data.v1_transaction || response.data['v1/transaction'];
    if (transaction && transaction.payment_url) {
        res.json({ 
            transaction_id: transaction.id, 
            payment_url: transaction.payment_url 
        });
    } else {
        res.status(500).json({ error: 'Failed to generate payment link' });
    }
  } catch (error) {
    console.error('FedaPay API Error (Create):', error.response?.data || error.message);
    res.status(500).json({ 
      error: 'Payment gateway error', 
      details: error.response?.data || error.message 
    });
  }
});

// 2. Route to check transaction status
app.get('/api/status/:id', async (req, res) => {
    try {
        const transactionId = req.params.id;
        const response = await axios.get(`${FEDAPAY_API_URL}/transactions/${transactionId}`, {
            headers: {
                'Authorization': `Bearer ${FEDAPAY_SECRET_KEY}`
            },
            timeout: 10000
        });
        
        const transaction = response.data.v1_transaction || response.data['v1/transaction'];
        res.json({ status: transaction.status });
    } catch (error) {
        console.error('FedaPay API Error (Status Check):', error.response?.data || error.message);
        res.status(500).json({ error: 'Could not fetch status' });
    }
});

// 3. Webhook endpoint to receive asynchronous updates from FedaPay
app.post('/api/webhook', (req, res) => {
    const event = req.body;
    
    console.log('Received FedaPay webhook:', event);
    
    // In production, verify the webhook signature here to ensure it comes from FedaPay.
    
    if (event && event.entity) {
        const transactionStatus = event.entity.status;
        const transactionId = event.entity.id;
        // Logic to update your database with the final transaction status (approved, declined, etc.)
        console.log(`[Webhook] Transaction ${transactionId} status updated to: ${transactionStatus}`);
    }

    // Always return 200 OK to acknowledge receipt of the webhook
    res.status(200).send('OK');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Backend is running on port ${PORT}`);
});
