import { describe, it, expect, vi } from "vitest";
import RootLayout from "../layout";

vi.mock("next/font/google", () => ({
  Inter: () => ({ variable: "mock-inter" }),
  JetBrains_Mono: () => ({ variable: "mock-mono" }),
}));

describe("RootLayout", () => {
  it("renders html with dark default and hoistable theme-init script without manual head override", () => {
    const Layout = RootLayout({
      children: <div data-testid="child">Test</div>,
    });

    expect(Layout.type).toBe("html");
    expect(Layout.props.className).toContain("mock-inter");
    expect(Layout.props.className).toContain("mock-mono");
    expect(Layout.props.className).toContain("dark");

    const body = Layout.props.children;
    expect(body.type).toBe("body");
    expect(body.props.children[0].type).toBe("script");
    expect(body.props.children[0].props.src).toBe("/theme-init.js");
    expect(body.props.children[0].props.async).toBe(true);
    expect(body.props.children[1].props["data-testid"]).toBe("child");
  });
});
