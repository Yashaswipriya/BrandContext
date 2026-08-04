# 🎬 Real-Time Multi-Display Video Synchronization

A real-time video synchronization system where a central **Controller** manages playback across multiple **Display** clients using **Socket.IO**. The server acts as the authoritative source of playback state, continuously monitoring client drift and automatically re-synchronizing displays when required.

---

## 🔗 Live Demo

**Live Link(Controller & Display):**  
https://brand-context-zeta.vercel.app/

---

## Features

### Controller

- Select a video from a predefined list
- Play / Resume playback
- Pause playback
- Seek to any position
- Restart playback
- View all currently connected displays
- Monitor each display's:
  - Playback position
  - Playback state
  - Estimated drift (ms)

### Display

- Connects to the synchronization server
- Receives playback commands in real time
- Sends heartbeat updates containing:
  - Current playback position
  - Playback state
- Displays debugging information:
  - Client ID
  - Playback state
  - Current playback position
  - Estimated drift

---

# Architecture

```
                Controller
                     │
              Socket.IO Events
                     │
         ┌───────────▼───────────┐
         │    Node.js Server     │
         │  (Authoritative State)│
         └───────────▲───────────┘
                     │
        Heartbeats & Sync Commands
             ┌───────┴────────┐
             │                │
        Display 1        Display 2
```

The server is the **single source of truth**.

Displays never make synchronization decisions themselves. They simply report their local playback state while the server continuously compares it against the expected playback position.

---

# Tech Stack

## Frontend

- Next.js
- React
- Socket.IO Client
- Tailwind CSS

## Backend

- Node.js
- Express
- Socket.IO

---

# Synchronization Strategy

The server stores the authoritative playback session:

```js
{
    videoId,
    playing,
    pausedPosition,
    playStartTime,
    version,
    displays
}
```

Instead of updating the playback position every frame, the server stores:

- paused playback position
- timestamp when playback started

The expected playback position is calculated dynamically.

When paused:

```text
expectedPosition = pausedPosition
```

When playing:

```text
expectedPosition =
pausedPosition +
(Date.now() - playStartTime) / 1000
```

This avoids continuously updating shared state while maintaining an accurate playback position.

---

# Heartbeat Mechanism

Every display sends a heartbeat approximately every **500 ms** containing:

- Current playback position
- Playback state

The server records the latest status for every connected display and computes its synchronization drift.

---

# Drift Calculation

For each heartbeat:

```
drift =
reportedPosition -
expectedPosition
```

The controller displays the current drift for every connected display.

---

# Automatic Drift Correction

If a display's drift exceeds a configured threshold, the server issues a correction by sending a **force-seek** event.

To avoid repeated corrections caused by temporary network jitter, a cooldown period is applied between consecutive corrections.

This ensures displays remain synchronized while avoiding unnecessary seek operations.

---

# Design Decisions

### Server as the authoritative source

The controller is the only component allowed to modify playback state.

Displays never change the shared session directly. If a display deviates from the authoritative state—whether due to network latency or manual user interaction—it is automatically synchronized back to the server state.

---

### Heartbeat-based synchronization

Rather than constantly broadcasting playback position, displays periodically report their own state.

This reduces unnecessary network traffic while allowing the server to continuously monitor synchronization accuracy.

---

### Derived playback position

Instead of storing the continuously increasing playback position, the server stores:

- paused position
- playback start timestamp

The current expected position is derived whenever needed, resulting in simpler state management and avoiding unnecessary updates.

---

# Running the Project

## Backend

```bash
cd server
npm install
npm run dev
```

Runs on:

```
http://localhost:5000
```

## Frontend

```bash
cd client
npm install
npm run dev
```

Runs on:

```
http://localhost:3000
```
---
