import type * as React from "react"

export default function StudioScopeLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div data-type-scope="app" data-motion-scope="app">
      {children}
    </div>
  )
}
