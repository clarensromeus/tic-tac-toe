import { useState, useRef } from "react";

type Player = "X" | "O";
type Cell = Player | null;

const wins = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

const clickSoundUrl =
  "https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3";

const winSoundUrl =
  "https://assets.mixkit.co/active_storage/sfx/2769/2769-preview.mp3";

const drawSoundUrl =
  "https://assets.mixkit.co/active_storage/sfx/270/270-preview.mp3";

export default function App() {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<Player>("X");
  const [winner, setWinner] = useState<Player | "Draw" | null>(null);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [score, setScore] = useState({ X: 0, O: 0 });

  // 🔊 Audio references
  const clickAudio = useRef(new Audio(clickSoundUrl));
  const winAudio = useRef(new Audio(winSoundUrl));
  const drawAudio = useRef(new Audio(drawSoundUrl));

  const playSound = (audio: HTMLAudioElement) => {
    audio.currentTime = 0;
    audio.play();
  };

  const checkWinner = (b: Cell[]) => {
    for (let combo of wins) {
      const [a, b1, c] = combo;
      if (b[a] && b[a] === b[b1] && b[a] === b[c]) {
        setWinningLine(combo);
        return b[a];
      }
    }
    if (!b.includes(null)) return "Draw";
    return null;
  };

  const handleClick = (i: number) => {
    if (board[i] || winner) return;

    const newBoard = [...board];
    newBoard[i] = turn;
    setBoard(newBoard);

    playSound(clickAudio.current); // 🔊 play click

    const result = checkWinner(newBoard);

    if (result) {
      setWinner(result);

      if (result === "Draw") {
        playSound(drawAudio.current); // 🤝 draw sound
      } else {
        playSound(winAudio.current); // 🏆 win sound
        setScore(prev => ({
          ...prev,
          [result]: prev[result] + 1
        }));
      }
    } else {
      setTurn(turn === "X" ? "O" : "X");
    }
  };

  const reset = () => {
    setBoard(Array(9).fill(null));
    setWinner(null);
    setWinningLine(null);
    setTurn("X");
  };

  return (
    <div className="glass p-8 rounded-3xl text-center">
      <h1 className="text-4xl font-bold mb-6 tracking-wide">
        Modern Tic Tac Toe
      </h1>

      <div className="flex justify-center gap-6 mb-6 text-lg">
        <div className="glass px-4 py-2 rounded-xl">X: {score.X}</div>
        <div className="glass px-4 py-2 rounded-xl">O: {score.O}</div>
      </div>

      <div className="mb-4 h-8 text-xl">
        {!winner && (
          <span className="animate-pulse">
            Turn: <strong>{turn}</strong>
          </span>
        )}
        {winner === "Draw" && <span>It's a Draw!</span>}
        {winner && winner !== "Draw" && (
          <span className="text-emerald-400 font-bold animate-bounce">
            {winner} Wins!
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {board.map((cell, i) => (
          <div
            key={i}
            onClick={() => handleClick(i)}
            className={`cell ${winningLine?.includes(i) ? "cell-win" : ""}`}
          >
            {cell && <span className="pop">{cell}</span>}
          </div>
        ))}
      </div>

      <button onClick={reset} className="btn-modern">
        Restart Game
      </button>
    </div>
  );
}