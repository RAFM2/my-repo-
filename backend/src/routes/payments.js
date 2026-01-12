/**
 * Rotas de Pagamentos Online
 * Integração com Stripe e MBWay/EasyPay
 */

const express = require('express');
const Stripe = require('stripe');
const axios = require('axios');
const { db } = require('../server');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

const stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY || '');

// EasyPay (MBWay) credentials
const EASYPAY_API_KEY = process.env.EASYPAY_API_KEY;
const EASYPAY_ACCOUNT_ID = process.env.EASYPAY_ACCOUNT_ID;

/**
 * POST /api/payments/stripe/intent
 * Criar intenção de pagamento Stripe
 */
router.post('/stripe/intent', authMiddleware, async (req, res) => {
  try {
    const { amount, description, currency } = req.body;
    const userId = req.user.id;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Valor inválido' });
    }

    // Criar PaymentIntent no Stripe
    const paymentIntent = await stripeClient.paymentIntents.create({
      amount,
      currency: currency || 'eur',
      description,
      metadata: { userId },
    });

    // Guardar registro no banco de dados
    db.run(
      `INSERT INTO payments (user_id, amount, currency, provider, external_id, status, created_at)
       VALUES (?, ?, ?, 'stripe', ?, 'pending', datetime('now'))`,
      [userId, amount / 100, currency, paymentIntent.id],
      (err) => {
        if (err) {
          console.error('Erro ao guardar pagamento:', err);
        }
      }
    );

    res.json({
      id: paymentIntent.id,
      clientSecret: paymentIntent.client_secret,
      status: 'pending',
      amount: amount / 100,
      currency,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Erro ao criar intenção:', error);
    res.status(500).json({ error: 'Erro ao processar pagamento' });
  }
});

/**
 * POST /api/payments/stripe/confirm
 * Confirmar pagamento Stripe
 */
router.post('/stripe/confirm', authMiddleware, async (req, res) => {
  try {
    const { paymentIntentId, paymentMethodId } = req.body;
    const userId = req.user.id;

    if (!paymentIntentId || !paymentMethodId) {
      return res.status(400).json({ error: 'Dados incompletos' });
    }

    // Confirmar PaymentIntent
    const paymentIntent = await stripeClient.paymentIntents.confirm(paymentIntentId, {
      payment_method: paymentMethodId,
    });

    const status = paymentIntent.status === 'succeeded' ? 'completed' : 'failed';

    // Atualizar status no banco de dados
    db.run(
      `UPDATE payments SET status = ? WHERE external_id = ? AND user_id = ?`,
      [status, paymentIntentId, userId],
      (err) => {
        if (err) {
          console.error('Erro ao atualizar pagamento:', err);
        }
      }
    );

    res.json({
      id: paymentIntent.id,
      status: paymentIntent.status,
      amount: paymentIntent.amount / 100,
      currency: paymentIntent.currency,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Erro ao confirmar:', error);
    res.status(500).json({ error: 'Erro ao confirmar pagamento' });
  }
});

/**
 * POST /api/payments/mbway/create
 * Criar pagamento MBWay/EasyPay
 */
router.post('/mbway/create', authMiddleware, async (req, res) => {
  try {
    const { amount, phone, description, currency } = req.body;
    const userId = req.user.id;

    if (!amount || !phone) {
      return res.status(400).json({ error: 'Dados incompletos' });
    }

    // Criar pagamento via EasyPay
    const easypayResponse = await axios.post(
      'https://api.easypay.pt/2.0/single',
      {
        cin: EASYPAY_ACCOUNT_ID,
        user: EASYPAY_API_KEY,
        method: 'phone',
        phone_number: phone,
        amount: (amount / 100).toFixed(2),
        description,
        language: 'pt',
      }
    );

    const externalId = easypayResponse.data.id;

    // Guardar registro
    db.run(
      `INSERT INTO payments (user_id, amount, currency, provider, external_id, status, created_at)
       VALUES (?, ?, ?, 'mbway', ?, 'pending', datetime('now'))`,
      [userId, amount / 100, currency || 'eur', externalId],
      (err) => {
        if (err) {
          console.error('Erro ao guardar pagamento:', err);
        }
      }
    );

    res.json({
      id: externalId,
      status: 'pending',
      amount: amount / 100,
      currency: currency || 'eur',
      phone: phone,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Erro ao criar MBWay:', error);
    res.status(500).json({ error: 'Erro ao processar pagamento MBWay' });
  }
});

/**
 * GET /api/payments/mbway/:id/status
 * Verificar status de pagamento MBWay
 */
router.get('/mbway/:id/status', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Verificar status com EasyPay
    const easypayResponse = await axios.get(
      `https://api.easypay.pt/2.0/single/${id}`,
      {
        headers: {
          'Authorization': `Bearer ${EASYPAY_API_KEY}`,
        }
      }
    );

    const status = easypayResponse.data.status === 'ok' ? 'completed' : 'pending';

    // Atualizar no banco de dados
    db.run(
      `UPDATE payments SET status = ? WHERE external_id = ? AND user_id = ?`,
      [status, id, userId],
      (err) => {
        if (err) {
          console.error('Erro ao atualizar:', err);
        }
      }
    );

    res.json({
      id,
      status,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Erro ao verificar status:', error);
    res.status(500).json({ error: 'Erro ao verificar pagamento' });
  }
});

/**
 * GET /api/payments/history
 * Obter histórico de pagamentos
 */
router.get('/history', authMiddleware, (req, res) => {
  try {
    const userId = req.user.id;

    db.all(
      `SELECT * FROM payments WHERE user_id = ? ORDER BY created_at DESC`,
      [userId],
      (err, rows) => {
        if (err) {
          console.error('Erro ao consultar:', err);
          return res.status(500).json({ error: 'Erro ao obter histórico' });
        }

        res.json({ payments: rows || [] });
      }
    );
  } catch (error) {
    console.error('Erro:', error);
    res.status(500).json({ error: 'Erro ao obter histórico' });
  }
});

/**
 * GET /api/payments/:id
 * Obter detalhe de pagamento
 */
router.get('/:id', authMiddleware, (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    db.get(
      `SELECT * FROM payments WHERE id = ? AND user_id = ?`,
      [id, userId],
      (err, row) => {
        if (err) {
          console.error('Erro ao consultar:', err);
          return res.status(500).json({ error: 'Erro ao obter pagamento' });
        }

        if (!row) {
          return res.status(404).json({ error: 'Pagamento não encontrado' });
        }

        res.json(row);
      }
    );
  } catch (error) {
    console.error('Erro:', error);
    res.status(500).json({ error: 'Erro ao obter pagamento' });
  }
});

/**
 * POST /api/payments/:id/refund
 * Reembolsar pagamento
 */
router.post('/:id/refund', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;
    const userId = req.user.id;

    // Obter informações do pagamento
    db.get(
      `SELECT * FROM payments WHERE id = ? AND user_id = ?`,
      [id, userId],
      async (err, row) => {
        if (err || !row) {
          return res.status(404).json({ error: 'Pagamento não encontrado' });
        }

        try {
          if (row.provider === 'stripe') {
            // Reembolsar via Stripe
            const refund = await stripeClient.refunds.create({
              payment_intent: row.external_id,
              amount: amount ? Math.round(amount * 100) : undefined,
            });

            db.run(
              `UPDATE payments SET status = 'refunded' WHERE id = ?`,
              [id],
              (err) => {
                if (err) {
                  console.error('Erro ao atualizar:', err);
                }
              }
            );

            res.json({ success: true, refund });
          } else {
            res.status(400).json({ error: 'Reembolso não disponível para este pagamento' });
          }
        } catch (error) {
          console.error('Erro ao reembolsar:', error);
          res.status(500).json({ error: 'Erro ao processar reembolso' });
        }
      }
    );
  } catch (error) {
    console.error('Erro:', error);
    res.status(500).json({ error: 'Erro ao reembolsar' });
  }
});

module.exports = router;
