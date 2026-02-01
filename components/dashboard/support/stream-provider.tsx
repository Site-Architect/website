"use client"

import { MotiaStreamProvider, useMotiaStream } from '@motiadev/stream-client-react'

function StreamGate({ children }: { children: React.ReactNode }) {
  const { stream } = useMotiaStream()
  if (!stream) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-dashed py-8 text-muted-foreground">
        Verbinden met chat...
      </div>
    )
  }
  return <>{children}</>
}

export default function StreamProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotiaStreamProvider address={process.env.NEXT_PUBLIC_BACKEND_URL as string}>
      <StreamGate>{children}</StreamGate>
    </MotiaStreamProvider>
  )
}