"use client"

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
import { authClient } from "@/lib/auth-client"
import { useState } from "react"
import { redirect } from "next/navigation"
import { Loader, Shield, Info, KeyRound } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

type VerificationMode = "totp" | "backup"

export function Verify2FAForm({
  className,
  redirect: redirectUrl,
  ...props
}: React.ComponentProps<"div"> & { redirect?: string }) {
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [totpCode, setTotpCode] = useState("")
  const [backupCode, setBackupCode] = useState("")
  const [trustDevice, setTrustDevice] = useState(true)
  const [mode, setMode] = useState<VerificationMode>("totp")

  const callbackURL = redirectUrl || "/klant-portaal"

  const handleVerifyTotp = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)
    const cleanCode = totpCode.replace(/\D/g, "").slice(0, 6)
    if (cleanCode.length !== 6) {
      setErrorMessage("Voer een 6-cijferige code in")
      return
    }
    setIsLoading(true)
    const { data, error } = await authClient.twoFactor.verifyTotp({
      code: cleanCode,
      trustDevice,
    })
    setIsLoading(false)
    if (error) {
      setErrorMessage(error.message || "Ongeldige code")
      setTotpCode("")
      return
    }
    if (data) {
      redirect(callbackURL)
    }
  }

  const handleVerifyBackupCode = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)
    const trimmedCode = backupCode.trim()
    if (!trimmedCode) {
      setErrorMessage("Voer een backup code in")
      return
    }
    setIsLoading(true)
    const { data, error } = await authClient.twoFactor.verifyBackupCode({
      code: trimmedCode,
      trustDevice,
    })
    setIsLoading(false)
    if (error) {
      const msg = error.message || ""
      setErrorMessage(
        msg.toLowerCase().includes("used") || msg.toLowerCase().includes("al gebruikt")
          ? "Backup code al gebruikt"
          : "Ongeldige backup code"
      )
      setBackupCode("")
      return
    }
    if (data) {
      redirect(callbackURL)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    if (mode === "totp") {
      handleVerifyTotp(e)
    } else {
      handleVerifyBackupCode(e)
    }
  }

  const isTotpValid = totpCode.replace(/\D/g, "").length === 6
  const isBackupValid = backupCode.trim().length > 0
  const canSubmit = mode === "totp" ? isTotpValid : isBackupValid

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="bg-[var(--dashboard-card)]">
        <CardHeader className="text-center">
          <CardTitle className="text-xl flex items-center justify-center gap-2">
            <Shield className="size-5" />
            Twee-factor verificatie
          </CardTitle>
          <CardDescription>
            Voer uw verificatiecode in om verder te gaan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg mb-6">
            <Info className="size-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
            <p className="text-sm text-blue-900 dark:text-blue-100">
              Twee-factor authenticatie is vereist voor uw account. Voer de code in van uw authenticator app of gebruik een backup code.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <FieldGroup>
              <Tabs value={mode} onValueChange={(v) => { setMode(v as VerificationMode); setErrorMessage(null); }}>
                <TabsList className="grid w-full grid-cols-2 mb-4">
                  <TabsTrigger value="totp" className="flex items-center gap-2">
                    <KeyRound className="size-4" />
                    TOTP Code
                  </TabsTrigger>
                  <TabsTrigger value="backup" className="flex items-center gap-2">
                    <Shield className="size-4" />
                    Backup Code
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="totp" className="mt-0 space-y-4">
                  <Field>
                    <FieldLabel htmlFor="totp-code">6-cijferige code</FieldLabel>
                    <Input
                      id="totp-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      placeholder="000000"
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      className="text-center text-2xl font-mono tracking-widest"
                      disabled={isLoading}
                    />
                    <FieldDescription>
                      Voer de 6-cijferige code in van uw authenticator app (bijv. Google Authenticator, Authy).
                    </FieldDescription>
                  </Field>
                </TabsContent>

                <TabsContent value="backup" className="mt-0 space-y-4">
                  <Field>
                    <FieldLabel htmlFor="backup-code">Backup code</FieldLabel>
                    <Input
                      id="backup-code"
                      type="text"
                      placeholder="xxxxxxxx"
                      value={backupCode}
                      onChange={(e) => setBackupCode(e.target.value)}
                      className="font-mono"
                      disabled={isLoading}
                    />
                    <FieldDescription>
                      Voer een van uw 8-karakter backup codes in die u heeft opgeslagen tijdens het inschakelen van 2FA. Elke code kan maar één keer worden gebruikt.
                    </FieldDescription>
                  </Field>
                  <FieldDescription className="text-muted-foreground">
                    <Link href="/inloggen" className="underline hover:no-underline">
                      Geen toegang tot uw authenticator?
                    </Link>{" "}
                    Gebruik een backup code die u heeft opgeslagen bij het inschakelen van 2FA.
                  </FieldDescription>
                </TabsContent>
              </Tabs>

              <Field className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="trust-device">Dit apparaat 30 dagen vertrouwen</Label>
                  <FieldDescription>
                    Vertrouwde apparaten hoeven gedurende 30 dagen geen 2FA-code in te voeren (vernieuwd bij elke login).
                  </FieldDescription>
                </div>
                <Switch
                  id="trust-device"
                  checked={trustDevice}
                  onCheckedChange={setTrustDevice}
                  disabled={isLoading}
                />
              </Field>

              <Field>
                {errorMessage && (
                  <FieldDescription className="text-center text-destructive">
                    {errorMessage}
                  </FieldDescription>
                )}
                <Button
                  type="submit"
                  disabled={isLoading || !canSubmit}
                  className="cursor-pointer w-full"
                >
                  {isLoading ? (
                    <Loader className="size-4 animate-spin" />
                  ) : (
                    "Verifiëren"
                  )}
                </Button>
                <FieldDescription className="text-center">
                  <Link href="/inloggen" className="underline hover:no-underline">
                    Terug naar inloggen
                  </Link>{" "}
                  om met een ander account in te loggen.
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
