#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime

class GameEmulatorAPITester:
    def __init__(self, base_url="https://gamevault-129.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        self.created_game_ids = []
        self.created_state_ids = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                details += f" (Expected: {expected_status})"
                try:
                    error_data = response.json()
                    details += f" - {error_data}"
                except:
                    details += f" - {response.text[:200]}"

            self.log_test(name, success, details)
            
            if success:
                try:
                    return response.json()
                except:
                    return {}
            return None

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return None

    def test_games_crud(self):
        """Test Games CRUD operations"""
        print("\n🎮 Testing Games CRUD Operations...")
        
        # Test GET /games (should be empty initially or return existing games)
        games = self.run_test("Get all games", "GET", "games", 200)
        if games is not None:
            print(f"   Found {len(games)} existing games")

        # Test POST /games - Create Snake game
        snake_game = {
            "name": "Snake Classic Test",
            "type": "snake",
            "description": "Test snake game",
            "thumbnail": "🐍"
        }
        created_game = self.run_test("Create Snake game", "POST", "games", 200, snake_game)
        if created_game:
            game_id = created_game.get('id')
            if game_id:
                self.created_game_ids.append(game_id)
                print(f"   Created game with ID: {game_id}")

                # Test GET /games/{id}
                self.run_test("Get game by ID", "GET", f"games/{game_id}", 200)

                # Test PATCH /games/{id} - Update high score
                update_data = {"highScore": 150, "timesPlayed": 5}
                self.run_test("Update game stats", "PATCH", f"games/{game_id}", 200, update_data)

        # Test creating all 4 default games
        default_games = [
            {"name": "Tetris Test", "type": "tetris", "description": "Test tetris", "thumbnail": "🟦"},
            {"name": "Pong Test", "type": "pong", "description": "Test pong", "thumbnail": "🏓"},
            {"name": "Breakout Test", "type": "breakout", "description": "Test breakout", "thumbnail": "🧱"}
        ]
        
        for game_data in default_games:
            created = self.run_test(f"Create {game_data['name']}", "POST", "games", 200, game_data)
            if created and created.get('id'):
                self.created_game_ids.append(created['id'])

    def test_game_states_crud(self):
        """Test Game States CRUD operations"""
        print("\n💾 Testing Game States CRUD Operations...")
        
        if not self.created_game_ids:
            print("   ⚠️  No games available for state testing")
            return

        game_id = self.created_game_ids[0]
        
        # Test GET /game-states
        self.run_test("Get all game states", "GET", "game-states", 200)

        # Test GET /game-states/game/{game_id}
        self.run_test("Get game states by game ID", "GET", f"game-states/game/{game_id}", 200)

        # Test POST /game-states - Create save state
        save_state = {
            "gameId": game_id,
            "gameName": "Snake Classic Test",
            "gameType": "snake",
            "stateName": "Test Save 1",
            "stateData": {
                "snake": [{"x": 10, "y": 10}],
                "food": {"x": 15, "y": 15},
                "direction": {"x": 1, "y": 0},
                "score": 100
            },
            "score": 100
        }
        created_state = self.run_test("Create game state", "POST", "game-states", 200, save_state)
        if created_state and created_state.get('id'):
            state_id = created_state['id']
            self.created_state_ids.append(state_id)
            print(f"   Created save state with ID: {state_id}")

    def test_settings_crud(self):
        """Test Settings CRUD operations"""
        print("\n⚙️  Testing Settings CRUD Operations...")
        
        # Test GET /settings (should create default if none exist)
        settings = self.run_test("Get settings", "GET", "settings", 200)
        if settings:
            print(f"   Settings loaded: soundEnabled={settings.get('soundEnabled')}, musicEnabled={settings.get('musicEnabled')}")

        # Test PATCH /settings - Update sound settings
        update_settings = {
            "soundEnabled": False,
            "musicEnabled": True
        }
        updated = self.run_test("Update settings", "PATCH", "settings", 200, update_settings)
        if updated:
            print(f"   Updated settings: soundEnabled={updated.get('soundEnabled')}, musicEnabled={updated.get('musicEnabled')}")

    def test_error_cases(self):
        """Test error handling"""
        print("\n🚨 Testing Error Cases...")
        
        # Test GET non-existent game
        self.run_test("Get non-existent game", "GET", "games/non-existent-id", 404)

        # Test DELETE non-existent game
        self.run_test("Delete non-existent game", "DELETE", "games/non-existent-id", 404)

        # Test DELETE non-existent game state
        self.run_test("Delete non-existent game state", "DELETE", "game-states/non-existent-id", 404)

        # Test PATCH game with empty data
        self.run_test("Update game with empty data", "PATCH", f"games/{self.created_game_ids[0] if self.created_game_ids else 'test'}", 400, {})

    def cleanup(self):
        """Clean up created test data"""
        print("\n🧹 Cleaning up test data...")
        
        # Delete created game states
        for state_id in self.created_state_ids:
            self.run_test(f"Delete game state {state_id}", "DELETE", f"game-states/{state_id}", 200)

        # Delete created games
        for game_id in self.created_game_ids:
            self.run_test(f"Delete game {game_id}", "DELETE", f"games/{game_id}", 200)

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Game Emulator API Tests...")
        print(f"Testing against: {self.base_url}")
        
        try:
            # Test basic connectivity
            response = requests.get(f"{self.base_url}/api/games", timeout=10)
            if response.status_code != 200:
                print(f"❌ Backend not accessible. Status: {response.status_code}")
                return False
            print("✅ Backend is accessible")

            # Run test suites
            self.test_games_crud()
            self.test_game_states_crud()
            self.test_settings_crud()
            self.test_error_cases()
            
            # Cleanup
            self.cleanup()

            # Print summary
            print(f"\n📊 Test Summary:")
            print(f"   Tests Run: {self.tests_run}")
            print(f"   Tests Passed: {self.tests_passed}")
            print(f"   Tests Failed: {self.tests_run - self.tests_passed}")
            print(f"   Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")

            return self.tests_passed == self.tests_run

        except Exception as e:
            print(f"❌ Critical error during testing: {str(e)}")
            return False

def main():
    tester = GameEmulatorAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())