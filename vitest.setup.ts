import "@testing-library/jest-dom/vitest";
import { vi, beforeEach } from "vitest";
import { mockDeep, mockReset } from "vitest-mock-extended";
import type { PrismaClient } from "@prisma/client";

// Mock window.matchMedia
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock Next.js router
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => "",
  useSearchParams: () => new URLSearchParams(),
  redirect: vi.fn(),
  notFound: vi.fn(),
}));

// Mock Next-Auth
vi.mock("next-auth/react", () => ({
  useSession: () => ({ data: null, status: "unauthenticated" }),
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

// Mock Prisma
const prismaMock = mockDeep<PrismaClient>();
vi.mock("@/lib/prisma", () => ({
  default: prismaMock,
}));

beforeEach(() => {
  mockReset(prismaMock);
});

type ActionFn<S, P> = (state: S, payload: P) => Promise<S> | S;

// Mock React useTransition and useActionState for React 19 testing without real server environments
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    useTransition: () => [
      false,
      (cb: () => void | Promise<void>) => {
        void cb();
      },
    ],
    useActionState: <S,>(action: ActionFn<S, FormData | unknown>, initialState: S) => {
      const [state, setState] = actual.useState<S>(initialState);
      const [isPending, setIsPending] = actual.useState(false);
      const dispatch = async (payload: unknown) => {
        setIsPending(true);
        try {
          let formData = payload;
          if (
            typeof payload === "object" &&
            payload !== null &&
            "preventDefault" in payload &&
            typeof (payload as { preventDefault?: unknown }).preventDefault ===
              "function" &&
            "target" in payload &&
            (payload as { target?: unknown }).target instanceof HTMLFormElement
          ) {
            (payload as { preventDefault: () => void }).preventDefault();
            formData = new FormData(
              (payload as { target: HTMLFormElement }).target
            );
          } else if (payload instanceof HTMLFormElement) {
            formData = new FormData(payload);
          }
          const result = await action(state, formData);
          setState(result);
        } finally {
          setIsPending(false);
        }
      };
      return [state, dispatch, isPending] as const;
    },
  };
});
