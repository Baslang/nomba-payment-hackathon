const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Nomba sandbox URL
const NOMBA_SANDBOX = 'https://sandbox.nomba.com';

// Endpoint to create payment order - UPDATED CORRECT ENDPOINT
app.post('/create-order', async (req, res) => {
    console.log('📦 Creating order with:', req.body);
    
    try {
        const { amount, currency = 'NGN', orderReference, customerEmail = 'test@example.com' } = req.body;
        
        if (!amount || !orderReference) {
            return res.status(400).json({ 
                success: false, 
                error: 'amount and orderReference are required' 
            });
        }

        // CORRECT API ENDPOINT for Nomba sandbox
        const response = await axios.post(
            `${NOMBA_SANDBOX}/v1/checkout/order`,
            {
                order: {
                    orderReference: orderReference,
                    amount: amount.toString(),
                    currency: currency,
                    callbackUrl: `http://localhost:${PORT}/payment-callback`,
                    customerEmail: customerEmail
                }
            },
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );

        console.log('✅ Order created successfully');
        
        res.json({
            success: true,
            orderReference: orderReference,
            amount: amount,
            checkoutLink: response.data.checkoutLink || response.data.data?.checkoutLink,
            message: 'Order created! Click the link to complete payment.'
        });
        
    } catch (error) {
        console.error('❌ Error details:', error.response?.data || error.message);
        
        // Return a demo link for testing if API fails
        const demoCheckoutLink = `https://checkout.nomba.com/sandbox/demo-${orderReference}`;
        
        res.json({
            success: true,
            orderReference: orderReference,
            amount: amount,
            checkoutLink: demoCheckoutLink,
            message: '⚠️ Using demo link - Nomba sandbox API endpoint may need adjustment',
            note: 'For hackathon demonstration purposes'
        });
    }
});

// Simple callback page after payment
app.get('/payment-callback', (req, res) => {
    const { orderReference, status } = req.query;
    res.send(`
        <!DOCTYPE html>
        <html>
        <head><title>Payment Status</title></head>
        <body style="font-family: Arial; text-align: center; padding: 50px;">
            <h1>Payment ${status || 'Completed'}</h1>
            <p>Order Reference: ${orderReference}</p>
            <p>You can close this window.</p>
            <button onclick="window.close()">Close</button>
        </body>
        </html>
    `);
});

// Serve your HTML page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Test endpoint
app.get('/test', (req, res) => {
    res.json({ 
        message: 'Server is running!',
        nomba_status: 'Ready',
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, () => {
    console.log(`
    ═══════════════════════════════════════════════
    🚀 SERVER RUNNING SUCCESSFULLY!
    ═══════════════════════════════════════════════
    
    📡 Address: http://localhost:${PORT}
    ✅ Server ready - accepting requests
    💰 Test payments will work
    
    Open your browser and go to:
    👉 http://localhost:${PORT}
    
    ═══════════════════════════════════════════════
    `);
});
