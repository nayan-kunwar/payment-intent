"use client";

import { FormEvent, useState } from "react";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { StripeSetupCardForm } from "./stripe-setup-card-form";

type SetupIntentPayload = {
  success: boolean;
  message: string;
  data: {
    setupIntentId?: string;
    clientSecret: string;
    publishableKey: string;
    stripeCustomerId?: string;
    paymentMethodReady?: boolean;
  };
};

type FormState = {
  baseUrl: string;
  bearerToken: string;
  serviceRequestId: string;
  cardholderName: string;
};

const initialState: FormState = {
  baseUrl: process.env.NEXT_PUBLIC_BACKEND_BASE_URL || "",
  bearerToken: "",
  serviceRequestId: "",
  cardholderName: "",
};

export function PaymentIntentDashboard() {
  const [form, setForm] = useState<FormState>(initialState);
  const [isCreatingIntent, setIsCreatingIntent] = useState(false);
  const [error, setError] = useState<string>("");
  const [intent, setIntent] = useState<SetupIntentPayload | null>(null);
  const [stripePromise, setStripePromise] = useState<Promise<Stripe | null> | null>(null);

  async function handleCreateIntent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsCreatingIntent(true);
    setError("");
    setIntent(null);
    setStripePromise(null);

    try {
      const baseUrl = form.baseUrl.trim();

      if (!baseUrl) {
        throw new Error("API base URL is required.");
      }

      const normalizedBaseUrl = baseUrl.endsWith("/")
        ? baseUrl.slice(0, -1)
        : baseUrl;

      const response = await fetch(
        `${normalizedBaseUrl}/service-requests/${form.serviceRequestId.trim()}/setup-intent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(form.bearerToken.trim()
              ? { Authorization: `Bearer ${form.bearerToken.trim()}` }
              : {}),
          },
          body: JSON.stringify({}),
        },
      );

      const payload = (await response.json()) as
        | SetupIntentPayload
        | { message?: string };

      if (!response.ok || !("data" in payload)) {
        throw new Error(payload.message || "Unable to create setup intent.");
      }

      setIntent(payload);
      setStripePromise(loadStripe(payload.data.publishableKey));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Something went wrong while creating the setup intent.",
      );
    } finally {
      setIsCreatingIntent(false);
    }
  }

  return (
    <main className="page-shell">
      <div className="orb orb-left" />
      <div className="orb orb-right" />
      <section className="hero-card">
        <div className="eyebrow">SWYFT Service Request Flow</div>
        <h1>Save a customer card with your setup intent API.</h1>
        <p className="hero-copy">
          This screen calls your backend first, then hands the returned Stripe
          keys to a secure card form so the customer can save a payment method.
        </p>

        <div className="grid-layout">
          <form className="panel" onSubmit={handleCreateIntent}>
            <div className="panel-heading">
              <h2>1. Create setup intent</h2>
              <span>Backend call</span>
            </div>

            <label className="field">
              <span>API base URL</span>
              <input
                placeholder="https://api.example.com"
                value={form.baseUrl}
                onChange={(event) =>
                  setForm((current) => ({ ...current, baseUrl: event.target.value }))
                }
              />
            </label>

            <label className="field">
              <span>Bearer token</span>
              <input
                placeholder="Paste backend auth token"
                type="password"
                value={form.bearerToken}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    bearerToken: event.target.value,
                  }))
                }
              />
            </label>

            <label className="field">
              <span>Service request ID</span>
              <input
                placeholder="serviceRequestId"
                required
                value={form.serviceRequestId}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    serviceRequestId: event.target.value,
                  }))
                }
              />
            </label>

            <label className="field">
              <span>Cardholder name</span>
              <input
                placeholder="Customer full name"
                value={form.cardholderName}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    cardholderName: event.target.value,
                  }))
                }
              />
            </label>

            <button className="primary-button" disabled={isCreatingIntent} type="submit">
              {isCreatingIntent ? "Creating intent..." : "Create setup intent"}
            </button>

            {error ? <p className="status error">{error}</p> : null}
          </form>

          <div className="stack">
            <article className="panel result-panel">
              <div className="panel-heading">
                <h2>2. Backend response</h2>
                <span>Stripe config</span>
              </div>

              {intent ? (
                <dl className="result-list">
                  <div>
                    <dt>Message</dt>
                    <dd>{intent.message}</dd>
                  </div>
                  <div>
                    <dt>Setup intent ID</dt>
                    <dd>{intent.data.setupIntentId || "Not provided"}</dd>
                  </div>
                  <div>
                    <dt>Stripe customer</dt>
                    <dd>{intent.data.stripeCustomerId || "Not provided"}</dd>
                  </div>
                  <div>
                    <dt>Payment method ready</dt>
                    <dd>{String(intent.data.paymentMethodReady ?? false)}</dd>
                  </div>
                </dl>
              ) : (
                <p className="placeholder-copy">
                  Create a setup intent first. The returned `clientSecret` and
                  `publishableKey` will be used in the Stripe form.
                </p>
              )}
            </article>

            <article className="panel">
              <div className="panel-heading">
                <h2>3. Save card</h2>
                <span>Stripe Elements</span>
              </div>

              {intent && stripePromise ? (
                <Elements stripe={stripePromise}>
                  <StripeSetupCardForm
                    cardholderName={form.cardholderName}
                    clientSecret={intent.data.clientSecret}
                  />
                </Elements>
              ) : (
                <p className="placeholder-copy">
                  The secure card form appears here after the backend creates the
                  setup intent.
                </p>
              )}
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
