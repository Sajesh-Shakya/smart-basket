"use client"

import React, { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button, Heading, Text, VStack, HStack, Box, Spinner, Icon, Stack } from "@chakra-ui/react"
import { Card, CardBody } from "@chakra-ui/card"
import { Divider } from "@chakra-ui/layout"
import { FiHome, FiList, FiPlus } from "react-icons/fi"
import NextLink from "next/link"
import getShoppingLists from "@/actions/getShoppingLists"
import { ShoppingList, Category } from "@/../generated/prisma"

type ShoppingListWithCategories = ShoppingList & {
  categories: Category[]
}

export default function SavedLists() {
  const [savedLists, setSavedLists] = useState<ShoppingListWithCategories[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchSavedLists = async () => {
      try {
        const userId = localStorage.getItem('uid')
        if (!userId) {
          router.push('/')
          return
        }

        const lists = await getShoppingLists(parseInt(userId, 10))
        setSavedLists(lists)
      } catch (error) {
        console.error('Error fetching saved lists:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchSavedLists()
  }, [router])

  if (loading) {
    return (
      <VStack p={8} align="center" justify="center" minH="60vh">
        <Spinner size="xl" />
        <Text>Loading your shopping lists...</Text>
      </VStack>
    )
  }

  return (
    <VStack p={6} gap={6} align="stretch" maxW="800px" mx="auto">
      <HStack w="100%" mb={4}>
        <NextLink href="/" passHref>
          <Button as="a" variant="ghost" aria-label="Home">
            <Icon as={FiHome} mr={2} /> Home
          </Button>
        </NextLink>
        <Heading size="lg">My Saved Lists</Heading>
      </HStack>

      {savedLists.length === 0 ? (
        <Card>
          <CardBody textAlign="center" py={12}>
            <VStack gap={4}>
              <Box 
                bg="blue.50" 
                p={4} 
                borderRadius="full" 
                display="inline-flex"
                mb={2}
              >
                <Icon as={FiList} color="blue.500" boxSize={6} />
              </Box>
              <VStack gap={2}>
                <Text fontSize="lg" fontWeight="medium" color="gray.700">No saved lists yet</Text>
                <Text color="gray.500" maxW="md" mx="auto">
                  Your shopping lists will appear here once you create one.
                </Text>
              </VStack>
            </VStack>
          </CardBody>
        </Card>
      ) : (
        <VStack gap={4} align="stretch">
          {savedLists.map((list) => (
            <Card 
              key={list.id} 
              borderWidth="2px" 
              borderColor="black" 
              borderRadius="xl"
              overflow="hidden"
              boxShadow="md"
              bg="white"
              transition="all 0.3s ease"
              _hover={{ 
                boxShadow: 'xl',
                transform: 'translateY(-3px)'
              }}
            >
              <CardBody p={6}>
                <VStack align="stretch" gap={4}>
                  <Box>
                    <Heading size="md" color="gray.800" fontWeight="semibold" mb={2}>
                      {list.name || 'Untitled List'}
                    </Heading>
                    {list.description && (
                      <Text color="gray.600" fontSize="sm">{list.description}</Text>
                    )}
                  </Box>
                  <Divider borderColor="gray.100" my={2} />
                  
                  <Box 
                    borderWidth="2px" 
                    borderRadius="md" 
                    borderColor="gray.300"
                    overflow="hidden"
                  >
                    <Box 
                      bg="gray.50" 
                      px={4} 
                      py={2}
                      borderBottomWidth="1px"
                      borderColor="gray.200"
                    >
                      <Text 
                        fontSize="sm" 
                        fontWeight="medium" 
                        color="gray.700"
                      >
                        Items
                      </Text>
                    </Box>
                    <Box p={0}>
                      {list.categories.length > 0 ? (
                        <Box borderWidth="1px" borderRadius="md" overflow="hidden">
                          {list.categories.map((category, index) => (
                            <React.Fragment key={category.id}>
                              {index > 0 && <Divider m={0} />}
                              <Box 
                                px={4}
                                py={3}
                                _hover={{
                                  bg: 'gray.50',
                                }}
                                transition="background 0.2s"
                              >
                                <HStack justify="space-between">
                                  <Text fontSize="md" color="gray.800">
                                    {category.name.split('_')[0]}
                                  </Text>
                                </HStack>
                              </Box>
                            </React.Fragment>
                          ))}
                        </Box>
                      ) : (
                        <Box p={4} textAlign="center">
                          <Text color="gray.500" fontSize="sm">No items in this list</Text>
                        </Box>
                      )}
                    </Box>
                  </Box>
                  
                  <Box 
                    mt={3} 
                    pt={2} 
                    borderTopWidth="1px" 
                    borderTopColor="gray.100"
                  >
                    <Text fontSize="xs" color="gray.500">
                      Created: {new Date(list.createdAt).toLocaleDateString()}
                    </Text>
                  </Box>
                </VStack>
              </CardBody>
            </Card>
          ))}
        </VStack>
      )}
    </VStack>
  )
}
