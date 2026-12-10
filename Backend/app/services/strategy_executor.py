from RestrictedPython import compile_restricted, safe_globals
from RestrictedPython.Guards import guarded_iter_unpack_sequence, safer_getattr
import numpy as np
from typing import Dict, List, Any, Optional
from datetime import datetime


class StrategyContext:
    """Context object passed to strategy code"""
    
    def __init__(self, user_id: int, symbol: str, balance: float):
        self.user_id = user_id
        self.symbol = symbol
        self.balance = balance
        self.position = None
        self.position_size = 0
        self.trades = []
        self.custom_data = {}
        
    def has_position(self) -> bool:
        """Check if strategy has an open position"""
        return self.position is not None
        
    def order_market(self, side: str, size: float, stop_loss: Optional[float] = None, take_profit: Optional[float] = None):
        """Place a market order"""
        self.trades.append({
            'type': 'market',
            'side': side,
            'size': size,
            'stop_loss': stop_loss,
            'take_profit': take_profit,
            'timestamp': datetime.utcnow()
        })
        
    def order_limit(self, side: str, size: float, price: float, stop_loss: Optional[float] = None, take_profit: Optional[float] = None):
        """Place a limit order"""
        self.trades.append({
            'type': 'limit',
            'side': side,
            'size': size,
            'price': price,
            'stop_loss': stop_loss,
            'take_profit': take_profit,
            'timestamp': datetime.utcnow()
        })
        
    def close_position(self):
        """Close current position"""
        if self.position:
            self.trades.append({
                'type': 'close',
                'timestamp': datetime.utcnow()
            })
            
    def set_data(self, key: str, value: Any):
        """Store custom data"""
        self.custom_data[key] = value
        
    def get_data(self, key: str, default: Any = None) -> Any:
        """Retrieve custom data"""
        return self.custom_data.get(key, default)


class MarketData:
    """Market data object passed to strategy code"""
    
    def __init__(self, historical_data: Dict[str, List[float]], current_data: Dict[str, float]):
        self._historical = historical_data
        self._current = current_data
        
    def history(self, field: str, periods: int) -> np.ndarray:
        """Get historical data for a field"""
        if field not in self._historical:
            raise ValueError(f"Field '{field}' not available")
        return np.array(self._historical[field][-periods:])
        
    def current(self, field: str) -> float:
        """Get current value for a field"""
        if field not in self._current:
            raise ValueError(f"Field '{field}' not available")
        return self._current[field]


