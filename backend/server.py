from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Cookie, Response, Request
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import requests
import shutil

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

# File upload directory
UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)
(UPLOAD_DIR / "roms").mkdir(exist_ok=True)
(UPLOAD_DIR / "media").mkdir(exist_ok=True)

# Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    picture: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Session(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MediaItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    type: str  # video, music, photo
    category: Optional[str] = None  # movies, tv_shows, music_videos, etc
    url: str
    thumbnail: Optional[str] = None
    description: Optional[str] = None
    duration: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Game(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    system: str  # nes, snes, gb, gba, n64, ps1
    rom_path: str
    cover_art: Optional[str] = None
    description: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Playlist(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    name: str
    media_ids: List[str] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Helper functions
def prepare_for_mongo(data):
    """Convert datetime objects to ISO strings for MongoDB storage"""
    if isinstance(data, dict):
        for key, value in data.items():
            if isinstance(value, datetime):
                data[key] = value.isoformat()
    return data

def parse_from_mongo(item):
    """Convert ISO strings back to datetime objects"""
    if isinstance(item, dict):
        for key, value in item.items():
            if key in ['created_at', 'expires_at'] and isinstance(value, str):
                item[key] = datetime.fromisoformat(value)
    return item

async def get_current_user(request: Request, session_token: Optional[str] = Cookie(None)):
    """Get current user from session token (cookie or Authorization header)"""
    token = session_token
    
    # Fallback to Authorization header if cookie not present
    if not token:
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.replace('Bearer ', '')
    
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Find session
    session = await db.sessions.find_one({"session_token": token}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    session = parse_from_mongo(session)
    
    # Check expiration
    if session['expires_at'] < datetime.now(timezone.utc):
        await db.sessions.delete_one({"session_token": token})
        raise HTTPException(status_code=401, detail="Session expired")
    
    # Get user
    user = await db.users.find_one({"id": session['user_id']}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    return parse_from_mongo(user)

# Auth endpoints
@api_router.post("/auth/session")
async def create_session(request: Request, response: Response):
    """Process session_id from Emergent OAuth and create session"""
    body = await request.json()
    session_id = body.get('session_id')
    
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    
    # Get session data from Emergent
    try:
        resp = requests.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id},
            timeout=10
        )
        resp.raise_for_status()
        session_data = resp.json()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to get session data: {str(e)}")
    
    # Check if user exists
    existing_user = await db.users.find_one({"email": session_data['email']}, {"_id": 0})
    
    if not existing_user:
        # Create new user
        user = User(
            email=session_data['email'],
            name=session_data['name'],
            picture=session_data.get('picture')
        )
        await db.users.insert_one(prepare_for_mongo(user.model_dump()))
        user_id = user.id
    else:
        user_id = existing_user['id']
    
    # Create session
    session_token = session_data['session_token']
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    
    session = Session(
        user_id=user_id,
        session_token=session_token,
        expires_at=expires_at
    )
    
    await db.sessions.insert_one(prepare_for_mongo(session.model_dump()))
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=7 * 24 * 60 * 60,
        path="/"
    )
    
    return {
        "success": True,
        "user": {
            "id": user_id,
            "email": session_data['email'],
            "name": session_data['name'],
            "picture": session_data.get('picture')
        }
    }

@api_router.get("/auth/me")
async def get_me(request: Request, session_token: Optional[str] = Cookie(None)):
    """Get current user info"""
    user = await get_current_user(request, session_token)
    return user

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response, session_token: Optional[str] = Cookie(None)):
    """Logout user"""
    token = session_token
    if not token:
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.replace('Bearer ', '')
    
    if token:
        await db.sessions.delete_one({"session_token": token})
    
    response.delete_cookie(key="session_token", path="/")
    return {"success": True}

