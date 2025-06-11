"use client"

import { Box, Button, CloseButton, Dialog, Heading, Icon, Link, Portal, VStack, useDisclosure } from "@chakra-ui/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { FaFileImport, FaInfoCircle, FaList, FaMapMarked } from "react-icons/fa"
import { getLocationFromBrowser, getUserLocation } from "@/utils/location"

declare global {
  interface Window {
    toast: any; // Using any to avoid adding toast type dependencies
  }
}

const createUID = () => {
  if (!localStorage.uid) {
    localStorage.uid = Math.round(Math.random() * 1000000)
  }
}

export default function Home() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [open, setOpen] = useState(false)
  
  // Get user's location when component mounts
  useEffect(() => {
    const getLocation = async () => {
      try {
        // Check if we already have a recent location
        const storedLocation = getUserLocation()
        const isLocationRecent = storedLocation && (Date.now() - storedLocation.timestamp < 1000 * 60 * 30) // 30 minutes
        
        if (!isLocationRecent) {
          // Only request location if we don't have a recent one
          await getLocationFromBrowser()
        }
      } catch (error) {
        console.error('Error getting location:', error)
        // Simple browser alert as fallback
        if (typeof window !== 'undefined') {
          window.alert('Please enable location services for a better experience')
        }
      }
    }
    
    // Only run on client side
    if (typeof window !== 'undefined') {
      getLocation()
    }
  }, [])

  useEffect(() => {
    createUID()
  }, [])

  return (
    <VStack w="100%" align={"stretch"}>
      <Heading size="2xl" alignSelf={"center"}>
        Smart Shop
      </Heading>
      <Dialog.Root lazyMount open={open} onOpenChange={e => setOpen(e.open)}>
        <Dialog.Trigger asChild>
          <Icon>
            <FaInfoCircle />
          </Icon>
        </Dialog.Trigger>
        <Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.Header>
                <Dialog.Title>Info</Dialog.Title>
              </Dialog.Header>
              <Dialog.Body bg="gray.900" color="white" p={6}>
                <VStack align="stretch">
                  <Box bg="blue.700" p={4} borderRadius="md">
                    <Box as="strong" display="block" fontSize="xl" mb={2}>
                      Welcome to Smart Shop
                    </Box>
                    <Box>Your intelligent shopping companion for stress-free grocery trips</Box>
                  </Box>

                  <Box>
                    <Box
                      as="strong"
                      display="block"
                      fontSize="lg"
                      mb={4}
                      pb={2}
                      borderBottom="1px solid"
                      borderColor="blue.500"
                    >
                      🚀 Key Features
                    </Box>
                    <Box as="ul" pl={2}>
                      <Box as="li" display="flex" alignItems="flex-start" mb={4}>
                        <Box as="span" mr={3} fontSize="lg" lineHeight="1.2">
                          📸
                        </Box>
                        <Box>
                          <Box as="strong" display="block" mb={1}>
                            Multiple ways to add your list
                          </Box>
                          <Box fontSize="sm" opacity={0.9}>
                            Type, paste, upload a photo, or import pre-saved lists for speed and convenience.
                          </Box>
                        </Box>
                      </Box>
                      <Box as="li" display="flex" alignItems="flex-start" mb={4}>
                        <Box as="span" mr={3} fontSize="lg" lineHeight="1.2">
                          🛒
                        </Box>
                        <Box>
                          <Box as="strong" display="block" mb={1}>
                            Real-time price comparison
                          </Box>
                          <Box fontSize="sm" opacity={0.9}>
                            Live prices from major supermarkets to build your cheapest possible basket.
                          </Box>
                        </Box>
                      </Box>
                      <Box as="li" display="flex" alignItems="flex-start" mb={4}>
                        <Box as="span" mr={3} fontSize="lg" lineHeight="1.2">
                          🗺️
                        </Box>
                        <Box>
                          <Box as="strong" display="block" mb={1}>
                            Customisable shop and distance limits
                          </Box>
                          <Box fontSize="sm" opacity={0.9}>
                            Choose how far you&apos;re willing to travel and how many shops to visit.
                          </Box>
                        </Box>
                      </Box>
                      <Box as="li" display="flex" alignItems="flex-start" mb={4}>
                        <Box as="span" mr={3} fontSize="lg" lineHeight="1.2">
                          📊
                        </Box>
                        <Box>
                          <Box as="strong" display="block" mb={1}>
                            Live running total
                          </Box>
                          <Box fontSize="sm" opacity={0.9}>
                            Know exactly what you&apos;ll spend before you even leave the house.
                          </Box>
                        </Box>
                      </Box>
                      <Box as="li" display="flex" alignItems="flex-start" mb={4}>
                        <Box as="span" mr={3} fontSize="lg" lineHeight="1.2">
                          🗂️
                        </Box>
                        <Box>
                          <Box as="strong" display="block" mb={1}>
                            Save & reuse shopping lists
                          </Box>
                          <Box fontSize="sm" opacity={0.9}>
                            Keep weekly staples or recipe packs handy for next time.
                          </Box>
                        </Box>
                      </Box>
                      <Box as="li" display="flex" alignItems="flex-start" mb={4}>
                        <Box as="span" mr={3} fontSize="lg" lineHeight="1.2">
                          👫
                        </Box>
                        <Box>
                          <Box as="strong" display="block" mb={1}>
                            Collaborative shopping
                          </Box>
                          <Box fontSize="sm" opacity={0.9}>
                            Split lists and track progress with others when shopping as a group.
                          </Box>
                        </Box>
                      </Box>
                      <Box as="li" display="flex" alignItems="flex-start">
                        <Box as="span" mr={3} fontSize="lg" lineHeight="1.2">
                          📍
                        </Box>
                        <Box>
                          <Box as="strong" display="block" mb={1}>
                            Route planner integration
                          </Box>
                          <Box fontSize="sm" opacity={0.9}>
                            Efficient between-store routes, saving both money and time.
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                  </Box>

                  <Box>
                    <Box
                      as="strong"
                      display="block"
                      fontSize="lg"
                      mb={4}
                      pb={2}
                      borderBottom="1px solid"
                      borderColor="blue.500"
                    >
                      📋 Getting Started
                    </Box>
                    <Box as="ol" pl={2}>
                      <Box as="li" display="flex" mb={3}>
                        <Box as="span" minW="24px" fontWeight="bold" color="blue.300">
                          1.
                        </Box>
                        <Box>Set your requirements: Choose your max number of shops and travel distance.</Box>
                      </Box>
                      <Box as="li" display="flex" mb={3}>
                        <Box as="span" minW="24px" fontWeight="bold" color="blue.300">
                          2.
                        </Box>
                        <Box>Build your list: Type it, paste it, or snap it. Save lists for quick reuse.</Box>
                      </Box>
                      <Box as="li" display="flex" mb={3}>
                        <Box as="span" minW="24px" fontWeight="bold" color="blue.300">
                          3.
                        </Box>
                        <Box>
                          Finalise your basket: Smart Basket fetches the lowest prices nearby. Tweak your picks if you
                          like.
                        </Box>
                      </Box>
                      <Box as="li" display="flex">
                        <Box as="span" minW="24px" fontWeight="bold" color="blue.300">
                          4.
                        </Box>
                        <Box>
                          Shop, track, and split: Get a mapped route, tick off items as you go, track your total spend
                          live — and split the list with others if you&apos;re shopping as a team.
                        </Box>
                      </Box>
                    </Box>
                  </Box>

                  <Box mt={4} p={4} bg="blue.700" borderRadius="md">
                    <Box display="flex" alignItems="center">
                      <Box as="span" mr={3} fontSize="lg">
                        💡
                      </Box>
                      <Box fontSize="sm">
                        <Box as="strong">Pro Tip: </Box>
                        Use our mobile app for in-store navigation and real-time updates
                      </Box>
                    </Box>
                  </Box>

                  <Box fontSize="sm" opacity={0.8} mt={2} textAlign="center">
                    Need help? Contact us at support@smartshop.com
                  </Box>
                </VStack>
              </Dialog.Body>
              <Dialog.CloseTrigger asChild>
                <CloseButton size="sm" />
              </Dialog.CloseTrigger>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>

      <Link href="set-preferences">
        <Button colorPalette="blue" w={"100%"}>
          <Icon>
            <FaMapMarked />
          </Icon>
          Plan your journey
        </Button>
      </Link>
      <Link href="/import-list">
        <Button w={"100%"}>
          <Icon>
            <FaFileImport />
          </Icon>
          Import a list
        </Button>
      </Link>
      <Link href="/saved-lists">
        <Button w={"100%"}>
          <Icon>
            <FaList />
          </Icon>
          View saved lists
        </Button>
      </Link>
    </VStack>
  )
}
