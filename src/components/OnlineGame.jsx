import { useState, useEffect } from "react";
import { onValue } from "firebase/database";
import Board from "./Board.jsx";
import { isConfigured } from "../firebaseConfig.js";
import { createRoom, joinRoom, makeMove, rematch, roomRef, getPlayerId } from "../online.js";

const playerId = getPlayerId();

export default function OnlineGame({ initialCode, onBack }) {
  const [code, setCode] = useState(null); // كود الغرفة بعد ما ندخل
  const [room, setRoom] = useState(null); // بيانات الغرفة الحية من Firebase
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  // الدخول لغرفة (من الرابط أو من الإدخال اليدوي)
  async function enter(roomCode) {
    setBusy(true);
    setError("");
    try {
      const res = await joinRoom(roomCode, playerId);
      if (res === "not-found") setError("الغرفة دي ما موجودة، تأكد من الكود");
      else if (res === "full") setError("الغرفة ممتلئة (فيها لاعبين)");
      else {
        setCode(roomCode);
        window.history.replaceState(null, "", "?room=" + roomCode);
      }
    } catch {
      setError("في مشكلة في الاتصال، جرّب تاني");
    }
    setBusy(false);
  }

  async function create() {
    setBusy(true);
    setError("");
    try {
      const newCode = await createRoom(playerId);
      setCode(newCode);
      window.history.replaceState(null, "", "?room=" + newCode);
    } catch {
      setError("ما قدرنا نعمل غرفة، جرّب تاني");
    }
    setBusy(false);
  }

  // لو جا برابط فيه ?room=CODE ندخل مباشرة
  useEffect(() => {
    if (initialCode && isConfigured) enter(initialCode);
  }, []);

  // الاشتراك في الغرفة: أي تغيير من أي لاعب بيجي هنا فوراً
  useEffect(() => {
    if (!code) return;
    const unsubscribe = onValue(roomRef(code), (snap) => setRoom(snap.val()));
    return unsubscribe;
  }, [code]);

  function leave() {
    window.history.replaceState(null, "", window.location.pathname);
    setCode(null);
    setRoom(null);
  }

  const link = `${window.location.origin}${window.location.pathname}?room=${code}`;
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      window.prompt("انسخ الرابط:", link);
    }
  }

  // ---------- Firebase لسه ما اتضبط ----------
  if (!isConfigured) {
    return (
      <>
        <button className="back" onClick={onBack}>← القائمة</button>
        <p className="notice">
          اللعب أونلاين محتاج إعدادات Firebase. افتح ملف
          <b> src/firebaseConfig.js </b>
          واتبع الخطوات في README.md.
        </p>
      </>
    );
  }

  // ---------- شاشة الدخول ----------
  if (!code) {
    return (
      <>
        <button className="back" onClick={onBack}>← القائمة</button>
        <div className="lobby">
          <button className="again" disabled={busy} onClick={create}>إنشاء غرفة جديدة</button>
          <div className="or">أو ادخل غرفة صاحبك</div>
          <div className="join">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value.toUpperCase())}
              maxLength={4}
              placeholder="الكود"
              dir="ltr"
              aria-label="كود الغرفة"
            />
            <button disabled={busy || input.length < 4} onClick={() => enter(input)}>دخول</button>
          </div>
          {error && <p className="error">{error}</p>}
        </div>
      </>
    );
  }

  // ---------- داخل الغرفة ----------
  if (!room) {
    return (
      <>
        <button className="back" onClick={leave}>← خروج</button>
        <p className="status">جاري الاتصال...</p>
      </>
    );
  }

  const mySymbol = room.players.X === playerId ? "X" : room.players.O === playerId ? "O" : null;
  const opp = mySymbol === "X" ? "O" : "X";
  const waiting = !room.players.O;
  const board = room.board.split("").map((c) => (c === "-" ? null : c));
  const winningLine = room.line ? room.line.split(",").map(Number) : [];
  const myTurn = !waiting && !room.winner && room.turn === mySymbol;

  let status;
  if (waiting) status = "في انتظار اللاعب التاني...";
  else if (room.winner === "draw") status = "تعادل!";
  else if (room.winner) status = room.winner === mySymbol ? "فزت! 🎉" : "الخصم فاز 😅";
  else status = myTurn ? "دورك" : "دور الخصم...";

  return (
    <>
      <button className="back" onClick={leave}>← خروج</button>

      <div className="roombar">
        <span>كود الغرفة</span>
        <b dir="ltr">{code}</b>
      </div>
      {waiting && (
        <div className="share">
          <button onClick={copyLink}>{copied ? "تم النسخ ✓" : "نسخ الرابط"}</button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent("تعال نلعب إكس أو! " + link)}`}
            target="_blank"
            rel="noreferrer"
          >
            مشاركة واتساب
          </a>
        </div>
      )}

      <div className="score">
        <div className={myTurn ? "on" : ""}>
          <b style={{ color: mySymbol === "X" ? "var(--x)" : "var(--o)" }}>{room.scores[mySymbol]}</b>
          <span>أنت ({mySymbol})</span>
        </div>
        <div><b>{room.scores.draw}</b><span>تعادل</span></div>
        <div>
          <b style={{ color: opp === "X" ? "var(--x)" : "var(--o)" }}>{room.scores[opp]}</b>
          <span>الخصم ({opp})</span>
        </div>
      </div>

      <div className="status" aria-live="polite">{status}</div>

      <Board
        board={board}
        winningLine={winningLine}
        disabled={!myTurn}
        onPlay={(i) => makeMove(code, playerId, i)}
      />

      {room.winner && (
        <button className="again" onClick={() => rematch(code)}>جولة جديدة</button>
      )}
    </>
  );
}
