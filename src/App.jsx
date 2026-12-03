import { useState } from "react";
import LocalGame from "./components/LocalGame.jsx";
import OnlineGame from "./components/OnlineGame.jsx";

export default function App() {
  // لو الرابط فيه ?room=ABCD نفتح شاشة أونلاين مباشرة
  const urlRoom = new URLSearchParams(window.location.search).get("room");
  const [screen, setScreen] = useState(urlRoom ? "online" : "menu"); // menu | friend | computer | online
  const [startCode, setStartCode] = useState(urlRoom ? urlRoom.toUpperCase() : null);

  function backToMenu() {
    setStartCode(null);
    setScreen("menu");
  }

  return (
    <main>
      <h1>إكس أو</h1>
      <p className="sub">ثلاثة في صف واحد وتكسب</p>

      {screen === "menu" && (
        <div className="menu">
          <button onClick={() => setScreen("online")}>🌍 العب أونلاين مع صاحبك</button>
          <button onClick={() => setScreen("computer")}>🤖 ضد الكمبيوتر</button>
          <button onClick={() => setScreen("friend")}>👥 نفس الجهاز</button>
        </div>
      )}

      {(screen === "friend" || screen === "computer") && (
        <LocalGame key={screen} mode={screen} onBack={backToMenu} />
      )}

      {screen === "online" && <OnlineGame initialCode={startCode} onBack={backToMenu} />}
    </main>
  );
}
