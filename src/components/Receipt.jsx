import React from 'react'

const Receipt = ({ data, onClose }) => {
    return (
        <div className="">
            {data && <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-emerald-500/30 rounded-2xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto"
                    style={{ scrollbarWidth: 'thin', scrollbarColor: '#10b981 #1f2937' }}
                >
                    <div className="text-center mb-6">
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/20 mb-4 animate-bounce">
                            <svg className="w-10 h-10 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent mb-2">
                            Payment Successful!
                        </h2>
                        <p className="text-gray-400">Thank you for your purchase</p>
                    </div>

                    <div className="bg-white/5 rounded-xl p-6 mb-6">
                        <div className="flex justify-between items-center mb-4 pb-4 border-b border-white/10">
                            <div>
                                <p className="text-sm text-gray-400">Order Date</p>
                                <p className="text-white font-semibold">{data.timestamp}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-400">Order ID</p>
                                <p className="text-white font-semibold">#{data.id}</p>
                            </div>
                        </div>

                        <h3 className="text-lg font-semibold text-emerald-400 mb-4">Order Items</h3>
                        <div className="space-y-3 mb-6">
                            {data.itemsWithPrices && data.itemsWithPrices.map((item, index) => (
                                <div key={index} className="flex justify-between items-center py-3 border-b border-white/5">
                                    <div className="flex-1">
                                        <p className="text-white font-medium line-clamp-1">{item.title}</p>
                                        <p className="text-sm text-gray-400">Qty: {item.quantity} × ${item.price}</p>
                                    </div>
                                    <p className="text-emerald-400 font-bold">${(item.price * item.quantity).toFixed(2)}</p>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-2 pt-4 border-t border-white/10">
                            <div className="flex justify-between text-gray-400">
                                <span>Total Items</span>
                                <span className="font-semibold text-white">{data.totalItems}</span>
                            </div>
                            <div className="flex justify-between text-xl font-bold">
                                <span className="text-emerald-400">Total Amount</span>
                                <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                                    ${data.totalAmount?.toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-3 rounded-lg font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-emerald-500/40"
                        >
                            Continue Shopping
                        </button>
                        <button
                            onClick={() => window.print()}
                            className="flex-1 bg-white/10 border border-white/20 text-white py-3 rounded-lg font-semibold transition-all duration-300 hover:bg-white/20"
                        >
                            Print Receipt
                        </button>
                    </div>
                </div>
            </div>}
        </div>
    )
}

export default Receipt