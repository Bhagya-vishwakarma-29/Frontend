import React, { useState } from 'react'
import Receipt from './Receipt'

const Cart = ({totalAmount, totalItems,products,onRemoveItem,onUpdateQuantity, userId }) => {
    const [isExpanded, setIsExpanded] = useState(false)
    const [isProcessing, setIsProcessing] = useState(false)
    const [showReceipt, setShowReceipt] = useState(false)
    const [receiptData, setReceiptData] = useState(null)
 
    if (!products ||products.length === 0  ) {
        return null
    }

    const handleCheckout = async () => {
        if (!userId || isProcessing) return

        try {
            setIsProcessing(true)
            await new Promise(resolve => setTimeout(resolve, 2000))
            const response = await fetch(`${import.meta.env.VITE_API_URL}/checkout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ userId }),
            })

            if (!response.ok) {
                throw new Error('Checkout failed')
            }

            const data = await response.json()
            setReceiptData(data)
            setShowReceipt(true)
        } catch (err) {
            console.error('Error during checkout:', err)
            alert('Checkout failed. Please try again.')
        } finally {
            setIsProcessing(false)
        }
    }

    if (showReceipt && receiptData) {
        return <Receipt data={receiptData} onClose={() =>{ setShowReceipt(false);
            products.map((item) => onRemoveItem(item.id));
         }} />
    }

    return (
        <div className="fixed bottom-0 left-0 right-0 z-40 transition-all duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                <div className="bg-gradient-to-br from-emerald-950/95 to-teal-950/95 backdrop-blur-md border border-emerald-500/20 rounded-t-2xl shadow-2xl shadow-emerald-900/50">
                    <div 
                        className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 sm:p-6 gap-4 cursor-pointer hover:bg-emerald-500/10 transition-colors rounded-t-2xl"
                        onClick={() => setIsExpanded(!isExpanded)}
                    >
                        <div className="flex items-center gap-3">
                            <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                                Shopping Cart
                            </h2>
                            <button className="p-1 hover:bg-emerald-500/20 rounded-lg transition-colors">
                                <svg 
                                    className={`w-5 h-5 text-emerald-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
                                    fill="none" 
                                    stroke="currentColor" 
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                        </div>
                        <div className="flex items-center gap-4 text-sm sm:text-base">
                            <span className="text-gray-300">
                                Items: <span className="text-white font-semibold">{totalItems}</span>
                            </span>
                            <span className="text-gray-300">
                                Total: <span className="text-emerald-400 font-bold text-lg sm:text-xl">${totalAmount?.toFixed(2)}</span>
                            </span>
                        </div>
                    </div>

                    <div 
                        className={`overflow-hidden transition-all duration-300 ${
                            isExpanded ? 'max-h-[70vh] opacity-100' : 'max-h-0 opacity-0'
                        }`}
                    >
                        <div className="border-t border-emerald-500/20 p-4 sm:p-6 max-h-[50vh] overflow-y-auto"
                            style={{ scrollbarWidth: 'thin', scrollbarColor: '#10b981 #064e3b' }}
                        >

                            <div className="space-y-4">
                                {products&& products.map((item,ind) => (
                                    <div
                                        key={item.productId+" " +ind}
                                        className="bg-emerald-950/50 border border-emerald-500/20 rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center hover:border-emerald-400/50 transition-all"
                                    >
                            <div className="w-full sm:w-20 h-20 flex-shrink-0 bg-teal-950/50 rounded-lg flex items-center justify-center p-2">
                                <img
                                    src={item.image}
                                    alt={item.title}
                                    className="max-w-full max-h-full object-contain"
                                />
                            </div>

                            <div className="flex-1 min-w-0">
                                <h3 className="text-base sm:text-lg font-semibold mb-1 line-clamp-1">
                                    {item.title}
                                </h3>
                                <p className="text-xs sm:text-sm text-gray-400 capitalize">
                                    {item.category}
                                </p>
                            </div>

                            <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto justify-between sm:justify-end">
                                <div className="flex items-center gap-2 bg-teal-950/50 rounded-lg border border-emerald-500/20">
                                    <button
                                        onClick={() => onUpdateQuantity(item.id, item.quantity ?item.quantity - 1 : 1)}
                                        className="px-3 py-1.5 hover:bg-emerald-500/20 transition-colors rounded-l-lg text-lg font-semibold text-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:text-gray-500"
                                        disabled={item.quantity <= 1}
                                    >
                                        -
                                    </button>
                                    <span className="px-3 py-1.5 min-w-[2.5rem] text-center font-semibold text-emerald-300">
                                        {item.quantity || 1} 
                                    </span>
                                    <button
                                        onClick={() => onUpdateQuantity(item.id,item.quantity ? item.quantity + 1 :2)}
                                        className="px-3 py-1.5 hover:bg-emerald-500/20 transition-colors rounded-r-lg text-lg font-semibold text-emerald-400"
                                    >
                                        +
                                    </button>
                                </div>

                                <div className="text-right">
                                    <p className="text-lg sm:text-xl font-bold text-emerald-400">
                                        ${item.quantity?(item.price * item.quantity).toFixed(2) : item.price}
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        ${item.price} each
                                    </p>
                                </div>

                                <button
                                    onClick={() => onRemoveItem(item.id)}
                                    className="p-2 hover:bg-red-500/20 rounded-lg transition-colors group"
                                    title="Remove item"
                                >
                                    <svg
                                        className="w-5 h-5 text-gray-400 group-hover:text-red-500 transition-colors"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                                    </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6 pt-6 border-t border-emerald-500/20 flex flex-col sm:flex-row justify-between items-center gap-4">
                                <div className="text-center sm:text-left">
                                    <p className="text-sm text-gray-300">Total Items</p>
                                    <p className="text-2xl font-bold text-emerald-400">{totalItems}</p>
                                </div>
                                <div className="text-center sm:text-right">
                                    <p className="text-sm text-gray-300">Grand Total</p>
                                    <p className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                                        ${totalAmount?.toFixed(2)}
                                    </p>
                                </div>
                                <button 
                                    onClick={handleCheckout}
                                    disabled={isProcessing}
                                    className="w-full sm:w-auto bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-emerald-500/40 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100"
                                >
                                    {isProcessing ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                            </svg>
                                            Processing Payment...
                                        </span>
                                    ) : (
                                        'Checkout'
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Cart     