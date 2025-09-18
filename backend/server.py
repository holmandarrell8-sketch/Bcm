from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import httpx
import math


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="RideShare API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

security = HTTPBearer(auto_error=False)

# Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    picture: str
    role: str = "rider"  # rider or driver
    phone: Optional[str] = None
    current_location: Optional[dict] = None
    is_available: bool = False  # for drivers
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: str
    name: str
    picture: str
    role: str = "rider"

class Session(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Ride(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    rider_id: str
    driver_id: Optional[str] = None
    pickup_location: dict
    destination: dict
    status: str = "requested"  # requested, accepted, in_progress, completed, cancelled
    fare: Optional[float] = None
    distance: Optional[float] = None
    driver_location: Optional[dict] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RideRequest(BaseModel):
    pickup_location: dict
    destination: dict

class RideUpdate(BaseModel):
    status: Optional[str] = None
    driver_location: Optional[dict] = None

class LocationUpdate(BaseModel):
    latitude: float
    longitude: float

# Helper functions
def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance between two points in kilometers using Haversine formula"""
    R = 6371  # Earth's radius in kilometers
    
    lat1_rad = math.radians(lat1)
    lon1_rad = math.radians(lon1)
    lat2_rad = math.radians(lat2)
    lon2_rad = math.radians(lon2)
    
    dlat = lat2_rad - lat1_rad
    dlon = lon2_rad - lon1_rad
    
    a = math.sin(dlat/2)**2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(dlon/2)**2
    c = 2 * math.asin(math.sqrt(a))
    distance = R * c
    
    return distance

def calculate_fare(distance: float) -> float:
    """Calculate fare based on distance"""
    base_fare = 5.0  # Base fare in dollars
    per_km_rate = 2.0  # Rate per kilometer
    return base_fare + (distance * per_km_rate)

async def get_current_user(request: Request, credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Get current authenticated user"""
    session_token = None
    
    # Try to get token from cookie first
    if 'session_token' in request.cookies:
        session_token = request.cookies['session_token']
    # Fallback to Authorization header
    elif credentials:
        session_token = credentials.credentials
    
    if not session_token:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    # Find session in database
    session = await db.sessions.find_one({"session_token": session_token})
    if not session or session['expires_at'] < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    
    # Get user
    user = await db.users.find_one({"id": session['user_id']})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return User(**user)

# Auth endpoints
@api_router.post("/auth/process-session")
async def process_session(request: Request, response: Response):
    """Process session ID from OAuth callback"""
    try:
        data = await request.json()
        session_id = data.get('session_id')
        
        if not session_id:
            raise HTTPException(status_code=400, detail="Session ID required")
        
        # Call Emergent Auth API
        async with httpx.AsyncClient() as client:
            auth_response = await client.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": session_id}
            )
            
            if auth_response.status_code != 200:
                raise HTTPException(status_code=400, detail="Invalid session ID")
            
            auth_data = auth_response.json()
        
        # Check if user exists
        existing_user = await db.users.find_one({"email": auth_data['email']})
        
        if not existing_user:
            # Create new user
            user = User(
                email=auth_data['email'],
                name=auth_data['name'],
                picture=auth_data['picture']
            )
            await db.users.insert_one(user.dict())
        else:
            user = User(**existing_user)
        
        # Create session
        expires_at = datetime.now(timezone.utc).replace(microsecond=0) + \
                    datetime.timedelta(days=7)
        
        session = Session(
            user_id=user.id,
            session_token=auth_data['session_token'],
            expires_at=expires_at
        )
        
        await db.sessions.insert_one(session.dict())
        
        # Set cookie
        response.set_cookie(
            key="session_token",
            value=auth_data['session_token'],
            httponly=True,
            secure=True,
            samesite="none",
            path="/",
            max_age=7 * 24 * 60 * 60  # 7 days
        )
        
        return {"user": user, "message": "Authentication successful"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/auth/me")
async def get_me(current_user: User = Depends(get_current_user)):
    """Get current user info"""
    return current_user

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response, current_user: User = Depends(get_current_user)):
    """Logout user"""
    session_token = request.cookies.get('session_token')
    if session_token:
        await db.sessions.delete_one({"session_token": session_token})
    
    response.delete_cookie(key="session_token", path="/")
    return {"message": "Logged out successfully"}

# User endpoints
@api_router.patch("/users/role")
async def update_user_role(role_data: dict, current_user: User = Depends(get_current_user)):
    """Update user role (rider/driver)"""
    new_role = role_data.get('role')
    if new_role not in ['rider', 'driver']:
        raise HTTPException(status_code=400, detail="Invalid role")
    
    await db.users.update_one(
        {"id": current_user.id},
        {"$set": {"role": new_role}}
    )
    
    return {"message": f"Role updated to {new_role}"}

@api_router.patch("/users/location")
async def update_location(location: LocationUpdate, current_user: User = Depends(get_current_user)):
    """Update user's current location"""
    location_dict = {
        "latitude": location.latitude,
        "longitude": location.longitude,
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.update_one(
        {"id": current_user.id},
        {"$set": {"current_location": location_dict}}
    )
    
    return {"message": "Location updated"}

@api_router.patch("/users/availability")
async def update_availability(availability_data: dict, current_user: User = Depends(get_current_user)):
    """Update driver availability"""
    if current_user.role != "driver":
        raise HTTPException(status_code=403, detail="Only drivers can update availability")
    
    is_available = availability_data.get('is_available', False)
    
    await db.users.update_one(
        {"id": current_user.id},
        {"$set": {"is_available": is_available}}
    )
    
    return {"message": f"Availability updated to {'available' if is_available else 'unavailable'}"}

# Ride endpoints
@api_router.post("/rides", response_model=Ride)
async def request_ride(ride_request: RideRequest, current_user: User = Depends(get_current_user)):
    """Request a new ride"""
    if current_user.role != "rider":
        raise HTTPException(status_code=403, detail="Only riders can request rides")
    
    # Calculate distance and fare
    distance = calculate_distance(
        ride_request.pickup_location['latitude'],
        ride_request.pickup_location['longitude'],
        ride_request.destination['latitude'],
        ride_request.destination['longitude']
    )
    
    fare = calculate_fare(distance)
    
    ride = Ride(
        rider_id=current_user.id,
        pickup_location=ride_request.pickup_location,
        destination=ride_request.destination,
        distance=distance,
        fare=fare
    )
    
    await db.rides.insert_one(ride.dict())
    
    return ride

@api_router.get("/rides", response_model=List[Ride])
async def get_rides(current_user: User = Depends(get_current_user)):
    """Get rides for current user"""
    if current_user.role == "rider":
        rides = await db.rides.find({"rider_id": current_user.id}).sort("created_at", -1).to_list(100)
    else:  # driver
        rides = await db.rides.find({"driver_id": current_user.id}).sort("created_at", -1).to_list(100)
    
    return [Ride(**ride) for ride in rides]

@api_router.get("/rides/available", response_model=List[Ride])
async def get_available_rides(current_user: User = Depends(get_current_user)):
    """Get available rides for drivers"""
    if current_user.role != "driver":
        raise HTTPException(status_code=403, detail="Only drivers can view available rides")
    
    rides = await db.rides.find({"status": "requested"}).sort("created_at", -1).to_list(50)
    
    return [Ride(**ride) for ride in rides]

@api_router.patch("/rides/{ride_id}/accept")
async def accept_ride(ride_id: str, current_user: User = Depends(get_current_user)):
    """Accept a ride request"""
    if current_user.role != "driver":
        raise HTTPException(status_code=403, detail="Only drivers can accept rides")
    
    ride = await db.rides.find_one({"id": ride_id, "status": "requested"})
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not found or already accepted")
    
    await db.rides.update_one(
        {"id": ride_id},
        {
            "$set": {
                "driver_id": current_user.id,
                "status": "accepted",
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )
    
    return {"message": "Ride accepted"}

@api_router.patch("/rides/{ride_id}")
async def update_ride(ride_id: str, ride_update: RideUpdate, current_user: User = Depends(get_current_user)):
    """Update ride status or driver location"""
    ride = await db.rides.find_one({"id": ride_id})
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not found")
    
    # Check permissions
    if current_user.role == "driver" and ride.get('driver_id') != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    elif current_user.role == "rider" and ride.get('rider_id') != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    update_data = {"updated_at": datetime.now(timezone.utc)}
    
    if ride_update.status:
        update_data["status"] = ride_update.status
    
    if ride_update.driver_location:
        update_data["driver_location"] = ride_update.driver_location
    
    await db.rides.update_one(
        {"id": ride_id},
        {"$set": update_data}
    )
    
    return {"message": "Ride updated"}

@api_router.get("/rides/{ride_id}", response_model=Ride)
async def get_ride(ride_id: str, current_user: User = Depends(get_current_user)):
    """Get specific ride details"""
    ride = await db.rides.find_one({"id": ride_id})
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not found")
    
    # Check permissions
    if (current_user.role == "rider" and ride.get('rider_id') != current_user.id) or \
       (current_user.role == "driver" and ride.get('driver_id') != current_user.id):
        raise HTTPException(status_code=403, detail="Not authorized")
    
    return Ride(**ride)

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