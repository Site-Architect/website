"use client";

import * as React from "react";

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface LinkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (url: string) => void;
  initialUrl?: string;
}

const URL_REGEX = /^https?:\/\/.+/;

export function LinkDialog({
  open,
  onOpenChange,
  onSubmit,
  initialUrl = "",
}: LinkDialogProps) {
  const [url, setUrl] = React.useState(initialUrl);
  const [error, setError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setUrl(initialUrl);
    setError(null);
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open, initialUrl]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      setError("Voer een URL in");
      return;
    }
    if (!URL_REGEX.test(trimmed)) {
      setError("Voer een geldige URL in (begint met http:// of https://)");
      return;
    }
    setError(null);
    onSubmit(trimmed);
    onOpenChange(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={true}>
        <DialogHeader>
          <DialogTitle>Link invoegen</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <label htmlFor="link-url" className="text-sm font-medium">
                URL
              </label>
              <Input
                ref={inputRef}
                id="link-url"
                type="url"
                placeholder="https://voorbeeld.nl"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setError(null);
                }}
                onKeyDown={handleKeyDown}
                aria-invalid={!!error}
                aria-describedby={error ? "link-url-error" : undefined}
              />
              {error && (
                <p id="link-url-error" className="text-destructive text-sm">
                  {error}
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Annuleren
            </Button>
            <Button type="submit">Link invoegen</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
