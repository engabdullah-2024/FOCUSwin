import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'FOCUSwin - Smart Productivity',
  description: 'A smart productivity system for students and professionals',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" data-theme="dark">
      <body>{children}</body>
    </html>
  )
}