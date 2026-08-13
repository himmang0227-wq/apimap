const state = { start: null, end: null };
const statusElement = document.querySelector("#status");
const calculateButton = document.querySelector("#calculate-button");
const resultSection = document.querySelector("#distance-result");

function setStatus(message = "") {
  statusElement.textContent = message;
}

function setPlace(kind, place) {
  state[kind] = place;
  document.querySelector(`#${kind}-input`).value = place.shortName;
  document.querySelector(`#${kind}-selected`).textContent = place.displayName;
  document.querySelector(`#${kind}-results`).replaceChildren();
  calculateButton.disabled = !(state.start && state.end);
  resultSection.hidden = true;
  setStatus();
}

function resetPlace(kind) {
  state[kind] = null;
  document.querySelector(`#${kind}-selected`).textContent = "";
  calculateButton.disabled = true;
  resultSection.hidden = true;
}

function renderResults(kind, places) {
  const container = document.querySelector(`#${kind}-results`);
  container.replaceChildren();
  places.forEach((place) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "result-option";
    button.setAttribute("role", "option");
    button.textContent = place.displayName;
    button.addEventListener("click", () => setPlace(kind, place));
    container.append(button);
  });
}

async function searchPlace(kind) {
  const input = document.querySelector(`#${kind}-input`);
  const query = input.value.trim();
  if (query.length < 2) {
    setStatus("장소 이름을 두 글자 이상 입력해 주세요.");
    input.focus();
    return;
  }

  const button = document.querySelector(`[data-search="${kind}"]`);
  button.disabled = true;
  button.textContent = "조회 중";
  setStatus("장소를 찾고 있습니다.");
  document.querySelector(`#${kind}-results`).replaceChildren();

  try {
    const response = await fetch(`/.netlify/functions/search-place?q=${encodeURIComponent(query)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "장소 조회에 실패했습니다.");
    if (!data.length) {
      setStatus("검색 결과가 없습니다. 도시명이나 도로명을 함께 입력해 보세요.");
      return;
    }
    renderResults(kind, data);
    setStatus(`${data.length}개의 검색 결과에서 위치를 선택해 주세요.`);
  } catch (error) {
    setStatus(error.message || "잠시 후 다시 시도해 주세요.");
  } finally {
    button.disabled = false;
    button.textContent = "조회";
  }
}

function haversineDistance(a, b) {
  const radiusKm = 6371.0088;
  const toRadians = (degrees) => degrees * Math.PI / 180;
  const deltaLat = toRadians(b.lat - a.lat);
  const deltaLon = toRadians(b.lon - a.lon);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);
  const value = Math.sin(deltaLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;
  return radiusKm * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

function calculateDistance() {
  if (!state.start || !state.end) return;
  const distance = haversineDistance(state.start, state.end);
  const formatted = distance < 1 ? `${Math.round(distance * 1000).toLocaleString("ko-KR")} m` : `${distance.toLocaleString("ko-KR", { maximumFractionDigits: distance < 10 ? 2 : 1 })} km`;
  document.querySelector("#distance-value").textContent = formatted;
  document.querySelector("#result-start").textContent = state.start.shortName;
  document.querySelector("#result-end").textContent = state.end.shortName;
  const route = `${state.start.lat},${state.start.lon};${state.end.lat},${state.end.lon}`;
  document.querySelector("#map-link").href = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${encodeURIComponent(route)}`;
  resultSection.hidden = false;
  resultSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

document.querySelectorAll("[data-search]").forEach((button) => {
  button.addEventListener("click", () => searchPlace(button.dataset.search));
});

["start", "end"].forEach((kind) => {
  const input = document.querySelector(`#${kind}-input`);
  input.addEventListener("input", () => resetPlace(kind));
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      searchPlace(kind);
    }
  });
});

document.querySelector("#swap-button").addEventListener("click", () => {
  [state.start, state.end] = [state.end, state.start];
  ["start", "end"].forEach((kind) => {
    const place = state[kind];
    document.querySelector(`#${kind}-input`).value = place?.shortName || "";
    document.querySelector(`#${kind}-selected`).textContent = place?.displayName || "";
  });
  calculateButton.disabled = !(state.start && state.end);
  resultSection.hidden = true;
  setStatus();
});

calculateButton.addEventListener("click", calculateDistance);
