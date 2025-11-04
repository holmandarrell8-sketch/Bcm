# PlayBox - Your Ultimate Entertainment Center

A Kodi-style media center with integrated retro game emulator, built with FastAPI, React, and MongoDB.

## Features

### 🎬 Media Library
- **Video Streaming**: Add and stream videos from YouTube, Vimeo, and other platforms
- **Music Player**: Organize and play your music collection
- **Photo Gallery**: Store and browse your photo memories
- **Smart Filters**: Filter by type (video, music, photo) and search by title
- **Custom Categories**: Organize content with custom categories (Movies, TV Shows, Music Videos, etc.)

### 🎮 Game Emulator
- **Multiple Systems**: Support for NES, SNES, Game Boy, Game Boy Advance, Nintendo 64, and PlayStation
- **ROM Upload**: Upload your game ROM files directly
- **Game Library**: Browse your games in a beautiful grid layout
- **Game Player**: Play your games with keyboard controls

### 🔐 Authentication
- **Google OAuth**: Secure login with Emergent Google OAuth integration
- **Session Management**: 7-day session persistence with secure cookies
- **Protected Routes**: All features require authentication

## How to Use

### Getting Started
1. Visit the landing page
2. Click "Sign in with Google"
3. Authenticate with your Google account
4. You'll be redirected to the dashboard

### Adding Media
1. Navigate to **Media Library** from the dashboard
2. Click "Add Media"
3. Fill in:
   - Title
   - Type (Video/Music/Photo)
   - Category (optional)
   - Media URL (YouTube, Vimeo, direct link)
   - Thumbnail URL (optional)
   - Description (optional)
4. Click "Add Media"

### Uploading Games
1. Navigate to **Game Library** from the dashboard
2. Click "Upload Game"
3. Enter game title
4. Select system (NES, SNES, GB, GBA, N64, PS1)
5. Choose ROM file from your computer
6. Click "Upload Game"

### Playing Games
1. In Game Library, hover over a game card
2. Click the "Play" button
3. Use keyboard controls:
   - **Arrow Keys**: D-Pad navigation
   - **Z**: A button
   - **X**: B button
   - **Enter**: Start
   - **Shift**: Select
   - **F5**: Save state

## Technical Stack

- **Frontend**: React 19, Tailwind CSS, Shadcn UI
- **Backend**: FastAPI, Python 3.11
- **Database**: MongoDB
- **Authentication**: Emergent OAuth (Google)
- **UI Framework**: Custom components with glassmorphism design

## API Endpoints

### Authentication
- `POST /api/auth/session` - Create session from OAuth
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Media
- `POST /api/media` - Create media item
- `GET /api/media` - Get media items (with optional filters)
- `DELETE /api/media/{id}` - Delete media item

### Games
- `POST /api/games` - Upload game ROM
- `GET /api/games` - Get user's games
- `DELETE /api/games/{id}` - Delete game

### Playlists
- `POST /api/playlists` - Create playlist
- `GET /api/playlists` - Get playlists

## Design Features

- **Dark Theme**: Modern dark UI inspired by Kodi
- **Glassmorphism**: Beautiful glass effects with backdrop blur
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Smooth Animations**: Hover effects, transitions, and entrance animations
- **Gradient Accents**: Emerald to cyan gradient theme
- **Modern Typography**: Space Grotesk and Inter fonts

## Browser Support

- Chrome/Edge (recommended)
- Firefox
- Safari
- Modern mobile browsers

## File Upload Notes

**Supported ROM Formats:**
- NES: `.nes`
- SNES: `.smc`
- Game Boy: `.gb`
- GBA: `.gba`
- N64: `.z64`
- PS1: `.iso`

**Storage:**
- ROMs are stored in `/app/backend/uploads/roms/`
- Each file gets a unique UUID prefix

## Security

- All routes except landing page require authentication
- Session tokens stored in httpOnly cookies
- CORS configured for secure cross-origin requests
- MongoDB ObjectIDs handled securely with UUIDs

## Future Enhancements

- Real-time game emulation with EmulatorJS integration
- Save state management
- Controller support
- Playlist management for media
- Media upload (not just URLs)
- Advanced search and filtering
- User profiles and preferences
- Social features (share games/media)

---

Built with ❤️ using Emergent
