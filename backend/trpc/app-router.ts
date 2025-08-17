import { createTRPCRouter } from "./create-context";
import hiRoute from "./routes/example/hi/route";
import watchAdRoute from "./routes/ads/watch/route";
import yandexAdRoute from "./routes/ads/yandex/route";
import activatePromoRoute from "./routes/promo/activate/route";

export const appRouter = createTRPCRouter({
  example: createTRPCRouter({
    hi: hiRoute,
  }),
  ads: createTRPCRouter({
    watch: watchAdRoute,
    yandex: yandexAdRoute,
  }),
  promo: createTRPCRouter({
    activate: activatePromoRoute,
  }),
});

export type AppRouter = typeof appRouter;