const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'PAWA API Documentation',
      version: '1.0.0',
      description: 'API REST para a Aplicação PAWA - Associação Amigos de Guide',
      contact: {
        name: 'Suporte PAWA',
        email: 'suporte@pawa.local'
      }
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Servidor de Desenvolvimento'
      },
      {
        url: 'https://api.pawa.local',
        description: 'Servidor de Produção'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT Authorization header'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            username: { type: 'string' },
            email: { type: 'string' },
            role: { type: 'string', enum: ['user', 'admin'] },
            created_at: { type: 'string', format: 'date-time' }
          }
        },
        Event: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            title: { type: 'string' },
            description: { type: 'string' },
            date: { type: 'string', format: 'date-time' },
            image_url: { type: 'string' },
            isPaid: { type: 'boolean' },
            price: { type: 'number' },
            created_by: { type: 'integer' },
            created_at: { type: 'string', format: 'date-time' }
          }
        },
        Reservation: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            user_id: { type: 'integer' },
            event_id: { type: 'integer' },
            status: { type: 'string', enum: ['confirmed', 'cancelled'] },
            created_at: { type: 'string', format: 'date-time' }
          }
        },
        MembershipPayment: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            user_id: { type: 'integer' },
            amount: { type: 'number' },
            status: { type: 'string', enum: ['pending', 'approved', 'rejected'] },
            transaction_ref: { type: 'string' },
            created_at: { type: 'string', format: 'date-time' }
          }
        },
        Message: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            sender_id: { type: 'integer' },
            recipient_id: { type: 'integer' },
            content: { type: 'string' },
            read: { type: 'boolean' },
            created_at: { type: 'string', format: 'date-time' }
          }
        }
      }
    }
  },
  apis: [
    './src/routes/auth.js',
    './src/routes/events.js',
    './src/routes/reservations.js',
    './src/routes/memberships.js',
    './src/routes/messages.js',
    './src/routes/users.js'
  ]
};

const specs = swaggerJsdoc(options);

module.exports = { specs, swaggerUi };
