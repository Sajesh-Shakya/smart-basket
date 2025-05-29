import { Provider } from "@/components/ui/provider"

import "./globals.css"

export default function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props
  return (
    <html suppressHydrationWarning>
      <body>
        <div className="page-wrapper">
          <div className="mobile-view">
            <Provider>{children}</Provider>
          </div>
        </div>
      </body>
    </html>
  )
}
