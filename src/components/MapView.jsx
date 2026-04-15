import React from "react";

function MapView({ members, bottomOffset = 0 }) {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background: "#eef3f8",
        overflow: "hidden",
      }}
    >
      {/* 배경 격자 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `
            linear-gradient(to right, rgba(0,0,0,0.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0,0,0,0.06) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
          pointerEvents: "none",
        }}
      />

      {/* 상단 라벨 */}
      <div
        style={{
          position: "absolute",
          top: 16,
          left: 16,
          zIndex: 2,
          padding: "8px 12px",
          borderRadius: 12,
          background: "rgba(255,255,255,0.9)",
          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
          fontSize: 13,
          fontWeight: 700,
          color: "#1f2937",
        }}
      >
        실시간 위치
      </div>

      {/* 대원 마커 */}
      {members.map((member, idx) => {
        const x = Number(member.x ?? 0);
        const y = Number(member.y ?? 0);
        const name = member.name ?? member.id ?? `member-${idx + 1}`;
        const status = member.status ?? "active";

        const isEmergency = status === "emergency";

        return (
          <div
            key={member.id ?? idx}
            style={{
              position: "absolute",
              left: x,
              top: y,
              transform: "translate(-50%, -50%)",
              zIndex: 3,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              pointerEvents: "none",
            }}
          >
            {/* 이름표 */}
            <div
              style={{
                marginBottom: 6,
                padding: "4px 8px",
                borderRadius: 999,
                background: isEmergency
                  ? "rgba(220, 38, 38, 0.92)"
                  : "rgba(17, 24, 39, 0.88)",
                color: "#fff",
                fontSize: 12,
                fontWeight: 700,
                whiteSpace: "nowrap",
                boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
              }}
            >
              {name}
            </div>

            {/* 🔥 핵심: 점만 표시 */}
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                backgroundColor: isEmergency ? "#ef4444" : "#2563eb",
                border: "2px solid white",
                boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
              }}
            />
          </div>
        );
      })}

      {/* 하단 시트 가림 영역 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: bottomOffset,
          background:
            "linear-gradient(to top, rgba(238,243,248,0.95), rgba(238,243,248,0))",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />
    </div>
  );
}

export default MapView;