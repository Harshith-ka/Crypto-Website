from app.services.yahoo_finance_service import yahoo_finance
import asyncio

async def test_yahoo():
    print("Testing Yahoo Finance Service...")
    
    # Test Indian Stock
    print("\n1. Testing Indian Stock (RELIANCE.NS)...")
    data = yahoo_finance.get_stock_data('RELIANCE', 'NSE')
    print(f"Result: {data}")
    
    # Test US Stock
    print("\n2. Testing US Stock (AAPL)...")
    data = yahoo_finance.get_stock_data('AAPL')
    print(f"Result: {data}")
    
    # Test ETF
    print("\n3. Testing ETF (SPY)...")
    data = yahoo_finance.get_stock_data('SPY')
    print(f"Result: {data}")

if __name__ == "__main__":
    asyncio.run(test_yahoo())
