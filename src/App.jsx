import { useState, useEffect } from "react";
import Board from "./components/Board.jsx";
import { getWinner, computerMove } from "./logic.js";

const emptyBoard = () => Array(9).fill(null);

export default function App() {
  // الحالة (state): أي حاجة تتغير وتخلي الشاشة تتحدّث
  const [board, setBoard] = useState(emptyBoard());
  const [xTurn, setXTurn] = useState(true);
  const [mode, setMode] = useState("friend"); // "friend" أو "computer"
  const [score, setScore] = useState({ X: 0, O: 0, draw: 0 });

  // قيم محسوبة من الحالة (ما نحتاج نخزّنها)
  const result = getWinner(board);
  const isFull = board.every(Boolean);
  const isOver = Boolean(result) || isFull;
  const outcome = result ? result.who : isFull ? "draw" : null;
  const oName = mode === "computer" ? "الكمبيوتر" : "اللاعب O";

  // لعب خانة
  function play(i) {
    if (board[i] || isOver) return;
    if (mode === "computer" && !xTurn) return; // دور الكمبيوتر
    const next = [...board];
    next[i] = xTurn ? "X" : "O";
    setBoard(next);
    setXTurn(!xTurn);
  }

  // تسجيل النتيجة مرة واحدة لما الجولة تنتهي
  useEffect(() => {
    if (outcome) {
      setScore((s) => ({ ...s, [outcome]: s[outcome] + 1 }));
    }
  }, [outcome]);

  // حركة الكمبيوتر بعد نص ثانية
  useEffect(() => {
    if (mode === "computer" && !xTurn && !isOver) {
      const timer = setTimeout(() => {
        const next = [...board];
        next[computerMove(board)] = "O";
        setBoard(next);
        setXTurn(true);
      }, 450);
      return () => clearTimeout(timer); // تنظيف لو الحالة اتغيرت
    }
  }, [xTurn, mode, isOver, board]);

  function reset() {
    setBoard(emptyBoard());
    setXTurn(true);
  }

  function changeMode(newMode) {
    setMode(newMode);
    setScore({ X: 0, O: 0, draw: 0 });
    reset();
  }

  let status;
  if (result) status = result.who === "X" ? "فاز اللاعب X 🎉" : `فاز ${oName} 🎉`;
  else if (isFull) status = "تعادل!";
  else status = xTurn ? "دور اللاعب X" : `دور ${oName}`;

  return (
    <main>
      <h1>إكس أو</h1>
      <p className="sub">ثلاثة في صف واحد وتكسب</p>

      <div className="modes">
        <button aria-pressed={mode === "friend"} onClick={() => changeMode("friend")}>
          ضد صاحبي
        </button>
        <button aria-pressed={mode === "computer"} onClick={() => changeMode("computer")}>
          ضد الكمبيوتر
        </button>
      </div>

      <div className="score">
        <div className={!isOver && xTurn ? "on" : ""}>
          <b style={{ color: "var(--x)" }}>{score.X}</b>
          <span>X</span>
        </div>
        <div>
          <b>{score.draw}</b>
          <span>تعادل</span>
        </div>
        <div className={!isOver && !xTurn ? "on" : ""}>
          <b style={{ color: "var(--o)" }}>{score.O}</b>
          <span>{mode === "computer" ? "الكمبيوتر" : "O"}</span>
        </div>
      </div>

      <div className="status" aria-live="polite">{status}</div>

      <Board
        board={board}
        winningLine={result ? result.line : []}
        disabled={isOver}
        onPlay={play}
      />

      <button className="again" onClick={reset}>
        {isOver ? "جولة جديدة" : "ابدأ من جديد"}
      </button>
    </main>
  );
}
