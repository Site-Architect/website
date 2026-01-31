"use client";

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { authClient } from "@/lib/auth-client"
import { useState } from "react";
import { redirect } from "next/navigation";
import { Loader } from "lucide-react";
const sendErrorMessage = (error: any, setErrorMessage: (message: string | null) => void) => {
  // Better Auth errors can have different structures
  // Try to extract the message from various possible properties
  let message = "Er is een fout opgetreden bij het inloggen";
  
  if (error) {
    // Better Auth error structure: { message, status, statusText }
    if (typeof error.message === "string") {
      message = error.message;
    } else if (error.error && typeof error.error === "string") {
      message = error.error;
    } else if (error.error?.message && typeof error.error.message === "string") {
      message = error.error.message;
    } else if (error.data?.message && typeof error.data.message === "string") {
      message = error.data.message;
    } else if (error.data?.error && typeof error.data.error === "string") {
      message = error.data.error;
    } else if (typeof error === "string") {
      message = error;
    }
  }
  
  setErrorMessage(message);
}

export function LoginForm({
  className,
  email,
  redirect: redirectUrl,
  ...props
}: React.ComponentProps<"div"> & { email?: string; redirect?: string }) {

  const [isLoading, setIsLoading] = useState<false | "google" | "email">(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const callbackURL = redirectUrl || "/klant-portaal";
  
  const signInGoogle = async () => {
    setErrorMessage(null);
    setIsLoading("google");
    await authClient.signIn.social({
      provider: "google",
      callbackURL,
    })
    setIsLoading(false);
  }

  const signInEmail = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setIsLoading("email");
    const { data, error } = await authClient.signIn.email({
      email: emailInput,
      password: passwordInput,
      callbackURL,
    })
    setIsLoading(false);

    if (error) {
      sendErrorMessage(error, setErrorMessage);
      return;
    }

    if (
      data &&
      "twoFactorRedirect" in data &&
      (data as { twoFactorRedirect?: boolean }).twoFactorRedirect === true
    ) {
      redirect(`/verify-2fa?redirect=${encodeURIComponent(callbackURL)}`);
      return;
    }

    if (data) {
      redirect(callbackURL);
    }
  }

  const [emailInput, setEmailInput] = useState(email || "");
  const [passwordInput, setPasswordInput] = useState("");

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="bg-[var(--dashboard-card)]">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Welcome terug</CardTitle>
          <CardDescription>
            Login met uw Google account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form>
            <FieldGroup>
              <Field>
                <Button disabled={isLoading !== false} onClick={signInGoogle} className="cursor-pointer" variant="outline" type="button">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                    <path
                      d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                      fill="currentColor"
                    />
                  </svg>
                  {isLoading === "google" ? <Loader className="size-4 animate-spin" /> : "Login met Google"}
                </Button>
              </Field>
              <FieldSeparator className="*:data-[slot=field-separator-content]:bg-[var(--dashboard-card)]">
                Of ga verder met uw emailadres
              </FieldSeparator>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <a
                    href="/forgot-password"
                    className="ml-auto text-sm underline-offset-4 hover:underline"
                  >
                    Wachtwoord vergeten?
                  </a>
                </div>
                <Input id="password" type="password" required value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} />
              </Field>
              <Field>
                {errorMessage && (
                  <FieldDescription className="text-center text-destructive">{errorMessage}</FieldDescription>
                )}
                <Button disabled={isLoading !== false} onClick={signInEmail} className="cursor-pointer" type="submit">
                  {isLoading === "email" ? <Loader className="size-4 animate-spin" /> : "Login"}
                </Button>
                <FieldDescription className="text-center">
                  Heeft u nog geen account? <Link href="/registreren">Registreer hier</Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center">
        Door door te gaan, gaat u akkoord met onze <Link href="/algemene-voorwaarden">Algemene Voorwaarden</Link>{" "}
        en <Link href="/privacy-beleid">Privacybeleid</Link>.
      </FieldDescription>
    </div>
  )
}
