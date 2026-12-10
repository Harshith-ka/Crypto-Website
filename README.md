# 🚀 StockLab - Stock & ETF Trading Simulator

> **A comprehensive stock and ETF trading simulator with virtual money, competitions, and algo trading. Crypto support included as an additional feature.**

[![Platform](https://img.shields.io/badge/Platform-React%20Native-blue)](https://reactnative.dev/)
[![Backend](https://img.shields.io/badge/Backend-FastAPI-green)](https://fastapi.tiangolo.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

## 🎯 Overview

**StockLab** is a feature-rich trading simulator designed for learning and practicing stock & ETF trading strategies without financial risk. Built with React Native (Expo) and FastAPI, it provides real-time market data, paper trading, algorithmic strategies, and competitive tournaments.

### Primary Features
- 📈 **Indian Stocks** (NSE/BSE) - RELIANCE, TCS, INFY, HDFC, and more
- 🇺🇸 **US Stocks** (NYSE/NASDAQ) - AAPL, GOOGL, MSFT, TSLA, and more
- 📊 **ETFs** - SPY, QQQ, VOO, NIFTYBEES, and more
- 💰 **Paper Trading** - ₹1 lakh initial + up to ₹10 lakhs virtual money
- 🏆 **Sponsored Competitions** - Brand partnerships with prize pools
- 🎓 **Campus Programs** - University ambassador system

### Additional Features
- ₿ **Crypto Trading** - Bitcoin, Ethereum, and major cryptocurrencies
- 🤖 **Algo Trading Lab** - Pre-built and custom strategies
- 📉 **Backtesting Engine** - Test strategies on historical data
- 🎮 **Gamification** - Levels, badges, achievements, leaderboards

---

## ✨ Features

### 🔐 Authentication & User Management
- Secure JWT-based authentication
- User registration and login
- Password hashing with bcrypt
- Automatic token refresh

### 💰 Virtual Wallet with Paper Trading
- Initial balance: $10,000 (configurable)
- **Paper Trading:** Add unlimited virtual money anytime
- Wallet reset with option to retain paper money
- Real-time PnL tracking (realized & unrealized)
- Margin management for leveraged trading

### 📊 Real-Time Market Data
- **Live Price Streaming:** Binance WebSocket integration
- **Fundamental Data:** CoinGecko API integration
- Multi-timeframe candlestick charts (1m, 5m, 15m, 1h, 4h, 1d)
- Market overview with sorting (volume, gainers, losers)
- Real-time price updates via WebSocket

### 📈 Advanced Trading Engine
- **Order Types:** Market, Limit
- **Leverage:** 1x to 100x
- **Risk Management:** Stop-loss & take-profit orders
- Position management (open, close, modify)
- Liquidation simulation
- Complete trade history

### 🤖 Algo Trading Lab (Unique Feature)
- **5 Pre-built Strategy Templates:**
  - Moving Average Crossover
  - RSI Oversold/Overbought
  - Breakout Strategy
  - Bollinger Bands Mean Reversion
  - MACD Crossover
- **Custom Strategy Editor** with syntax highlighting
- **RestrictedPython Sandbox** for safe code execution
- Strategy validation and testing
- Parameter customization

### 📉 Backtesting Engine
- Test strategies on historical data
- Comprehensive performance metrics:
  - Win rate
  - Total return
  - Max drawdown
  - Sharpe Ratio
  - Sortino Ratio
  - Profit factor
- Visual equity curve
- Trade-by-trade analysis

### 📊 Portfolio Analytics
- Real-time portfolio summary
- Performance metrics dashboard
- Equity curve visualization
- Symbol-level statistics
- Risk-adjusted returns (Sharpe/Sortino)
- Drawdown analysis

### 🏆 Competition Mode
- Weekly/monthly trading challenges
- Global leaderboards (all-time, weekly, monthly)
- Prize pools
- Performance rankings
- Gold/Silver/Bronze medals for top traders
- Competition history tracking

### 🔔 Alert System
- **Price Alerts:** Above/below target price
- **Indicator Alerts:** RSI, volume spikes
- **Recurring Alerts:** Continuous monitoring
- Real-time notifications
- Alert history and management
- Notification badges

---

## 🛠️ Tech Stack

### Backend
- **Framework:** FastAPI
- **Database:** PostgreSQL
- **Cache:** Redis
- **ORM:** SQLAlchemy
- **Authentication:** JWT
- **WebSocket:** FastAPI WebSocket
- **APIs:** Binance WebSocket, CoinGecko

### Frontend
- **Framework:** React Native (Expo)
- **State Management:** Redux Toolkit
- **Language:** TypeScript
- **UI:** Custom components with LinearGradient
- **Navigation:** React Navigation

---

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 16+
- PostgreSQL 13+
- Redis 6+

### Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Start server
uvicorn app.main:app --reload
```

### Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

---

## 📖 Documentation

- **[Deployment Guide](docs/deployment_guide.md)** - Production deployment instructions
- **[API Reference](docs/api_reference.md)** - Complete API documentation
- **[Walkthrough](docs/walkthrough.md)** - Feature overview and architecture

---

## 🎯 Project Structure

```
crypto-app/
├── backend/
│   ├── app/
│   │   ├── models/          # Database models
│   │   ├── routers/         # API endpoints
│   │   ├── services/        # Business logic
│   │   ├── schemas/         # Pydantic schemas
│   │   └── utils/           # Utilities
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── screens/         # UI screens
│   │   ├── services/        # API services
│   │   ├── store/           # Redux store
│   │   └── utils/           # Utilities
│   └── package.json
└── README.md
```

---

## 🔒 Security Features

- ✅ JWT authentication
- ✅ Password hashing (bcrypt)
- ✅ CORS configuration
- ✅ SQL injection protection (ORM)
- ✅ Code execution sandbox (RestrictedPython)
- ✅ Input validation (Pydantic)

---

## 🎨 Design Philosophy

- **Premium Dark Theme** with vibrant gradients
- **Modern UI/UX** with smooth animations
- **Responsive Design** for all screen sizes
- **Intuitive Navigation** with bottom tabs
- **Real-time Updates** via WebSocket

---

## 📈 Progress: ~80% Complete

**✅ Completed:**
- Authentication & user management
- Wallet with paper trading
- Real-time market data
- Trading engine
- Algo Trading Lab
- Backtesting engine
- Portfolio analytics
- Competition mode
- Alert system

**📋 Remaining:**
- Admin panel

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 📄 License

This project is licensed under the MIT License.

---

## 📧 Contact

For questions or support:
- Email: support@cryptolab.com
- GitHub: [repository-url]

---

## 🙏 Acknowledgments

- **Binance** for WebSocket API
- **CoinGecko** for market data
- **FastAPI** for the amazing framework
- **React Native** for cross-platform development

---

**Built with ❤️ by the CryptoLab Team**
