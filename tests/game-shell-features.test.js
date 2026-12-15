import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import React from "react";
import GameShell from "../src/components/GameShell/GameShell";

const MockGame = ({ score, onScoreUpdate, isPaused }) => {
  const [shouldCrash, setShouldCrash] = React.useState(false);
  if (shouldCrash) throw new Error("Simulated Game Crash");

  return (
    <div>
      <div data-testid="game-status">{isPaused ? "Paused" : "Playing"}</div>
      <div data-testid="game-content">Active Game</div>
      <button onClick={() => onScoreUpdate(score + 100)}>Add Score</button>
      <button onClick={() => setShouldCrash(true)}>Trigger Crash</button>
    </div>
  );
};

describe("GameShell Integration", () => {
  it("resets shell state (score, pause) when retrying after a crash", () => {
    // Suppress console.error for expected react error boundary output
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <GameShell 
        game={MockGame} 
        title="Test Game" 
        highScore={1000} 
      />
    );

    // 1. Setup initial state
    fireEvent.click(screen.getByText("Add Score"));
    expect(screen.getByTestId("shell-score")).toHaveTextContent("Score: 100");

    // 2. Pause the game
    fireEvent.click(screen.getByText("Pause"));
    expect(screen.getByTestId("game-status")).toHaveTextContent("Paused");

    // 3. Trigger a crash
    fireEvent.click(screen.getByText("Trigger Crash"));
    expect(screen.getByText(/This game ran into a problem/i)).toBeInTheDocument();

    // 4. Click 'Try again' in the boundary fallback
    fireEvent.click(screen.getByText("Try again"));

    // 5. Verify the shell state is reset but best score is preserved
    expect(screen.getByTestId("game-content")).toBeInTheDocument();
    expect(screen.getByTestId("shell-score")).toHaveTextContent("Score: 0");
    expect(screen.getByTestId("game-status")).toHaveTextContent("Playing");
    expect(screen.getByTestId("shell-best")).toHaveTextContent("Best: 1000");

    consoleSpy.mockRestore();
  });
});
