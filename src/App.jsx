import React, { useState, useEffect, use } from 'react'
import Cart from './components/Cart'
import BecomeUser from './components/BecomeUser'

const App = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [user, setUser] = useState(null)
  const [productsInCart, setProductsInCart] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  useEffect(() => {
    const userId = localStorage.getItem('userId')
    const username = localStorage.getItem('username')
    if (userId && username) {
      setUser({ id: userId, username })
      fetchCart(userId);
    }
    fetchProducts();
  }, []);
  useEffect(() => { 
    if (user && user.id) {
      fetchCart(user.id);
    }
  }, [user]);


  const fetchCart = async (userId) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/cart?userId=${userId}`)
      if (!response.ok) {
        throw new Error('Failed to fetch cart')
      }
      const data = await response.json()
      console.log('Fetched cart data:', data)
      const products = data?.cart.products || [];
      setProductsInCart([...products]);
      setCartTotal(data?.totalAmount || 0);
      setTotalItems(data?.totalItems || 0);

    } catch (err) {
      console.error('Error fetching cart:', err)
    }
  }

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${import.meta.env.VITE_API_URL}/products`)
      if (!response.ok) {
        throw new Error('Failed to fetch products')
      }
      const data = await response.json()
      setProducts(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const addToCart = async (product) => {
    if (!user) return
    if (productsInCart.find((item) => item.id === product.id)) {
      handleUpdateQuantity(product.id, productsInCart.find((item) => item.id === product.id).quantity ? productsInCart.find((item) => item.id === product.id).quantity + 1 : 2)
      return
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/cart`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          products: [...productsInCart, product]
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to add to cart')
      }
      setProductsInCart((prevProducts) => [...prevProducts, product]);
      setCartTotal((prev) => prev + product.price);
      setTotalItems((prev) => prev + 1);
    } catch (err) {
      console.error('Error adding to cart:', err)
      alert('Failed to add item to cart')
    }
  }

  const handleUpdateQuantity = async (productId, newQuantity) => {
    if (!user) return

    try {
      console.log(productsInCart)
      const updatedProducts = productsInCart.map((item) =>{
        if(item.id === productId && !item.quantity){
          item.quantity=1;
        }
        if(item.id === productId &&(item.quantity-newQuantity )<0){
          setCartTotal((prev) => prev + item.price);
          setTotalItems((prev) => prev + 1);
        }
        else if(item.id === productId &&(item.quantity-newQuantity )>0){
          setCartTotal((prev) => prev - item.price);
          setTotalItems((prev) => prev - 1);
        }
        return item.id === productId ? { ...item, quantity: newQuantity } : item
      }
      )

      const response = await fetch(`${import.meta.env.VITE_API_URL}/cart`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          products: updatedProducts
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update cart')
      }

      setProductsInCart(updatedProducts)
      
    } catch (err) {
      console.error('Error updating cart:', err)
      alert('Failed to update item quantity')
    }
  }

  const removeFromCart = async (productId) => {
    if (!user) return

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/cart/${productId}?userId=${user.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to remove from cart')
      }

      await fetchCart(user.id)
    } catch (err) {
      console.error('Error removing from cart:', err)
      alert('Failed to remove item from cart')
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-4 sm:py-6 md:py-8">
        <div className="text-center py-12 text-xl sm:text-2xl">Loading products...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-4 sm:py-6 md:py-8">
        <div className="text-center py-12 text-xl sm:text-2xl text-red-500">Error: {error}</div>
      </div>
    )
  }

  const handleUserCreated = (newUser) => {
    setUser(newUser)
    if (newUser.id) {
      fetchCart(newUser.id)
    }
  }

  return (
    <div className="">
      {!user && <BecomeUser onUserCreated={handleUserCreated} />}

      {user && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-4 sm:py-6 md:py-8">
          <header className="text-center mb-8 sm:mb-10 md:mb-12">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2 bg-gradient-to-r from-blue-500 to-indigo-600 bg-clip-text text-transparent">
              Store
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-gray-400">
              Welcome, {user.username}! Discover amazing products
            </p>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 md:gap-8 mt-6 md:mt-8">
            {products && products.map((product) => (
              <div
                key={product.id}
                className="bg-white/5 rounded-xl overflow-hidden transition-all duration-300 border border-white/10 flex flex-col hover:-translate-y-1 hover:shadow-2xl hover:border-blue-500"
              >
                <div className="w-full h-48 sm:h-56 md:h-64 flex items-center justify-center bg-white/5 p-3 sm:p-4">
                  <img
                    src={product.image}
                    alt={product.title}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
                <div className="p-4 sm:p-5 md:p-6 flex-1 flex flex-col">
                  <h3 className="text-base sm:text-lg font-semibold mb-2 leading-tight line-clamp-2 min-h-[3rem] sm:min-h-[3.5rem]">
                    {product.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-blue-500 capitalize mb-2 sm:mb-3">
                    {product.category}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-400 leading-relaxed mb-3 sm:mb-4 line-clamp-3 flex-1">
                    {product.description}
                  </p>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0 mt-auto">
                    <span className="text-xl sm:text-2xl font-bold text-blue-500">
                      ${product.price}
                    </span>
                    <button
                      className="w-full sm:w-auto bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/40"
                      onClick={() => addToCart(product)}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div >
          <Cart
            totalAmount={cartTotal}
            totalItems={totalItems}
            products={productsInCart}
            onRemoveItem={removeFromCart}
            onUpdateQuantity={handleUpdateQuantity}
            userId={user.id}
          />
        </div>
      )}
    </div>
  )
}

export default App