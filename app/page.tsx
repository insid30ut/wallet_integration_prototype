
'use client'

import { useState } from 'react'
import WalletConnect from '../components/WalletConnect'

export default function Home() {
  const [user, setUser] = useState<any>(null)

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 max-w-md w-full text-center">
        <h1 className="text-4xl font-bold text-white mb-6">BSV Wallet Auth</h1>
        <p className="text-white/80 mb-8">Connect your BSV wallet to authenticate</p>
        
        <WalletConnect onAuthSuccess={setUser} />
        
        {user && (
          <div className="mt-6 p-4 bg-green-500/20 rounded-lg">
            <h3 className="text-white font-semibold mb-2">Authenticated!</h3>
            <p className="text-white/80 text-sm break-all">{user.address}</p>
          </div>
        )}
      </div>
    </main>
  )
}
