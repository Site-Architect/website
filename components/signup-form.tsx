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
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { authClient } from "@/lib/auth-client";
import { useState } from "react";
import { redirect } from "next/navigation";

export function SignupForm({
  className,
  redirect: redirectUrl,
  ...props
}: React.ComponentProps<"div"> & { redirect?: string }) {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const signUp = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    
    if (!name || !email || !password || !confirmPassword) {
      alert("Vul alle velden in");
      return;
    }

    if (password !== confirmPassword) {
      alert("Wachtwoorden komen niet overeen");
      return;
    }

    if (password.length < 8) {
      alert("Wachtwoord moet minimaal 8 tekens lang zijn");
      return;
    }

    const { data, error } = await authClient.signUp.email({
      name: name,
      email: email,
      password: password
    })

    if (!error) {
      const loginRedirect = redirectUrl 
        ? `/inloggen?email=${email}&redirect=${encodeURIComponent(redirectUrl)}`
        : `/inloggen?email=${email}`;
      redirect(loginRedirect);
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="bg-[var(--dashboard-card)]">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Account aanmaken</CardTitle>
          <CardDescription>
            Vul je email en wachtwoord in om je account aan te maken
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="name">Volledige naam</FieldLabel>
                <Input id="name" type="text" placeholder="John Doe" required value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>
              <Field>
                <Field className="grid grid-cols-1 gap-4">
                  <Field>
                    <FieldLabel htmlFor="password">Wachtwoord</FieldLabel>
                    <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="confirm-password">
                      Wachtwoord bevestigen
                    </FieldLabel>
                    <Input id="confirm-password" type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                  </Field>
                </Field>
                <FieldDescription>
                  Moet minimaal 8 tekens lang zijn.
                </FieldDescription>
              </Field>
              <Field>
                <Button onClick={signUp} className="cursor-pointer" type="submit">Account aanmaken</Button>
                <FieldDescription className="text-center">
                  Heeft u al een account? <Link href="/inloggen">Inloggen</Link>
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
