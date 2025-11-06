import requests
import sys
import json
import time
from datetime import datetime

class AIStoryAPITester:
    def __init__(self, base_url="https://video-storytime.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, timeout=120):
        """Run a single API test with extended timeout for AI operations"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"URL: {url}")
        
        start_time = time.time()
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=timeout)

            elapsed_time = time.time() - start_time
            success = response.status_code == expected_status
            
            result = {
                "test_name": name,
                "endpoint": endpoint,
                "method": method,
                "expected_status": expected_status,
                "actual_status": response.status_code,
                "success": success,
                "elapsed_time": elapsed_time,
                "response_size": len(response.text) if response.text else 0
            }
            
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code} (took {elapsed_time:.2f}s)")
                try:
                    response_json = response.json()
                    result["response_data"] = response_json
                    return success, response_json
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"Response: {response.text[:500]}...")
                result["error_response"] = response.text[:500]
                
            self.test_results.append(result)
            return success, {}

        except requests.exceptions.Timeout:
            print(f"❌ Failed - Request timed out after {timeout}s")
            result = {
                "test_name": name,
                "endpoint": endpoint,
                "method": method,
                "success": False,
                "error": "Timeout"
            }
            self.test_results.append(result)
            return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            result = {
                "test_name": name,
                "endpoint": endpoint,
                "method": method,
                "success": False,
                "error": str(e)
            }
            self.test_results.append(result)
            return False, {}

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_story_text_generation(self):
        """Test story text generation with GPT-5"""
        test_data = {
            "prompt": "A brave little mouse goes on an adventure to find magical cheese",
            "style": "cartoon",
            "mood": "happy", 
            "genre": "adventure"
        }
        return self.run_test(
            "Story Text Generation", 
            "POST", 
            "story/generate-text", 
            200, 
            data=test_data,
            timeout=90  # Extended timeout for AI generation
        )

    def test_image_generation(self):
        """Test image generation for a scene"""
        test_data = {
            "text": "A small brave mouse wearing a red cape stands at the entrance of a magical cave",
            "style": "cartoon",
            "mood": "happy"
        }
        return self.run_test(
            "Scene Image Generation", 
            "POST", 
            "story/generate-image", 
            200, 
            data=test_data,
            timeout=120  # Extended timeout for image generation
        )

    def test_narration_generation(self):
        """Test narration generation"""
        test_data = {
            "text": "Once upon a time, there was a brave little mouse who dreamed of finding the legendary magical cheese."
        }
        return self.run_test(
            "Narration Generation", 
            "POST", 
            "story/generate-narration", 
            200, 
            data=test_data,
            timeout=60
        )

    def test_video_creation(self):
        """Test video creation - this requires valid scene data"""
        # First generate a simple scene with image and narration
        print("\n📹 Testing Video Creation (requires scene data)...")
        
        # Generate image first
        image_success, image_data = self.test_image_generation()
        if not image_success:
            print("❌ Cannot test video creation - image generation failed")
            return False, {}
            
        # Generate narration
        narration_success, narration_data = self.test_narration_generation()
        if not narration_success:
            print("❌ Cannot test video creation - narration generation failed")
            return False, {}
        
        # Create video with the generated content
        video_data = {
            "scenes": [
                {
                    "text": "Once upon a time, there was a brave little mouse who dreamed of finding the legendary magical cheese.",
                    "image_base64": image_data.get("image_base64", ""),
                    "narration_base64": narration_data.get("narration_base64", "")
                }
            ]
        }
        
        return self.run_test(
            "Video Creation", 
            "POST", 
            "story/create-video", 
            200, 
            data=video_data,
            timeout=180  # Extended timeout for video processing
        )

    def test_story_save_and_retrieval(self):
        """Test saving and retrieving stories"""
        # Create a test story
        story_data = {
            "title": "Test Story",
            "prompt": "A test story for API testing",
            "story_text": "This is a test story created for API testing purposes.",
            "scenes": [
                {
                    "text": "Test scene",
                    "image_base64": "test_image_data",
                    "narration_base64": "test_narration_data"
                }
            ],
            "style": "cartoon",
            "mood": "happy",
            "genre": "adventure"
        }
        
        # Save story
        save_success, save_response = self.run_test(
            "Save Story", 
            "POST", 
            "story/save", 
            200, 
            data=story_data
        )
        
        if not save_success:
            return False, {}
        
        story_id = save_response.get("id")
        if not story_id:
            print("❌ No story ID returned from save operation")
            return False, {}
        
        # Test getting all stories
        list_success, _ = self.run_test("Get All Stories", "GET", "stories", 200)
        
        # Test getting specific story
        get_success, _ = self.run_test(
            "Get Specific Story", 
            "GET", 
            f"story/{story_id}", 
            200
        )
        
        return save_success and list_success and get_success, {"story_id": story_id}

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting AI Story Generator API Tests")
        print(f"Base URL: {self.base_url}")
        print("=" * 60)
        
        # Test basic connectivity
        self.test_root_endpoint()
        
        # Test story generation workflow
        self.test_story_text_generation()
        
        # Test individual components
        self.test_image_generation()
        self.test_narration_generation()
        
        # Test video creation (complex workflow)
        self.test_video_creation()
        
        # Test data persistence
        self.test_story_save_and_retrieval()
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed. Check the details above.")
            return 1

    def get_test_summary(self):
        """Get a summary of test results"""
        return {
            "total_tests": self.tests_run,
            "passed_tests": self.tests_passed,
            "failed_tests": self.tests_run - self.tests_passed,
            "success_rate": (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0,
            "detailed_results": self.test_results
        }

def main():
    tester = AIStoryAPITester()
    exit_code = tester.run_all_tests()
    
    # Save detailed results
    summary = tester.get_test_summary()
    with open('/app/test_reports/backend_test_results.json', 'w') as f:
        json.dump(summary, f, indent=2)
    
    return exit_code

if __name__ == "__main__":
    sys.exit(main())