const icons = {
  youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z"/></svg>',
  discord: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.7 5.3a18 18 0 0 0-4.4-1.4l-.6 1.2a16 16 0 0 0-5.4 0l-.6-1.2a18 18 0 0 0-4.4 1.4C1.5 9.4.8 13.3 1.2 17.2a18 18 0 0 0 5.4 2.8l1.2-1.9c-.7-.2-1.4-.6-2-.9l.5-.4a13 13 0 0 0 11.4 0l.5.4c-.6.3-1.3.7-2 .9l1.2 1.9a18 18 0 0 0 5.4-2.8c.5-4.5-.8-8.4-3.1-11.9ZM8.5 14.8c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm7 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z"/></svg>',
};

const container = document.querySelector("#links");
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
container.addEventListener("pointermove", (event) => {
  if (motion.matches || event.pointerType !== "mouse") return;
  const bounds = container.getBoundingClientRect();
  const x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
  const y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
  container.style.setProperty("--rx", `${-y * 9}deg`);
  container.style.setProperty("--ry", `${x * 12}deg`);
  container.style.setProperty("--mx", `${(x + 1) * 50}%`);
  container.style.setProperty("--my", `${(y + 1) * 50}%`);
});
function resetTilt() {
  container.style.setProperty("--rx", "0deg");
  container.style.setProperty("--ry", "0deg");
}
container.addEventListener("pointerleave", resetTilt);
container.addEventListener("pointercancel", resetTilt);
motion.addEventListener("change", resetTilt);

const typedMessage = document.querySelector(".typed-message");
const message = typedMessage.textContent;
const typedVisible = document.createElement("span");
typedVisible.className = "typed-visible";
typedMessage.replaceChildren(typedVisible);
let typingTimer;
let letter = 0;
function finishTyping() {
  clearTimeout(typingTimer);
  typedVisible.textContent = message;
  typedMessage.classList.add("typing-finished");
}
function typeLetter() {
  typedVisible.textContent = message.slice(0, ++letter);
  if (letter === message.length) {
    typingTimer = setTimeout(finishTyping, 700);
    return;
  }
  const pause = message[letter - 1] === " " ? 160 : [85, 110, 75, 95][letter % 4];
  typingTimer = setTimeout(typeLetter, pause);
}
if (motion.matches) finishTyping();
else typingTimer = setTimeout(typeLetter, 500);
motion.addEventListener("change", () => { if (motion.matches) finishTyping(); });
const clock = document.querySelector("#uk-time");
const ukTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function updateClock() {
  const now = new Date();
  clock.textContent = ukTime.format(now);
  clock.dateTime = now.toISOString();
}

updateClock();
setInterval(updateClock, 1000);

function addLink(link, index) {
  const card = document.createElement("a");
  card.className = "link";
  card.href = link.url;
  card.target = "_blank";
  card.rel = "noopener noreferrer";
  card.style.setProperty("--accent", link.color || "#b58cff");
  card.style.setProperty("--index", index);

  const icon = document.createElement("span");
  icon.className = "link-icon";
  if (icons[link.icon]) icon.innerHTML = icons[link.icon];
  else icon.textContent = link.icon || "↗";

  const copy = document.createElement("span");
  copy.className = "link-copy";
  const title = document.createElement("span");
  title.className = "link-title";
  title.textContent = link.title;
  copy.append(title);

  const arrow = document.createElement("span");
  arrow.className = "arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  card.append(icon, copy, arrow);
  container.append(card);
}

fetch("links.json")
  .then((response) => {
    if (!response.ok) throw new Error("Could not load links.json");
    return response.json();
  })
  .then((settings) => {

    settings.links.forEach(addLink);
  })
  .catch((error) => {
    console.error(error);
    container.textContent = "Links could not load. Please refresh the page.";
  });

