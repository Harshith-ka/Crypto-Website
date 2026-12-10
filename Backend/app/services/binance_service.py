import asyncio
import json
import websockets
from typing import Dict, Set, Callable
import logging

logger = logging.getLogger(__name__)


class BinanceWebSocket:
    """Binance WebSocket client for real-time market data"""
    
    BASE_URL = "wss://stream.binance.com:9443/ws"
    
    def __init__(self):
        self.connections: Dict[str, websockets.WebSocketClientProtocol] = {}
        self.subscribers: Dict[str, Set[Callable]] = {}
        self.running = False
        
    async def connect_symbol(self, symbol: str):
        """Connect to a symbol's ticker stream"""
        stream_name = f"{symbol.lower()}@ticker"
        
        if stream_name in self.connections:
            return
            
        try:
            ws_url = f"{self.BASE_URL}/{stream_name}"
            websocket = await websockets.connect(ws_url)
            self.connections[stream_name] = websocket
            
            # Start listening
            asyncio.create_task(self._listen(stream_name, websocket))
            logger.info(f"Connected to {symbol} ticker stream")
            
        except Exception as e:
            logger.error(f"Failed to connect to {symbol}: {e}")
            
    async def _listen(self, stream_name: str, websocket):
        """Listen for messages from WebSocket"""
        try:
            async for message in websocket:
                data = json.loads(message)
                await self._notify_subscribers(stream_name, data)
        except websockets.exceptions.ConnectionClosed:
            logger.warning(f"Connection closed for {stream_name}")
            del self.connections[stream_name]
        except Exception as e:
            logger.error(f"Error in {stream_name} listener: {e}")
            
    async def _notify_subscribers(self, stream_name: str, data: dict):
        """Notify all subscribers of new data"""
        if stream_name in self.subscribers:
            for callback in self.subscribers[stream_name]:
                try:
                    await callback(data)
                except Exception as e:
                    logger.error(f"Error in subscriber callback: {e}")
                    
    def subscribe(self, symbol: str, callback: Callable):
        """Subscribe to symbol updates"""
        stream_name = f"{symbol.lower()}@ticker"
        
        if stream_name not in self.subscribers:
            self.subscribers[stream_name] = set()
            
        self.subscribers[stream_name].add(callback)
        
    def unsubscribe(self, symbol: str, callback: Callable):
        """Unsubscribe from symbol updates"""
        stream_name = f"{symbol.lower()}@ticker"
        
        if stream_name in self.subscribers:
            self.subscribers[stream_name].discard(callback)
            
    async def disconnect_symbol(self, symbol: str):
        """Disconnect from a symbol's stream"""
        stream_name = f"{symbol.lower()}@ticker"
        
        if stream_name in self.connections:
            await self.connections[stream_name].close()
            del self.connections[stream_name]
            
    async def disconnect_all(self):
        """Disconnect all streams"""
        for websocket in self.connections.values():
            await websocket.close()
        self.connections.clear()
        self.subscribers.clear()


# Global instance
binance_ws = BinanceWebSocket()


async def get_klines(symbol: str, interval: str = "1m", limit: int = 100):
    """Fetch historical kline/candlestick data from Binance"""
    import httpx
    
    url = "https://api.binance.com/api/v3/klines"
    params = {
        "symbol": symbol,
        "interval": interval,
        "limit": limit
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.get(url, params=params)
        response.raise_for_status()
        return response.json()


async def get_24h_ticker(symbol: str = None):
    """Get 24h ticker data for symbol(s)"""
    import httpx
    
    url = "https://api.binance.com/api/v3/ticker/24hr"
    params = {}
    
    if symbol:
        params["symbol"] = symbol
        
    async with httpx.AsyncClient() as client:
        response = await client.get(url, params=params)
        response.raise_for_status()
        return response.json()
