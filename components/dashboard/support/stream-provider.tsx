"use client"

import { MotiaStreamProvider } from '@motiadev/stream-client-react'

export default function StreamProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotiaStreamProvider address="https://backend-production-8931.up.railway.app">
      {children}
    </MotiaStreamProvider>
  )
}