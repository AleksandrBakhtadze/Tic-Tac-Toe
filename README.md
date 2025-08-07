# Tic-Tac-Toe Multiplayer & CPU

This is a React-based Tic-Tac-Toe game supporting:
- Play vs CPU
- Play vs another player online (lobby system)
- Game rounds, replay, and main menu navigation

## Features

- **Create Lobby**: Host a game and share the lobby code.
- **Join Lobby**: Enter a lobby code to play with a friend.
- **Play vs CPU**: Challenge the computer.
- **Replay**: Both players can request a replay after a round.
- **Main Menu**: Return to the main menu at any time.

## Setup

1. **Install dependencies**
   ```
   npm install
   ```

2. **run socket.io server**
   - Install socket.io:
     ```
     npm install socket.io
     ```
   - Run the server:
     ```
     node server.js
     ```

3. **Start React app**
   ```
   npm start
   ```

## Usage

- Open the app in two browser windows/tabs for multiplayer.
- Host: Click "Create Lobby" and share the code.
- Guest: Click "Join Lobby" and enter the code.
- Play and enjoy!

## Notes

- Make sure the socket.io server is running before starting the React app for multiplayer.
- For CPU games, no server is needed.


