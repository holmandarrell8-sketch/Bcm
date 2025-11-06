from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import base64
import asyncio
from emergentintegrations.llm.chat import LlmChat, UserMessage
from emergentintegrations.llm.openai.image_generation import OpenAIImageGeneration
from gtts import gTTS
import io
from moviepy import ImageClip, AudioFileClip, concatenate_videoclips, CompositeVideoClip
import tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Get API key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# Define Models
class StoryPrompt(BaseModel):
    prompt: str
    style: Optional[str] = "cartoon"
    mood: Optional[str] = "happy"
    genre: Optional[str] = "adventure"

class Scene(BaseModel):
    text: str
    image_base64: Optional[str] = None
    narration_base64: Optional[str] = None

class Story(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    prompt: str
    story_text: str
    scenes: List[Scene] = []
    video_base64: Optional[str] = None
    style: str = "cartoon"
    mood: str = "happy"
    genre: str = "adventure"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StoryCreate(BaseModel):
    title: str
    prompt: str
    story_text: str
    scenes: List[Scene] = []
    style: str = "cartoon"
    mood: str = "happy"
    genre: str = "adventure"

# Routes
@api_router.get("/")
async def root():
    return {"message": "AI Cartoon Story Generator API"}

@api_router.post("/story/generate-text")
async def generate_story_text(story_prompt: StoryPrompt):
    """
    Generate story text using OpenAI GPT-5
    """
    try:
        # Initialize chat with GPT-5
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=str(uuid.uuid4()),
            system_message=f"You are a creative storyteller. Generate an engaging {story_prompt.genre} story with a {story_prompt.mood} mood in {story_prompt.style} style. Break the story into 4-5 scenes. Each scene should be a separate paragraph."
        ).with_model("openai", "gpt-5")
        
        user_message = UserMessage(text=story_prompt.prompt)
        response = await chat.send_message(user_message)
        
        # Split story into scenes (by paragraphs)
        scenes = [s.strip() for s in response.split('\n\n') if s.strip()]
        
        return {
            "story_text": response,
            "scenes": scenes,
            "style": story_prompt.style,
            "mood": story_prompt.mood,
            "genre": story_prompt.genre
        }
    except Exception as e:
        logging.error(f"Error generating story: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to generate story: {str(e)}")

@api_router.post("/story/generate-image")
async def generate_scene_image(scene_text: dict):
    """
    Generate cartoon image for a scene using OpenAI image-1
    """
    try:
        text = scene_text.get('text', '')
        style = scene_text.get('style', 'cartoon')
        mood = scene_text.get('mood', 'happy')
        
        # Create image prompt
        image_prompt = f"A {style} style illustration with {mood} mood: {text}. Colorful, child-friendly, vibrant colors, detailed background."
        
        # Generate image
        image_gen = OpenAIImageGeneration(api_key=EMERGENT_LLM_KEY)
        images = await image_gen.generate_images(
            prompt=image_prompt,
            model="gpt-image-1",
            number_of_images=1
        )
        
        if images and len(images) > 0:
            image_base64 = base64.b64encode(images[0]).decode('utf-8')
            return {"image_base64": image_base64}
        else:
            raise HTTPException(status_code=500, detail="No image was generated")
    except Exception as e:
        logging.error(f"Error generating image: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to generate image: {str(e)}")

@api_router.post("/story/generate-narration")
async def generate_narration(scene_text: dict):
    """
    Generate voice narration for a scene using gTTS with retry logic
    """
    text = scene_text.get('text', '')
    max_retries = 3
    
    for attempt in range(max_retries):
        try:
            # Add delay between retries to avoid rate limiting
            if attempt > 0:
                await asyncio.sleep(2 ** attempt)  # Exponential backoff: 2s, 4s
            
            # Generate audio
            tts = gTTS(text=text, lang='en', slow=False)
            audio_fp = io.BytesIO()
            tts.write_to_fp(audio_fp)
            audio_fp.seek(0)
            
            narration_base64 = base64.b64encode(audio_fp.read()).decode('utf-8')
            return {"narration_base64": narration_base64}
        except Exception as e:
            logging.warning(f"Narration attempt {attempt + 1} failed: {str(e)}")
            if attempt == max_retries - 1:
                # Return empty narration on final failure to allow video creation
                logging.error(f"All narration attempts failed: {str(e)}")
                return {"narration_base64": None, "error": "Narration generation failed, video will have no audio"}

