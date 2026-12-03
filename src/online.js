// منطق اللعب أونلاين: كل الغرفة محفوظة في Firebase Realtime Database
// شكل الغرفة:
// rooms/ABCD = { board:"---------", turn:"X", players:{X:id, O:id},
//                scores:{X:0,O:0,draw:0}, winner:"", line:"" }
import { ref, runTransaction } from "firebase/database";
import { db } from "./firebaseConfig.js";
import { getWinner } from "./logic.js";

export const EMPTY = "---------"; // 9 خانات فاضية (نستخدم نص بدل مصفوفة عشان Firebase)

// معرّف ثابت للاعب في هذا الجهاز عشان لو عمل refresh يرجع لنفس مكانه
export function getPlayerId() {
  let id = localStorage.getItem("xo-player-id");
  if (!id) {
    id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem("xo-player-id", id);
  }
  return id;
}

export const roomRef = (code) => ref(db, "rooms/" + code);

// كود من 4 حروف/أرقام، بدون الحروف المتشابهة (O و 0 مثلاً)
function makeCode() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

// إنشاء غرفة جديدة، واللاعب اللي أنشأها هو X
export async function createRoom(playerId) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = makeCode();
    const res = await runTransaction(roomRef(code), (room) => {
      if (room !== null) return; // الكود مستخدم، جرّب كود تاني
      return {
        board: EMPTY,
        turn: "X",
        players: { X: playerId },
        scores: { X: 0, O: 0, draw: 0 },
        winner: "",
        line: "",
      };
    });
    if (res.committed) return code;
  }
  throw new Error("ما قدرنا نعمل غرفة، جرّب تاني");
}

// الدخول لغرفة موجودة. ترجع "ok" أو "not-found" أو "full"
export async function joinRoom(code, playerId) {
  let allowed = false;
  const res = await runTransaction(roomRef(code), (room) => {
    allowed = false;
    if (!room) return room;
    if (room.players.X === playerId || room.players.O === playerId) {
      allowed = true; // أنا أصلاً في الغرفة (رجعت بعد refresh)
      return room;
    }
    if (!room.players.O) {
      room.players.O = playerId;
      allowed = true;
      return room;
    }
    return; // الغرفة ممتلئة
  });
  if (!res.snapshot.exists()) return "not-found";
  return allowed ? "ok" : "full";
}

// لعب حركة. الـ transaction بيضمن إن لو لاعبين ضغطوا مع بعض ما يحصل تعارض
export async function makeMove(code, playerId, index) {
  await runTransaction(roomRef(code), (room) => {
    if (!room || room.winner || !room.players.O) return room;

    const symbol =
      room.players.X === playerId ? "X" : room.players.O === playerId ? "O" : null;
    if (!symbol || room.turn !== symbol) return room; // مش دورك
    if (room.board[index] !== "-") return room; // الخانة مأخوذة

    const cells = room.board.split("");
    cells[index] = symbol;
    room.board = cells.join("");

    const win = getWinner(cells.map((c) => (c === "-" ? null : c)));
    if (win) {
      room.winner = win.who;
      room.line = win.line.join(",");
      room.scores[win.who] += 1;
    } else if (!room.board.includes("-")) {
      room.winner = "draw";
      room.scores.draw += 1;
    } else {
      room.turn = symbol === "X" ? "O" : "X";
    }
    return room;
  });
}

// جولة جديدة: الخاسر يبدأ
export async function rematch(code) {
  await runTransaction(roomRef(code), (room) => {
    if (!room || !room.winner) return room;
    room.turn = room.winner === "X" ? "O" : "X";
    room.board = EMPTY;
    room.winner = "";
    room.line = "";
    return room;
  });
}
