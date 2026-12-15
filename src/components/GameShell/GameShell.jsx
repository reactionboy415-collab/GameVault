import React, { useState, useCallback } from "react";
import GameErrorBoundary from "./GameErrorBoundary";

export default function GameShell({ game: GameComponent, title, highScore, onSaveHistory }) {
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPendingExit, setIsPendingExit] = useState(false);

  const resetGameState = useCallback(() => {
    setScore(0);
    setIsPaused(false);
    setIsGameOver(false);
    setIsPendingExit(false);
  }, []);

  const handleGameOver = useCallback((finalScore) => {
    setScore(finalScore);
    setIsGameOver(true);
    if (onSaveHistory) {
      onSaveHistory({ title, score: finalScore, date: new Date().toISOString() });
    }
  }, [title, onSaveHistory]);

  return (
    <div className="game-shell-container" style={{ position: "relative", minHeight: "100vh", padding: "1rem" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
        <h1 style={{ margin: 0 }}>{title}</h1>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <span data-testid="shell-score">Score: {score}</span>
          <span data-testid="shell-best">Best: {highScore}</span>
          <button onClick={() => setIsPaused(!isPaused)}>{isPaused ? "Resume" : "Pause"}</button>
        </div>
      </header>

      <GameErrorBoundary gameTitle={title} onRetry={resetGameState}>
        <GameComponent
          score={score}
          onScoreUpdate={setScore}
          isPaused={isPaused}
          onGameOver={handleGameOver}
        />
      </GameErrorBoundary>

      {isGameOver && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", color: "white", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 10 }}>
          <h2>Game Over</h2>
          <p>Score: {score}</p>
          <button onClick={resetGameState}>Play Again</button>
        </div>
      )}
    </div>
  );
}