@api_router.post("/story/create-video")
async def create_video(video_data: dict):
    """
    Stitch images and audio into a video
    """
    try:
        scenes = video_data.get('scenes', [])
        
        if not scenes:
            raise HTTPException(status_code=400, detail="No scenes provided")
        
        # Create temporary directory
        with tempfile.TemporaryDirectory() as temp_dir:
            temp_path = Path(temp_dir)
            clips = []
            
            for idx, scene in enumerate(scenes):
                # Save image
                image_data = base64.b64decode(scene['image_base64'])
                image_path = temp_path / f"scene_{idx}.png"
                with open(image_path, 'wb') as f:
                    f.write(image_data)
                
                # Save audio if exists and is not None
                audio_path = None
                if scene.get('narration_base64') and scene['narration_base64'] is not None:
                    try:
                        audio_data = base64.b64decode(scene['narration_base64'])
                        audio_path = temp_path / f"narration_{idx}.mp3"
                        with open(audio_path, 'wb') as f:
                            f.write(audio_data)
                    except Exception as e:
                        logging.warning(f"Failed to save audio for scene {idx}: {str(e)}")
                        audio_path = None
                
                # Create video clip
                if audio_path and audio_path.exists():
                    try:
                        audio_clip = AudioFileClip(str(audio_path))
                        duration = audio_clip.duration
                        audio_clip.close()
                    except Exception as e:
                        logging.warning(f"Failed to load audio for scene {idx}: {str(e)}")
                        duration = 5
                else:
                    duration = 5  # Default 5 seconds per scene
                
                img_clip = ImageClip(str(image_path), duration=duration)
                
                if audio_path and audio_path.exists():
                    try:
                        audio_clip = AudioFileClip(str(audio_path))
                        img_clip = img_clip.set_audio(audio_clip)
                    except Exception as e:
                        logging.warning(f"Failed to attach audio to scene {idx}: {str(e)}")
                
                clips.append(img_clip)
            
            # Concatenate all clips
            final_clip = concatenate_videoclips(clips, method="compose")
            
            # Export video
            output_path = temp_path / "story_video.mp4"
            final_clip.write_videofile(
                str(output_path),
                fps=24,
                codec='libx264',
                audio_codec='aac',
                temp_audiofile=str(temp_path / 'temp-audio.m4a'),
                remove_temp=True,
                logger=None
            )
            
            # Close all clips
            final_clip.close()
            for clip in clips:
                clip.close()
            
            # Read video and convert to base64
            with open(output_path, 'rb') as f:
                video_base64 = base64.b64encode(f.read()).decode('utf-8')
            
            return {"video_base64": video_base64}
    except Exception as e:
        logging.error(f"Error creating video: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create video: {str(e)}")

@api_router.post("/story/save", response_model=Story)
async def save_story(story_data: StoryCreate):
    """
    Save complete story to database
    """
    try:
        story_obj = Story(**story_data.model_dump())
        
        # Convert to dict and serialize datetime
        doc = story_obj.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        
        await db.stories.insert_one(doc)
        return story_obj
    except Exception as e:
        logging.error(f"Error saving story: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to save story: {str(e)}")

@api_router.get("/stories", response_model=List[Story])
async def get_stories():
    """
    Get all stories
    """
    try:
        stories = await db.stories.find({}, {"_id": 0}).to_list(1000)
        
        # Convert ISO string timestamps back to datetime
        for story in stories:
            if isinstance(story['created_at'], str):
                story['created_at'] = datetime.fromisoformat(story['created_at'])
        
        return stories
    except Exception as e:
        logging.error(f"Error fetching stories: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch stories: {str(e)}")

@api_router.get("/story/{story_id}", response_model=Story)
async def get_story(story_id: str):
    """
    Get a specific story by ID
    """
    try:
        story = await db.stories.find_one({"id": story_id}, {"_id": 0})
        
        if not story:
            raise HTTPException(status_code=404, detail="Story not found")
        
        if isinstance(story['created_at'], str):
            story['created_at'] = datetime.fromisoformat(story['created_at'])
        
        return story
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error fetching story: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch story: {str(e)}")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()