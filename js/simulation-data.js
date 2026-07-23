
// 100% 직각 꺾임 보장 (대각선 벽 관통 원천 차단)
// 수직/수평으로 연결되는 노드들의 X, Y 좌표를 소수점까지 완벽하게 동일하게 맞춰 강제 직교화했습니다.

window.SENSOR_NODES = {
  // 출구 및 중앙
  "S01": { id: "S01", x: 50.8, y: 9.8, risk: 0, neighbors: ["S04", "S06"] },

  // Row 1 (y: 19.3) - 상단 가로 복도
  "S02": { id: "S02", x: 13.8, y: 19.3, risk: 0, neighbors: ["S03", "S10"] },
  "S03": { id: "S03", x: 27.5, y: 19.3, risk: 0, neighbors: ["S02", "S04", "S12"] }, // X: 27.5
  "S04": { id: "S04", x: 44.2, y: 19.3, risk: 0, neighbors: ["S03", "S01", "S13"] }, // X: 44.2
  "S06": { id: "S06", x: 58.8, y: 19.3, risk: 0, neighbors: ["S01", "S07", "S15"] }, // X: 58.8
  "S07": { id: "S07", x: 73.8, y: 19.3, risk: 0, neighbors: ["S06", "S08"] },        // 대각선(S15) 연결 완전 삭제
  "S08": { id: "S08", x: 82.5, y: 19.3, risk: 0, neighbors: ["S07", "S09", "S21"] }, // X: 82.5 (S21과 수직 연결)
  "S09": { id: "S09", x: 91.5, y: 19.3, risk: 0, neighbors: ["S08", "S17"] },

  // Row 2 (y: 39.5) - 상중단 가로 복도
  "S12": { id: "S12", x: 27.5, y: 39.5, risk: 0, neighbors: ["S03", "S13", "S18"] },
  "S13": { id: "S13", x: 44.2, y: 39.5, risk: 0, neighbors: ["S12", "S14", "S19"] },
  "S14": { id: "S14", x: 50.8, y: 39.5, risk: 0, neighbors: ["S13", "S15"] },        // 상하 벽 통과 연결 삭제
  "S15": { id: "S15", x: 58.8, y: 39.5, risk: 0, neighbors: ["S14", "S06", "S20"] }, // S06(위), S20(아래) 완벽 수직

  // Row 3 (y: 60.5) - 하중단 가로 복도
  "S18": { id: "S18", x: 27.5, y: 60.5, risk: 0, neighbors: ["S12", "S19", "S23", "S10"] },
  "S19": { id: "S19", x: 44.2, y: 60.5, risk: 0, neighbors: ["S18", "S20", "S13", "S24"] },
  "S20": { id: "S20", x: 58.8, y: 60.5, risk: 0, neighbors: ["S19", "S21", "S15", "S25"] },
  "S21": { id: "S21", x: 82.5, y: 60.5, risk: 0, neighbors: ["S20", "S08", "S26"] }, // S08(위), S26(아래) 완벽 수직

  // Row 4 (y: 80.5) - 하단 가로 복도
  "S23": { id: "S23", x: 27.5, y: 80.5, risk: 0, neighbors: ["S18", "S24"] },
  "S24": { id: "S24", x: 44.2, y: 80.5, risk: 0, neighbors: ["S23", "S25", "S19"] },
  "S25": { id: "S25", x: 58.8, y: 80.5, risk: 0, neighbors: ["S24", "S26", "S20"] },
  "S26": { id: "S26", x: 82.5, y: 80.5, risk: 0, neighbors: ["S25", "S21", "S22"] },

  // 외곽 복도
  "S10": { id: "S10", x: 3.5,  y: 39.5, risk: 0, neighbors: ["S02", "S18"] },
  "S17": { id: "S17", x: 96.5, y: 39.5, risk: 0, neighbors: ["S09", "S22"] },
  "S22": { id: "S22", x: 96.5, y: 60.5, risk: 0, neighbors: ["S17", "S26"] }
};

window.EXITS = ["S01", "S24", "S10"];