# Media endpoints
@api_router.post("/media", response_model=MediaItem)
async def create_media(request: Request, data: dict, session_token: Optional[str] = Cookie(None)):
    """Create media item"""
    user = await get_current_user(request, session_token)
    
    media = MediaItem(
        user_id=user['id'],
        title=data['title'],
        type=data['type'],
        category=data.get('category'),
        url=data['url'],
        thumbnail=data.get('thumbnail'),
        description=data.get('description'),
        duration=data.get('duration')
    )
    
    await db.media.insert_one(prepare_for_mongo(media.model_dump()))
    return media

@api_router.get("/media", response_model=List[MediaItem])
async def get_media(request: Request, type: Optional[str] = None, category: Optional[str] = None, session_token: Optional[str] = Cookie(None)):
    """Get user's media items"""
    user = await get_current_user(request, session_token)
    
    query = {"user_id": user['id']}
    if type:
        query['type'] = type
    if category:
        query['category'] = category
    
    media_items = await db.media.find(query, {"_id": 0}).to_list(1000)
    return [parse_from_mongo(item) for item in media_items]

@api_router.delete("/media/{media_id}")
async def delete_media(request: Request, media_id: str, session_token: Optional[str] = Cookie(None)):
    """Delete media item"""
    user = await get_current_user(request, session_token)
    
    result = await db.media.delete_one({"id": media_id, "user_id": user['id']})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Media not found")
    
    return {"success": True}

# Game endpoints
@api_router.post("/games")
async def upload_game(
    request: Request, 
    session_token: Optional[str] = Cookie(None),
    title: str = None,
    system: str = None,
    file: UploadFile = File(None)
):
    """Upload game ROM"""
    user = await get_current_user(request, session_token)
    
    # Validate required fields after authentication
    if not title or not system or not file:
        raise HTTPException(status_code=400, detail="Title, system, and ROM file are required")
    
    # Save ROM file
    rom_filename = f"{uuid.uuid4()}_{file.filename}"
    rom_path = UPLOAD_DIR / "roms" / rom_filename
    
    with open(rom_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Create game record
    game = Game(
        user_id=user['id'],
        title=title,
        system=system,
        rom_path=str(rom_path)
    )
    
    await db.games.insert_one(prepare_for_mongo(game.model_dump()))
    return game.model_dump()

@api_router.get("/games", response_model=List[Game])
async def get_games(request: Request, system: Optional[str] = None, session_token: Optional[str] = Cookie(None)):
    """Get user's games"""
    user = await get_current_user(request, session_token)
    
    query = {"user_id": user['id']}
    if system:
        query['system'] = system
    
    games = await db.games.find(query, {"_id": 0}).to_list(1000)
    return [parse_from_mongo(game) for game in games]

@api_router.delete("/games/{game_id}")
async def delete_game(request: Request, game_id: str, session_token: Optional[str] = Cookie(None)):
    """Delete game"""
    user = await get_current_user(request, session_token)
    
    # Get game to delete ROM file
    game = await db.games.find_one({"id": game_id, "user_id": user['id']}, {"_id": 0})
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    
    # Delete ROM file
    rom_path = Path(game['rom_path'])
    if rom_path.exists():
        rom_path.unlink()
    
    # Delete game record
    await db.games.delete_one({"id": game_id, "user_id": user['id']})
    
    return {"success": True}

# Playlist endpoints
@api_router.post("/playlists", response_model=Playlist)
async def create_playlist(request: Request, data: dict, session_token: Optional[str] = Cookie(None)):
    """Create playlist"""
    user = await get_current_user(request, session_token)
    
    playlist = Playlist(
        user_id=user['id'],
        name=data['name'],
        media_ids=data.get('media_ids', [])
    )
    
    await db.playlists.insert_one(prepare_for_mongo(playlist.model_dump()))
    return playlist

@api_router.get("/playlists", response_model=List[Playlist])
async def get_playlists(request: Request, session_token: Optional[str] = Cookie(None)):
    """Get user's playlists"""
    user = await get_current_user(request, session_token)
    
    playlists = await db.playlists.find({"user_id": user['id']}, {"_id": 0}).to_list(1000)
    return [parse_from_mongo(playlist) for playlist in playlists]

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