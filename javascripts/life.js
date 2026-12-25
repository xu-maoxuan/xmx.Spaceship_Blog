const theme = document.getElementById("theme");
const key = "spaceship-theme";

function setNight(night) {
  document.body.classList.toggle("twilight", night);
  theme.title = night ? "切换到晴昼" : "切换到星夜";
  theme.setAttribute("aria-label", theme.title);
}

function loadTheme() {
  try {
    setNight(localStorage.getItem(key) !== "day");
  } catch {
    setNight(true);
  }
}

loadTheme();
window.addEventListener("pageshow", loadTheme);
theme.addEventListener("click", () => {
  const night = !document.body.classList.contains("twilight");
  setNight(night);
  try {
    localStorage.setItem(key, night ? "night" : "day");
  } catch {}
});
