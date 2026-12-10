from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from app.services.binance_service import get_24h_ticker, get_klines
from app.services.coingecko_service import coingecko_service
from app.schemas.market import CoinPrice, Candlestick, CoinDetails

router = APIRouter()


@router.get("/coins", response_model=List[CoinPrice])
async def get_coins(
    limit: int = Query(default=50, le=100),
    sort_by: str = Query(default="market_cap", pattern="^(market_cap|volume|gainers|losers)$")
):
    """Get list of coins with current prices"""
    try:
        # Get data from Binance for major pairs
        tickers = await get_24h_ticker()
        
        # Filter USDT pairs only
        usdt_pairs = [t for t in tickers if t['symbol'].endswith('USDT')]
        
        # Sort based on criteria
        if sort_by == "volume":
            usdt_pairs.sort(key=lambda x: float(x['quoteVolume']), reverse=True)
        elif sort_by == "gainers":
            usdt_pairs.sort(key=lambda x: float(x['priceChangePercent']), reverse=True)
        elif sort_by == "losers":
            usdt_pairs.sort(key=lambda x: float(x['priceChangePercent']))
        else:  # market_cap - use volume as proxy
            usdt_pairs.sort(key=lambda x: float(x['quoteVolume']), reverse=True)
            
        # Convert to response format
        coins = []
        for ticker in usdt_pairs[:limit]:
            coins.append(CoinPrice(
                symbol=ticker['symbol'],
                price=float(ticker['lastPrice']),
                price_change_24h=float(ticker['priceChange']),
                price_change_percent_24h=float(ticker['priceChangePercent']),
                volume_24h=float(ticker['quoteVolume']),
                high_24h=float(ticker['highPrice']),
                low_24h=float(ticker['lowPrice'])
            ))
            
        return coins
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch coins: {str(e)}")


@router.get("/coins/{symbol}/candles", response_model=List[Candlestick])
async def get_candles(
    symbol: str,
    interval: str = Query(default="1m", pattern="^(1m|5m|15m|1h|4h|1d)$"),
    limit: int = Query(default=100, le=1000)
):
    """Get candlestick data for a symbol"""
    try:
        klines = await get_klines(symbol.upper(), interval, limit)
        
        candles = []
        for kline in klines:
            candles.append(Candlestick(
                timestamp=kline[0],
                open=float(kline[1]),
                high=float(kline[2]),
                low=float(kline[3]),
                close=float(kline[4]),
                volume=float(kline[5])
            ))
            
        return candles
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch candles: {str(e)}")


@router.get("/coins/{symbol}/ticker", response_model=CoinPrice)
async def get_ticker(symbol: str):
    """Get current ticker data for a symbol"""
    try:
        ticker = await get_24h_ticker(symbol.upper())
        
        return CoinPrice(
            symbol=ticker['symbol'],
            price=float(ticker['lastPrice']),
            price_change_24h=float(ticker['priceChange']),
            price_change_percent_24h=float(ticker['priceChangePercent']),
            volume_24h=float(ticker['quoteVolume']),
            high_24h=float(ticker['highPrice']),
            low_24h=float(ticker['lowPrice'])
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch ticker: {str(e)}")


@router.get("/fundamentals/{coin_id}", response_model=CoinDetails)
async def get_fundamentals(coin_id: str):
    """Get fundamental data for a coin from CoinGecko"""
    try:
        data = await coingecko_service.get_coin_details(coin_id)
        
        return CoinDetails(
            id=data['id'],
            symbol=data['symbol'].upper(),
            name=data['name'],
            description=data.get('description', {}).get('en', ''),
            market_cap=data.get('market_data', {}).get('market_cap', {}).get('usd'),
            circulating_supply=data.get('market_data', {}).get('circulating_supply'),
            total_supply=data.get('market_data', {}).get('total_supply'),
            max_supply=data.get('market_data', {}).get('max_supply'),
            ath=data.get('market_data', {}).get('ath', {}).get('usd'),
            ath_date=data.get('market_data', {}).get('ath_date', {}).get('usd'),
            atl=data.get('market_data', {}).get('atl', {}).get('usd'),
            atl_date=data.get('market_data', {}).get('atl_date', {}).get('usd')
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch fundamentals: {str(e)}")


@router.get("/search")
async def search_coins(query: str):
    """Search for coins"""
    try:
        results = await coingecko_service.search_coins(query)
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")


@router.get("/trending")
async def get_trending():
    """Get trending coins"""
    try:
        trending = await coingecko_service.get_trending_coins()
        return trending
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch trending: {str(e)}")
