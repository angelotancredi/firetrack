import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { ref, onValue } from "firebase/database";
import { db } from "./firebase";
import MapView from "./components/MapView";
import FirefighterCard from "./components/FirefighterCard";

// Firebase 경로
const DB_PATH = "samjeong";

// 바텀시트 스냅 포인트 (px)
const PEEK_H = 88;
const getSnapPoints = () => [
  PEEK_H,
  Math.round(window.innerHeight * 0.48),
  Math.round(window.innerHeight * 0.88),
];

function App() {
  /* ── 데이터 상태 ── */
  const [firefighters, setFirefighters] = useState({});
  const [connected, setConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [clock, setClock] = useState(new Date());

  /* ── 바텀시트 상태 ── */
  const [sheetH, setSheetH] = useState(PEEK_H);
  const [dragging, setDragging] = useState(false);
  const startY = useRef(null);
  const startH = useRef(null);

  /* 시계 */
  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  /* Firebase 구독 */
  useEffect(() => {
    const dataRef = ref(db, DB_PATH);

    const unsubscribe = onValue(
      dataRef,
      (snapshot) => {
        const raw = snapshot.val();

        // Firebase 연결 자체는 성공
        setConnected(true);

        // null이면 빈 객체로 처리
        setFirefighters(raw ?? {});
        setLastUpdate(new Date());

        // 디버그 확인용
        console.log("[Firebase] samjeong:", raw);
      },
      (error) => {
        console.error("[Firebase] 구독 오류:", error);
        setConnected(false);
      }
    );

    return () => unsubscribe();
  }, []);

  /* ── 바텀시트 드래그 ── */
  const snapNearest = useCallback((h) => {
    const pts = getSnapPoints();
    const nearest = pts.reduce((a, b) =>
      Math.abs(b - h) < Math.abs(a - h) ? b : a
    );
    setSheetH(nearest);
  }, []);

  const onPointerDown = useCallback(
    (e) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      startY.current = e.clientY;
      startH.current = sheetH;
      setDragging(true);
    },
    [sheetH]
  );

  const onPointerMove = useCallback(
    (e) => {
      if (!dragging) return;
      const delta = startY.current - e.clientY;
      const maxH = window.innerHeight * 0.92;
      const newH = Math.max(PEEK_H, Math.min(maxH, startH.current + delta));
      setSheetH(newH);
    },
    [dragging]
  );

  const onPointerUp = useCallback(() => {
    setDragging(false);
    snapNearest(sheetH);
  }, [sheetH, snapNearest]);

  /* ── 파생 데이터 ── */
  const members = useMemo(() => {
    return Object.entries(firefighters).map(([id, d]) => ({
      id,
      name: d?.name ?? id,
      x: Number(d?.x ?? 0),
      y: Number(d?.y ?? 0),
      angle: Number(d?.angle ?? 0),
      status: d?.status ?? "active",
      ...d,
    }));
  }, [firefighters]);

  const emergencyCount = members.filter(
    (m) => m.status === "emergency"
  ).length;

  const timeStr = clock.toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div className="app">
      {/* ── iOS 네비게이션 바 ── */}
      <header className="ios-header">
        {/* 좌 – 연결 상태 */}
        <div className="header-left-btn">
          <div className="live-indicator">
            <span
              className={`live-dot ${connected ? "" : "live-dot-offline"}`}
            />
            {connected ? "LIVE" : "OFF"}
          </div>
        </div>

        {/* 중앙 – 타이틀 */}
        <div className="header-center">
          <div className="header-title">🚒 김해동부소방서 자원 관제</div>
          <div className="header-subtitle">현장 지휘</div>
        </div>

        {/* 우 – 시계 */}
        <div className="header-clock">{timeStr}</div>
      </header>

      {/* ── 비상 배너 (비상 시만 표시) ── */}
      {emergencyCount > 0 && (
        <div className="emergency-bar">
          🚨 비상 신호 {emergencyCount}건 발생
        </div>
      )}

      {/* ── 지도 + 바텀시트 영역 ── */}
      <div className="map-area">
        {/* 지도 */}
        <div className="map-full">
          <MapView members={members} bottomOffset={sheetH} />
        </div>

        {/* ── 바텀시트 ── */}
        <div
          className="bottom-sheet"
          style={{
            height: sheetH,
            transition: dragging
              ? "none"
              : "height 0.38s cubic-bezier(0.32, 0, 0.67, 0)",
          }}
        >
          {/* 드래그 핸들 */}
          <div
            className="sheet-drag-area"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <div className="sheet-handle" />
          </div>

          {/* 타이틀 바 */}
          <div className="sheet-topbar">
            <span className="sheet-title">대원 현황</span>
            <span className="sheet-count-badge">{members.length}명</span>
          </div>

          {/* 스크롤 콘텐츠 */}
          <div className="sheet-scroll">
            {members.length === 0 ? (
              <div className="sheet-no-data">
                <span>📡</span>
                <span>데이터 수신 대기 중</span>
                <span style={{ fontSize: 12 }}>
                  Firebase Realtime Database의 "{DB_PATH}" 경로를 확인하세요
                </span>
              </div>
            ) : (
              members.map((member, idx) => (
                <FirefighterCard
                  key={member.id}
                  member={member}
                  colorIndex={idx}
                />
              ))
            )}

            {lastUpdate && (
              <div className="sheet-last-update">
                마지막 업데이트 · {lastUpdate.toLocaleTimeString("ko-KR")}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;