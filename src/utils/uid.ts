export function getUid(): number | null {
  if (typeof window === "undefined") {
    // Server-side: Try to get from cookies
    if (typeof document !== "undefined") {
      const match = document.cookie.match(/mybasket=(\d+)/)
      return match ? parseInt(match[1], 10) : null
    }
    return null
  }

  // Client-side: First try localStorage, then cookies
  if (localStorage.uid) {
    return parseInt(localStorage.uid, 10)
  }

  const match = document.cookie.match(/mybasket=(\d+)/)
  if (match) {
    const uid = match[1]
    localStorage.uid = uid // Store in localStorage for future use
    return parseInt(uid, 10)
  }

  return null
}
