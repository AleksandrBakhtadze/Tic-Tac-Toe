import React, { useState, useEffect } from "react";
import { Board, GameSelect } from "../";
import io from "socket.io-client";

const SOCKET_URL = "http://localhost:3001";

export function Game() {
  const [newGame, setNewGame] = useState(false);
  const [newCPUgame, setnewCPUgame] = useState(false);
  const [playerOneSymbol, setPlayerOneSymbol] = useState("X");
  const [lobbyCode, setLobbyCode] = useState("");
  const [joining, setJoining] = useState("");
  const [isMultiplayer, setIsMultiplayer] = useState(false);
  const [socket, setSocket] = useState(null);
  const [isHost, setIsHost] = useState(false);

  useEffect(() => {
    if (!socket) {
      setSocket(io(SOCKET_URL));
    }
  }, [socket]);

  function startGame() {
    setNewGame(true);
    setIsMultiplayer(false);
  }
  function quitGame() {
    setNewGame(false);
    setnewCPUgame(false);
    setLobbyCode("");
    setIsMultiplayer(false);
    setIsHost(false);
    if (socket) socket.disconnect();
    setSocket(null);
  }
  function newCPUGame() {
    setnewCPUgame(true);
    setNewGame(true);
    setIsMultiplayer(false);
  }

  function setPlayerOne(symbol) {
    setPlayerOneSymbol(symbol);
  }

  function createLobby() {
    if (!socket) return;
    socket.emit("createLobby");
    setIsHost(true);
    setIsMultiplayer(true);
    setNewGame(true);
  }

  function joinLobby() {
    if (!socket || !joining) return;
    socket.emit("joinLobby", joining);
    setLobbyCode(joining);
    setIsHost(false);
    setIsMultiplayer(true);
    setNewGame(true);
  }

  useEffect(() => {
    if (!socket) return;
    socket.on("lobbyCreated", code => setLobbyCode(code));
    socket.on("lobbyJoined", code => setLobbyCode(code));
    return () => {
      socket.off("lobbyCreated");
      socket.off("lobbyJoined");
    };
  }, [socket]);

  return (
    <div>
      {newGame === false ? (
        <GameSelect
          newGame={startGame}
          newCPUGame={newCPUGame}
          setPlayerOneSymbol={setPlayerOne}
          p1Symbol={playerOneSymbol}
          createLobby={createLobby}
          joinLobby={joinLobby}
          lobbyCode={lobbyCode}
          setJoinCode={setJoining}
          joining={joining}
        />
      ) : (
        <Board
          quitGame={quitGame}
          playerOneSymbol={playerOneSymbol}
          newCPUgame={newCPUgame}
          socket={socket}
          isMultiplayer={isMultiplayer}
          lobbyCode={lobbyCode}
          isHost={isHost}
        />
      )}
    </div>
  );
}
