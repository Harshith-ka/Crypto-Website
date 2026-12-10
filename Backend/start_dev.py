"""
Simple backend startup script that bypasses .env loading issues
"""
import os

# Set environment variables directly
os.environ['DATABASE_URL'] = 'sqlite:///./stocklab.db'
os.environ['REDIS_URL'] = 'redis://localhost:6379'
os.environ['SECRET_KEY'] = 'dev-secret-key-change-in-production'
os.environ['ALGORITHM'] = 'HS256'
os.environ['ACCESS_TOKEN_EXPIRE_MINUTES'] = '30'
os.environ['COINGECKO_API_KEY'] = ''

# Now import the app
from app.main import app
import uvicorn

if __name__ == "__main__":
    print("🚀 Starting StockLab Backend Server...")
    print("📊 Database: SQLite (stocklab.db)")
    print("🌐 Server: http://0.0.0.0:8000")
    print("📖 API Docs: http://localhost:8000/docs")
    # When using reload=True, we must pass the app as an import string
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
