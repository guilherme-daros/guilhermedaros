import { describe, it, expect, vi } from "vitest";
import RootLayout from "../layout";

vi.mock("next/font/google", () => ({
  Inter: () => ({ variable: "mock-inter" }),
  JetBrains_Mono: () => ({ variable: "mock-mono" }),
}));

describe("RootLayout", () => {
  it("renders html with dark default and hoistable theme-init script in head", () => {
    const Layout = RootLayout({
      children: <div data-testid="child">Test</div>,
    });

    expect(Layout.type).toBe("html");
    expect(Layout.props.className).toContain("mock-inter");
    expect(Layout.props.className).toContain("mock-mono");
    expect(Layout.props.className).toContain("dark");

    const head = Layout.props.children[0];
    const body = Layout.props.children[1];
    expect(head.type).toBe("head");
    expect(head.props.children.type).toBe("script");
    expect(head.props.children.props.src).toBe("/theme-init.js");
    expect(head.props.children.props.async).toBe(true);

    expect(body.type).toBe("body");
    expect(body.props.children[0].props["data-testid"]).toBe("child");
  });
});
