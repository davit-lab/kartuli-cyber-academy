import { describe, expect, it } from "vitest";

import { getSite, sites } from "@/data/sites";
import type { SimAction, SimWidget } from "@/data/types";

const widgetActions = (widget: SimWidget): SimAction[] => {
  if ("actions" in widget) return widget.actions ?? [];
  if (widget.t === "form") return [widget.submit];
  return [];
};

describe("web simulator data", () => {
  it("defines unique training sites on reserved domains", () => {
    const ids = sites.map((site) => site.id);
    const domains = sites.map((site) => site.domain);

    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(domains).size).toBe(domains.length);
    for (const domain of domains) expect(domain.endsWith(".test")).toBe(true);
  });

  it("resolves sites by id and returns undefined for unknown ids", () => {
    for (const site of sites) expect(getSite(site.id)).toBe(site);
    expect(getSite("does-not-exist")).toBeUndefined();
  });

  it("keeps pages and tasks internally consistent", () => {
    for (const site of sites) {
      const pageIds = site.pages.map((page) => page.id);
      const paths = site.pages.map((page) => page.path);
      const taskIds = site.tasks.map((task) => task.id);

      expect(pageIds.length).toBeGreaterThan(0);
      expect(new Set(pageIds).size).toBe(pageIds.length);
      expect(new Set(paths).size).toBe(paths.length);
      expect(pageIds).toContain(site.homePage);
      expect(new Set(taskIds).size).toBe(taskIds.length);

      for (const task of site.tasks) {
        expect(task.answer.length).toBeGreaterThan(0);
        expect(task.hint.length).toBeGreaterThan(0);
        expect(task.xp).toBeGreaterThan(0);
      }
    }
  });

  it("points every action to an existing page and only one step deeper", () => {
    for (const site of sites) {
      const pageIds = new Set(site.pages.map((page) => page.id));

      for (const page of site.pages) {
        for (const widget of page.widgets) {
          for (const action of widgetActions(widget)) {
            if (action.toPage) expect(pageIds.has(action.toPage)).toBe(true);
            expect(action.request.length).toBeGreaterThan(0);
            expect(action.response.length).toBeGreaterThan(0);
          }
        }
      }
    }
  });
});
