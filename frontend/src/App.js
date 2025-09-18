import React, { useState, useEffect } from 'react';
import './App.css';
import axios from 'axios';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { MapPin, Car, Clock, DollarSign, Navigation, Phone, User, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { Toaster } from './components/ui/sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rides, setRides] = useState([]);
  const [availableRides, setAvailableRides] = useState([]);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Ride request form
  const [pickupLocation, setPickupLocation] = useState({ latitude: '', longitude: '', address: '' });
  const [destination, setDestination] = useState({ latitude: '', longitude: '', address: '' });

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Check for session_id in URL fragment first
      const urlFragment = window.location.hash.substring(1);
      const urlParams = new URLSearchParams(urlFragment);
      const sessionId = urlParams.get('session_id');

      if (sessionId) {
        setLoading(true);
        await processSessionId(sessionId);
        // Clean up URL
        window.history.replaceState({}, document.title, window.location.pathname);
      } else {
        // Check for existing session
        await checkExistingSession();
      }
    } catch (error) {
      console.error('Initialization error:', error);
      setLoading(false);
    }
  };

  const processSessionId = async (sessionId) => {
    try {
      const response = await axios.post(`${API}/auth/process-session`, {
        session_id: sessionId
      });
      
      setUser(response.data.user);
      await getCurrentLocation();
      toast.success('Welcome to RideShare!');
      
    } catch (error) {
      console.error('Session processing error:', error);
      toast.error('Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const checkExistingSession = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`);
      setUser(response.data);
      await getCurrentLocation();
    } catch (error) {
      // No existing session
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          };
          setCurrentLocation(location);
          updateUserLocation(location);
        },
        (error) => {
          console.error('Location error:', error);
          toast.error('Unable to get your location');
        }
      );
    }
  };

  const updateUserLocation = async (location) => {
    try {
      await axios.patch(`${API}/users/location`, location);
    } catch (error) {
      console.error('Location update error:', error);
    }
  };

  const handleLogin = () => {
    const redirectUrl = encodeURIComponent(window.location.origin);
    window.location.href = `https://auth.emergentagent.com/?redirect=${redirectUrl}`;
  };

  const handleLogout = async () => {
    try {
      await axios.post(`${API}/auth/logout`);
      setUser(null);
      setRides([]);
      setAvailableRides([]);
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const switchRole = async (newRole) => {
    try {
      await axios.patch(`${API}/users/role`, { role: newRole });
      setUser(prev => ({ ...prev, role: newRole }));
      toast.success(`Switched to ${newRole} mode`);
      
      if (newRole === 'driver') {
        await toggleAvailability(true);
      }
      
      loadData();
    } catch (error) {
      console.error('Role switch error:', error);
      toast.error('Failed to switch role');
    }
  };

  const toggleAvailability = async (isAvailable) => {
    try {
      await axios.patch(`${API}/users/availability`, { is_available: isAvailable });
      setUser(prev => ({ ...prev, is_available: isAvailable }));
      toast.success(`You are now ${isAvailable ? 'available' : 'unavailable'}`);
    } catch (error) {
      console.error('Availability toggle error:', error);
      toast.error('Failed to update availability');
    }
  };

  const loadData = async () => {
    try {
      if (user?.role === 'rider') {
        const ridesResponse = await axios.get(`${API}/rides`);
        setRides(ridesResponse.data);
      } else if (user?.role === 'driver') {
        const [ridesResponse, availableResponse] = await Promise.all([
          axios.get(`${API}/rides`),
          axios.get(`${API}/rides/available`)
        ]);
        setRides(ridesResponse.data);
        setAvailableRides(availableResponse.data);
      }
    } catch (error) {
      console.error('Data loading error:', error);
      toast.error('Failed to load data');
    }
  };

  useEffect(() => {
    if (user) {
      loadData();
      // Reload data every 30 seconds
      const interval = setInterval(loadData, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const requestRide = async () => {
    if (!pickupLocation.latitude || !destination.latitude) {
      toast.error('Please enter both pickup and destination locations');
      return;
    }

    try {
      const response = await axios.post(`${API}/rides`, {
        pickup_location: {
          latitude: parseFloat(pickupLocation.latitude),
          longitude: parseFloat(pickupLocation.longitude),
          address: pickupLocation.address
        },
        destination: {
          latitude: parseFloat(destination.latitude),
          longitude: parseFloat(destination.longitude),
          address: destination.address
        }
      });

      toast.success(`Ride requested! Estimated fare: $${response.data.fare?.toFixed(2)}`);
      setPickupLocation({ latitude: '', longitude: '', address: '' });
      setDestination({ latitude: '', longitude: '', address: '' });
      loadData();
      
    } catch (error) {
      console.error('Ride request error:', error);
      toast.error('Failed to request ride');
    }
  };

  const acceptRide = async (rideId) => {
    try {
      await axios.patch(`${API}/rides/${rideId}/accept`);
      toast.success('Ride accepted!');
      loadData();
    } catch (error) {
      console.error('Accept ride error:', error);
      toast.error('Failed to accept ride');
    }
  };

  const updateRideStatus = async (rideId, status) => {
    try {
      await axios.patch(`${API}/rides/${rideId}`, { status });
      toast.success(`Ride status updated to ${status}`);
      loadData();
    } catch (error) {
      console.error('Status update error:', error);
      toast.error('Failed to update ride status');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'requested': return 'bg-amber-100 text-amber-800';
      case 'accepted': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="container mx-auto px-4 py-8">
          {/* Hero Section */}
          <div className="text-center py-16">
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div className="w-24 h-24 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-xl">
                  <Car className="w-12 h-12 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-green-400 rounded-full flex items-center justify-center">
                  <Navigation className="w-4 h-4 text-white" />
                </div>
              </div>
            </div>
            
            <h1 className="text-5xl font-bold text-gray-900 mb-6">
              Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">RideShare</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
              Connect with riders and drivers in your area. Safe, reliable, and affordable transportation at your fingertips.
            </p>
            
            <Button 
              onClick={handleLogin}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-8 py-4 text-lg rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              <User className="w-5 h-5 mr-2" />
              Sign in with Google
            </Button>
          </div>

          {/* Features Section */}
          <div className="grid md:grid-cols-3 gap-8 py-16">
            <Card className="text-center border-0 shadow-lg hover:shadow-xl transition-shadow duration-200">
              <CardHeader>
                <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-gray-900">Real-time Tracking</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Track your ride in real-time with live location updates and ETA information.</p>
              </CardContent>
            </Card>

            <Card className="text-center border-0 shadow-lg hover:shadow-xl transition-shadow duration-200">
              <CardHeader>
                <div className="w-16 h-16 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <DollarSign className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-gray-900">Fair Pricing</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Transparent pricing with upfront fare estimates based on distance and demand.</p>
              </CardContent>
            </Card>

            <Card className="text-center border-0 shadow-lg hover:shadow-xl transition-shadow duration-200">
              <CardHeader>
                <div className="w-16 h-16 bg-gradient-to-r from-orange-400 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-gray-900">Quick Booking</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Book a ride in seconds with our streamlined booking process.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Toaster />
      
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
              <Car className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">RideShare</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <img src={user.picture} alt={user.name} className="w-8 h-8 rounded-full" />
              <span className="text-gray-700">{user.name}</span>
              <Badge variant={user.role === 'driver' ? 'default' : 'secondary'}>
                {user.role}
              </Badge>
            </div>
            
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Role Switcher */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Mode Selection</CardTitle>
            <CardDescription>Switch between rider and driver modes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-4">
              <Button 
                variant={user.role === 'rider' ? 'default' : 'outline'}
                onClick={() => switchRole('rider')}
              >
                <User className="w-4 h-4 mr-2" />
                Rider Mode
              </Button>
              <Button 
                variant={user.role === 'driver' ? 'default' : 'outline'}
                onClick={() => switchRole('driver')}
              >
                <Car className="w-4 h-4 mr-2" />
                Driver Mode
              </Button>
              
              {user.role === 'driver' && (
                <Button 
                  variant={user.is_available ? 'default' : 'outline'}
                  onClick={() => toggleAvailability(!user.is_available)}
                  className={user.is_available ? 'bg-green-600 hover:bg-green-700' : ''}
                >
                  {user.is_available ? 'Available' : 'Unavailable'}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="rides">My Rides</TabsTrigger>
            {user.role === 'driver' && <TabsTrigger value="available">Available Rides</TabsTrigger>}
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            {user.role === 'rider' ? (
              <Card>
                <CardHeader>
                  <CardTitle>Request a Ride</CardTitle>
                  <CardDescription>Enter your pickup and destination locations</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Pickup Location</Label>
                      <Input
                        placeholder="Address"
                        value={pickupLocation.address}
                        onChange={(e) => setPickupLocation(prev => ({ ...prev, address: e.target.value }))}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          placeholder="Latitude"
                          type="number"
                          step="any"
                          value={pickupLocation.latitude}
                          onChange={(e) => setPickupLocation(prev => ({ ...prev, latitude: e.target.value }))}
                        />
                        <Input
                          placeholder="Longitude"
                          type="number"
                          step="any"
                          value={pickupLocation.longitude}
                          onChange={(e) => setPickupLocation(prev => ({ ...prev, longitude: e.target.value }))}
                        />
                      </div>
                      {currentLocation && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setPickupLocation({
                            latitude: currentLocation.latitude.toString(),
                            longitude: currentLocation.longitude.toString(),
                            address: 'Current Location'
                          })}
                        >
                          Use Current Location
                        </Button>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Destination</Label>
                      <Input
                        placeholder="Address"
                        value={destination.address}
                        onChange={(e) => setDestination(prev => ({ ...prev, address: e.target.value }))}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          placeholder="Latitude"
                          type="number"
                          step="any"
                          value={destination.latitude}
                          onChange={(e) => setDestination(prev => ({ ...prev, latitude: e.target.value }))}
                        />
                        <Input
                          placeholder="Longitude"
                          type="number"
                          step="any"
                          value={destination.longitude}
                          onChange={(e) => setDestination(prev => ({ ...prev, longitude: e.target.value }))}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <Button onClick={requestRide} className="w-full">
                    <MapPin className="w-4 h-4 mr-2" />
                    Request Ride
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Driver Stats</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p><strong>Status:</strong> {user.is_available ? 'Available' : 'Unavailable'}</p>
                      <p><strong>Total Rides:</strong> {rides.filter(r => r.status === 'completed').length}</p>
                      <p><strong>Active Rides:</strong> {rides.filter(r => ['accepted', 'in_progress'].includes(r.status)).length}</p>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => setActiveTab('available')}
                    >
                      View Available Rides
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => setActiveTab('rides')}
                    >
                      My Active Rides
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="rides">
            <Card>
              <CardHeader>
                <CardTitle>My Rides</CardTitle>
                <CardDescription>Your ride history and active rides</CardDescription>
              </CardHeader>
              <CardContent>
                {rides.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No rides yet</p>
                ) : (
                  <div className="space-y-4">
                    {rides.map((ride) => (
                      <Card key={ride.id} className="border-l-4 border-l-indigo-500">
                        <CardContent className="pt-4">
                          <div className="flex justify-between items-start">
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2">
                                <Badge className={getStatusColor(ride.status)}>
                                  {ride.status.replace('_', ' ')}
                                </Badge>
                                <span className="text-sm text-gray-500">
                                  {formatTime(ride.created_at)}
                                </span>
                              </div>
                              
                              <div className="space-y-1">
                                <p><strong>From:</strong> {ride.pickup_location.address || `${ride.pickup_location.latitude}, ${ride.pickup_location.longitude}`}</p>
                                <p><strong>To:</strong> {ride.destination.address || `${ride.destination.latitude}, ${ride.destination.longitude}`}</p>
                                {ride.fare && <p><strong>Fare:</strong> ${ride.fare.toFixed(2)}</p>}
                                {ride.distance && <p><strong>Distance:</strong> {ride.distance.toFixed(1)} km</p>}
                              </div>
                            </div>
                            
                            <div className="space-x-2">
                              {user.role === 'driver' && ride.status === 'accepted' && (
                                <Button 
                                  size="sm"
                                  onClick={() => updateRideStatus(ride.id, 'in_progress')}
                                >
                                  Start Trip
                                </Button>
                              )}
                              
                              {user.role === 'driver' && ride.status === 'in_progress' && (
                                <Button 
                                  size="sm"
                                  onClick={() => updateRideStatus(ride.id, 'completed')}
                                >
                                  Complete Trip
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {user.role === 'driver' && (
            <TabsContent value="available">
              <Card>
                <CardHeader>
                  <CardTitle>Available Rides</CardTitle>
                  <CardDescription>Ride requests from passengers</CardDescription>
                </CardHeader>
                <CardContent>
                  {availableRides.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No available rides</p>
                  ) : (
                    <div className="space-y-4">
                      {availableRides.map((ride) => (
                        <Card key={ride.id} className="border-l-4 border-l-green-500">
                          <CardContent className="pt-4">
                            <div className="flex justify-between items-start">
                              <div className="space-y-2">
                                <div className="flex items-center space-x-2">
                                  <Badge className="bg-green-100 text-green-800">Available</Badge>
                                  <span className="text-sm text-gray-500">
                                    {formatTime(ride.created_at)}
                                  </span>
                                </div>
                                
                                <div className="space-y-1">
                                  <p><strong>From:</strong> {ride.pickup_location.address || `${ride.pickup_location.latitude}, ${ride.pickup_location.longitude}`}</p>
                                  <p><strong>To:</strong> {ride.destination.address || `${ride.destination.latitude}, ${ride.destination.longitude}`}</p>
                                  {ride.fare && <p><strong>Fare:</strong> ${ride.fare.toFixed(2)}</p>}
                                  {ride.distance && <p><strong>Distance:</strong> {ride.distance.toFixed(1)} km</p>}
                                </div>
                              </div>
                              
                              <Button 
                                onClick={() => acceptRide(ride.id)}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                Accept Ride
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}

export default App;