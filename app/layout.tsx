import React from "react"
import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'Brickstone Capital | Premium Asset Management & Private Equity',
  description: 'Your trusted partner in asset management, private equity, and structured finance solutions. Building financial foundations with expertise and transparency.',
  icons: {
    icon: '/preview.png',
    shortcut: '/preview.png',
    apple: '/preview.png',
  },
  openGraph: {
    title: 'Brickstone Capital | Premium Asset Management & Private Equity',
    description: 'Your trusted partner in asset management, private equity, and structured finance solutions. Building financial foundations with expertise and transparency.',
    images: [
      {
        url: '/preview.png',
        width: 1200,
        height: 630,
        alt: 'Brickstone Capital Preview',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Brickstone Capital | Premium Asset Management & Private Equity',
    description: 'Your trusted partner in asset management, private equity, and structured finance solutions.',
    images: ['/preview.png'],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
