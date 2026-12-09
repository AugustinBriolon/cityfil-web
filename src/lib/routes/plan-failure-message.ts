import type { PlanRouteFailure } from "@/app/(en)/plan/actions";

const MESSAGES: Record<PlanRouteFailure, string> = {
  "signed-out": "Your session ended. Sign in again to plan a route.",
  invalid: "That route could not be planned. Pick a city and try again.",
  "city-pending": "This city's streets are still being imported. Try again in a few minutes.",
  "start-too-far": "That start is too far from the city. Click closer to its streets.",
  "nothing-left": "Nothing left to run from there. Every street nearby is already yours.",
};

export function planFailureMessage(reason: PlanRouteFailure): string {
  return MESSAGES[reason];
}
