import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';
import Razorpay from 'razorpay';
import crypto from 'crypto';

const router = Router();
router.use(authenticate);

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

// POST /api/subscription/create-order
router.post('/create-order', async (req: AuthRequest, res: Response) => {
  try {
    const { plan, yearly } = req.body;
    
    // Convert price to smallest unit (paisa). Since price is 1 or 2 rupees, we multiply by 100.
    const priceMap: Record<string, { monthly: number; yearly: number }> = {
      STARTER: { monthly: 100, yearly: 200 },
      GROWTH: { monthly: 100, yearly: 200 },
      CHAIN: { monthly: 100, yearly: 200 },
    };

    const planData = priceMap[plan as string] || priceMap['STARTER'];
    const amount = yearly ? planData.yearly : planData.monthly;

    const order = await razorpay.orders.create({
      amount,
      currency: 'INR',
      receipt: `rcpt_${req.user?.salonId}_${Date.now()}`,
    });

    res.json({ data: order });
  } catch (error) {
    console.error('Razorpay Error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// POST /api/subscription/verify
router.post('/verify', async (req: AuthRequest, res: Response) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan } = req.body;
    
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(body.toString())
      .digest('hex');

    if (expectedSignature === razorpay_signature) {
      await prisma.salon.update({
        where: { id: req.user?.salonId },
        data: {
          plan: plan as any,
          subscriptionStatus: 'ACTIVE',
        }
      });
      res.json({ data: { success: true } });
    } else {
      res.status(400).json({ error: 'Invalid signature' });
    }
  } catch (error) {
    console.error('Verification Error:', error);
    res.status(500).json({ error: 'Verification failed' });
  }
});

export default router;