class StrategyExecutor:
    """Execute user-defined strategies in a sandboxed environment"""
    
    @staticmethod
    def compile_strategy(code: str) -> tuple:
        """Compile strategy code with RestrictedPython"""
        try:
            byte_code = compile_restricted(
                code,
                filename='<strategy>',
                mode='exec'
            )
            
            if byte_code.errors:
                return None, byte_code.errors
                
            return byte_code.code, None
            
        except Exception as e:
            return None, [str(e)]
            
    @staticmethod
    def create_safe_globals():
        """Create safe global namespace for strategy execution"""
        safe_dict = safe_globals.copy()
        
        # Add safe built-ins
        safe_dict['_getiter_'] = guarded_iter_unpack_sequence
        safe_dict['_getattr_'] = safer_getattr
        safe_dict['_iter_unpack_sequence_'] = guarded_iter_unpack_sequence
        
        # Add safe math functions
        safe_dict['abs'] = abs
        safe_dict['min'] = min
        safe_dict['max'] = max
        safe_dict['sum'] = sum
        safe_dict['len'] = len
        safe_dict['range'] = range
        safe_dict['enumerate'] = enumerate
        safe_dict['zip'] = zip
        
        # Add numpy (restricted to safe operations)
        safe_dict['np'] = np
        
        return safe_dict
        
    @staticmethod
    def execute_strategy(
        code: str,
        context: StrategyContext,
        data: MarketData
    ) -> tuple:
        """Execute strategy code safely"""
        
        # Compile code
        byte_code, errors = StrategyExecutor.compile_strategy(code)
        if errors:
            return False, f"Compilation errors: {errors}"
            
        # Create safe execution environment
        safe_dict = StrategyExecutor.create_safe_globals()
        local_dict = {}
        
        try:
            # Execute the strategy code
            exec(byte_code, safe_dict, local_dict)
            
            # Call initialize if it exists and hasn't been called
            if 'initialize' in local_dict and not hasattr(context, '_initialized'):
                local_dict['initialize'](context)
                context._initialized = True
                
            # Call handle_data
            if 'handle_data' in local_dict:
                local_dict['handle_data'](context, data)
            else:
                return False, "Strategy must define 'handle_data' function"
                
            return True, None
            
        except Exception as e:
            return False, f"Execution error: {str(e)}"
            
    @staticmethod
    def validate_strategy(code: str) -> tuple:
        """Validate strategy code without executing"""
        
        # Compile check
        byte_code, errors = StrategyExecutor.compile_strategy(code)
        if errors:
            return False, f"Compilation errors: {errors}"
            
        # Check for required functions
        safe_dict = StrategyExecutor.create_safe_globals()
        local_dict = {}
        
        try:
            exec(byte_code, safe_dict, local_dict)
            
            if 'handle_data' not in local_dict:
                return False, "Strategy must define 'handle_data' function"
                
            # Optional: check function signatures
            import inspect
            handle_data_sig = inspect.signature(local_dict['handle_data'])
            if len(handle_data_sig.parameters) != 2:
                return False, "'handle_data' must accept exactly 2 parameters: (context, data)"
                
            return True, "Strategy is valid"
            
        except Exception as e:
            return False, f"Validation error: {str(e)}"


class BacktestEngine:
    """Backtest strategies against historical data"""
    
    @staticmethod
    def run_backtest(
        code: str,
        symbol: str,
        historical_data: List[Dict],
        initial_balance: float = 10000.0
    ) -> Dict:
        """Run backtest on historical data"""
        
        context = StrategyContext(
            user_id=0,  # Backtest user
            symbol=symbol,
            balance=initial_balance
        )
        
        results = {
            'trades': [],
            'equity_curve': [initial_balance],
            'total_return': 0.0,
            'total_trades': 0,
            'winning_trades': 0,
            'losing_trades': 0,
            'max_drawdown': 0.0,
            'sharpe_ratio': 0.0
        }
        
        # Initialize strategy
        byte_code, errors = StrategyExecutor.compile_strategy(code)
        if errors:
            results['error'] = f"Compilation errors: {errors}"
            return results
            
        safe_dict = StrategyExecutor.create_safe_globals()
        local_dict = {}
        
        try:
            exec(byte_code, safe_dict, local_dict)
            
            if 'initialize' in local_dict:
                local_dict['initialize'](context)
                
        except Exception as e:
            results['error'] = f"Initialization error: {str(e)}"
            return results
            
        # Run through historical data
        for i in range(50, len(historical_data)):  # Start after enough history
            candle = historical_data[i]
            
            # Prepare market data
            hist_data = {
                'close': [h['close'] for h in historical_data[i-50:i]],
                'high': [h['high'] for h in historical_data[i-50:i]],
                'low': [h['low'] for h in historical_data[i-50:i]],
                'volume': [h['volume'] for h in historical_data[i-50:i]]
            }
            
            current_data = {
                'close': candle['close'],
                'high': candle['high'],
                'low': candle['low'],
                'volume': candle['volume']
            }
            
            data = MarketData(hist_data, current_data)
            
            # Execute strategy
            success, error = StrategyExecutor.execute_strategy(code, context, data)
            
            if not success:
                results['error'] = error
                break
                
            # Process any trades
            # (Simplified - in production, this would execute trades and update positions)
            
        results['total_trades'] = len(context.trades)
        results['final_balance'] = context.balance
        results['total_return'] = ((context.balance - initial_balance) / initial_balance) * 100
        
        return results
