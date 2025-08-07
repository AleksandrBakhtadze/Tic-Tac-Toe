import React, { useState, useEffect } from "react";
import Xicon from "../../assets/icon-x.svg";
import Oicon from "../../assets/icon-o.svg";
import { IconRestart } from "../../assets";
import { Modal, Square } from "../";
import { isMobile } from "react-device-detect";

import "./Board.css";

export function Board({
  quitGame,
  playerOneSymbol,
  newCPUgame,
  socket,
  isMultiplayer,
  lobbyCode,
  isHost,
}) {
  const [board, setBoard] = useState([
    ["", "", ""],
    ["", "", ""],
    ["", "", ""],
  ]);
  const [playerOne, setPlayerOne] = useState({
    name: "PLAYER ONE",
    symbol: playerOneSymbol,
    icon: Xicon,
    wins: 0,
  });
  const [playerTwo, setPlayerTwo] = useState({
    name: newCPUgame === true ? "CPU" : "PLAYER TWO",
    symbol: playerOneSymbol === "X" ? "O" : "X",
    icon: Oicon,
    wins: 0,
  });
  const [p1Wins, setP1Wins] = useState(0);
  const [p2Wins, setP2Wins] = useState(0);
  const [winner, setWinner] = useState(null);
  const [draws, setDraws] = useState(0);
  const [rowWon, setRowWon] = useState({ p1: false, p2: false, index: null });
  const [colWon, setColWon] = useState({ p1: false, p2: false });
  const [diagWon, setDiagWon] = useState({ p1: false, p2: false });
  const [currentPlayer, setCurrentPlayer] = useState(
    playerOne.symbol === "X" ? playerOne : playerTwo
  );
  const [replayRequested, setReplayRequested] = useState(false);
  const [opponentReplay, setOpponentReplay] = useState(false);
  const [hostLeft, setHostLeft] = useState(false);

  function updateSquare(x, y) {
    if (board[x][y] !== "" || winner) return;
    if (isMultiplayer && socket) {
      const mySymbol = isHost ? "X" : "O";
      if (currentPlayer.symbol !== mySymbol) return;
    }
    const boardCopy = [...board];
    boardCopy[x][y] = currentPlayer.symbol;
    setBoard(boardCopy);
    currentPlayer === playerOne
      ? setCurrentPlayer(playerTwo)
      : setCurrentPlayer(playerOne);
    if (isMultiplayer && socket) {
      socket.emit("move", { lobbyCode, x, y, symbol: currentPlayer.symbol });
    }
    gameWon(boardCopy);
  }

  function handleRemoteMove({ x, y, symbol }) {
    if (board[x][y] !== "") return;
    const boardCopy = [...board];
    boardCopy[x][y] = symbol;
    setBoard(boardCopy);
    setCurrentPlayer(symbol === playerOne.symbol ? playerTwo : playerOne);
    gameWon(boardCopy);
  }

  useEffect(() => {
    if (isMultiplayer && socket) {
      socket.on("resetBoard", () => {
        setWinner(null);
        setCurrentPlayer(playerOne.symbol === "X" ? playerOne : playerTwo);
        setBoard([
          ["", "", ""],
          ["", "", ""],
          ["", "", ""],
        ]);
        setReplayRequested(false);
        setOpponentReplay(false);
      });
      socket.on("hostLeft", () => setHostLeft(true));
      socket.on("move", handleRemoteMove);
      socket.on("replay", () => setOpponentReplay(true));
      return () => {
        socket.off("resetBoard");
        socket.off("hostLeft");
        socket.off("move", handleRemoteMove);
        socket.off("replay");
      };
    }
    if (newCPUgame && currentPlayer.name === "CPU" && !winner) {
      const CPUMove = getCPUTurn();
      if (CPUMove) {
        const boardCopy = [...board];
        boardCopy[CPUMove.arrayIndex][CPUMove.index] = currentPlayer.symbol;
        setBoard(boardCopy);
        setCurrentPlayer(playerOne);
        gameWon(boardCopy);
      }
    }
  }, [socket, isMultiplayer, board, currentPlayer, winner, newCPUgame]);

  function getCPUTurn() {
    const emptyIndexs = [];
    board.forEach((row, arrayIndex) => {
      row.forEach((cell, index) => {
        if (cell === "") {
          emptyIndexs.push({ arrayIndex, index });
        }
      });
    });
    if (emptyIndexs.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * emptyIndexs.length);
    return emptyIndexs[randomIndex];
  }

  function resetGame() {
    setWinner(null);
    setCurrentPlayer(playerOne.symbol === "X" ? playerOne : playerTwo);
    setBoard([
      ["", "", ""],
      ["", "", ""],
      ["", "", ""],
    ]);
    setReplayRequested(false);
    setOpponentReplay(false);
    if (isMultiplayer && socket && isHost) {
      socket.emit("resetBoard", { lobbyCode });
    }
  }

  useEffect(() => {
    if (isMultiplayer && socket) {
      socket.on("resetBoard", () => {
        setWinner(null);
        setCurrentPlayer(playerOne.symbol === "X" ? playerOne : playerTwo);
        setBoard([
          ["", "", ""],
          ["", "", ""],
          ["", "", ""],
        ]);
        setReplayRequested(false);
        setOpponentReplay(false);
      });
      socket.on("hostLeft", () => setHostLeft(true));
      return () => {
        socket.off("resetBoard");
        socket.off("hostLeft");
      };
    }
  }, [socket, isMultiplayer]);

  function gameWon(boardState = board) {
    for (let index = 0; index < boardState.length; index++) {
      const row = boardState[index];
      if (row.every((cell) => cell === playerOne.symbol)) {
        setWinner(playerOne);
        setRowWon({ p1: true, index: index });
        return;
      } else if (row.every((cell) => cell === playerTwo.symbol)) {
        setWinner(playerTwo);
        setRowWon({ p2: true, index: index });
        return;
      }
    }
    for (let i = 0; i < 3; i++) {
      const col = i;
      const column = boardState.map((row) => row[i]);
      if (column.every((cell) => cell === playerOne.symbol)) {
        setWinner(playerOne);
        setColWon({ p1: true, col: col });
        return;
      } else if (column.every((cell) => cell === playerTwo.symbol)) {
        setWinner(playerTwo);
        setColWon({ p2: true, col: col });
        return;
      }
    }
    const diagonalOne = [boardState[0][0], boardState[1][1], boardState[2][2]];
    const diagonalTwo = [boardState[2][0], boardState[1][1], boardState[0][2]];
    if (diagonalOne.every((cell) => cell === playerOne.symbol)) {
      setWinner(playerOne);
      setDiagWon({ p1: true, type: 1 });
      return;
    } else if (diagonalOne.every((cell) => cell === playerTwo.symbol)) {
      setWinner(playerTwo);
      setDiagWon({ p2: true, type: 1 });
      return;
    }
    if (diagonalTwo.every((cell) => cell === playerOne.symbol)) {
      setWinner(playerOne);
      setDiagWon({ p1: true, type: 2 });
    } else if (diagonalTwo.every((cell) => cell === playerTwo.symbol)) {
      setWinner(playerTwo);
      setDiagWon({ p2: true, type: 2 });
      return;
    }
    if (boardState.flat().every((cell) => cell !== "")) {
      setWinner("Draw");
      return;
    }
  }

  function quit() {
    setRowWon({ p1: false, p2: false });
    setColWon({ p1: false, p2: false });
    setDiagWon({ p1: false, p2: false });
    setWinner(null);
    if (isMultiplayer && socket && isHost) {
      socket.emit("hostLeft", { lobbyCode });
    }
    quitGame();
  }

  function nextRound(winner) {
    if (winner === playerOne.symbol) {
      setP1Wins(p1Wins + 1);
    } else if (winner === playerTwo.symbol) {
      setP2Wins(p2Wins + 1);
    } else if (winner === undefined) {
      setDraws(draws + 1);
    }
    setWinner(null);
    setRowWon({ p1: false, p2: false });
    setColWon({ p1: false, p2: false });
    setDiagWon({ p1: false, p2: false });
    setBoard([
      ["", "", ""],
      ["", "", ""],
      ["", "", ""],
    ]);
    setCurrentPlayer(playerOne.symbol === "X" ? playerOne : playerTwo);
    setReplayRequested(false);
    setOpponentReplay(false);
    if (isMultiplayer && socket) {
      socket.emit("nextRound", { lobbyCode });
    }
  }

  function requestReplay() {
    setReplayRequested(true);
    if (isMultiplayer && socket) {
      socket.emit("replay", { lobbyCode });
    }
  }

  useEffect(() => {
    if (replayRequested && opponentReplay) {
      resetGame();
    }
  }, [replayRequested, opponentReplay]);

  return (
    <div>
      {isMultiplayer && lobbyCode && (
        <div style={{ color: "#ffc860", fontWeight: "bold", marginBottom: "1rem" }}>
          Lobby Code: {lobbyCode}
        </div>
      )}
      {isMultiplayer && hostLeft ? (
        <div style={{ color: "#f2b137", fontWeight: "bold", fontSize: "1.2rem", margin: "2rem" }}>
          Host has left the lobby. Game ended.
        </div>
      ) : (
        <>
          {(!isMultiplayer || isHost) && (
            <button
              style={{
                marginBottom: "1rem",
                padding: "0.7rem 1.5rem",
                background: "#a8bfc9",
                color: "#1a2a33",
                border: "none",
                borderRadius: "10px",
                fontWeight: "bold",
                fontSize: "1rem",
                cursor: "pointer"
              }}
              onClick={quit}
            >
              Back to Main Menu
            </button>
          )}
          <div className="Board">
            <div className="Board-Info">
              <div className="Icon-pack">
                <img src={Xicon} alt="X-icon"></img>
                <img src={Oicon} alt="O-icon"></img>
              </div>
              <div className="Current-Player">
                <img
                  src={currentPlayer.symbol === "X" ? Xicon : Oicon}
                  alt="current plater icon"
                ></img>
                <p>TURN</p>
              </div>
            </div>
            <div className="Squares">
              {board.map((row, x) =>
                row.map((col, y) => (
                  <Square
                    key={x + y}
                    value={{ x, y }}
                    selected={board[x][y]}
                    updateSquare={updateSquare}
                    currentPlayer={currentPlayer}
                    board={board}
                    isMobile={isMobile}
                    rowwon={rowWon}
                    colwon={colWon}
                    diagwon={diagWon}
                    winner={winner}
                  />
                ))
              )}
            </div>
            <div className="Scores">
              <div className="Player-One-Score">
                <p>
                  {isMobile
                    ? `X ${playerOne.symbol === "X" ? "P1" : "P2"}`
                    : `X ${
                        playerOne.symbol === "X" ? playerOne.name : playerTwo.name
                      }`}
                </p>
                <h4>{playerOne.symbol === "X" ? p1Wins : p2Wins}</h4>
              </div>
              <div className="Ties">
                <p>TIES</p>
                <h4>{draws}</h4>
              </div>
              <div className="Player-Two-Score">
                <p>
                  {isMobile
                    ? `O ${playerTwo.symbol === "O" ? "P2" : "P1"}`
                    : ` O ${
                        playerTwo.symbol === "O" ? playerTwo.name : playerOne.name
                      }`}
                </p>
                <h4>{playerTwo.symbol === "O" ? p2Wins : p1Wins}</h4>
              </div>
            </div>
          </div>
          {winner !== null ? (
            <div>
              <Modal
                winner={winner}
                nextRound={nextRound}
                quit={quit}
                playerOneSymbol={playerOneSymbol}
                cpuGame={newCPUgame}
              />
              {isMultiplayer && (
                <div style={{ marginTop: "1rem" }}>
                  <button
                    className="Next-Round"
                    style={{ background: replayRequested ? "#a8bfc9" : "#f2b137" }}
                    onClick={requestReplay}
                    disabled={replayRequested}
                  >
                    {replayRequested
                      ? opponentReplay
                        ? "Replay starting..."
                        : "Waiting for opponent..."
                      : "Replay"}
                  </button>
                </div>
              )}
              {!isMultiplayer && (
                <div style={{ marginTop: "1rem" }}>
                  <button
                    className="Next-Round"
                    style={{ background: "#f2b137" }}
                    onClick={resetGame}
                  >
                    Replay
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
