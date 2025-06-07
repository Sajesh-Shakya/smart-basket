"use client"

import { useAvailableItems } from "@/hooks/useAvailableItems"
import { getAllCategories } from "@/actions/categories"

import {
  Box,
  Button,
  Card,
  Flex,
  HStack,
  Heading,
  Icon,
  IconButton,
  Portal,
  Text,
  VStack,
  useFilter,
  useListCollection,
  SegmentGroup,
  Textarea,
  List,
  ListItem
} from "@chakra-ui/react"
import { Combobox } from "@chakra-ui/react"
import { useVirtualizer } from "@tanstack/react-virtual"
import Link from "next/link"
import { useRouter } from "next/navigation"
import React, { useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { FaFileImport, FaHammer, FaList, FaSave, FaTrash } from "react-icons/fa"

interface Category {
  name: string;
}

interface InputListProps {
  onItemsAdded: (items: string[]) => void;
  items: string[];
  setItems: React.Dispatch<React.SetStateAction<string[]>>;
}

const createUID = () => {
  if (!localStorage.uid) {
    localStorage.uid = Math.round(Math.random() * 1000000)
  }
}

const InputList = ({ onItemsAdded, items, setItems }: InputListProps) => {
  const [text, setText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedItems, setProcessedItems] = useState<string[]>([]);

  const processText = async (text: string) => {
    setIsProcessing(true);
    setProcessedItems([]);

    try {
      // Fetch all categories from the database
      const categories = await getAllCategories();

      if (!categories || categories.length === 0) {
        throw new Error("No categories found in the database");
      }

      // Process text - split into items (comma or newline separated)
      const items = text.split(/[\n,]+/).map(item => item.trim().toLowerCase());

      // Find matching categories for each item (exact match)
      const matchedCategories = items.flatMap(item => {
        return categories.filter(category => 
          category.toLowerCase() === item
        );
      });

      // Remove duplicates and sort by category name
      const uniqueItems = [...new Set(matchedCategories)].sort();

      // For processed items, keep the original order of input items
      const processedItems = items.map(item => {
        const matches = categories.filter(category => 
          category.toLowerCase().includes(item)
        );
        return matches.length > 0 ? matches[0] : item;
      }).filter(Boolean); // Remove any empty matches

      // Add matched categories to the items list
      setItems(prevItems => [...new Set([...prevItems, ...uniqueItems])]);
      setProcessedItems(uniqueItems as string[]);

    } catch (error) {
      console.error("Error processing text:", error);
      alert(`Error: ${error instanceof Error ? error.message : "Failed to process text"}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
  };

  const handleProcess = () => {
    if (text.trim()) {
      processText(text);
    }
  };

  return (
    <Box p={4}>
      <Textarea
        value={text}
        onChange={handleTextChange}
        placeholder="Enter your shopping list here..."
        height="200px"
        resize="vertical"
        mb={4}
      />
      <HStack>
        <Button
          colorScheme="blue"
          onClick={handleProcess}
          loading={isProcessing}
          disabled={!text.trim()}
        >
          Process Text
        </Button>
      </HStack>
    </Box>
  );
};

const InputBox = ({ onEnter, items }: { onEnter: (value: string) => void; items: string[] }) => {
  const availableItemsInitial = useAvailableItems()
  const availableItemsInitialSet = new Set(availableItemsInitial.map(item => item.name))
  const availableItems = availableItemsInitial
    .filter(item => !items.includes(item.name))
    .sort((a, b) => a.name.length - b.name.length)

  const contentRef = useRef<HTMLDivElement>(null)

  const { contains } = useFilter({ sensitivity: "base" })

  const { collection, filter } = useListCollection({
    initialItems: availableItems,
    itemToString: item => item.name,
    itemToValue: item => item.name,
    filter: contains,
  })

  // Use tanstack virtualizer to handle large lists efficiently
  // See https://chakra-ui.com/docs/components/combobox#virtualization
  const virtualizer = useVirtualizer({
    count: collection.size,
    getScrollElement: () => contentRef.current,
    estimateSize: () => 40,
    overscan: 10,
    measureElement: el => el.getBoundingClientRect().height, // Measure actual height
  })

  const handleScrollToIndexFn = (details: { index: number }) => {
    flushSync(() => {
      virtualizer.scrollToIndex(details.index, {
        align: "center",
        behavior: "auto",
      })
    })
  }


  return (
    <div>      
      <Combobox.Root
        size="lg"
        collection={collection}
        onInputValueChange={e => filter(e.inputValue)}
        scrollToIndexFn={handleScrollToIndexFn}
        onValueChange={e => {
          if (e.value[0]) {
            onEnter(e.value[0])
          }
        }}
        inputBehavior="autocomplete"
        selectionBehavior="clear"
        variant="flushed"
      >
        <Combobox.Control>
          <Combobox.Input
            placeholder="Type to search"
            onKeyDown={e => {
              if (e.key === "Enter") {
                const value = e.currentTarget.value.trim()
                if (availableItemsInitialSet.has(value)) {
                  if (!items.includes(value)) {
                    onEnter(value)
                  }
                } else {
                  // Prevent closing the combobox if the item is not in the list
                  e.preventDefault()
                }
              }
            }}
          />
          <Combobox.IndicatorGroup>
            <Combobox.Trigger />
          </Combobox.IndicatorGroup>
        </Combobox.Control>
        <Portal>
          <Combobox.Positioner>
            <Combobox.Content ref={contentRef}>
              <div
                style={{
                  height: `${virtualizer.getTotalSize()}px`,
                  width: "100%",
                  position: "relative",
                }}
              >
                {virtualizer.getVirtualItems().map(virtualItem => {
                  const item = collection.items[virtualItem.index]
                  return (
                    <Combobox.Item
                      item={item}
                      key={virtualItem.key}
                      data-index={virtualItem.index}
                      ref={el => virtualizer.measureElement(el)}
                      style={{
                        position: "absolute",
                        top: `${virtualItem.start}px`,
                        width: "100%",
                      }}
                    >
                      <HStack width="100%" justifyContent="space-between">
                        <Combobox.ItemText>{item.name}</Combobox.ItemText>
                        <Box color="gray.500" fontSize="sm">
                          £{(item.pricePerUnit / 100).toFixed(2)}/{item.unit}
                        </Box>
                      </HStack>
                    </Combobox.Item>
                  )
                })}
              </div>
            </Combobox.Content>
          </Combobox.Positioner>
        </Portal>
      </Combobox.Root>
    </div>
  )
}

export default function ListCreator() {
  const [items, setItems] = useState<string[]>([])
  const router = useRouter()

  useEffect(() => {
    createUID()
    // Check for initial items in URL
    const params = new URLSearchParams(window.location.search)
    const initialItems = params.get("initialItems")
    if (initialItems) {
      const decodedItems = decodeURIComponent(initialItems).split(",")
      setItems(prevItems => [...new Set([...prevItems, ...decodedItems])])
      // Clean up URL
      const newUrl = new URL(window.location.href)
      newUrl.searchParams.delete("initialItems")
      window.history.replaceState({}, "", newUrl.toString())
    }
  }, [])

  const handleSubmit = (value: string | string[]) => {
    const items = Array.isArray(value) 
      ? value 
      : value.split(/[,\n]+/)
          .map(item => item.trim())
          .filter(item => item.length > 0);
    
    setItems(prev => [...new Set([...prev, ...items])])
  }

  const handleFinalSubmit = () => {
    if (items.length > 0) {
      const productsParam = items.map(item => `${encodeURIComponent(item)}`).join(",")

      router.push(`/shopping-list?products=${productsParam}`)
    }
  }

  const [segmentValue, setSegmentValue] = useState<string>("Enter Item")

  return (
    <VStack width={"100%"}>
 
      
      <HStack width="100%" justifyContent="space-between" mb={4}>
        <Heading size="2xl">Create Shopping List</Heading>
        <HStack gap={4}>
          <Link href="/import-list">
            <Button colorScheme="blue" variant="outline">
              <Icon as={FaFileImport} mr={2} />
              Import List
            </Button>
          </Link>
          <Link href="saved-lists">
            <Button colorScheme="blue" variant="outline">
              <Icon as={FaList} mr={2} />
              Saved Lists
            </Button>
          </Link>
        </HStack>
      </HStack>

      <SegmentGroup.Root value={segmentValue} onValueChange={(e) => {
        if (e.value !== null) {
          setSegmentValue(e.value);
        }
      }}>
        <SegmentGroup.Indicator />
        <SegmentGroup.Items items={["Enter Item", "Enter List"]} />
      </SegmentGroup.Root>

      {segmentValue === "Enter Item" ? (
        <Card.Root p={"4"} width={"100%"}>
          <InputBox onEnter={handleSubmit} items={items} />
        </Card.Root>
      ) : (
        <Card.Root p={"4"} width={"100%"}>
          <InputList onItemsAdded={handleSubmit} items={items} setItems={setItems} />
        </Card.Root>
      )}

      <Card.Root width={"100%"} p={"4"}>
        <Card.Title>Your Items ({items.length})</Card.Title>

        <Card.Body>
          {items.length === 0 ? (
            <Text>No items yet. Add some above!</Text>
          ) : (
            <List.Root>
              {items.map(item => (
                <List.Item key={item} display="flex" alignItems="center">
                  <Box flex="1" mr="4">
                    {item}
                  </Box>
                  <Box
                    cursor="pointer"
                    onClick={() => {
                      setItems(items.filter(i => i !== item))
                    }}
                  >
                    <Icon>
                      <FaTrash />
                    </Icon>
                  </Box>
                </List.Item>
              ))}
            </List.Root>
          )}
        </Card.Body>
      </Card.Root>

      <Flex wrap={"wrap"} width={"100%"} gap={2} align={"stretch"}>
        <Button
          onClick={handleFinalSubmit}
          disabled={items.length === 0}
          size={"2xl"}
          flex="5 1 0"
          minWidth="min-content"
        >
          <Icon>
            <FaHammer />
          </Icon>
          Build Optimal List
        </Button>
        <IconButton
          onClick={() => {
            if (items.length > 0) {
              const productsParam = items.map(item => `${encodeURIComponent(item)}`).join(",")
              router.push(`/create-list?products=${productsParam}`)
            }
          }}
          disabled={items.length === 0}
          size={"2xl"}
          aspectRatio={"square"}
          minWidth="min-content"
          variant="outline"
          colorPalette="blue"
        >
          <FaSave />
        </IconButton>
      </Flex>
    </VStack>
  )
}
