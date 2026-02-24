import os
import json

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "data.json")
NEEDS_IMPROVEMENT_FILE = os.path.join(BASE_DIR, "needs_improvement.txt")

def reset_data():
    print("Warning: This will delete all logged rewards, deductions, and needs improvement notes!")
    confirm = input("Are you sure you want to completely reset the data? (type 'yes' to confirm): ")
    
    if confirm.lower() != 'yes':
        print("Reset cancelled.")
        return

    # Clear JSON data
    try:
        with open(DATA_FILE, "w", encoding="utf-8") as f:
            json.dump([], f)
        print(f"Successfully cleared {DATA_FILE}")
    except Exception as e:
        print(f"Error clearing {DATA_FILE}: {e}")

    # Clear text data if it exists
    if os.path.exists(NEEDS_IMPROVEMENT_FILE):
        try:
            open(NEEDS_IMPROVEMENT_FILE, 'w').close() # Truncates the file to 0 bytes
            print(f"Successfully cleared {NEEDS_IMPROVEMENT_FILE}")
        except Exception as e:
            print(f"Error clearing {NEEDS_IMPROVEMENT_FILE}: {e}")
    else:
        print(f"{NEEDS_IMPROVEMENT_FILE} does not exist yet (nothing to clear).")
        
    print("\nAll data has been successfully reset!")

if __name__ == "__main__":
    print("--- Joe Reward System Reset Utility ---")
    reset_data()
