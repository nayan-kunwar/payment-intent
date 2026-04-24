"use client";

import { FormEvent, useState } from "react";
import {
  CardElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";

type StripeSetupCardFormProps = {
  clientSecret: string;
  cardholderName: string;
};

const cardElementOptions = {
  style: {
    base: {
      color: "#f8f4ec",
      fontFamily: "var(--font-body)",
      fontSize: "16px",
      "::placeholder": {
        color: "rgba(248, 244, 236, 0.5)",
      },
    },
    invalid: {
      color: "#ff8f6b",
    },
  },
};

export function StripeSetupCardForm({
  clientSecret,
  cardholderName,
}: StripeSetupCardFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!stripe || !elements) {
      setError("Stripe has not finished loading yet.");
      return;
    }

    const cardElement = elements.getElement(CardElement);

    if (!cardElement) {
      setError("Card form is not available.");
      return;
    }

    setIsSubmitting(true);

    const result = await stripe.confirmCardSetup(clientSecret, {
      payment_method: {
        card: cardElement,
        billing_details: {
          name: cardholderName || undefined,
        },
      },
    });

    if (result.error) {
      setError(result.error.message || "Card setup failed.");
      setIsSubmitting(false);
      return;
    }

    setSuccess(
      `Card saved successfully. Payment method: ${result.setupIntent.payment_method}`,
    );
    setIsSubmitting(false);
  }

  return (
    <form className="stripe-form" onSubmit={handleSubmit}>
      <label className="field">
        <span>Card details</span>
        <div className="card-element-shell">
          <CardElement options={cardElementOptions} />
        </div>
      </label>

      <button className="primary-button" disabled={isSubmitting || !stripe} type="submit">
        {isSubmitting ? "Saving card..." : "Save card"}
      </button>

      {error ? <p className="status error">{error}</p> : null}
      {success ? <p className="status success">{success}</p> : null}
    </form>
  );
}
