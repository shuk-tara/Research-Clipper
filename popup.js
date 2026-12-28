const list = document.getElementById("list");
const styleBox = document.getElementById("style");
let clips = [];

function cite(c, i) {
  const site = new URL(c.url).hostname.replace(/^www\./, "");
  const title = c.title || "Untitled page";

  if (styleBox.value === "apa") {
    const d = new Date(c.date);
    const date = isNaN(d) ? c.date
      : d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    return `${title}. (n.d.). ${site}. Retrieved ${date}, from ${c.url}`;
  }
  return `[${i + 1}] "${title}," ${site}. [Online]. Available: ${c.url} (accessed ${c.date}).`;
}
function jumpUrl(c) {
  const enc = s => encodeURIComponent(s).replace(/-/g, "%2D");
  const words = c.text.trim().split(/\s+/);
  const target = words.length <= 10
    ? enc(words.join(" "))
    : enc(words.slice(0, 5).join(" ")) + "," + enc(words.slice(-5).join(" "));
  return c.url.split("#")[0] + "#:~:text=" + target;
}
function render() {
  list.textContent = clips.length ? "" : "No clips yet. Select text and right-click.";
  clips.forEach((c, i) => {
    const card = document.createElement("div");
    card.className = "clip";

    const text = document.createElement("div");
    text.textContent = c.text;

    const link = document.createElement("a");
        link.href = c.url;
    link.onclick = e => {
      e.preventDefault();
      chrome.tabs.create({ url: jumpUrl(c) });
    };
    link.textContent = cite(c, i);

    const del = document.createElement("button");
    del.textContent = "Delete";
    del.onclick = async () => {
      clips.splice(i, 1);
      await chrome.storage.local.set({ clips });
      chrome.action.setBadgeText({ text: clips.length ? String(clips.length) : "" });
      render();
    };

    card.append(text, link, del);
    list.appendChild(card);
  });
}

function asText() {
  const items = [...clips];
  // APA lists references alphabetically; IEEE keeps the numbered order
  if (styleBox.value === "apa") items.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
  return items.map((c, i) => `"${c.text}"\n${cite(c, i)}`).join("\n\n");
}

styleBox.onchange = () => {
  chrome.storage.local.set({ style: styleBox.value });
  render();
};

document.getElementById("copy").onclick = () => navigator.clipboard.writeText(asText());

document.getElementById("download").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([asText()], { type: "text/plain" }));
  a.download = "research-clips.txt";
  a.click();
};

chrome.storage.local.get(["clips", "style"]).then(d => {
  clips = d.clips || [];
  styleBox.value = d.style || "ieee";
  render();
});