const SUBSCRIPTIONS_URL = "https://www.strava.com/api/v3/push_subscriptions";

/**
 * Registers the Strava push subscription, or shows the current one. Strava allows a single subscription per
 * application; its `id` is the value of `STRAVA_WEBHOOK_SUBSCRIPTION_ID`.
 * Usage: pnpm strava:webhook:subscribe https://<public-host>/api/webhooks/strava
 *        pnpm strava:webhook:subscribe --show
 */
async function main() {
  const target = process.argv[2];
  const { STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, STRAVA_WEBHOOK_VERIFY_TOKEN } = process.env;
  if (!target || !STRAVA_CLIENT_ID || !STRAVA_CLIENT_SECRET || !STRAVA_WEBHOOK_VERIFY_TOKEN) {
    throw new Error("Usage: pnpm strava:webhook:subscribe <callback-url> | --show (with Strava env vars set)");
  }

  const credentials = { client_id: STRAVA_CLIENT_ID, client_secret: STRAVA_CLIENT_SECRET };
  const response =
    target === "--show"
      ? await fetch(`${SUBSCRIPTIONS_URL}?${new URLSearchParams(credentials)}`)
      : await fetch(SUBSCRIPTIONS_URL, {
          method: "POST",
          body: new URLSearchParams({
            ...credentials,
            callback_url: target,
            verify_token: STRAVA_WEBHOOK_VERIFY_TOKEN,
          }),
        });
  console.log(response.status, await response.text());
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
