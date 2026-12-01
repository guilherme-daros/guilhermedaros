"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";

export default function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    const res = await signIn("credentials", {
      redirect: false,
      username,
      password,
    });

    if (res?.error) {
      setError("Invalid username or password");
      setLoading(false);
    } else {
      router.push("/admin");
      router.refresh();
    }
  };

  return (
    <div className="w-full max-w-[400px] flex flex-col gap-6">
      <div className="font-mono text-sm font-medium text-neutral-950 dark:text-white tracking-[1.92px] uppercase text-center">
        guilhermedaros<span className="text-primary">.</span>admin
      </div>
      <div className="terminal-box bg-surface border border-border rounded-[var(--radius)] p-4 px-5 font-mono text-[12px] leading-[20px]">
        <div className="text-muted-foreground">$ ssh admin@guilhermedaros.com.br</div>
        <div className="text-primary">Authentication required</div>
        <div>
          <span className="text-muted-foreground">$</span>{" "}
          <span className="cursor-blink"></span>
        </div>
      </div>

      {error && (
        <Alert variant="destructive" className="text-center justify-center">
          {error}
        </Alert>
      )}

      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <Input
          type="text"
          id="username"
          name="username"
          label="Username"
          placeholder="username"
          required
          autoFocus
          disabled={loading}
        />
        <Input
          type="password"
          id="password"
          name="password"
          label="Password"
          placeholder="••••••••"
          required
          disabled={loading}
        />

        <Button type="submit" disabled={loading} className="w-full mt-2">
          {loading ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <Button
        variant="ghost"
        href="/"
        className="font-mono text-[11px] text-muted-foreground no-underline text-center transition-colors duration-150 hover:text-neutral-950 dark:hover:text-white"
      >
        &larr; Back to site
      </Button>
    </div>
  );
}
