import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/components/AuthProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'ResponseFirst Live Desk',
  description: 'Know who to call first.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {/* AuthProvider wraps everything so every page */}
        {/* can access the logged-in user */}
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}