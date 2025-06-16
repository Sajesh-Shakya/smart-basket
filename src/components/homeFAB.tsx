"use client"

import { Box, IconButton } from "@chakra-ui/react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import React from "react"
import { FaHome } from "react-icons/fa"

export default function HomeFAB() {
  const pathname = usePathname()

  return (
    pathname !== "/" && (
      <Box
        position="fixed"
        bottom={"10px"}
        left={"calc(calc(calc(100vw - min(100vw, calc(100vh * 9 / 16))) / 2) + 10px)"}
        zIndex={10000}
      >
        <Link href="/">
          <IconButton aria-label="Home" size="lg" rounded="full" shadow={"lg"}>
            <FaHome />
          </IconButton>
        </Link>
      </Box>
    )
  )
}
