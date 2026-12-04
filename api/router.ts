import { authRouter } from "./auth-router";
import { listingRouter } from "./listing-router";
import { storageRouter } from "./storage-router";
import { paymentRouter } from "./payment-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  listings: listingRouter,
  storage: storageRouter,
  payments: paymentRouter,
});

export type AppRouter = typeof appRouter;
