import React, { useState, useEffect, useCallback } from 'react'

const BecomeUser = ({ onUserCreated }) => {
  const [username, setUsername] = useState('')
  const [isChecking, setIsChecking] = useState(false)
  const [isAvailable, setIsAvailable] = useState(null)
  const [error, setError] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [existingUserId, setExistingUserId] = useState(null)

  useEffect(() => {
    if (!username || username.length < 3) {
      setIsAvailable(null)
      setError('')
      return
    }

    setIsChecking(true)
    const debounceTimer = setTimeout(() => {
      checkUsername(username)
    }, 500)

    return () => clearTimeout(debounceTimer)
  }, [username])

  const checkUsername = async (name) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/user?username=${encodeURIComponent(name)}`)
      if (!response.ok) {
        throw new Error('Failed to check username')
      }
      const data = await response.json()
      setIsAvailable(!data.exists)
      if (data.exists && data.id) {
        setExistingUserId(data.id)
        setError('')
      } else {
        setExistingUserId(null)
        setError('')
      }
    } catch (err) {
      setError('Error checking username')
      setIsAvailable(null)
      setExistingUserId(null)
    } finally {
      setIsChecking(false)
    }
  }

  const handleCreateUser = async () => {
    if (!username || username.length < 3) {
      setError('Username must be at least 3 characters')
      return
    }

    if (!isAvailable) {
      setError('Please choose an available username')
      return
    }

    try {
      setIsCreating(true)
      const response = await fetch(`${import.meta.env.VITE_API_URL}/user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username }),
      })

      if (!response.ok) {
        throw new Error('Failed to create user')
      }

      const data = await response.json()
      
      localStorage.setItem('userId', data.user.id)
      localStorage.setItem('username', data.user.username)
      
      if (onUserCreated) {
        onUserCreated(data.user)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setIsCreating(false)
    }
  }

  const handleLoginExisting = () => {
    

    localStorage.setItem('userId', existingUserId)
    localStorage.setItem('username', username)
    
    if (onUserCreated) {
      onUserCreated({ id: existingUserId, username })
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && isAvailable && !isCreating) {
      handleCreateUser()
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-white/10 rounded-2xl shadow-2xl max-w-md w-full p-6 sm:p-8 animate-fade-in">
        <div className="text-center mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-500 to-indigo-600 bg-clip-text text-transparent mb-2">
            Welcome to Nexora Store
          </h2>
          <p className="text-sm sm:text-base text-gray-400">
            Choose your username to get started
          </p>
        </div>

        <div className="space-y-4">
          <div className="relative">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter username"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              disabled={isCreating}
              autoFocus
            />
            
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {isChecking && (
                <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              )}
              {!isChecking && isAvailable === true && (
                <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              )}
              {!isChecking && isAvailable === false && (
                <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </div>
          </div>

          {username.length > 0 && username.length < 3 && (
            <p className="text-xs sm:text-sm text-yellow-500">
              Username must be at least 3 characters
            </p>
          )}
          {error && (
            <p className="text-xs sm:text-sm text-red-500">
              {error}
            </p>
          )}
          {isAvailable && !error && (
            <p className="text-xs sm:text-sm text-green-500">
              Username is available!
            </p>
          )}

          <button
            onClick={ isAvailable?handleCreateUser:handleLoginExisting}
            disabled={ isCreating || isChecking}
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 rounded-lg font-semibold transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-500/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {isCreating ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Creating...
              </span>
            ) : isAvailable ?(
              'Continue'
            ):(`Continue in as ${username}`) }
          </button>
        </div>

        <p className="text-xs text-gray-500 text-center mt-6">
          Press Enter to continue
        </p>
      </div>
    </div>
  )
}

export default BecomeUser
