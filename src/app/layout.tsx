import HomeFAB from "@/components/homeFAB"
import { Provider } from "@/components/ui/provider"

import "./globals.css"

import { Flex } from "@chakra-ui/react"
import React, { Suspense } from "react"

export default function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html suppressHydrationWarning>
      <body>
        <div className="phone-view-container">
          <div className="phone-view">
            <Provider>
              <Flex align="center" justify="center" p="5" width="100%">
                <Suspense>
                  <HomeFAB />
                  {children}
                </Suspense>
              </Flex>
            </Provider>
          </div>
        </div>
      </body>
    </html>
  )
}
