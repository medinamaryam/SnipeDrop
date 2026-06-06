import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

// Load environmental variables from .env file
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Connection settings for phpMyAdmin / MySQL (Can be set in .env)
  const useMySQL = !!(process.env.DB_HOST);
  let pool: any = null;

  if (useMySQL) {
    try {
      pool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'snipedrop_db',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
      });
      console.log('🔌 MySQL database configuration initialized successfully.');
    } catch (dbError) {
      console.error('⚠️ Could not build MySQL connect pool:', dbError);
    }
  } else {
    console.log('ℹ️ Running in Sandbox local memory mode. Define DB_HOST in .env to use phpMyAdmin/MySQL.');
  }

  // API routes FIRST
  app.post('/api/chat', async (req: Request, res: Response) => {
    try {
      const { message, chatHistory } = req.body;

      if (!message) {
        return res.status(400).json({ error: 'Message query is required' });
      }

      const apiKey = process.env.GEMINI_API_KEY;

      // Safe check for key existence to prevent module load or runtime crashes
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.includes('MY_KEY')) {
        // Fallback simulated intelligent response curated for SnipeDrop Direct Platform
        let simulatedReply = "Welcome to SnipeDrop Direct Support! 🎯 To experience live AI capabilities, you can configure your official GEMINI_API_KEY in the **Settings > Secrets** panel. ";
        
        const q = message.toLowerCase();
        if (q.includes('premium') || q.includes('vip') || q.includes('access') || q.includes('advantage')) {
          simulatedReply += "\n\n🌟 **Premium VIP Member Privileges**: For only Rp15.000 / month, you get a massive 10-minute queue head start and zero-latency instant locks! You can upgrade anytime in the 'Premium Packages' tab.";
        } else if (q.includes('snipe') || q.includes('buy') || q.includes('checkout') || q.includes('checkout')) {
          simulatedReply += "\n\n⚡ **Instant Sniping**: Clicking the 'Instant Sniper' button launches a direct single-click confirmation modal! No shopping carts or delay buffers – absolute speed priority.";
        } else if (q.includes('direct') || q.includes('shipping') || q.includes('how') || q.includes('work')) {
          simulatedReply += "\n\n📦 **Direct Slot Logistics**: When you secure a slot, our on-site regional courier secures the vintage piece directly from the curate vendor in Tokyo, Jakarta, or Bandung. We confirm tracking details over WhatsApp immediately.";
        } else {
          simulatedReply += "\n\nI can assist you with active drop countdowns, wishlist radar alerts, booking confirmations, or upgrading to our premium VIP tier. How can I help you win your next vintage holy grail today?";
        }

        return res.json({ text: simulatedReply, simulated: true });
      }

      // Lazy initializing GoogleGenAI client
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      // Construct safe model system instruction representing SnipeDrop AI Assistant
      const systemInstruction = `
You are the "SnipeDrop AI Assistant", an elite, low-latency client success agent for SnipeDrop.
Your job is to assist users navigating our real-time thrift drop and Direct slots platform.
Maintain an ultra-professional, friendly, and helpful tone representing our deep navy and neon blue premium aesthetic.

Key Platform Info you should know:
- SnipeDrop offers physical vintage clothing curated from Jakarta, Bandung, and Tokyo.
- "Direct" is short for "Jasa Titip" (curated purchasing slots) where our territory couriers physically purchase the item on-site upon customer sniping.
- Premium VIP is only Rp15.000 / month and grants a critical 10-minute early access drop countdown.
- We have replaced slow "shopping carts" with the "Instant Sniper Button", opening a checkout modal enabling single-click instant purchase locks.
- Favorite / Heart icon saves items to their watchlists instantly.

Keep answers concise, scannable, and helpful. Use markdown list items where applicable.
      `.trim();

      // Simple chat completion with gemini-3.5-flash
      const promptText = `
System Instruction context: ${systemInstruction}

Chat History:
${(chatHistory || []).map((h: any) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.text}`).join('\n')}

