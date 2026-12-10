
import requests
import pandas as pd
import json
import io

def get_nifty_500():
    print("Fetching Nifty 500...")
    # Direct CSV link from a reliable GitHub source (NSE stock list)
    url = "https://raw.githubusercontent.com/kprohith/nse-stock-analysis/master/ind_nifty500list.csv"
    try:
        response = requests.get(url)
        if response.status_code == 200:
            df = pd.read_csv(io.StringIO(response.text))
            stocks = []
            for _, row in df.iterrows():
                stocks.append({
                    "symbol": row['Symbol'],
                    "name": row['Company Name'],
                    "exchange": "NSE"
                })
            return stocks
    except Exception as e:
        print(f"Error fetching Nifty 500: {e}")
        return []

def get_sp_500():
    print("Fetching S&P 500...")
    url = "https://raw.githubusercontent.com/datasets/s-and-p-500-companies/master/data/constituents.csv"
    try:
        response = requests.get(url)
        if response.status_code == 200:
            df = pd.read_csv(io.StringIO(response.text))
            stocks = []
            for _, row in df.iterrows():
                stocks.append({
                    "symbol": row['Symbol'],
                    "name": row['Security'],
                    "exchange": "NYSE" # Simplified, some are NASDAQ
                })
            return stocks
    except Exception as e:
        print(f"Error fetching S&P 500: {e}")
        return []

def generate_file():
    indian_stocks = get_nifty_500()
    us_stocks = get_sp_500()
    
    # Fallback/Additions if lists are empty or to ensure key stocks exist
    if not indian_stocks:
        print("Warning: Nifty 500 fetch failed. Using basic list.")
        indian_stocks = [{'symbol': 'RELIANCE', 'name': 'Reliance Industries', 'exchange': 'NSE'}] # ... (would add more)
        
    if not us_stocks:
        print("Warning: S&P 500 fetch failed. Using basic list.")
        us_stocks = [{'symbol': 'AAPL', 'name': 'Apple Inc.', 'exchange': 'NASDAQ'}]

    # Clean data (remove duplicates, sort)
    indian_stocks.sort(key=lambda x: x['symbol'])
    us_stocks.sort(key=lambda x: x['symbol'])

    content = f"""
# Auto-generated Stock Data
# Total NSE Stocks: {len(indian_stocks)}
# Total US Stocks: {len(us_stocks)}

INDIAN_STOCKS = {json.dumps(indian_stocks, indent=4)}

US_STOCKS = {json.dumps(us_stocks, indent=4)}

ETFS = [
    {{'symbol': 'SPY', 'name': 'SPDR S&P 500 ETF Trust', 'exchange': 'NYSE'}},
    {{'symbol': 'IVV', 'name': 'iShares Core S&P 500 ETF', 'exchange': 'NYSE'}},
    {{'symbol': 'VOO', 'name': 'Vanguard S&P 500 ETF', 'exchange': 'NYSE'}},
    {{'symbol': 'VTI', 'name': 'Vanguard Total Stock Market ETF', 'exchange': 'NYSE'}},
    {{'symbol': 'QQQ', 'name': 'Invesco QQQ Trust', 'exchange': 'NASDAQ'}},
    {{'symbol': 'NIFTYBEES', 'name': 'Nippon India ETF Nifty BeES', 'exchange': 'NSE'}},
    {{'symbol': 'BANKBEES', 'name': 'Nippon India ETF Bank BeES', 'exchange': 'NSE'}},
    {{'symbol': 'GOLDBEES', 'name': 'Nippon India ETF Gold BeES', 'exchange': 'NSE'}},
]
"""
    
    with open('backend/app/data/stock_data.py', 'w', encoding='utf-8') as f:
        f.write(content)
    
    print(f"Successfully generated stock_data.py with {len(indian_stocks)} Indian and {len(us_stocks)} US stocks.")

if __name__ == "__main__":
    generate_file()
