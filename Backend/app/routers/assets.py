from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.services.yahoo_finance_service import yahoo_finance
from app.models.asset import Asset, AssetType
from app.utils.dependencies import get_current_user

from app.data.stock_data import INDIAN_STOCKS, US_STOCKS, ETFS

router = APIRouter()


@router.get("/search")
async def search_assets(
    query: str,
    asset_type: str = None,  # crypto, indian_stock, us_stock, etf
    limit: int = 20,
    db: Session = Depends(get_db)
):
    """Search for tradeable assets"""
    
    if asset_type and asset_type != "crypto":
        # Search in our static lists first (faster)
        all_static = INDIAN_STOCKS + US_STOCKS + ETFS
        query_lower = query.lower()
        static_results = [
            s for s in all_static 
            if query_lower in s['symbol'].lower() or query_lower in s['name'].lower()
        ]
        
        if static_results:
            # Fetch live prices for top results
            return yahoo_finance.get_batch_quotes(static_results[:limit])
            
        # Fallback to Yahoo Finance search if not found locally
        results = yahoo_finance.search_stocks(query, limit)
        return results
    
    # For crypto, search from database or Binance
    assets = db.query(Asset).filter(
        Asset.symbol.ilike(f"%{query}%") | Asset.name.ilike(f"%{query}%")
    ).limit(limit).all()
    
    return assets


@router.get("/indian-stocks")
async def get_indian_stocks(skip: int = 0, limit: int = 20):
    """Get popular Indian stocks (Paginated)"""
    # Slice the static list
    stocks_to_fetch = INDIAN_STOCKS[skip : skip + limit]
    
    # Fetch live data efficiently
    results = yahoo_finance.get_batch_quotes(stocks_to_fetch)
    return results


@router.get("/us-stocks")
async def get_us_stocks(skip: int = 0, limit: int = 20):
    """Get popular US stocks (Paginated)"""
    stocks_to_fetch = US_STOCKS[skip : skip + limit]
    
    results = yahoo_finance.get_batch_quotes(stocks_to_fetch)
    return results



@router.get("/top-gainers")
async def get_top_gainers(limit: int = 10):
    """Get top gaining stocks"""
    # Use a larger subset for better accuracy (first 100 of each)
    subset = INDIAN_STOCKS[:100] + US_STOCKS[:100] 
    data = yahoo_finance.get_batch_quotes(subset)
    
    # Sort by percentage change descending
    sorted_data = sorted(data, key=lambda x: x.get('price_change_24h', 0), reverse=True)
    return sorted_data[:limit]


@router.get("/top-losers")
async def get_top_losers(limit: int = 10):
    """Get top losing stocks"""
    subset = INDIAN_STOCKS[:100] + US_STOCKS[:100]
    data = yahoo_finance.get_batch_quotes(subset)
    
    # Sort by percentage change ascending
    sorted_data = sorted(data, key=lambda x: x.get('price_change_24h', 0))
    return sorted_data[:limit]


@router.get("/most-active")
async def get_most_active(limit: int = 10):
    """Get stocks with highest volume"""
    subset = INDIAN_STOCKS[:100] + US_STOCKS[:100]
    data = yahoo_finance.get_batch_quotes(subset)
    
    # Sort by volume descending
    sorted_data = sorted(data, key=lambda x: x.get('volume_24h', 0), reverse=True)
    return sorted_data[:limit]


@router.get("/etfs")
async def get_etfs(skip: int = 0, limit: int = 20):
    """Get popular ETFs (Paginated)"""
    etfs_to_fetch = ETFS[skip : skip + limit]
    
    results = yahoo_finance.get_batch_quotes(etfs_to_fetch)
    return results



@router.get("/market-status")
async def get_market_status():
    """Check if markets are open"""
    return {
        'indian_market_open': yahoo_finance.is_market_open('indian_stock'),
        'us_market_open': yahoo_finance.is_market_open('us_stock'),
        'crypto_market_open': True  # Always open
    }


@router.get("/{symbol}")
async def get_asset_data(
    symbol: str,
    exchange: str = None,  # NSE, BSE for Indian stocks
    db: Session = Depends(get_db)
):
    """Get current asset data"""
    
    # Check if it's a stock
    if exchange in ['NSE', 'BSE']:
        data = yahoo_finance.get_stock_data(symbol, exchange)
        if not data:
            raise HTTPException(status_code=404, detail="Asset not found")
        return data
    
    # Check database for crypto
    asset = db.query(Asset).filter(Asset.symbol == symbol).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    
    return {
        'symbol': asset.symbol,
        'name': asset.name,
        'current_price': asset.current_price,
        'price_change_24h': asset.price_change_24h,
        'volume_24h': asset.volume_24h,
        'market_cap': asset.market_cap,
        'currency': asset.currency
    }


@router.get("/{symbol}/history")
async def get_asset_history(
    symbol: str,
    period: str = "1mo",  # 1d, 5d, 1mo, 3mo, 6mo, 1y
    interval: str = "1d",  # 1m, 5m, 15m, 1h, 1d
    exchange: str = None
):
    """Get historical price data"""
    
    if exchange in ['NSE', 'BSE', 'NYSE', 'NASDAQ', 'NSI']:
        # Get stock data from Yahoo Finance
        data = yahoo_finance.get_historical_data(symbol, period, interval, exchange)
        return data
    
    # For crypto, use Binance
    from app.services.binance_service import get_klines
    data = await get_klines(symbol, interval, limit=100)
    return data
