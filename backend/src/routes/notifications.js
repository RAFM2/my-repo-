/**
 * Rotas de Notificações Push
 * Gestão de registos de dispositivos e envio de notificações
 */

const express = require('express');
const axios = require('axios');
const { db } = require('../server');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Chave Expo Push Server (configurar em .env)
const EXPO_ACCESS_TOKEN = process.env.EXPO_ACCESS_TOKEN || '';

/**
 * POST /api/notifications/register
 * Registar dispositivo para notificações push
 */
router.post('/register', authMiddleware, async (req, res) => {
  try {
    const { expoPushToken } = req.body;
    const userId = req.user.id;

    if (!expoPushToken) {
      return res.status(400).json({ error: 'Expo Push Token não fornecido' });
    }

    // Guardar token no banco de dados
    db.run(
      `INSERT OR REPLACE INTO push_tokens (user_id, token, created_at)
       VALUES (?, ?, datetime('now'))`,
      [userId, expoPushToken],
      (err) => {
        if (err) {
          console.error('Erro ao guardar token:', err);
          return res.status(500).json({ error: 'Erro ao registar dispositivo' });
        }

        res.json({ success: true, message: 'Dispositivo registado para notificações' });
      }
    );
  } catch (error) {
    console.error('Erro:', error);
    res.status(500).json({ error: 'Erro ao registar dispositivo' });
  }
});

/**
 * POST /api/notifications/send
 * Enviar notificação (admin)
 */
router.post('/send', authMiddleware, async (req, res) => {
  try {
    const { userId, notification } = req.body;
    const adminId = req.user.id;

    // Verificar se é admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Apenas admins podem enviar notificações' });
    }

    if (!userId || !notification) {
      return res.status(400).json({ error: 'userId e notification são obrigatórios' });
    }

    // Obter token do utilizador
    db.get(
      'SELECT token FROM push_tokens WHERE user_id = ? LIMIT 1',
      [userId],
      async (err, row) => {
        if (err) {
          console.error('Erro ao consultar token:', err);
          return res.status(500).json({ error: 'Erro ao enviar notificação' });
        }

        if (!row || !row.token) {
          return res.status(404).json({ error: 'Dispositivo não registado' });
        }

        try {
          // Enviar via Expo Push Service
          const response = await axios.post(
            'https://exp.host/--/api/v2/push/send',
            {
              to: row.token,
              sound: 'default',
              title: notification.title,
              body: notification.body,
              data: notification.data || {},
              badge: notification.badge || 1,
            },
            {
              headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                ...(EXPO_ACCESS_TOKEN && { 'Authorization': `Bearer ${EXPO_ACCESS_TOKEN}` }),
              },
            }
          );

          // Guardar no histórico
          db.run(
            `INSERT INTO notifications (user_id, admin_id, title, body, type, read, created_at)
             VALUES (?, ?, ?, ?, ?, 0, datetime('now'))`,
            [userId, adminId, notification.title, notification.body, notification.type],
            (err) => {
              if (err) {
                console.error('Erro ao guardar notificação:', err);
              }
            }
          );

          res.json({ success: true, response });
        } catch (error) {
          console.error('Erro ao enviar via Expo:', error);
          res.status(500).json({ error: 'Erro ao enviar notificação' });
        }
      }
    );
  } catch (error) {
    console.error('Erro:', error);
    res.status(500).json({ error: 'Erro ao enviar notificação' });
  }
});

/**
 * GET /api/notifications/unread
 * Obter notificações não lidas
 */
router.get('/unread', authMiddleware, (req, res) => {
  try {
    const userId = req.user.id;

    db.all(
      `SELECT * FROM notifications
       WHERE user_id = ? AND read = 0
       ORDER BY created_at DESC`,
      [userId],
      (err, rows) => {
        if (err) {
          console.error('Erro ao consultar notificações:', err);
          return res.status(500).json({ error: 'Erro ao obter notificações' });
        }

        res.json({ notifications: rows || [] });
      }
    );
  } catch (error) {
    console.error('Erro:', error);
    res.status(500).json({ error: 'Erro ao obter notificações' });
  }
});

/**
 * PUT /api/notifications/:id/read
 * Marcar notificação como lida
 */
router.put('/:id/read', authMiddleware, (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    db.run(
      'UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?',
      [id, userId],
      function(err) {
        if (err) {
          console.error('Erro ao atualizar notificação:', err);
          return res.status(500).json({ error: 'Erro ao marcar como lida' });
        }

        if (this.changes === 0) {
          return res.status(404).json({ error: 'Notificação não encontrada' });
        }

        res.json({ success: true, message: 'Notificação marcada como lida' });
      }
    );
  } catch (error) {
    console.error('Erro:', error);
    res.status(500).json({ error: 'Erro ao marcar notificação' });
  }
});

/**
 * DELETE /api/notifications/:id
 * Eliminar notificação
 */
router.delete('/:id', authMiddleware, (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    db.run(
      'DELETE FROM notifications WHERE id = ? AND user_id = ?',
      [id, userId],
      function(err) {
        if (err) {
          console.error('Erro ao eliminar notificação:', err);
          return res.status(500).json({ error: 'Erro ao eliminar' });
        }

        if (this.changes === 0) {
          return res.status(404).json({ error: 'Notificação não encontrada' });
        }

        res.json({ success: true, message: 'Notificação eliminada' });
      }
    );
  } catch (error) {
    console.error('Erro:', error);
    res.status(500).json({ error: 'Erro ao eliminar notificação' });
  }
});

module.exports = router;
