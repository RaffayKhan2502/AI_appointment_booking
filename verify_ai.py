import requests
import sys

# Since the API might not be running, we can also import the agent directly for a local test
# if the environment allows importing from the ai-service directory.

sys.path.append('ai-service')

try:
    from agent import process_message
    print("Loaded AI Agent successfully.")
    
    print("\n--- Testing AI Appointment Agent (Direct) ---")
    
    session_id = "test_session_1"
    
    # Test 1: Conversation Start
    msg1 = "Hello"
    print(f"\nUser: {msg1}")
    response, action = process_message(session_id, msg1)
    print(f"Bot: {response}")
    
    # Test 2: Booking Intent
    msg2 = "I want to book an appointment"
    print(f"\nUser: {msg2}")
    response, action = process_message(session_id, msg2)
    print(f"Bot: {response}")
    
    # Test 3: Providing Time
    msg3 = "Tomorrow at 10am"
    print(f"\nUser: {msg3}")
    response, action = process_message(session_id, msg3)
    print(f"Bot: {response}")
    
    # Test 4: Confirming
    msg4 = "Yes"
    print(f"\nUser: {msg4}")
    response, action = process_message(session_id, msg4)
    print(f"Bot: {response}")
    print(f"Action Triggered: {action}")
    
except ImportError as e:
    print(f"Could not import agent: {e}")
    print("Make sure you are running this from the project root.")
