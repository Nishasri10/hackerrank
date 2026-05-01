import webbrowser
import http.server
import socketserver
import os
import subprocess
import time

PORT = 8000

print("="*60)
print("SUPPORT TRIAGE AGENT DASHBOARD")
print("="*60)

# First, check if output CSV exists, if not run main.py
if not os.path.exists('support_tickets_output.csv'):
    print("\n📝 support_tickets_output.csv not found. Running Python agent...")
    subprocess.run(['python', 'main.py'])
    print("\n✅ CSV file generated!\n")

# Start the server
os.chdir(os.path.dirname(os.path.abspath(__file__)))

handler = http.server.SimpleHTTPRequestHandler
httpd = socketserver.TCPServer(("", PORT), handler)

print(f"🌐 Server running at: http://localhost:{PORT}")
print(f"📁 Serving files from: {os.getcwd()}")
print("\n📋 INSTRUCTIONS:")
print("1. The dashboard will open automatically")
print("2. Click 'Choose File' or drag & drop 'support_tickets_output.csv'")
print("3. View all 15+ tickets with their responses")
print("\n⚠️  If the page doesn't open automatically, copy this URL to your browser:")
print(f"   http://localhost:{PORT}/dashboard.html")
print("\nPress Ctrl+C to stop the server\n")

# Open browser
webbrowser.open(f"http://localhost:{PORT}/dashboard.html")

# Start server
try:
    httpd.serve_forever()
except KeyboardInterrupt:
    print("\n\n👋 Server stopped. Goodbye!")