"""
Pre-built trading strategy templates for the Algo Trading Lab
"""

# Moving Average Crossover Strategy
MA_CROSSOVER = """
# Moving Average Crossover Strategy
# Buy when fast MA crosses above slow MA, sell when it crosses below

def initialize(context):
    context.fast_period = 10
    context.slow_period = 30
    context.position_size = 0.1  # 10% of balance per trade

def handle_data(context, data):
    # Get historical prices
    prices = data.history('close', context.slow_period + 1)
    
    # Calculate moving averages
    fast_ma = prices[-context.fast_period:].mean()
    slow_ma = prices[-context.slow_period:].mean()
    prev_fast_ma = prices[-(context.fast_period+1):-1].mean()
    prev_slow_ma = prices[-(context.slow_period+1):-1].mean()
    
    current_price = data.current('close')
    
    # Check for crossover
    if prev_fast_ma <= prev_slow_ma and fast_ma > slow_ma:
        # Golden cross - buy signal
        if not context.has_position():
            context.order_market('buy', context.position_size)
            
    elif prev_fast_ma >= prev_slow_ma and fast_ma < slow_ma:
        # Death cross - sell signal
        if context.has_position():
            context.close_position()
"""

# RSI Strategy
RSI_STRATEGY = """
# RSI Oversold/Overbought Strategy
# Buy when RSI < 30 (oversold), sell when RSI > 70 (overbought)

def initialize(context):
    context.rsi_period = 14
    context.oversold = 30
    context.overbought = 70
    context.position_size = 0.15

def calculate_rsi(prices, period):
    deltas = [prices[i] - prices[i-1] for i in range(1, len(prices))]
    gains = [d if d > 0 else 0 for d in deltas]
    losses = [-d if d < 0 else 0 for d in deltas]
    
    avg_gain = sum(gains[-period:]) / period
    avg_loss = sum(losses[-period:]) / period
    
    if avg_loss == 0:
        return 100
    
    rs = avg_gain / avg_loss
    rsi = 100 - (100 / (1 + rs))
    return rsi

def handle_data(context, data):
    prices = data.history('close', context.rsi_period + 10)
    rsi = calculate_rsi(prices, context.rsi_period)
    
    # Buy on oversold
    if rsi < context.oversold and not context.has_position():
        context.order_market('buy', context.position_size)
    
    # Sell on overbought
    elif rsi > context.overbought and context.has_position():
        context.close_position()
"""

# Breakout Strategy
BREAKOUT_STRATEGY = """
# Breakout Strategy
# Buy when price breaks above resistance, sell when it breaks below support

def initialize(context):
    context.lookback_period = 20
    context.position_size = 0.12
    context.stop_loss_pct = 0.02  # 2% stop loss

def handle_data(context, data):
    prices = data.history('close', context.lookback_period + 1)
    highs = data.history('high', context.lookback_period + 1)
    lows = data.history('low', context.lookback_period + 1)
    
    current_price = data.current('close')
    
    # Calculate support and resistance
    resistance = max(highs[:-1])
    support = min(lows[:-1])
    
    # Breakout above resistance
    if current_price > resistance and not context.has_position():
        stop_loss = current_price * (1 - context.stop_loss_pct)
        context.order_market('buy', context.position_size, stop_loss=stop_loss)
    
    # Breakdown below support
    elif current_price < support and context.has_position():
        context.close_position()
"""

# Bollinger Bands Strategy
BOLLINGER_BANDS = """
# Bollinger Bands Mean Reversion Strategy
# Buy when price touches lower band, sell when it touches upper band

def initialize(context):
    context.period = 20
    context.std_dev = 2
    context.position_size = 0.1

def handle_data(context, data):
    prices = data.history('close', context.period + 1)
    
    # Calculate Bollinger Bands
    sma = sum(prices[-context.period:]) / context.period
    variance = sum([(p - sma) ** 2 for p in prices[-context.period:]]) / context.period
    std_dev = variance ** 0.5
    
    upper_band = sma + (context.std_dev * std_dev)
    lower_band = sma - (context.std_dev * std_dev)
    
    current_price = data.current('close')
    
    # Buy at lower band
    if current_price <= lower_band and not context.has_position():
        context.order_market('buy', context.position_size)
    
    # Sell at upper band
    elif current_price >= upper_band and context.has_position():
        context.close_position()
"""

# MACD Strategy
MACD_STRATEGY = """
# MACD Strategy
# Buy on bullish MACD crossover, sell on bearish crossover

def initialize(context):
    context.fast_period = 12
    context.slow_period = 26
    context.signal_period = 9
    context.position_size = 0.15

def calculate_ema(prices, period):
    multiplier = 2 / (period + 1)
    ema = prices[0]
    for price in prices[1:]:
        ema = (price - ema) * multiplier + ema
    return ema

def handle_data(context, data):
    prices = data.history('close', context.slow_period + context.signal_period + 10)
    
    # Calculate MACD
    fast_ema = calculate_ema(prices, context.fast_period)
    slow_ema = calculate_ema(prices, context.slow_period)
    macd_line = fast_ema - slow_ema
    
    # Calculate signal line (EMA of MACD)
    macd_history = []
    for i in range(len(prices) - context.slow_period):
        subset = prices[i:i+context.slow_period]
        f_ema = calculate_ema(subset, context.fast_period)
        s_ema = calculate_ema(subset, context.slow_period)
        macd_history.append(f_ema - s_ema)
    
    signal_line = calculate_ema(macd_history, context.signal_period)
    prev_signal = calculate_ema(macd_history[:-1], context.signal_period)
    
    # Check for crossover
    if macd_line > signal_line and macd_history[-2] <= prev_signal:
        # Bullish crossover
        if not context.has_position():
            context.order_market('buy', context.position_size)
    
    elif macd_line < signal_line and macd_history[-2] >= prev_signal:
        # Bearish crossover
        if context.has_position():
            context.close_position()
"""

# Strategy templates dictionary
STRATEGY_TEMPLATES = {
    "ma_crossover": {
        "name": "Moving Average Crossover",
        "description": "Buy when fast MA crosses above slow MA, sell when it crosses below",
        "difficulty": "Beginner",
        "code": MA_CROSSOVER
    },
    "rsi": {
        "name": "RSI Oversold/Overbought",
        "description": "Buy when RSI < 30, sell when RSI > 70",
        "difficulty": "Beginner",
        "code": RSI_STRATEGY
    },
    "breakout": {
        "name": "Breakout Strategy",
        "description": "Trade breakouts above resistance or below support",
        "difficulty": "Intermediate",
        "code": BREAKOUT_STRATEGY
    },
    "bollinger": {
        "name": "Bollinger Bands Mean Reversion",
        "description": "Buy at lower band, sell at upper band",
        "difficulty": "Intermediate",
        "code": BOLLINGER_BANDS
    },
    "macd": {
        "name": "MACD Crossover",
        "description": "Trade MACD signal line crossovers",
        "difficulty": "Advanced",
        "code": MACD_STRATEGY
    }
}