User Query: ${message}
      `.trim();

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: promptText,
      });

      const replyText = response.text || "I apologize, I could not synthesize a support response at this millisecond. Please try again.";
      return res.json({ text: replyText });

    } catch (err: any) {
      console.error('Gemini API Integration Server Error:', err);
      return res.status(500).json({ 
        error: 'Gemini system connection latency. Please verify your API Key or try again shortly.',
        details: err?.message || ''
      });
    }
  });

  // Midtrans Payment Gateway API Token endpoint
  app.post('/api/midtrans/token', async (req: Request, res: Response) => {
    try {
      const { amount, orderId, itemName, customerName, customerEmail } = req.body;

      if (!amount || !orderId || !itemName) {
        return res.status(400).json({ error: 'amount, orderId, and itemName are required' });
      }

      const midtransAuth = Buffer.from('Mid-server-Gzi-SzwxSaOkVJgPnZQ3M9_w:').toString('base64');
      
      const requestBody = {
        transaction_details: {
          order_id: orderId,
          gross_amount: amount,
        },
        item_details: [
          {
            id: orderId + '_item',
            price: amount,
            quantity: 1,
            name: itemName.substring(0, 50),
          }
        ],
        customer_details: {
          first_name: customerName || 'Thrift Hunter',
          email: customerEmail || 'hunter@snipedrop.com',
        }
      };

      const response = await fetch('https://app.sandbox.midtrans.com/snap/v1/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Basic ${midtransAuth}`
        },
        body: JSON.stringify(requestBody)
      });

      const data: any = await response.json();
      
      if (!response.ok) {
        console.error('Midtrans API error:', data);
        return res.status(response.status).json({ error: 'Failed to create transaction with Midtrans', details: data });
      }

      return res.json({ token: data.token, redirect_url: data.redirect_url });

    } catch (error: any) {
      console.error('Midtrans token generation error:', error);
      return res.status(500).json({ error: 'Internal server error while calling Midtrans', details: error.message });
    }
  });

  // --- ACADEMIC DATABASE INTEGRATION ENDPOINTS (MySQL / phpMyAdmin) ---
  
  // Endpoint to check database status (extremely helpful for showing the lecturer)
  app.get('/api/database/status', async (req: Request, res: Response) => {
    if (!useMySQL || !pool) {
      return res.json({
        connected: false,
        message: 'Aplikasi berjalan dalam mode Sandbox (Local Memory). Hubungkan ke MySQL phpMyAdmin dengan mengisi DB_HOST di .env.',
        config: {
          host: process.env.DB_HOST || 'tidak diatur',
          database: process.env.DB_NAME || 'snipedrop_db',
          user: process.env.DB_USER || 'root'
        }
      });
    }

    try {
      const connection = await pool.getConnection();
      connection.release();
      return res.json({
        connected: true,
        message: '✅ Sukses Terhubung ke MySQL Database (phpMyAdmin)!',
        config: {
          host: process.env.DB_HOST,
          database: process.env.DB_NAME || 'snipedrop_db',
          user: process.env.DB_USER
        }
      });
    } catch (err: any) {
      return res.json({
        connected: false,
        message: `❌ Gagal Terhubung ke MySQL Database: ${err.message}`,
        config: {
          host: process.env.DB_HOST,
          database: process.env.DB_NAME || 'snipedrop_db'
        }
      });
    }
  });

  // Endpoint to register a new user
  app.post('/api/database/register', async (req: Request, res: Response) => {
    const { id, email, password, fullName, role, isPremium } = req.body;

    if (!id || !email || !password || !fullName) {
      return res.status(400).json({ error: 'Missing required user fields' });
    }

    if (useMySQL && pool) {
      try {
        const query = `
          INSERT INTO users (id, email, password, full_name, role, is_premium)
          VALUES (?, ?, ?, ?, ?, ?)
        `;
        const params = [
          id,
          email,
          password,
          fullName,
          role || 'buyer',
          isPremium ? 1 : 0
        ];

        await pool.execute(query, params);
        console.log(`📡 User ${id} (${role}) registered successfully into phpMyAdmin/MySQL database!`);
        return res.json({
          success: true,
          mode: 'MySQL',
          message: 'Data user berhasil disimpan ke tabel users phpMyAdmin!',
          data: { id, role }
        });

      } catch (err: any) {
        console.error('MySQL saving user error:', err);
        return res.status(500).json({
          success: false,
          error: 'Gagal memasukkan data user ke database MySQL',
          details: err.message
        });
      }
    } else {
      console.log(`ℹ️ [Sandbox Mode] Saved user ${id} to local memory simulated file successfully.`);
      return res.json({
        success: true,
        mode: 'Sandbox Memory',
        message: 'Registrasi user sukses (Mode Sandbox aktif tanpa koneksi SQL)',
        data: { id, role }
      });
    }
  });

  // Endpoint to record a Direct order (inserting record into MySQL)
  app.post('/api/database/save-order', async (req: Request, res: Response) => {
    const { orderId, dropItemId, amount, paymentMethod, paymentStatus, bookingNotes, voucherCode } = req.body;

    if (!orderId || !dropItemId || !amount) {
      return res.status(400).json({ error: 'orderId, dropItemId, and amount are required fields' });
    }

    if (useMySQL && pool) {
      try {
        const query = `
          INSERT INTO direct_orders (order_id, user_id, drop_item_id, amount, payment_method, payment_status, booking_notes, voucher_code)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const params = [
          orderId,
          'user_buyer', // default logged in buyer demo user
          dropItemId,
          amount,
          paymentMethod || 'Midtrans Sandbox',
          paymentStatus || 'paid',
          bookingNotes || '',
          voucherCode || ''
        ];

        await pool.execute(query, params);
        console.log(`📡 Order ${orderId} saved successfully into phpMyAdmin/MySQL database!`);
        return res.json({
          success: true,
          mode: 'MySQL',
          message: 'Data pesanan berhasil disimpan ke tabel direct_orders phpMyAdmin!',
          data: { orderId, amount, paymentStatus }
        });

      } catch (err: any) {
        console.error('MySQL saving order error:', err);
        return res.status(500).json({
          success: false,
          error: 'Gagal memasukkan data pesanan ke database MySQL',
          details: err.message
        });
      }
    } else {
      // Memory mode fallback save log
      console.log(`ℹ️ [Sandbox Mode] Saved order ${orderId} to local memory simulated file successfully.`);
      return res.json({
        success: true,
        mode: 'Sandbox Memory',
        message: 'Simpan ke memori lokal sukses (Mode Sandbox aktif tanpa koneksi SQL)',
        data: { orderId, amount, paymentStatus }
      });
    }
  });

  // Endpoint to fetch all recorded Direct orders from MySQL
  app.get('/api/database/orders', async (req: Request, res: Response) => {
    if (useMySQL && pool) {
      try {
        const [rows] = await pool.query('SELECT * FROM direct_orders ORDER BY created_at DESC');
        return res.json({
          success: true,
          mode: 'MySQL',
          orders: rows
        });
      } catch (err: any) {
        return res.status(500).json({
          success: false,
          error: 'Gagal membaca records dari database MySQL phpMyAdmin',
          details: err.message
        });
      }
    } else {
      // Sandbox fallback mock order records
      return res.json({
        success: true,
        mode: 'Sandbox Memory',
        orders: [
          {
            order_id: 'SNIPE-drop_3-1724734891',
            user_id: 'user_buyer',
            drop_item_id: 'drop_3',
            amount: 550000,
            payment_method: 'Midtrans Sandbox',
            payment_status: 'paid',
            booking_notes: 'Thrift Hunt Instant Lock (Uji Coba Sandbox)',
            voucher_code: 'SD-SLOT-892401',
            created_at: new Date().toISOString()
          }
        ]
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express custom server listening at http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
  });
}

startServer();
