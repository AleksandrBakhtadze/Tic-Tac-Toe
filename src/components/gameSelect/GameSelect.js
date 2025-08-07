import React, { useState } from "react";
import "./GameSelect.css";
import { Xicon, Oicon, logo } from "../../assets";

export function GameSelect({
  newGame,
  setPlayerOneSymbol,
  newCPUGame,
  p1Symbol,
  createLobby,
  joinLobby,
  lobbyCode,
  setJoinCode,
  joining,
}) {
  const [showJoin, setShowJoin] = useState(false);

  return (
    <div className="GameSelect-Wrapper">
      <div className="GameSelection">
        <div className="Icons">
          <img src={logo} alt="XO Icon"></img>
        </div>
        <div className="playerOne-Select">
          <h1>PICK PLAYER 1'S MARK</h1>
          <div className="Picker">
            <div
              className={p1Symbol === "X" ? "oPick" : "xPick"}
              onClick={() => {
                setPlayerOneSymbol("X");
              }}
            >
              <img src={Xicon} alt="X icon"></img>
            </div>
            <div
              className={p1Symbol === "O" ? "oPick" : "xPick"}
              onClick={() => {
                setPlayerOneSymbol("O");
              }}
            >
              <img src={Oicon} alt="O icon"></img>
            </div>
          </div>
          <h2>REMEMBER : X GOES FIRST</h2>
        </div>
        <button className="vCPU" onClick={newCPUGame}>
          New Game (Vs CPU)
        </button>
        <button className="vPlayer" onClick={createLobby}>
          Create Lobby
        </button>
        <button className="vPlayer" onClick={() => setShowJoin(!showJoin)}>
          Join Lobby
        </button>
        {showJoin && (
          <div style={{ marginTop: "1rem" }}>
            <input
              type="text"
              placeholder="Enter lobby code"
              value={joining}
              onChange={(e) => setJoinCode(e.target.value)}
              style={{ padding: "0.5rem", fontSize: "1rem" }}
            />
            <button
              className="vPlayer"
              style={{ marginTop: "0.5rem" }}
              onClick={joinLobby}
            >
              Join
            </button>
          </div>
        )}
        {lobbyCode && (
          <div
            style={{
              marginTop: "1rem",
              color: "#ffc860",
              fontWeight: "bold",
            }}
          >
            Lobby Code: {lobbyCode}
          </div>
        )}
      </div>
    </div>
  );
}
