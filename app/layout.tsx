import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Cyberpunk Pomodoro Timer',
  description: 'A futuristic pomodoro timer with cyberpunk aesthetics',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <body className="antialiased">{children}</body>
    </html>
  )
}
