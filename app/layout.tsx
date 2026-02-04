import React from "react"
import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import { ThemeProvider } from "@/components/theme-provider"

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'LearnPath AI | Personalized AI Learning Paths & Insights',
  description: 'Unlock your potential with LearnPath AI. Get personalized learning paths, subject analysis, and study recommendations powered by Gemini AI. Discover your learning style today.',
  keywords: 'AI learning, personalized education, study recommendations, learning paths, learning style analysis, Gemini AI, education technology',
  openGraph: {
    title: 'LearnPath AI | Personalized AI Learning Paths',
    description: 'AI-powered personalized learning recommendations and paths.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LearnPath AI | Personalized AI Learning Paths',
    description: 'AI-powered personalized learning recommendations and paths.',
  },
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans antialiased bg-white`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <div className="min-h-screen bg-gradient-to-br from-white via-blue-50 to-purple-50">
            {children}
          </div>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
