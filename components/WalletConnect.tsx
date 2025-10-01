
'use client'

import { useState } from 'react'
import { PrivateKey, Signature } from '@bsv/sdk'

interface WalletConnectProps {
  onAuthSuccess: (user: any) => void
}

export default function WalletConnect({ onAuthSuccess }: WalletConnectProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const connectWallet = async () => {
    setLoading(true)
    setError('')

    try {
      // Generate a random challenge
      const challenge = Array.from(crypto.getRandomValues(new Uint8Array(32)))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('')

      // Request wallet connection (simplified for prototype)
      const privateKey = PrivateKey.fromRandom()
      const signature = privateKey.sign(Buffer.from(challenge))
      
      // Send to backend for verification
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          challenge,
          signature: signature.toDER(),
          address: privateKey.toAddress().toString(),
        }),
      })

      const data = await response.json()
      
      if (response.ok) {
        onAuthSuccess({
          address: data.address,
          token: data.token,
        })
      } else {
        setError(data.error || 'Authentication failed')
      }
    } catch (err) {
      setError('Failed to connect wallet')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        onClick={connectWallet}
        disabled={loading}
        className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
      >
        {loading ? 'Connecting...' : 'Connect BSV Wallet'}
      </button>
      
      {error && (
        <p className="mt-4 text-red-300 text-sm">{error}</p>
      )}
    </div>
  )
}
