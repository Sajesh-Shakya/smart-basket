"use client"

import assignCategory from "@/actions/assignCategory"
import getSharedList from "@/actions/getSharedList"
import JourneySteps from "@/components/journeySteps"

import {
  Alert,
  Box,
  Button,
  Clipboard,
  Dialog,
  Flex,
  Heading,
  Icon,
  IconButton,
  Input,
  InputGroup,
  Spinner,
  Text,
  VStack,
} from "@chakra-ui/react"
import { createClient } from "@supabase/supabase-js"
import { useRouter } from "next/navigation"
import React, { useEffect, useState } from "react"
import { FaArrowRight, FaUser, FaUserMinus, FaUserPlus } from "react-icons/fa"

type ListItems = {
  [id: number]: { categoryName: string; assignee: string | null }
}

const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNwdXlnanp0dm9pb2VxbmJteW9yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDk2NTY4MDAsImV4cCI6MjA2NTIzMjgwMH0.PLWpsqPBmE2utZnXo4QF8D-BdLCSFYV9aemgS2QY-2g"

const ClipboardIconButton = () => {
  return (
    <Clipboard.Trigger asChild>
      <IconButton variant="surface" size="xs" me="-2">
        <Clipboard.Indicator />
      </IconButton>
    </Clipboard.Trigger>
  )
}

