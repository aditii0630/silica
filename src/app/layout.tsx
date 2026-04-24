import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Silica — Electronics Visualizer',
  description: 'Explore electronics from electrons to code',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
