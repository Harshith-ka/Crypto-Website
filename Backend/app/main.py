from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine, Base

# Import routers
from app.routers import auth, wallet, market, websocket, trading, strategy, analytics, competition, alerts, admin, assets, sponsors

app = FastAPI(
    title="StockLab API",
    description="Stock & ETF Trading Simulator with Crypto Support",
    version="2.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create database tables
Base.metadata.create_all(bind=engine)


@app.get("/")
async def root():
    return {
        "message": "StockLab API - Stock & ETF Trading Simulator",
        "version": "2.0.0",
        "primary_assets": ["indian_stocks", "us_stocks", "etfs"],
        "additional_features": ["crypto"],
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}


# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(wallet.router, prefix="/api/wallet", tags=["Wallet"])
app.include_router(market.router, prefix="/api/market", tags=["Market"])
app.include_router(assets.router, prefix="/api/assets", tags=["Assets"])
app.include_router(websocket.router, prefix="/api", tags=["WebSocket"])
app.include_router(trading.router, prefix="/api/trading", tags=["Trading"])
app.include_router(strategy.router, prefix="/api/strategies", tags=["Strategies"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics"])
app.include_router(competition.router, prefix="/api/competitions", tags=["Competitions"])
app.include_router(sponsors.router, prefix="/api", tags=["Sponsors & Campus"])
app.include_router(alerts.router, prefix="/api/alerts", tags=["Alerts"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
