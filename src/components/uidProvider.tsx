"use client"

import React, { useEffect } from "react"

export default function UIDProvider({ children }: { children: React.ReactNode }) {
  const createUID = () => {
    if (!localStorage.uid) {
      localStorage.uid = Math.round(Math.random() * 1000000).toString()
    }
  }

  useEffect(() => {
    createUID()
  }, [])

  return children
}
