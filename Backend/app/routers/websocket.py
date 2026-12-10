from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import Dict, Set
import json
import asyncio
from app.services.binance_service import binance_ws

router = APIRouter()


class ConnectionManager:
    """Manage WebSocket connections"""
    
    def __init__(self):
        self.active_connections: Set[WebSocket] = set()
        self.symbol_subscribers: Dict[str, Set[WebSocket]] = {}
        
    async def connect(self, websocket: WebSocket):
        """Accept new WebSocket connection"""
        await websocket.accept()
        self.active_connections.add(websocket)
        
    def disconnect(self, websocket: WebSocket):
        """Remove WebSocket connection"""
        self.active_connections.discard(websocket)
        
        # Remove from all symbol subscriptions
        for subscribers in self.symbol_subscribers.values():
            subscribers.discard(websocket)
            
    async def subscribe_symbol(self, websocket: WebSocket, symbol: str):
        """Subscribe connection to a symbol"""
        if symbol not in self.symbol_subscribers:
            self.symbol_subscribers[symbol] = set()
            
            # Connect to Binance WebSocket for this symbol
            await binance_ws.connect_symbol(symbol)
            
            # Subscribe to updates
            async def on_update(data):
                await self.broadcast_to_symbol(symbol, data)
                
            binance_ws.subscribe(symbol, on_update)
            
        self.symbol_subscribers[symbol].add(websocket)
        
    async def unsubscribe_symbol(self, websocket: WebSocket, symbol: str):
        """Unsubscribe connection from a symbol"""
        if symbol in self.symbol_subscribers:
            self.symbol_subscribers[symbol].discard(websocket)
            
            # If no more subscribers, disconnect from Binance
            if not self.symbol_subscribers[symbol]:
                await binance_ws.disconnect_symbol(symbol)
                del self.symbol_subscribers[symbol]
                
    async def broadcast_to_symbol(self, symbol: str, message: dict):
        """Broadcast message to all subscribers of a symbol"""
        if symbol in self.symbol_subscribers:
            disconnected = set()
            
            for connection in self.symbol_subscribers[symbol]:
                try:
                    await connection.send_json(message)
                except Exception:
                    disconnected.add(connection)
                    
            # Clean up disconnected clients
            for connection in disconnected:
                self.disconnect(connection)


manager = ConnectionManager()


@router.websocket("/ws/market")
async def market_websocket(websocket: WebSocket):
    """WebSocket endpoint for real-time market data"""
    await manager.connect(websocket)
    
    try:
        while True:
            # Receive messages from client
            data = await websocket.receive_json()
            
            action = data.get('action')
            symbol = data.get('symbol')
            
            if action == 'subscribe' and symbol:
                await manager.subscribe_symbol(websocket, symbol)
                await websocket.send_json({
                    'type': 'subscribed',
                    'symbol': symbol
                })
                
            elif action == 'unsubscribe' and symbol:
                await manager.unsubscribe_symbol(websocket, symbol)
                await websocket.send_json({
                    'type': 'unsubscribed',
                    'symbol': symbol
                })
                
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        print(f"WebSocket error: {e}")
        manager.disconnect(websocket)
