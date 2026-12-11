import { handleCallback } from "@vercel/queue";

import { getServerEnv } from "@/server/env";
import { openPipelineHop, retryPipelineHop } from "@/server/pipeline/pipeline-hop";
import { executePipelineHop } from "@/server/services/city-pipeline";

/** One hop is one delivery: the whole budget goes to a single step (a big city's street import). */
export const maxDuration = 300;

/** Vercel Queues consumer of `PIPELINE_TOPIC` (see `vercel.json`, ADR 0054). A hop that throws is delivered again. */
export const POST = handleCallback(
  async (message, metadata) => {
    const hop = openPipelineHop(getServerEnv().AUTH_SECRET, message, Date.now());
    if (!hop) {
      console.error("Pipeline queue dropped an unsigned or malformed message", metadata.messageId);
      return;
    }
    await executePipelineHop(hop);
  },
  {
    retry: (error, metadata) => {
      const decision = retryPipelineHop(metadata.deliveryCount);
      if ("acknowledge" in decision) {
        console.error(`Pipeline hop given up after ${metadata.deliveryCount} deliveries`, error);
      }
      return decision;
    },
  },
);
