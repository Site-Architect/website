"use client"

import { MotiaStreamProvider } from '@motiadev/stream-client-react'

export default function StreamProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotiaStreamProvider address={process.env.NEXT_PUBLIC_BACKEND_URL as string}>
      {children}
    </MotiaStreamProvider>
  )
}