import { type AppProblem } from "@dashboard/extensions/types";
import { render, screen } from "@testing-library/react";
import { IntlProvider } from "react-intl";

import { dismissedByAppProblem, warningAppProblem, webhookDeliveryError } from "../fixtures";
import { StripeWebhookSummary } from "./StripeWebhookSummary";

const key = "stripe-legacy-webhook-orphaned:00000000-0000-4000-8000-000000000001";
const showSummary = (problems: AppProblem[]): ReturnType<typeof render> =>
  render(
    <IntlProvider locale="en">
      <StripeWebhookSummary problems={problems} />
    </IntlProvider>,
  );

it("groups active reports by configuration and counts deliveries separately", () => {
  showSummary([
    { ...warningAppProblem, key, count: 5 },
    { ...warningAppProblem, key, count: 2 },
    { ...warningAppProblem, key: key.slice(0, -1) + "2" },
    { ...dismissedByAppProblem, key },
    warningAppProblem,
  ]);
  expect(screen.getByText(/2 configurations/)).toBeInTheDocument();
  expect(screen.getByText(/2 reports, 7 deliveries/)).toBeInTheDocument();
  expect(screen.getByText(/1 report, 1 delivery/)).toBeInTheDocument();
  expect(screen.getByRole("link")).toHaveAttribute("href", "https://dashboard.stripe.com/webhooks");
});

it("omits guidance for dismissed, malformed or unrelated reports", () => {
  const { container } = showSummary([
    { ...dismissedByAppProblem, key },
    { ...warningAppProblem, key: key + "extra" },
    webhookDeliveryError,
  ]);

  expect(container).toBeEmptyDOMElement();
});
