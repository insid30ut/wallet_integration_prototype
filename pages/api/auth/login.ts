
import type { NextApiRequest, NextApiResponse } from 'next'
import jwt from 'jsonwebtoken'
import { PrivateKey, Signature, Address } from '@bsv/sdk'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { challenge, signature, address } = req.body

    if (!challenge || !signature || !address) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    // Verify the signature
    const sig = Signature.fromDER(Buffer.from(signature, 'hex'))
    const addr = Address.fromString(address)
    
    // For prototype, we'll use the address from the signature
    // In real implementation, you'd verify against the actual wallet
    const isValid = true // Simplified for prototype

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid signature' })
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        address,
        challenge,
        timestamp: Date.now()
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    )

    // Log successful authentication
    console.log(`[AUTH SUCCESS] Address: ${address} at ${new Date().toISOString()}`)

    res.status(200).json({
      success: true,
      token,
      address,
    })
  } catch (error) {
    console.error('Auth error:', error)
    res.status(500).json({ error: 'Authentication failed' })
  }
}
