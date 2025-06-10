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
      <Box position="absolute" bottom={5} left={5}>
        <Link href="/">
          <IconButton aria-label="Home" size="lg" rounded="full">
            <FaHome />
          </IconButton>
        </Link>
      </Box>
    )
  )
}
