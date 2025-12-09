import { loadStripe } from "@stripe/stripe-js";

// Stripe publishable key
const stripePublishableKey = "pk_test_51NRCU1EHOlvr6BcszWl8wLA5cRX9C0kQ3cDbj6biE17SDETNoWlRTqf7HW1rWnP3fvjonoQ7smHY1oiIhipqMiu300Z4G6D5tU";

export const stripePromise = loadStripe(stripePublishableKey);


