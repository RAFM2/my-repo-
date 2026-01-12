/**
 * Serviço de Pagamentos Online
 * Integração com Stripe e MBWay para processamento de pagamentos
 */

import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api/payments';

/**
 * Tipos de dados para pagamentos
 */
export interface PaymentMethod {
  type: 'card' | 'mbway' | 'bank_transfer';
  provider: 'stripe' | 'easypay';
}

export interface PaymentRequest {
  amount: number;
  currency: string;
  description: string;
  paymentMethod: PaymentMethod;
  customerId?: string;
}

export interface PaymentResponse {
  id: string;
  status: 'pending' | 'processing' | 'succeeded' | 'failed';
  amount: number;
  currency: string;
  clientSecret?: string; // Para Stripe
  redirectUrl?: string; // Para MBWay
  timestamp: string;
}

/**
 * Criar intenção de pagamento com Stripe
 */
export async function createStripePaymentIntent(
  amount: number,
  description: string,
  token: string
): Promise<PaymentResponse> {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/stripe/intent`,
      {
        amount: Math.round(amount * 100), // Converter para centavos
        description,
        currency: 'eur',
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao criar intenção de pagamento Stripe:', error);
    throw error;
  }
}

/**
 * Confirmar pagamento com Stripe
 */
export async function confirmStripePayment(
  paymentIntentId: string,
  paymentMethodId: string,
  token: string
): Promise<PaymentResponse> {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/stripe/confirm`,
      {
        paymentIntentId,
        paymentMethodId,
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao confirmar pagamento Stripe:', error);
    throw error;
  }
}

/**
 * Criar pagamento via MBWay
 */
export async function createMBWayPayment(
  amount: number,
  phoneNumber: string,
  description: string,
  token: string
): Promise<PaymentResponse> {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/mbway/create`,
      {
        amount: Math.round(amount * 100), // Converter para centavos
        phone: phoneNumber,
        description,
        currency: 'eur',
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao criar pagamento MBWay:', error);
    throw error;
  }
}

/**
 * Verificar status de pagamento MBWay
 */
export async function checkMBWayPaymentStatus(
  paymentId: string,
  token: string
): Promise<PaymentResponse> {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/mbway/${paymentId}/status`,
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao verificar status MBWay:', error);
    throw error;
  }
}

/**
 * Criar pagamento com cartão de crédito
 */
export async function createCardPayment(
  amount: number,
  cardToken: string,
  billingDetails: {
    name: string;
    email: string;
  },
  token: string
): Promise<PaymentResponse> {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/card/create`,
      {
        amount: Math.round(amount * 100),
        cardToken,
        billingDetails,
        currency: 'eur',
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao criar pagamento com cartão:', error);
    throw error;
  }
}

/**
 * Obter histórico de pagamentos
 */
export async function getPaymentHistory(token: string) {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/history`,
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao obter histórico:', error);
    throw error;
  }
}

/**
 * Obter detalhe de pagamento
 */
export async function getPaymentDetails(
  paymentId: string,
  token: string
): Promise<PaymentResponse> {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/${paymentId}`,
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao obter detalhe:', error);
    throw error;
  }
}

/**
 * Reembolsar pagamento
 */
export async function refundPayment(
  paymentId: string,
  amount?: number,
  token?: string
) {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/${paymentId}/refund`,
      {
        amount, // Se não fornecido, reembolsa tudo
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao reembolsar:', error);
    throw error;
  }
}

/**
 * Salvar método de pagamento para uso futuro
 */
export async function savePaymentMethod(
  paymentMethodId: string,
  paymentMethodType: 'card' | 'mbway',
  token: string
) {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/methods/save`,
      {
        paymentMethodId,
        paymentMethodType,
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao guardar método de pagamento:', error);
    throw error;
  }
}

/**
 * Obter métodos de pagamento guardados
 */
export async function getSavedPaymentMethods(token: string) {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/methods`,
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao obter métodos:', error);
    throw error;
  }
}

/**
 * Eliminar método de pagamento guardado
 */
export async function deletePaymentMethod(
  paymentMethodId: string,
  token: string
) {
  try {
    const response = await axios.delete(
      `${API_BASE_URL}/methods/${paymentMethodId}`,
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao eliminar método:', error);
    throw error;
  }
}