export default function SharedListPage({ params }: { params: Promise<{ id: string }> }) {
  const listId = React.use(params).id
  const [items, setItems] = useState<ListItems>([])
  const [loading, setLoading] = useState(true)
  const [isOwner, setIsOwner] = useState(false)
  const [myItems, setMyItems] = useState<string[]>([])
  const [open, setOpen] = useState(false)
  const [userName, setUserName] = useState<string>("")
  const [loadingId, setLoadingId] = useState<number | null>(null)
  const router = useRouter()

  const supabaseUrl = "https://spuygjztvoioeqnbmyor.supabase.co/"
  const supabase = createClient(supabaseUrl, supabaseKey)

  // Fetch list data
  useEffect(() => {
    async function fetchList() {
      const sharedList = await getSharedList(listId)
      if (sharedList?.ownerId === parseInt(localStorage.getItem("uid")!)) {
        setIsOwner(true)
        localStorage.setItem("isHost", "true")
      }

      if (sharedList) {
        const formattedItems = sharedList.claimedCategories.reduce((acc, item) => {
          acc[item.id] = {
            categoryName: item.category.name,
            assignee: item.name || null,
          }
          return acc
        }, {} as ListItems)

        setItems(formattedItems)
      } else {
        console.error("Shared list not found")
        alert("Shared list not found. Please check the link or contact the owner.")
        router.push("/")
        return
      }

      setLoading(false)
    }

    fetchList()
  }, [listId, router])

  useEffect(() => {
    const channel = supabase
      .channel("claimed-shared-categories-channel")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "ClaimedSharedCategory",
          filter: `sharedListId=eq.${listId}`,
        },
        payload => {
          const updatedItem = payload.new
          setItems(prevItems => {
            const prevItem = prevItems[updatedItem.id]
            return {
              ...prevItems,
              [updatedItem.id]: {
                categoryName: prevItem.categoryName,
                assignee: updatedItem.name || null,
              },
            }
          })
          setLoadingId(null)
        },
      )
      .subscribe()

    console.log(channel) // this log is needed to pass the lint

    // Cleanup function to remove the channel subscription
    // return () => {
    //   supabase.removeChannel(channel)
    // }
  }, [listId, supabase])

  useEffect(() => {
    localStorage.setItem("isGroup", "true")
    if (!localStorage.getItem("userName")) {
      setOpen(true)
    }
  }, [])

  useEffect(() => {
    const mySelectedItems = Object.values(items)
      .filter(item => item.assignee === localStorage.getItem("userName"))
      .map(item => item.categoryName)
    setMyItems(mySelectedItems)
  }, [items])

  const assignItem = (itemId: number) => {
    setLoadingId(itemId)
    assignCategory(itemId, localStorage.getItem("userName")!)
  }

  const unassignItem = (itemId: number) => {
    setLoadingId(itemId)
    assignCategory(itemId, null)
  }

  const continueSubmit = () => {
    if (myItems.length > 0) {
      const productsParam = myItems.map(item => `${encodeURIComponent(item)}`).join(",")
      router.push(`/customise-list?products=${productsParam}`)
    }
  }

  return (
    <VStack w="100%" align={"stretch"}>
      <JourneySteps step={isOwner ? 2 : 0} journey={isOwner ? "group-host" : "group-guest"} />
      <Heading size="2xl" alignSelf={"center"}>
        Shared List
      </Heading>

      <Dialog.Root open={open}>
        <Dialog.Trigger />
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content maxW={"400px"}>
            <Dialog.CloseTrigger />
            <Dialog.Header>
              <Dialog.Title w="100%" textAlign={"center"}>
                What&apos;s your name?
              </Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Input value={userName} onChange={e => setUserName(e.target.value)} placeholder="Your name..." />
              <Button
                onClick={() => {
                  if (!userName) return
                  localStorage.setItem("userName", userName)
                  setOpen(false)
                }}
                disabled={!userName}
                w="100%"
                size="md"
                mt={4}
              >
                Confirm
              </Button>
            </Dialog.Body>
            <Dialog.Footer />
          </Dialog.Content>
        </Dialog.Positioner>
      </Dialog.Root>

      {loading ? (
        <VStack>
          <Spinner />
          <Text>Loading...</Text>
        </VStack>
      ) : (
        <>
          {isOwner && (
            <Box my={6}>
              <Heading size="md" mb={2}>
                Send to friends
              </Heading>
              <Clipboard.Root value={document.location.href}>
                <Clipboard.Label textStyle="label">Copy this link and send to group members</Clipboard.Label>
                <InputGroup endElement={<ClipboardIconButton />}>
                  <Clipboard.Input asChild>
                    <Input />
                  </Clipboard.Input>
                </InputGroup>
              </Clipboard.Root>
            </Box>
          )}

          <VStack gap={4} align="stretch">
            {Object.entries(items)
              .sort((a, b) => (a[1].assignee ? 1 : -1) - (b[1].assignee ? 1 : -1))
              .map(([id, { categoryName, assignee }]) => (
                <Box key={id} p={4} borderWidth="1px" borderRadius="md">
                  <Flex justifyContent="space-between" alignItems="center">
                    <Text fontSize="lg">{categoryName}</Text>
                    {assignee ? (
                      assignee === localStorage.getItem("userName") ? (
                        <Button
                          size="sm"
                          onClick={() => unassignItem(parseInt(id))}
                          colorPalette={"red"}
                          loading={parseInt(id) === loadingId}
                        >
                          <Icon size={"sm"}>
                            <FaUserMinus />
                          </Icon>
                          <Text>Unclaim</Text>
                        </Button>
                      ) : (
                        <Button size="sm" variant="plain" cursor={"default"}>
                          <Icon size="sm">
                            <FaUser />
                          </Icon>{" "}
                          <Text>{assignee}</Text>
                        </Button>
                      )
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => assignItem(parseInt(id))}
                        colorPalette={"blue"}
                        loading={parseInt(id) === loadingId}
                      >
                        <Icon size={"sm"}>
                          <FaUserPlus />
                        </Icon>
                        <Text>Claim</Text>
                      </Button>
                    )}
                  </Flex>
                </Box>
              ))}
          </VStack>

          <Button
            onClick={continueSubmit}
            disabled={myItems.length === 0}
            size={"xl"}
            variant="subtle"
            colorPalette={"blue"}
            mt={4}
          >
            Continue
            <Icon>
              <FaArrowRight />
            </Icon>
          </Button>

          {myItems.length === 0 && (
            <Alert.Root status="info" title="No items selected">
              <Alert.Indicator />
              <Alert.Title>You need to select some items to continue</Alert.Title>
            </Alert.Root>
          )}
        </>
      )}
    </VStack>
  )
}
