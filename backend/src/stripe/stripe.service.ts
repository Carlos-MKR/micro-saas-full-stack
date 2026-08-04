import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import Stripe from 'stripe';

const PLANS = {
  basic: {
    priceId: 'price_1U0VgVIbkeEBeOHWBOt15as9',
    name: 'Plan Basico',
  },
  pro: {
    priceId: 'price_1U0VDfIbkeEBeOHWPM9Jiyit',
    name: 'Plan Pro',
  },
};

@Injectable()
export class StripeService {
  private stripe: Stripe;

  constructor(
    private configService: ConfigService,
    private usersService: UsersService
  ) {
    this.stripe = new Stripe(this.configService.get<string>('STRIPE_SECRET_KEY') || '', {
      apiVersion: '2025-01-27.acacia' as any,
    });
  }

  async createCheckoutSession(userId: string, email: string, planType: 'basic' | 'pro' = 'pro') {
    const plan = PLANS[planType] || PLANS.pro;

    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription',
      customer_email: email,
      line_items: [
        {
          price: plan.priceId,
          quantity: 1,
        },
      ],
      success_url: `${this.configService.get('FRONTEND_URL')}/dashboard?success=true`,
      cancel_url: `${this.configService.get('FRONTEND_URL')}/dashboard?canceled=true`,
      client_reference_id: userId,
      // Guardamos el nombre del plan en los metadatos de la sesión
      metadata: {
        planType,
        planName: plan.name,
      },
    });

    return { url: session.url };
  }

  async handleWebhook(signature: string, payload: Buffer) {
    const webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET');
    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret || '');
    } catch (err: any) {
      throw new Error(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.client_reference_id;
      const customerId = session.customer as string;
      const subscriptionId = session.subscription as string;
      const planName = (session.metadata?.planName) || 'Plan Pro';

      console.log(`[StripeService] checkout.session.completed recibido`);
      console.log(`[StripeService] client_reference_id (userId): ${userId}`);
      console.log(`[StripeService] planName: ${planName}`);

      if (userId) {
        await this.usersService.updateSubscription(userId, 'active', subscriptionId, customerId, planName);
      } else {
        console.error('[StripeService] ERROR: client_reference_id es null/undefined.');
      }
    }

    return { received: true };
  }
}
