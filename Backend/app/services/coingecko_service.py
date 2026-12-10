import httpx
from typing import List, Dict, Optional
import logging

logger = logging.getLogger(__name__)


class CoinGeckoService:
    """CoinGecko API client for cryptocurrency fundamentals"""
    
    BASE_URL = "https://api.coingecko.com/api/v3"
    
    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key
        self.headers = {}
        if api_key:
            self.headers["x-cg-pro-api-key"] = api_key
            
    async def get_coins_list(self, limit: int = 100) -> List[Dict]:
        """Get list of top coins by market cap"""
        url = f"{self.BASE_URL}/coins/markets"
        params = {
            "vs_currency": "usd",
            "order": "market_cap_desc",
            "per_page": limit,
            "page": 1,
            "sparkline": True,
            "price_change_percentage": "24h,7d"
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.get(url, params=params, headers=self.headers)
            response.raise_for_status()
            return response.json()
            
    async def get_coin_details(self, coin_id: str) -> Dict:
        """Get detailed information about a specific coin"""
        url = f"{self.BASE_URL}/coins/{coin_id}"
        params = {
            "localization": False,
            "tickers": False,
            "market_data": True,
            "community_data": True,
            "developer_data": False
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.get(url, params=params, headers=self.headers)
            response.raise_for_status()
            return response.json()
            
    async def get_coin_market_chart(
        self, 
        coin_id: str, 
        days: int = 30,
        vs_currency: str = "usd"
    ) -> Dict:
        """Get historical market data for a coin"""
        url = f"{self.BASE_URL}/coins/{coin_id}/market_chart"
        params = {
            "vs_currency": vs_currency,
            "days": days,
            "interval": "daily" if days > 1 else "hourly"
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.get(url, params=params, headers=self.headers)
            response.raise_for_status()
            return response.json()
            
    async def search_coins(self, query: str) -> Dict:
        """Search for coins by name or symbol"""
        url = f"{self.BASE_URL}/search"
        params = {"query": query}
        
        async with httpx.AsyncClient() as client:
            response = await client.get(url, params=params, headers=self.headers)
            response.raise_for_status()
            return response.json()
            
    async def get_trending_coins(self) -> Dict:
        """Get trending coins"""
        url = f"{self.BASE_URL}/search/trending"
        
        async with httpx.AsyncClient() as client:
            response = await client.get(url, headers=self.headers)
            response.raise_for_status()
            return response.json()


# Global instance
coingecko_service = CoinGeckoService()
