
let myLocation = "S03";
let fireLocation = null;
let selectionMode = "none";
let horizon = "0";

document.addEventListener("DOMContentLoaded", () => {
  initUI();
  renderSensors();
  updatePathAndDisplay();
});

function initUI() {
  const startSelect = document.getElementById("start");
  if (startSelect && window.SENSOR_NODES) {
    startSelect.innerHTML = "";
    Object.keys(window.SENSOR_NODES).forEach(id => {
      let opt = document.createElement("option");
      opt.value = id;
      opt.textContent = id + " 복도";
      if (id === myLocation) opt.selected = true;
      startSelect.appendChild(opt);
    });
    
    startSelect.addEventListener("change", (e) => {
      myLocation = e.target.value;
      updatePathAndDisplay();
    });
  }

  const horizonSelect = document.getElementById("horizon");
  if (horizonSelect) {
    horizonSelect.addEventListener("change", (e) => {
      horizon = e.target.value;
      let text = horizon === "0" ? "현재" : horizon + "초 뒤 (미래 예측)";
      document.getElementById("shown").textContent = text;
      document.getElementById("mapHorizon").textContent = text;
      
      // 시간에 따른 확산 강제 재계산!
      if (fireLocation) {
        applyDynamicFireSpread(fireLocation, parseInt(horizon));
      }
      updatePathAndDisplay();
    });
  }

  const selectMyBtn = document.getElementById("selectMyLocation");
  const selectFireBtn = document.getElementById("selectFireLocation");
  const clearFireBtn = document.getElementById("clearFireLocation");
  const modeLabel = document.getElementById("selectionModeLabel");

  if (selectMyBtn) {
    selectMyBtn.addEventListener("click", () => {
      selectionMode = "myLocation";
      if (modeLabel) modeLabel.textContent = "📍 내 위치 선택";
    });
  }

  if (selectFireBtn) {
    selectFireBtn.addEventListener("click", () => {
      selectionMode = "fireLocation";
      if (modeLabel) modeLabel.textContent = "🔥 발화 위치 선택";
    });
  }

  if (clearFireBtn) {
    clearFireBtn.addEventListener("click", () => {
      fireLocation = null;
      selectionMode = "none";
      if (modeLabel) modeLabel.textContent = "일반";
      document.getElementById("fireSummary").textContent = "선택 안 함";
      
      Object.keys(window.SENSOR_NODES).forEach(id => {
        window.SENSOR_NODES[id].risk = 0;
      });
      
      updatePathAndDisplay();
    });
  }
}

function getRiskClass(risk) {
  if (risk < 0.25) return "safe";
  if (risk < 0.50) return "warn";
  if (risk < 0.75) return "danger";
  return "critical";
}

function renderSensors() {
  const sensorLayer = document.getElementById("sensorLayer");
  if (!sensorLayer || !window.SENSOR_NODES) return;

  sensorLayer.innerHTML = "";

  Object.keys(window.SENSOR_NODES).forEach(id => {
    let node = window.SENSOR_NODES[id];
    let el = document.createElement("div");
    
    let riskClass = getRiskClass(node.risk || 0);
    el.className = `sensor ${riskClass}`;
    el.style.left = node.x + "%";
    el.style.top = node.y + "%";
    el.textContent = id.replace("S", "");

    el.addEventListener("click", (e) => {
      e.stopPropagation();
      if (selectionMode === "myLocation") {
        myLocation = id;
        document.getElementById("start").value = id;
        selectionMode = "none";
        document.getElementById("selectionModeLabel").textContent = "일반";
      } else if (selectionMode === "fireLocation") {
        fireLocation = id;
        selectionMode = "none";
        document.getElementById("selectionModeLabel").textContent = "일반";
        document.getElementById("fireSummary").textContent = fireLocation + " 복도";

        applyDynamicFireSpread(fireLocation, parseInt(horizon));
      }
      updatePathAndDisplay();
    });

    sensorLayer.appendChild(el);
  });
}

// 명확하게 눈에 띄는 화재 확산 로직 (시간 변경 시 폭발적으로 커지도록 조정)
function applyDynamicFireSpread(fireId, seconds) {
  if (!fireId || !window.SENSOR_NODES[fireId]) return;
  
  const fireNode = window.SENSOR_NODES[fireId];
  // 시간이 0 -> 10 -> 20 -> 30 변할 때마다 확산 반경이 1배 -> 2.5배 -> 4배 -> 5.5배로 확실하게 커짐
  const spreadMultiplier = 1.0 + (seconds / 10.0) * 1.5; 
  
  Object.keys(window.SENSOR_NODES).forEach(id => {
    let node = window.SENSOR_NODES[id];
    let dist = Math.hypot(node.x - fireNode.x, node.y - fireNode.y);

    let criticalRadius = 6.0 * spreadMultiplier;
    let dangerRadius = 18.0 * spreadMultiplier;
    let warnRadius = 30.0 * spreadMultiplier;

    if (dist <= criticalRadius) {
      node.risk = 1.0;
    } else if (dist <= dangerRadius) {
      node.risk = 0.65;
    } else if (dist <= warnRadius) {
      node.risk = 0.35;
    } else {
      node.risk = 0.05;
    }
  });
}

function updatePathAndDisplay() {
  renderSensors();
  renderMarkers();
  
  if (!window.SENSOR_NODES || !window.EXITS) return;

  const result = runAStar(myLocation, window.EXITS, window.SENSOR_NODES, fireLocation);
  
  const exitSummary = document.getElementById("exit");
  const routeSummary = document.getElementById("route");
  const pathSvg = document.getElementById("pathLayer");

  if (result && result.path && pathSvg) {
    if (exitSummary) {
      let exitName = result.exitId === "S01" ? "출구 1" : (result.exitId === "S24" ? "출구 2" : "출구 3");
      exitSummary.textContent = `${exitName} (${result.exitId})`;
    }
    if (routeSummary) routeSummary.textContent = result.path.join(" ➔ ");

    let points = result.path.map(id => {
      let n = window.SENSOR_NODES[id];
      return `${n.x},${n.y}`;
    }).join(" ");

    pathSvg.innerHTML = `<polyline points="${points}" fill="none" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else {
    if (exitSummary) exitSummary.textContent = "대피 불가";
    if (routeSummary) routeSummary.textContent = "안전 경로 없음";
    if (pathSvg) pathSvg.innerHTML = "";
  }
}

function renderMarkers() {
  const markerLayer = document.getElementById("specialMarkerLayer");
  if (!markerLayer) return;

  markerLayer.innerHTML = "";

  if (myLocation && window.SENSOR_NODES[myLocation]) {
    let node = window.SENSOR_NODES[myLocation];
    let myEl = document.createElement("div");
    myEl.className = "marker myLocation";
    myEl.style.left = node.x + "%";
    myEl.style.top = (node.y - 3.8) + "%";
    myEl.innerHTML = "📍";
    markerLayer.appendChild(myEl);
  }

  if (fireLocation && window.SENSOR_NODES[fireLocation]) {
    let fireNode = window.SENSOR_NODES[fireLocation];
    let fireEl = document.createElement("div");
    fireEl.className = "marker fireLocation";
    fireEl.style.left = fireNode.x + "%";
    fireEl.style.top = (fireNode.y - 3.8) + "%";
    fireEl.innerHTML = "🔥";
    markerLayer.appendChild(fireEl);
  }
}
