import Cell from "./Cell.jsx";

// اللوحة: بتعرض 9 خانات من مصفوفة board
export default function Board({ board, winningLine, disabled, onPlay }) {
  return (
    <div className="board">
      {board.map((value, i) => (
        <Cell
          key={i}
          index={i}
          value={value}
          isWinning={winningLine.includes(i)}
          disabled={disabled || Boolean(value)}
          onClick={() => onPlay(i)}
        />
      ))}
    </div>
  );
}
