import { Stripe } from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { payment_method_id, payment_intent_id, customer_id } = body;

    if (!payment_method_id || !payment_intent_id || !customer_id) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400 },
      );
    }

    await stripe.paymentMethods.attach(payment_method_id, {
      customer: customer_id,
    });

    const result = await stripe.paymentIntents.confirm(payment_intent_id, {
      payment_method: payment_method_id,
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: "Payment successful",
        result,
      }),
    );
  } catch (error) {
    console.error("Error paying:", error);

    if (error instanceof Stripe.errors.StripeCardError) {
      return new Response(
        JSON.stringify({
          error: error.message,
          code: error.code,
          decline_code: error.decline_code,
        }),
        { status: 402 },
      );
    }

    if (error instanceof Stripe.errors.StripeError) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
      });
    }

    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
    });
  }
}
