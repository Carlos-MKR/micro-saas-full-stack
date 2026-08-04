import { Controller, Post, Req, Headers, UseGuards, Res, HttpStatus } from '@nestjs/common';
import { StripeService } from './stripe.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { Response } from 'express';

@Controller('stripe')
export class StripeController {
  constructor(private readonly stripeService: StripeService) {}

  @UseGuards(JwtAuthGuard)
  @Post('checkout')
  async createCheckoutSession(@Req() req: any) {
    const user = req.user;
    const planType = req.body?.planType || 'pro';
    return this.stripeService.createCheckoutSession(user.userId, user.email, planType);
  }

  @Post('webhook')
  async handleWebhook(
    @Headers('stripe-signature') signature: string,
    @Req() req: any,
    @Res() res: Response
  ) {
    // req.rawBody es el Buffer crudo, disponible gracias a { rawBody: true } en main.ts
    const rawBody: Buffer = req.rawBody;

    console.log('--- Nuevo Webhook Recibido ---');
    console.log('Firma (signature) presente:', !!signature);
    console.log('rawBody existe:', !!rawBody);

    if (!rawBody) {
      console.error('ERROR: No se recibió rawBody. Verifica { rawBody: true } en main.ts');
      return res.status(HttpStatus.BAD_REQUEST).send('Webhook Error: No raw body');
    }

    try {
      const result = await this.stripeService.handleWebhook(signature, rawBody);
      console.log('Webhook procesado exitosamente.');
      res.json(result);
    } catch (err: any) {
      console.error(`Webhook Error detallado: ${err.message}`);
      res.status(HttpStatus.BAD_REQUEST).send(`Webhook Error: ${err.message}`);
    }
  }
}
