# CryptoLab Frontend

React Native mobile app for CryptoLab trading simulator.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Run on platform:
```bash
npm run android  # For Android
npm run ios      # For iOS
npm run web      # For Web
```

## Configuration

Update the API URL in `src/services/api.ts` to point to your backend:
```typescript
const API_URL = 'http://YOUR_BACKEND_URL:8000/api';
```

For local development:
- Android emulator: `http://10.0.2.2:8000/api`
- iOS simulator: `http://localhost:8000/api`
- Physical device: `http://YOUR_LOCAL_IP:8000/api`

## Features Implemented

- ✅ Authentication (Login/Register)
- ✅ Wallet Management
- ✅ Paper Trading (Add virtual money)
- ✅ Wallet Reset
- ✅ Premium Dark Theme
- ✅ Redux State Management
- ✅ Token Refresh

## Coming Soon

- Real-time market data
- Trading interface
- Algo trading lab
- Backtesting
- Portfolio analytics
- Competition mode
