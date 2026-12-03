// منطق اللعبة: دوال عادية بدون React، سهل تختبرها وتفهمها لوحدها

// كل الصفوف اللي لو اتملت بنفس الرمز يبقى فيه فائز
export const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // أفقي
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // رأسي
  [0, 4, 8], [2, 4, 6],            // قطري
];

// ترجع { who, line } لو فيه فائز، وإلا null
export function getWinner(board) {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { who: board[a], line };
    }
  }
  return null;
}

// لو الصف فيه رمزين من نفس النوع وخانة فاضية، ترجع رقم الخانة الفاضية
function findCompletingCell(board, symbol) {
  for (const line of LINES) {
    const values = line.map((i) => board[i]);
    const count = values.filter((v) => v === symbol).length;
    const emptyIndex = values.indexOf(null);
    if (count === 2 && emptyIndex !== -1) return line[emptyIndex];
  }
  return -1;
}

// حركة الكمبيوتر (O): يكسب لو يقدر، يمنع X من الفوز، يختار الوسط، ثم ركن، ثم أي خانة
export function computerMove(board) {
  const win = findCompletingCell(board, "O");
  if (win !== -1) return win;

  const block = findCompletingCell(board, "X");
  if (block !== -1) return block;

  if (!board[4]) return 4;

  const corners = [0, 2, 6, 8].filter((i) => !board[i]);
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];

  const empty = board.map((v, i) => (v ? -1 : i)).filter((i) => i !== -1);
  return empty[Math.floor(Math.random() * empty.length)];
}
