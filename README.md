
# BSV Wallet Authentication Prototype

A Next.js application demonstrating BSV wallet authentication using signature verification.

## Features
- BSV wallet connection simulation
- Signature challenge/response authentication
- JWT token issuance
- Testnet-ready implementation

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## API Endpoints

### POST /api/auth/login
Authenticates a user via BSV wallet signature verification.

**Request Body:**
```json
{
  "challenge": "random_challenge_string",
  "signature": "hex_encoded_signature",
  "address": "bsv_address"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt_token",
  "address": "bsv_address"
}
```

## Testing

The prototype includes a simulated wallet connection for testing purposes. In production, this would integrate with actual BSV wallet providers.

## Screen Recording

To capture the authentication flow:
1. Start the development server
2. Open browser dev tools
3. Navigate to the application
4. Click "Connect BSV Wallet"
5. Observe successful authentication
6. Check console for auth logs
