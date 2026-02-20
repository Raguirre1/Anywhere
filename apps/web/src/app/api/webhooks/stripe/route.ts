import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { constructWebhookEvent, STRIPE_WEBHOOK_SECRET } from '@/lib/stripe';
import type Stripe from 'stripe';

// Disable body parsing — we need the raw body for signature verification
export const config = {
  api: {
    bodyParser: false,
  },
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature');

    if (!signature) {
      return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 });
    }

    if (!STRIPE_WEBHOOK_SECRET) {
      console.error('STRIPE_WEBHOOK_SECRET is not set');
      return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
    }

    // Verify webhook signature
    let event: Stripe.Event;
    try {
      event = constructWebhookEvent(body, signature, STRIPE_WEBHOOK_SECRET);
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    // Handle events
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(session);
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpdate(subscription);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionDeleted(subscription);
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        await handleInvoicePaymentSucceeded(invoice);
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        console.warn('Payment failed for invoice:', invoice.id);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('[POST /api/webhooks/stripe]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId;
  if (!userId) {
    console.error('No userId in checkout session metadata');
    return;
  }

  // Calculate pro expiry (1 month from now as default)
  const proExpiresAt = new Date();
  proExpiresAt.setMonth(proExpiresAt.getMonth() + 1);

  await prisma.user.update({
    where: { id: userId },
    data: {
      isPro: true,
      proExpiresAt,
      stripeCustomerId: session.customer as string,
    },
  });

  console.log(`User ${userId} upgraded to Pro via checkout`);
}

async function handleSubscriptionUpdate(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;

  const user = await prisma.user.findUnique({
    where: { stripeCustomerId: customerId },
  });

  if (!user) {
    console.error(`No user found for Stripe customer: ${customerId}`);
    return;
  }

  const isActive =
    subscription.status === 'active' || subscription.status === 'trialing';

  // Get period end from first item
  const periodEnd = subscription.items.data[0]?.current_period_end;
  const proExpiresAt = periodEnd ? new Date(periodEnd * 1000) : null;

  await prisma.user.update({
    where: { id: user.id },
    data: {
      isPro: isActive,
      proExpiresAt,
    },
  });

  console.log(`User ${user.id} subscription updated: isPro=${isActive}`);
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;

  const user = await prisma.user.findUnique({
    where: { stripeCustomerId: customerId },
  });

  if (!user) return;

  await prisma.user.update({
    where: { id: user.id },
    data: {
      isPro: false,
      proExpiresAt: null,
    },
  });

  console.log(`User ${user.id} subscription cancelled`);
}

async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  const customerId = invoice.customer as string;

  const user = await prisma.user.findUnique({
    where: { stripeCustomerId: customerId },
  });

  if (!user) return;

  // Extend pro access
  const proExpiresAt = new Date();
  proExpiresAt.setMonth(proExpiresAt.getMonth() + 1);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      isPro: true,
      proExpiresAt,
    },
  });

  console.log(`User ${user.id} payment succeeded, Pro extended`);
}
