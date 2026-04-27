import "./globals.css"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "AdaptRL Dashboard",
  description: "Adaptive VR Training System powered by Reinforcement Learning",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
