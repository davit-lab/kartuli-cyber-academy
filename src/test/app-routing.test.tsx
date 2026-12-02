import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches /web to the simulator index", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/web");

    expect(["/web", "/web/"]).toContain(matches.at(-1)?.routeId);
  });

  it("matches /web/:siteId to a simulator site", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/web/site-bank");

    expect(matches.at(-1)?.routeId).toBe("/web/$siteId");
  });

  it("matches /practice/:labId to a guided lab", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/practice/bankcorp-sqli");

    expect(matches.at(-1)?.routeId).toBe("/practice/$labId");
  });

  it("matches /avatars to the avatar shop", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/avatars");

    expect(["/avatars", "/avatars/"]).toContain(matches.at(-1)?.routeId);
  });
});
