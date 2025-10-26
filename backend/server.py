from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone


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


# Define Models
class Game(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    type: str  # 'snake', 'tetris', 'pong', 'breakout'
    description: str
    thumbnail: str
    highScore: int = 0
    lastPlayed: Optional[str] = None
    timesPlayed: int = 0

class GameCreate(BaseModel):
    name: str
    type: str
    description: str
    thumbnail: str

class GameUpdate(BaseModel):
    highScore: Optional[int] = None
    lastPlayed: Optional[str] = None
    timesPlayed: Optional[int] = None

class GameState(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    gameId: str
    gameName: str
    gameType: str
    stateName: str
    stateData: Dict[str, Any]
    score: int
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class GameStateCreate(BaseModel):
    gameId: str
    gameName: str
    gameType: str
    stateName: str
    stateData: Dict[str, Any]
    score: int

class Settings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    soundEnabled: bool = True
    musicEnabled: bool = True
    keyBindings: Dict[str, str] = {
        "up": "ArrowUp",
        "down": "ArrowDown",
        "left": "ArrowLeft",
        "right": "ArrowRight",
        "action": "Space",
        "pause": "KeyP"
    }

class SettingsUpdate(BaseModel):
    soundEnabled: Optional[bool] = None
    musicEnabled: Optional[bool] = None
    keyBindings: Optional[Dict[str, str]] = None


# Game Routes
@api_router.get("/games", response_model=List[Game])
async def get_games():
    games = await db.games.find({}, {"_id": 0}).to_list(1000)
    return games

@api_router.get("/games/{game_id}", response_model=Game)
async def get_game(game_id: str):
    game = await db.games.find_one({"id": game_id}, {"_id": 0})
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    return game

@api_router.post("/games", response_model=Game)
async def create_game(game_input: GameCreate):
    game = Game(**game_input.model_dump())
    await db.games.insert_one(game.model_dump())
    return game

@api_router.patch("/games/{game_id}", response_model=Game)
async def update_game(game_id: str, update_data: GameUpdate):
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    
    if not update_dict:
        raise HTTPException(status_code=400, detail="No update data provided")
    
    result = await db.games.update_one(
        {"id": game_id},
        {"$set": update_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Game not found")
    
    updated_game = await db.games.find_one({"id": game_id}, {"_id": 0})
    return updated_game

@api_router.delete("/games/{game_id}")
async def delete_game(game_id: str):
    result = await db.games.delete_one({"id": game_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Game not found")
    return {"message": "Game deleted successfully"}


# Game State Routes
@api_router.get("/game-states", response_model=List[GameState])
async def get_game_states():
    states = await db.game_states.find({}, {"_id": 0}).sort("timestamp", -1).to_list(1000)
    return states

@api_router.get("/game-states/game/{game_id}", response_model=List[GameState])
async def get_game_states_by_game(game_id: str):
    states = await db.game_states.find({"gameId": game_id}, {"_id": 0}).sort("timestamp", -1).to_list(100)
    return states

@api_router.post("/game-states", response_model=GameState)
async def create_game_state(state_input: GameStateCreate):
    game_state = GameState(**state_input.model_dump())
    await db.game_states.insert_one(game_state.model_dump())
    return game_state

@api_router.delete("/game-states/{state_id}")
async def delete_game_state(state_id: str):
    result = await db.game_states.delete_one({"id": state_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Game state not found")
    return {"message": "Game state deleted successfully"}


# Settings Routes
@api_router.get("/settings", response_model=Settings)
async def get_settings():
    settings = await db.settings.find_one({}, {"_id": 0})
    if not settings:
        # Create default settings
        default_settings = Settings()
        await db.settings.insert_one(default_settings.model_dump())
        return default_settings
    return settings

@api_router.patch("/settings", response_model=Settings)
async def update_settings(update_data: SettingsUpdate):
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    
    if not update_dict:
        raise HTTPException(status_code=400, detail="No update data provided")
    
    # Get existing settings or create default
    existing = await db.settings.find_one({})
    if not existing:
        default_settings = Settings()
        await db.settings.insert_one(default_settings.model_dump())
        existing = default_settings.model_dump()
    
    result = await db.settings.update_one(
        {"id": existing.get("id")},
        {"$set": update_dict}
    )
    
    updated_settings = await db.settings.find_one({}, {"_id": 0})
    return updated_settings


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
