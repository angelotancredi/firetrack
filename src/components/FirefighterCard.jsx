const MEMBER_COLORS = [
  "#FF3B30",
  "#007AFF",
  "#34C759",
  "#FF9500",
  "#AF52DE",
  "#FF2D55",
];

const STATUS_CONFIG = {
  active:    { label: "✅ 정상 활동", cls: "ff-pill-active" },
  emergency: { label: "🚨 비상 신호", cls: "ff-pill-emergency" },
  standby:   { label: "⏸ 대기 중",   cls: "ff-pill-active" },
};

export default function FirefighterCard({ member, colorIndex }) {
  const isEmergency = member.status === "emergency";
  const color       = MEMBER_COLORS[colorIndex % MEMBER_COLORS.length];
  const status      = STATUS_CONFIG[member.status] ?? STATUS_CONFIG.active;
  const angle       = member.angle ?? 0;

  return (
    <div className={`ff-card${isEmergency ? " ff-card-emergency" : ""}`}>
      {/* 색상 스트라이프 */}
      <div className="ff-card-strip" style={{ background: color }} />

      {/* 헤더 */}
      <div className="ff-card-header">
        <div className="ff-avatar">
          <div
            className="ff-avatar-bg"
            style={{
              background: `linear-gradient(135deg, ${color}dd, ${color}88)`,
            }}
          />
          <span className="ff-avatar-text">
            {member.name?.[0] ?? "?"}
          </span>
        </div>

        <div>
          <div className="ff-name">{member.name ?? "알 수 없음"}</div>
          <div className="ff-id-label">ID · {member.id ?? "-"}</div>
          <div className={`ff-status-pill ${status.cls}`}>
            {status.label}
          </div>
        </div>
      </div>

      {/* 바디 – 좌: 데이터 그리드 / 우: 나침반 */}
      <div className="ff-card-body">
        <div className="ff-data-grid">
          <div className="ff-data-row">
            <span className="ff-data-label">위치</span>
            <span className="ff-data-value">
              ({Math.round(member.x ?? 0)}, {Math.round(member.y ?? 0)})
            </span>
          </div>
          <div className="ff-data-row">
            <span className="ff-data-label">방위각</span>
            <span className="ff-data-value">{Math.round(angle)}°</span>
          </div>
          <div className="ff-data-row">
            <span className="ff-data-label">상태</span>
            <span
              className="ff-data-value"
              style={{ color: isEmergency ? "var(--red)" : "var(--green)" }}
            >
              {isEmergency ? "비상" : "정상"}
            </span>
          </div>
        </div>

        {/* 나침반 */}
        <div className="compass-block">
          <div
            className="compass"
            style={{ transform: `rotate(${angle}deg)` }}
          >
            <div className="compass-ring" />
            <div className="compass-needle-n" />
            <div className="compass-needle-s" />
            <div className="compass-n-label">N</div>
          </div>
          <span className="compass-degree">{Math.round(angle)}°</span>
        </div>
      </div>
    </div>
  );
}
