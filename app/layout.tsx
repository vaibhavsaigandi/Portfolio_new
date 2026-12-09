import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { profile } from '../lib/content'
import './globals.css'

export const metadata: Metadata = {
  title: `${profile.name}, software engineer`,
  description: profile.headline,
  metadataBase: new URL(profile.site),
  openGraph: { type: 'website', url: '/', title: `${profile.name}, software engineer`, description: profile.headline },
  twitter: { card: 'summary_large_image' },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="night" suppressHydrationWarning>
      <body>
        {/* Applies a saved "day" choice before the page paints. */}
        <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('theme')==='day')document.documentElement.dataset.theme='day'}catch(e){}" }} />
        {children}
      </body>
    </html>
  )
}
