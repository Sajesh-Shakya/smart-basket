interface Product {
  id: number
  name: string
  price: number
  store: {
    name: string
  }
}

interface CheckedProduct extends Product {
  checked: boolean
}

interface CategoryProducts {
  [categoryName: string]: CheckedProduct | null
}

const initialiseLocalStorage = () => {
  // This function should initialise local storage with an empty categories array
  if (!localStorage.getItem("categories")) {
    localStorage.setItem("categories", JSON.stringify({}))
  }
}

const getCategories = (): CategoryProducts => {
  // This function should return the categories from local storage
  initialiseLocalStorage()
  return JSON.parse(localStorage.getItem("categories") || "{}")
}

const setCategories = (categories: CategoryProducts) => {
  // This function should set the categories in local storage
  localStorage.setItem("categories", JSON.stringify(categories))
}

const addCategory = (categoryName: string) => {
  // This function should add a new category
  const categories = getCategories()
  if (!(categoryName in categories)) {
    categories[categoryName] = null // Initialize with no product
    setCategories(categories)
  }
}

const removeCategory = (categoryName: string) => {
  // This function should remove a category
  const categories = getCategories()
  if (categoryName in categories) {
    delete categories[categoryName] // Remove the category
    setCategories(categories)
  }
}

const assignProductToCategory = (categoryName: string, product: Product) => {
  // This function should assign a product to a category
  const categories = getCategories()
  if (categoryName in categories) {
    categories[categoryName] = { ...product, checked: false } // Add product with checked status
    setCategories(categories)
  }
}

const fetchCategories = getCategories

export type ProductsByStore = { store: string; products: Product[] }[]

const fetchProductsByStore = (): { store: string; products: Product[] }[] => {
  // This function should return all products from local storage
  const categories = getCategories()
  const productsByStore: { store: string; products: Product[] }[] = []
  for (const categoryName in categories) {
    const product = categories[categoryName]
    if (product) {
      const storeName = product.store.name
      const existingStore = productsByStore.find(s => s.store === storeName)
      if (existingStore) {
        existingStore.products.push(product)
      } else {
        productsByStore.push({ store: storeName, products: [product] })
      }
    }
  }
  return productsByStore
}

const markProductAsChecked = (productId: number, checked: boolean) => {
  // This function should mark a product as checked
  const categories = getCategories()
  for (const categoryName in categories) {
    const product = categories[categoryName]
    if (product && product.id === productId) {
      product.checked = checked
      setCategories(categories)
      return
    }
  }
}

const deleteProduct = (productId: number) => {
  // This function should also delete the category

  const categories = getCategories()
  for (const categoryName in categories) {
    const product = categories[categoryName]
    if (product && product.id === productId) {
      delete categories[categoryName] // Remove the category
      setCategories(categories)
      return
    }
  }
}

const clearCategoriesAndProducts = () => {
  // This function should clear all categories and products
  localStorage.removeItem("categories")
  initialiseLocalStorage()
}

export {
  setCategories,
  addCategory,
  removeCategory,
  assignProductToCategory,
  fetchCategories,
  fetchProductsByStore,
  markProductAsChecked,
  deleteProduct,
  clearCategoriesAndProducts,
}
