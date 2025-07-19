#!/usr/bin/env python3
"""
Test script for session-based system prompt caching
"""

import requests
import json
import time
import os

# Try to load dotenv, but don't fail if it's not available
try:
    from dotenv import load_dotenv
    # Load environment variables from .env.development file
    load_dotenv('.env.development')
    print("Loaded environment variables from .env.development file")
except ImportError:
    print("python-dotenv not available, using system environment variables")
    pass

# Test configuration
BASE_URL = "http://localhost:5000"

# Get API key from environment variables
def get_api_key():
    """Get API key from environment variables"""
    # Try to get development API key first
    dev_key = os.getenv('GEMINI_API_KEY_DEV')
    if dev_key and dev_key.strip():
        print(f"Using development API key from .env (length: {len(dev_key)})")
        return dev_key
    
    # Fallback to regular API key
    api_key = os.getenv('GEMINI_API_KEY')
    if api_key and api_key.strip():
        print(f"Using API key from .env (length: {len(api_key)})")
        return api_key
    
    print("No API key found in environment variables")
    print("Please set GEMINI_API_KEY_DEV or GEMINI_API_KEY in your .env.development file")
    print("Example: GEMINI_API_KEY_DEV=AIzaSyC...your_key_here")
    return None

API_KEY = get_api_key()

def test_session_caching():
    """Test that system prompt is only sent once per session"""
    
    # Check if API key is available
    if not API_KEY:
        print("Error: No API key available for testing")
        print("Please set GEMINI_API_KEY_DEV or GEMINI_API_KEY in your .env file")
        return
    
    print("Testing session-based system prompt caching...")
    print("=" * 50)
    
    # Test 1: First message in session (should include system prompt)
    print("\n1. Sending first message (should include system prompt)...")
    response1 = send_message("Hello, can you help me with my resume?")
    print(f"Response: {response1.get('success')}")
    print(f"System prompt sent: {response1.get('system_prompt_sent', 'N/A')}")
    
    # Test 2: Second message in session (should skip system prompt)
    print("\n2. Sending second message (should skip system prompt)...")
    response2 = send_message("What about cover letters?")
    print(f"Response: {response2.get('success')}")
    print(f"System prompt sent: {response2.get('system_prompt_sent', 'N/A')}")
    
    # Test 3: Clear session cache
    print("\n3. Clearing session cache...")
    clear_response = session.post(f"{BASE_URL}/api/chat/clear")
    print(f"Clear response: {clear_response.json()}")
    
    # Test 4: First message after clearing cache (should include system prompt again)
    print("\n4. Sending message after clearing cache (should include system prompt)...")
    response3 = send_message("Hello again!")
    print(f"Response: {response3.get('success')}")
    print(f"System prompt sent: {response3.get('system_prompt_sent', 'N/A')}")
    
    print("\n" + "=" * 50)
    print("Test completed!")

# Create a session object to maintain cookies across requests
session = requests.Session()

def send_message(message, context=None):
    """Send a message to the AI chat service"""
    try:
        data = {
            "message": message,
            "api_key": API_KEY
        }
        
        if context:
            data["shared_context"] = context
            
        response = session.post(f"{BASE_URL}/api/chat/send", json=data)
        
        if response.status_code != 200:
            print(f"HTTP Error {response.status_code}: {response.text}")
            return {"success": False, "error": f"HTTP {response.status_code}"}
            
        return response.json()
    except requests.exceptions.ConnectionError:
        print(f"Connection error: Cannot connect to {BASE_URL}")
        print("Make sure the Flask server is running: python server.py")
        return {"success": False, "error": "Connection failed"}
    except Exception as e:
        print(f"Error sending message: {e}")
        return {"success": False, "error": str(e)}

if __name__ == "__main__":
    # Check if server is running
    try:
        health_check = session.get(f"{BASE_URL}/api/chat/api-key-status")
        print(f"Server status: {health_check.status_code}")
    except requests.exceptions.ConnectionError:
        print("Error: Server not running. Please start the Flask server first.")
        print("Run: python server.py")
        exit(1)
    
    test_session_caching() 