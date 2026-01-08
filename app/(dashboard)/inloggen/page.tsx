import { ArrowLeft} from "lucide-react"

import { LoginForm } from "@/components/login-form"
import Link from "next/link"
import AnimationBtn from "@/components/animation"

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ email?: string; redirect?: string }> }) {
  const params = await searchParams;
  const email = params.email;
  const redirect = params.redirect;

  return (
    <div className="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Link href="/" className="flex items-center gap-2 self-center font-medium">
          <AnimationBtn whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="bg-primary text-primary-foreground flex py-2 px-4 items-center justify-center gap-5 cursor-pointer rounded-md">
            <ArrowLeft className="size-6" />
            Terug naar de thuispagina
          </AnimationBtn>
        </Link>
        <LoginForm email={email} redirect={redirect} />
      </div>
    </div>
  )
}