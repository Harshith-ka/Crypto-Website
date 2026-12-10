from app.main import app
import sys

# Print all routes
print("Registered Routes:")
for route in app.routes:
    if hasattr(route, "path"):
        methods = getattr(route, "methods", ["WebSocket"])
        print(f"{methods} {route.path}")
    else:
        print(route)

# Check specifically for assets routes
print("\nChecking for /api/assets/indian-stocks:")
found = False
for route in app.routes:
    if hasattr(route, "path") and route.path == "/api/assets/indian-stocks":
        print("FOUND! Route is registered.")
        found = True
        break

if not found:
    print("NOT FOUND! Route is missing.")
