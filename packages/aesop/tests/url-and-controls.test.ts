import { describe, expect, test, vi } from "vite-plus/test";

import { computeSearch, getHref, getUrlState } from "../lib/app/src/history";
import { buildControls, mapControlProps } from "../lib/app/src/story/args-provider";
import defaultConfig from "../lib/shared/default-config.js";
import { ModeState, ThemeState } from "../lib/shared/types";

vi.mock("history", async (importOriginal) => {
  const actual = await importOriginal<typeof import("history")>();
  return { ...actual, createBrowserHistory: actual.createMemoryHistory };
});

const config = {
  ...defaultConfig,
  defaultStory: "controls--controls",
};

describe("getUrlState and getHref", () => {
  test("parses addon query parameters including width key and pixel value, and strips defaults in getHref", () => {
    const fromKey = getUrlState(
      "?story=a--b&mode=preview&theme=dark&rtl=true&source=true&width=small",
      undefined,
      config,
    );
    expect(fromKey.mode).toBe(ModeState.Preview);
    expect(fromKey.theme).toBe(ThemeState.Dark);
    expect(fromKey.rtl).toBe(true);
    expect(fromKey.source).toBe(true);
    expect(fromKey.width).toBe(640);

    const fromPx = getUrlState("?width=768", undefined, config);
    expect(fromPx.width).toBe(768);
    expect(fromPx.story).toBe("controls--controls");
    expect(fromPx.theme).toBe(ThemeState.Light);

    expect(getHref(fromKey, config)).toBe(
      "?mode=preview&rtl=true&source=true&story=a--b&theme=dark&width=640",
    );
  });

  test("restores or resets control values on browser Pop navigation", () => {
    const initialized = {
      ...getUrlState("?story=controls--controls", undefined, config),
      controlInitialized: true,
      control: buildControls({ count: 2, label: "Hello" }, {}, {}, "?arg-count=5&arg-label=Custom"),
    };

    // Pop within same story where arg-label was removed and arg-count changed
    const poppedSameStory = getUrlState(
      "?story=controls--controls&arg-count=9",
      initialized,
      config,
    );
    expect(poppedSameStory.controlInitialized).toBe(true);
    expect(poppedSameStory.control.count.value).toBe(9);
    expect(poppedSameStory.control.label.value).toBe("Hello");

    // Pop to a different story resets controls for fresh hydration
    const poppedOtherStory = getUrlState("?story=other--story", initialized, config);
    expect(poppedOtherStory.controlInitialized).toBe(false);
    expect(poppedOtherStory.control).toEqual({});
  });

  test("computeSearch preserves user query params (including action) within a story and strips them on story change", () => {
    const uninitializedSameStory = getUrlState(
      "?story=controls--controls&arg-count=5",
      undefined,
      config,
    );
    // Do not overwrite URL arg-* before ArgsProvider initializes controls
    expect(
      computeSearch(uninitializedSameStory, "?story=controls--controls&arg-count=5", config),
    ).toBeNull();

    const initializedWithUserParam = {
      ...uninitializedSameStory,
      controlInitialized: true,
      width: 768,
      control: buildControls({ count: 2 }, {}, {}, "?arg-count=5"),
    };
    expect(
      computeSearch(
        initializedWithUserParam,
        "?action=edit&foo=bar&story=controls--controls&arg-count=5",
        config,
      ),
    ).toBe("?action=edit&arg-count=5&foo=bar&story=controls--controls&width=768");

    // Switching to another story clears user query params and arg-count=5 immediately
    const switchedStory = {
      ...initializedWithUserParam,
      story: "hello--linked",
      width: 0,
      control: {},
      controlInitialized: false,
    };
    expect(
      computeSearch(
        switchedStory,
        "?action=edit&arg-count=5&foo=bar&story=controls--controls&width=768",
        config,
      ),
    ).toBe("?story=hello--linked");
  });
});

describe("buildControls and mapControlProps", () => {
  test("infers control types from args, decodes text/color/date/check controls, and round-trips cleared check controls", () => {
    const controls = buildControls(
      {
        "my-label": "Hello",
        scale: 1.5,
        disabled: false,
        items: ["a", "b"],
      },
      {
        mountain: {
          control: { type: "text" },
          defaultValue: "snowbird",
        },
        size: {
          control: { type: "select" },
          options: [12, 22],
          defaultValue: 12,
        },
        airports: {
          control: { type: "check" },
          options: ["sfo", "slc", 10],
          defaultValue: ["sfo"],
          mapping: { sfo: "San Francisco", slc: "Salt Lake City" },
        },
      },
      {},
      "?arg-my-label=World&arg-mountain=Mount%20Hood&arg-scale=2.75&arg-disabled=true&arg-size=22&arg-airports=%5B%22sfo%22,10%5D",
    );

    expect(controls["my-label"].value).toBe("World");
    expect(controls.mountain.value).toBe("Mount Hood");
    expect(controls.scale.value).toBe(2.75);
    expect(controls.disabled.value).toBe(true);
    expect(controls.size.value).toBe(22);
    expect(controls.airports.value).toEqual(["sfo", 10]);

    const props = mapControlProps(controls, {
      airports: {
        control: { type: "check" },
        options: ["sfo", "slc", 10],
        mapping: { sfo: "San Francisco", slc: "Salt Lake City" },
      },
    });
    expect(props).toEqual({
      "my-label": "World",
      mountain: "Mount Hood",
      scale: 2.75,
      disabled: true,
      items: ["a", "b"],
      size: 22,
      airports: ["San Francisco", 10],
    });

    // Unchecking all items on a check control with a non-empty defaultValue serializes as [] and decodes back to undefined
    const clearedCheck = {
      ...controls,
      airports: { ...controls.airports, value: undefined },
    };
    const clearedHref = getHref({ story: "controls--controls", control: clearedCheck }, config);
    expect(clearedHref).toContain("arg-airports=%255B%255D");
    const restored = buildControls(
      {},
      {
        airports: {
          control: { type: "check" },
          options: ["sfo", "slc"],
          defaultValue: ["sfo"],
        },
      },
      {},
      clearedHref,
    );
    expect(restored.airports.value).toBeUndefined();
  });

  test("ignores stale URL arg-* values when URL story (explicit or implicit defaultStory) differs from active story", () => {
    expect(
      buildControls(
        { count: 2 },
        {},
        {},
        "?story=previous--story&arg-count=99",
        undefined,
        "next--story",
        "controls--controls",
      ).count.value,
    ).toBe(2);

    expect(
      buildControls(
        { count: 2 },
        {},
        {},
        "?arg-count=99",
        undefined,
        "next--story",
        "controls--controls",
      ).count.value,
    ).toBe(2);
  });

  test("rejects invalid argTypes and duplicate background controls", () => {
    expect(() => buildControls({}, { bad: {} as any }, {}, "")).toThrow(
      "argTypes should have control type specified",
    );

    expect(() =>
      buildControls({}, { bad: { control: { type: "invalid" as any } } }, {}, ""),
    ).toThrow("argTypes are supported now");

    expect(() =>
      buildControls(
        {},
        {
          bg1: { control: { type: "background" } },
          bg2: { control: { type: "background" } },
        },
        {},
        "",
      ),
    ).toThrow("only single argType with the type background");
  });
});
