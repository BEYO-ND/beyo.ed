import type { Metadata } from 'next'
import { DM_Sans, Playfair_Display, Noto_Sans_Sinhala } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/lib/theme'

const body = DM_Sans({
  variable: '--font-nunito',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

const display = Playfair_Display({
  variable: '--font-display-serif',
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  display: 'swap',
})

const sinhala = Noto_Sans_Sinhala({
  variable: '--font-sinhala',
  subsets: ['sinhala'],
  weight: ['400', '600', '700'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'BEYOND Education & Publication Studio',
  description:
    'Professional document creation, education and academic publishing studio — locally operated, offline friendly.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${body.variable} ${display.variable} ${sinhala.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
