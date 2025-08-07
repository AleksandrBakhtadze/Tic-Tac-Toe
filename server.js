const { Server } = require("socket.io");
const io = new Server(3001, { cors: { origin: "*" } });

const lobbies = {};

function generateLobbyCode() {
  return Math.random().toString(36).substr(2, 6).toUpperCase();
}

io.on("connection", socket => {
  socket.on("createLobby", () => {
    const code = generateLobbyCode();
    lobbies[code] = [socket.id];
    socket.join(code);
    socket.emit("lobbyCreated", code);
  });

  socket.on("joinLobby", code => {
    if (lobbies[code] && lobbies[code].length === 1) {
      lobbies[code].push(socket.id);
      socket.join(code);
      socket.emit("lobbyJoined", code);
      io.to(code).emit("lobbyJoined", code);
    }
  });

  socket.on("move", ({ lobbyCode, x, y, symbol }) => {
    socket.to(lobbyCode).emit("move", { x, y, symbol });
  });

  socket.on("replay", ({ lobbyCode }) => {
    socket.to(lobbyCode).emit("replay");
  });

  socket.on("nextRound", ({ lobbyCode }) => {
    io.to(lobbyCode).emit("nextRound");
  });

  socket.on("hostLeft", ({ lobbyCode }) => {
    if (lobbies[lobbyCode]) {
      lobbies[lobbyCode].forEach(id => {
        if (id !== socket.id) {
          io.to(id).emit("hostLeft");
        }
      });
      delete lobbies[lobbyCode];
    }
  });

  socket.on("resetBoard", ({ lobbyCode }) => {
    io.to(lobbyCode).emit("resetBoard");
  });

  socket.on("disconnect", () => {
    for (const code in lobbies) {
      lobbies[code] = lobbies[code].filter(id => id !== socket.id);
      if (lobbies[code].length === 0) delete lobbies[code];
    }
  });
});
