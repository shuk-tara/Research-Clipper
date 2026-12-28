chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "clip",
    title: "Save to Research Clipper",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const { clips = [] } = await chrome.storage.local.get("clips");
  clips.unshift({
    text: info.selectionText,
    url: info.pageUrl,
    title: tab.title,
    date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })  });
  await chrome.storage.local.set({ clips });
  chrome.action.setBadgeText({ text: String(clips.length) });
});