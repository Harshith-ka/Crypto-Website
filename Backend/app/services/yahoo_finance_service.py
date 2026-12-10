import yfinance as yf
from typing import List, Dict, Optional
from datetime import datetime, time
import pytz


class YahooFinanceService:
    """Service for fetching stock/ETF data from Yahoo Finance (FREE)"""
    
    # Indian stock symbols need .NS (NSE) or .BO (BSE) suffix
    INDIAN_EXCHANGES = {
        'NSE': '.NS',
        'NSI': '.NS',
        'BSE': '.BO'
    }
    
    # Market hours
    INDIAN_MARKET_HOURS = {
        'open': time(9, 15),  # 9:15 AM IST
        'close': time(15, 30)  # 3:30 PM IST
    }
    
    US_MARKET_HOURS = {
        'open': time(9, 30),  # 9:30 AM EST
        'close': time(16, 0)  # 4:00 PM EST
    }
    
    @staticmethod
    def get_stock_data(symbol: str, exchange: str = None) -> Optional[Dict]:
        """
        Fetch stock data from Yahoo Finance
        
        Args:
            symbol: Stock symbol (e.g., 'RELIANCE', 'AAPL')
            exchange: For Indian stocks - 'NSE' or 'BSE'
        
        Returns:
            Dict with stock data or None if not found
        """
        try:
            # Add exchange suffix for Indian stocks
            yahoo_symbol = symbol
            if exchange in YahooFinanceService.INDIAN_EXCHANGES:
                yahoo_symbol = f"{symbol}{YahooFinanceService.INDIAN_EXCHANGES[exchange]}"
            
            # Fetch data
            ticker = yf.Ticker(yahoo_symbol)
            info = ticker.info
            
            # Get current price and stats
            current_price = info.get('currentPrice') or info.get('regularMarketPrice')
            
            if not current_price:
                return None
            
            return {
                'symbol': symbol,
                'name': info.get('longName', symbol),
                'current_price': current_price,
                'price_change_24h': info.get('regularMarketChangePercent', 0),
                'volume_24h': info.get('volume', 0),
                'market_cap': info.get('marketCap', 0),
                'currency': info.get('currency', 'USD'),
                'exchange': info.get('exchange', exchange),
                'last_updated': datetime.utcnow()
            }
            
        except Exception as e:
            print(f"Error fetching data for {symbol}: {e}")
            return None
    
    @staticmethod
    def get_batch_quotes(stocks: List[Dict]) -> List[Dict]:
        """
        Fetch data for multiple stocks efficiently using fast_info
        """
        try:
            # Prepare symbols map
            tickers_map = {} # yahoo_symbol -> stock_dict
            yahoo_symbols = []
            
            for stock in stocks:
                sym = stock['symbol']
                exchange = stock.get('exchange')
                if exchange in YahooFinanceService.INDIAN_EXCHANGES:
                    sym += YahooFinanceService.INDIAN_EXCHANGES[exchange]
                yahoo_symbols.append(sym)
                tickers_map[sym] = stock
            
            # Fetch all tickers
            tickers = yf.Tickers(' '.join(yahoo_symbols))
            results = []
            
            for y_sym in yahoo_symbols:
                try:
                    # Accessing specific ticker
                    ticker = tickers.tickers[y_sym]
                    # fast_info is much faster than .info
                    info = ticker.fast_info
                    
                    last_price = info.last_price
                    prev_close = info.previous_close
                    
                    if last_price and prev_close:
                        change_pct = ((last_price - prev_close) / prev_close) * 100
                        stock = tickers_map[y_sym]
                        
                        results.append({
                            'symbol': stock['symbol'],
                            'name': stock['name'],
                            'current_price': last_price,
                            'price_change_24h': change_pct,
                            'volume_24h': info.last_volume,
                            'exchange': stock.get('exchange'),
                            'currency': info.currency,
                            'market_cap': info.market_cap
                        })
                except Exception as e:
                    # print(f"Error fetching {y_sym}: {e}")
                    continue
                    
            return results
            
        except Exception as e:
            print(f"Batch fetch error: {e}")
            return []

    @staticmethod
    def get_historical_data(symbol: str, period: str = "1mo", interval: str = "1d", exchange: str = None) -> List[Dict]:
        """
        Fetch historical price data
        
        Args:
            symbol: Stock symbol
            period: "1d", "5d", "1mo", "3mo", "6mo", "1y", "5y"
            interval: "1m", "5m", "15m", "1h", "1d"
            exchange: For Indian stocks
        
        Returns:
            List of candlestick data
        """
        try:
            yahoo_symbol = symbol
            if exchange in YahooFinanceService.INDIAN_EXCHANGES:
                yahoo_symbol = f"{symbol}{YahooFinanceService.INDIAN_EXCHANGES[exchange]}"
            
            ticker = yf.Ticker(yahoo_symbol)
            hist = ticker.history(period=period, interval=interval)
            
            candles = []
            for index, row in hist.iterrows():
                candles.append({
                    'timestamp': index.isoformat(),
                    'open': row['Open'],
                    'high': row['High'],
                    'low': row['Low'],
                    'close': row['Close'],
                    'volume': row['Volume']
                })
            
            return candles
            
        except Exception as e:
            print(f"Error fetching historical data for {symbol}: {e}")
            return []
    
    @staticmethod
    def search_stocks(query: str, limit: int = 10) -> List[Dict]:
        """
        Search for stocks by name or symbol
        Note: Yahoo Finance doesn't have a direct search API, 
        so we'll use a predefined list of popular stocks
        """
        # Popular Indian stocks
        indian_stocks = [
            {'symbol': 'HDFCBANK', 'name': 'HDFC Bank', 'exchange': 'NSE'},
            {'symbol': 'ICICIBANK', 'name': 'ICICI Bank', 'exchange': 'NSE'},
            {'symbol': 'SBIN', 'name': 'State Bank of India', 'exchange': 'NSE'},
            {'symbol': 'KOTAKBANK', 'name': 'Kotak Mahindra Bank', 'exchange': 'NSE'},
            {'symbol': 'AXISBANK', 'name': 'Axis Bank', 'exchange': 'NSE'},
            {'symbol': 'BAJFINANCE', 'name': 'Bajaj Finance', 'exchange': 'NSE'},
            {'symbol': 'TCS', 'name': 'Tata Consultancy Services', 'exchange': 'NSE'},
            {'symbol': 'INFY', 'name': 'Infosys', 'exchange': 'NSE'},
            {'symbol': 'HCLTECH', 'name': 'HCL Technologies', 'exchange': 'NSE'},
            {'symbol': 'WIPRO', 'name': 'Wipro', 'exchange': 'NSE'},
            {'symbol': 'TECHM', 'name': 'Tech Mahindra', 'exchange': 'NSE'},
            {'symbol': 'RELIANCE', 'name': 'Reliance Industries', 'exchange': 'NSE'},
            {'symbol': 'ONGC', 'name': 'ONGC', 'exchange': 'NSE'},
            {'symbol': 'NTPC', 'name': 'NTPC', 'exchange': 'NSE'},
            {'symbol': 'POWERGRID', 'name': 'Power Grid Corp', 'exchange': 'NSE'},
            {'symbol': 'TATAMOTORS', 'name': 'Tata Motors', 'exchange': 'NSE'},
            {'symbol': 'M&M', 'name': 'Mahindra & Mahindra', 'exchange': 'NSE'},
            {'symbol': 'MARUTI', 'name': 'Maruti Suzuki', 'exchange': 'NSE'},
            {'symbol': 'HINDUNILVR', 'name': 'Hindustan Unilever', 'exchange': 'NSE'},
            {'symbol': 'ITC', 'name': 'ITC Limited', 'exchange': 'NSE'},
            {'symbol': 'ASIANPAINT', 'name': 'Asian Paints', 'exchange': 'NSE'},
            {'symbol': 'TITAN', 'name': 'Titan Company', 'exchange': 'NSE'},
            {'symbol': 'BHARTIARTL', 'name': 'Bharti Airtel', 'exchange': 'NSE'},
            {'symbol': 'TATASTEEL', 'name': 'Tata Steel', 'exchange': 'NSE'},
            {'symbol': 'HINDALCO', 'name': 'Hindalco Industries', 'exchange': 'NSE'},
            {'symbol': 'SUNPHARMA', 'name': 'Sun Pharma', 'exchange': 'NSE'},
            {'symbol': 'CIPLA', 'name': 'Cipla', 'exchange': 'NSE'},
            {'symbol': 'LT', 'name': 'Larsen & Toubro', 'exchange': 'NSE'},
            {'symbol': 'ADANIENT', 'name': 'Adani Enterprises', 'exchange': 'NSE'},
            {'symbol': 'ADANIPORTS', 'name': 'Adani Ports', 'exchange': 'NSE'},
        ]
        
        # Popular US stocks
        us_stocks = [
             {'symbol': 'AAPL', 'name': 'Apple Inc.', 'exchange': 'NASDAQ'},
             {'symbol': 'MSFT', 'name': 'Microsoft Corporation', 'exchange': 'NASDAQ'},
             {'symbol': 'GOOGL', 'name': 'Alphabet Inc.', 'exchange': 'NASDAQ'},
             {'symbol': 'AMZN', 'name': 'Amazon.com Inc.', 'exchange': 'NASDAQ'},
             {'symbol': 'NVDA', 'name': 'NVIDIA Corporation', 'exchange': 'NASDAQ'},
             {'symbol': 'META', 'name': 'Meta Platforms Inc.', 'exchange': 'NASDAQ'},
             {'symbol': 'TSLA', 'name': 'Tesla Inc.', 'exchange': 'NASDAQ'},
             {'symbol': 'JPM', 'name': 'JPMorgan Chase & Co.', 'exchange': 'NYSE'},
             {'symbol': 'V', 'name': 'Visa Inc.', 'exchange': 'NYSE'},
             {'symbol': 'MA', 'name': 'Mastercard Inc.', 'exchange': 'NYSE'},
             {'symbol': 'BAC', 'name': 'Bank of America', 'exchange': 'NYSE'},
             {'symbol': 'WMT', 'name': 'Walmart Inc.', 'exchange': 'NYSE'},
             {'symbol': 'COST', 'name': 'Costco Wholesale', 'exchange': 'NASDAQ'},
             {'symbol': 'PG', 'name': 'Procter & Gamble', 'exchange': 'NYSE'},
             {'symbol': 'KO', 'name': 'Coca-Cola Company', 'exchange': 'NYSE'},
             {'symbol': 'PEP', 'name': 'PepsiCo Inc.', 'exchange': 'NASDAQ'},
             {'symbol': 'JNJ', 'name': 'Johnson & Johnson', 'exchange': 'NYSE'},
             {'symbol': 'UNH', 'name': 'UnitedHealth Group', 'exchange': 'NYSE'},
             {'symbol': 'LLY', 'name': 'Eli Lilly and Company', 'exchange': 'NYSE'},
             {'symbol': 'NFLX', 'name': 'Netflix Inc.', 'exchange': 'NASDAQ'},
             {'symbol': 'DIS', 'name': 'Walt Disney Company', 'exchange': 'NYSE'},
             {'symbol': 'AMD', 'name': 'Advanced Micro Devices', 'exchange': 'NASDAQ'},
             {'symbol': 'INTC', 'name': 'Intel Corporation', 'exchange': 'NASDAQ'},
             {'symbol': 'CRM', 'name': 'Salesforce Inc.', 'exchange': 'NYSE'},
             {'symbol': 'ADBE', 'name': 'Adobe Inc.', 'exchange': 'NASDAQ'},
        ]
        
        # Popular ETFs
        etfs = [
            {'symbol': 'SPY', 'name': 'SPDR S&P 500 ETF', 'exchange': 'NYSE'},
            {'symbol': 'QQQ', 'name': 'Invesco QQQ Trust', 'exchange': 'NASDAQ'},
            {'symbol': 'VOO', 'name': 'Vanguard S&P 500 ETF', 'exchange': 'NYSE'},
            {'symbol': 'VTI', 'name': 'Vanguard Total Stock Market ETF', 'exchange': 'NYSE'},
            {'symbol': 'NIFTYBEES', 'name': 'Nippon India ETF Nifty BeES', 'exchange': 'NSE'},
        ]
        
        all_assets = indian_stocks + us_stocks + etfs
        
        # Filter by query
        query_lower = query.lower()
        results = [
            asset for asset in all_assets
            if query_lower in asset['symbol'].lower() or query_lower in asset['name'].lower()
        ]
        
        return results[:limit]
    
    @staticmethod
    def is_market_open(asset_type: str, exchange: str = None) -> bool:
        """Check if market is currently open"""
        now = datetime.now(pytz.UTC)
        
        if asset_type == 'indian_stock':
            ist = pytz.timezone('Asia/Kolkata')
            current_time = now.astimezone(ist).time()
            return (YahooFinanceService.INDIAN_MARKET_HOURS['open'] <= current_time <= 
                    YahooFinanceService.INDIAN_MARKET_HOURS['close'])
        
        elif asset_type in ['us_stock', 'etf']:
            est = pytz.timezone('America/New_York')
            current_time = now.astimezone(est).time()
            return (YahooFinanceService.US_MARKET_HOURS['open'] <= current_time <= 
                    YahooFinanceService.US_MARKET_HOURS['close'])
        
        # Crypto markets are always open
        return True


# Global instance
yahoo_finance = YahooFinanceService()
