import requests
import sys
import json
from datetime import datetime

class PlayBoxAPITester:
    def __init__(self, base_url="https://playbox-media.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.session_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, files=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
            
        if self.session_token:
            test_headers['Authorization'] = f'Bearer {self.session_token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                if files:
                    # Remove Content-Type for multipart/form-data
                    if 'Content-Type' in test_headers:
                        del test_headers['Content-Type']
                    response = requests.post(url, data=data, files=files, headers=test_headers, timeout=10)
                else:
                    response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                except:
                    print(f"   Response: {response.text[:200]}...")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:500]}")
                self.failed_tests.append({
                    'name': name,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'response': response.text[:500]
                })

            return success, response.json() if response.status_code < 400 else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                'name': name,
                'error': str(e)
            })
            return False, {}

    def test_auth_endpoints(self):
        """Test authentication endpoints"""
        print("\n🔐 Testing Authentication Endpoints...")
        
        # Test /auth/me without session (should fail)
        self.run_test(
            "Get current user (no auth)",
            "GET",
            "auth/me",
            401
        )
        
        # Test session creation with invalid session_id
        self.run_test(
            "Create session (invalid)",
            "POST", 
            "auth/session",
            400,
            data={"session_id": "invalid_session_id"}
        )
        
        # Test logout without session
        self.run_test(
            "Logout (no session)",
            "POST",
            "auth/logout", 
            200
        )

    def test_media_endpoints(self):
        """Test media CRUD operations"""
        print("\n🎬 Testing Media Endpoints...")
        
        # Test get media without auth
        self.run_test(
            "Get media (no auth)",
            "GET",
            "media",
            401
        )
        
        # Test create media without auth
        self.run_test(
            "Create media (no auth)",
            "POST",
            "media",
            401,
            data={
                "title": "Test Video",
                "type": "video",
                "url": "https://example.com/video.mp4"
            }
        )

    def test_game_endpoints(self):
        """Test game CRUD operations"""
        print("\n🎮 Testing Game Endpoints...")
        
        # Test get games without auth
        self.run_test(
            "Get games (no auth)",
            "GET",
            "games",
            401
        )
        
        # Test upload game without auth
        test_file_content = b"fake rom content"
        files = {'file': ('test.nes', test_file_content, 'application/octet-stream')}
        data = {'title': 'Test Game', 'system': 'nes'}
        
        self.run_test(
            "Upload game (no auth)",
            "POST",
            "games",
            401,
            data=data,
            files=files
        )

    def test_playlist_endpoints(self):
        """Test playlist endpoints"""
        print("\n📋 Testing Playlist Endpoints...")
        
        # Test get playlists without auth
        self.run_test(
            "Get playlists (no auth)",
            "GET",
            "playlists",
            401
        )
        
        # Test create playlist without auth
        self.run_test(
            "Create playlist (no auth)",
            "POST",
            "playlists",
            401,
            data={
                "name": "Test Playlist",
                "media_ids": []
            }
        )

    def test_basic_connectivity(self):
        """Test basic server connectivity"""
        print("\n🌐 Testing Basic Connectivity...")
        
        try:
            # Test if server is reachable
            response = requests.get(self.base_url, timeout=10)
            print(f"✅ Server reachable - Status: {response.status_code}")
            
            # Test API base path
            response = requests.get(f"{self.api_url}/", timeout=10)
            print(f"   API base path status: {response.status_code}")
            
        except Exception as e:
            print(f"❌ Server connectivity failed: {str(e)}")
            self.failed_tests.append({
                'name': 'Basic Connectivity',
                'error': str(e)
            })

def main():
    print("🚀 Starting PlayBox API Testing...")
    print("=" * 50)
    
    tester = PlayBoxAPITester()
    
    # Run all tests
    tester.test_basic_connectivity()
    tester.test_auth_endpoints()
    tester.test_media_endpoints()
    tester.test_game_endpoints()
    tester.test_playlist_endpoints()
    
    # Print summary
    print("\n" + "=" * 50)
    print(f"📊 Test Results Summary")
    print(f"   Tests Run: {tester.tests_run}")
    print(f"   Tests Passed: {tester.tests_passed}")
    print(f"   Tests Failed: {tester.tests_run - tester.tests_passed}")
    print(f"   Success Rate: {(tester.tests_passed/tester.tests_run*100):.1f}%")
    
    if tester.failed_tests:
        print(f"\n❌ Failed Tests:")
        for i, test in enumerate(tester.failed_tests, 1):
            print(f"   {i}. {test['name']}")
            if 'error' in test:
                print(f"      Error: {test['error']}")
            else:
                print(f"      Expected: {test['expected']}, Got: {test['actual']}")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())