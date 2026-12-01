"use client";

import { useState } from "react";
import { createUser } from "@/app/actions/admin";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";

function extractUserErrorMessage(error: unknown): string {
  const fallback =
    "Failed to create user. Please check the inputs or if the username is taken.";
  if (!(error instanceof Error) || !error.message) {
    return fallback;
  }

  try {
    const parsed: unknown = JSON.parse(error.message);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const formatted = parsed
        .map((item: unknown) => {
          if (typeof item === "object" && item !== null && "message" in item) {
            const path =
              "path" in item && Array.isArray(item.path)
                ? item.path.join(".")
                : "";
            const msg = String((item as { message: unknown }).message);
            return path ? `${path}: ${msg}` : msg;
          }
          return null;
        })
        .filter((val): val is string => Boolean(val))
        .join(", ");

      if (formatted) return formatted;
    }
  } catch {
    // Non-JSON error string; use message directly
  }

  return error.message;
}

export default function CreateUserModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (formData: FormData) => {
    setIsSubmitting(true);
    try {
      setError(null);
      await createUser(formData);
      setIsOpen(false);
    } catch (e: unknown) {
      console.error(e);
      setError(extractUserErrorMessage(e));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpen = () => {
    setError(null);
    setIsOpen(true);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button onClick={handleOpen}>+ New User</Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Create User</DialogTitle>
        </DialogHeader>

        {error && (
          <Alert variant="destructive" className="mb-4">
            {error}
          </Alert>
        )}

        <form action={handleSubmit} className="space-y-4">
          <Input
            type="text"
            id="username"
            name="username"
            label="Username"
            placeholder="username"
            required
            disabled={isSubmitting}
          />

          <Input
            type="password"
            id="password"
            name="password"
            label="Password"
            placeholder="Minimum 8 characters"
            required
            minLength={8}
            disabled={isSubmitting}
          />

          <div>
            <Label htmlFor="role">Role</Label>
            <Select id="role" name="role" disabled={isSubmitting}>
              <option value="viewer">Viewer (read-only)</option>
              <option value="admin">Admin (full access)</option>
            </Select>
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create user"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
