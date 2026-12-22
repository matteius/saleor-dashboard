import { type AppProblem, isProblemDismissed } from "@dashboard/extensions/types";
import { FormattedMessage } from "react-intl";

import styles from "./ProblemsList.module.css";

const orphanKey = /^stripe-legacy-webhook-orphaned:([a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})$/i;

export const StripeWebhookSummary = ({
  problems,
}: {
  problems: AppProblem[];
}): React.ReactElement | null => {
  const groups = new Map<string, { reports: number; deliveries: number }>();

  for (const problem of problems) {
    if (problem.__typename !== "AppProblem" || isProblemDismissed(problem)) continue;

    const id = orphanKey.exec(problem.key)?.[1];

    if (!id) continue;

    const group = groups.get(id) ?? { reports: 0, deliveries: 0 };

    group.reports++;
    group.deliveries += problem.count;
    groups.set(id, group);
  }

  if (!groups.size) return null;

  return (
    <section className={styles.stripeSummary}>
      <strong>
        <FormattedMessage
          id="6hyANQ"
          defaultMessage="Old Stripe webhooks · {count, plural, one {# configuration} other {# configurations}}"
          values={{ count: groups.size }}
        />
      </strong>
      <p>
        <FormattedMessage
          id="9evR90"
          defaultMessage="Stripe sent events to a previous installation. Repeated deliveries can produce several reports for one webhook. These reports alone do not indicate failed payments."
        />
      </p>
      <ul>
        {Array.from(groups, ([id, counts]) => (
          <li key={id}>
            <code>configurationId={id}</code>{" "}
            <FormattedMessage
              id="Y0wewc"
              defaultMessage="({reports, plural, one {# report} other {# reports}}, {deliveries, plural, one {# delivery} other {# deliveries}})"
              values={counts}
            />
          </li>
        ))}
      </ul>
      <p>
        <FormattedMessage
          id="PFv8P1"
          defaultMessage="In Stripe, match the configurationId above in the destination URL. Verify the account, mode and current channel configuration before disabling an old destination. Confirm new events reach the current webhook. Dismissing a report here only hides the warning."
        />
      </p>
      <a href="https://dashboard.stripe.com/webhooks" target="_blank" rel="noopener noreferrer">
        <FormattedMessage id="ddIWUt" defaultMessage="Open Stripe webhooks" />
      </a>
    </section>
  );
};
