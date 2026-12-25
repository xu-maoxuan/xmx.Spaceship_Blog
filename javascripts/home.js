const theme = document.querySelector("#theme");
let pref;
try {
  pref = localStorage.getItem("spaceship-theme");
} catch {}
function paint() {
  const night = pref !== "day";
  document.body.classList.add("sky");
  document.body.classList.toggle("twilight", night);
  theme.title = night ? "切换到晴昼" : "切换到星夜";
  theme.setAttribute("aria-label", theme.title);
}
theme.onclick = () => {
  pref = document.body.classList.contains("twilight") ? "day" : "night";
  try {
    localStorage.setItem("spaceship-theme", pref);
  } catch {}
  paint();
};
paint();
const field = document.createElement("div");
field.className = "field";
field.setAttribute("aria-hidden", "true");
document.querySelector("#front").prepend(field);
const stars = [
  [5, 21, 22],
  [35, 16, 13],
  [54, 13, 31],
  [94, 62, 11],
  [5, 76, 13],
  [45, 75, 29],
  [21, 87, 11],
  [89, 11, 19],
  [96, 37, 24],
  [46, 23, 8],
  [33, 82, 8],
  [15, 19, 7],
  [58, 88, 13],
  [97, 82, 7],
];
stars.forEach(([x, y, s], i) =>
  field.insertAdjacentHTML(
    "beforeend",
    '<i class="spark" style="left:' +
      x +
      "%;top:" +
      y +
      "%;--size:" +
      s +
      "px;--dur:" +
      (3 + (i % 4)) +
      "s;--delay:-" +
      i * 0.83 +
      's"></i>',
  ),
);
for (let i = 0; i < 135; i++)
  field.insertAdjacentHTML(
    "beforeend",
    '<i class="dust" style="left:' +
      ((i * 73.13) % 100) +
      "%;top:" +
      ((i * i * 9.321) % 100) +
      '%"></i>',
  );
field.insertAdjacentHTML("beforeend", '<i class="meteor"></i>');
const pause = document.querySelector("#motion");
function setMotion(stop) {
  document.body.classList.toggle("motion-enabled", !stop);
  document.body.classList.toggle("stop", stop);
  pause.textContent = stop ? "▷ 播放" : "Ⅱ 暂停";
  pause.setAttribute("aria-pressed", String(stop));
}
pause.onclick = () => setMotion(!document.body.classList.contains("stop"));
setMotion(matchMedia("(prefers-reduced-motion: reduce)").matches);
