// SPICE accounts on the website, through the Cloud Code script SpiceAccount (in the Unity project's
// Assets/CloudCode). An account is a name, a password and a 4-digit key made by the server.
// Signing in keeps { key, name } in localStorage ("spice-account"), where the web games read it, and keeps
// this browser's progress in step with the account, so it follows the student to other devices and into VR
// (where they type the key in the game's menu).

function currentAccount() {
  try {
    const a = JSON.parse(localStorage.getItem(ACCOUNT_KEY));
    return a && a.key ? a : null;
  } catch (e) { return null; }
}

async function accountCall(params) {
  const out = await callScript("SpiceAccount", params);
  if (!out || !out.ok) throw new Error((out && out.error) || "The server didn't answer.");
  return out;
}

// action is "create" or "login". A new account starts with what this browser already has.
async function accountSignIn(action, name, password) {
  const out = await accountCall({ action, name, password, progress: action === "create" ? loadProgress() : undefined });
  localStorage.setItem(ACCOUNT_KEY, JSON.stringify({ key: out.key, name: out.name }));
  await syncNow();
  return out;
}

// Signing out also clears this browser's progress, so the next student on a shared computer starts clean.
// It is all kept in the account.
function signOut() {
  try {
    localStorage.removeItem(ACCOUNT_KEY);
    localStorage.removeItem(PROGRESS_KEY);
  } catch (e) { /* nothing kept to clear */ }
}

// Sends this browser's progress and takes back the merged account (nothing is ever unmarked), so a game
// finished in a headset shows up here. Written straight to storage to avoid syncing again.
async function syncNow() {
  const a = currentAccount();
  if (!a) return null;
  const local = loadProgress();
  const out = await accountCall({ action: "sync", key: a.key, progress: { topics: local.topics, games: local.games } });
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify({ v: 2, ...out.progress })); } catch (e) { /* kept in the account */ }
  return out.progress;
}

// Called by saveProgress (course.js). Waits a moment so a burst of marks is one call.
let syncTimer = null;
function onProgressSaved() {
  if (!currentAccount()) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => syncNow().catch((e) => console.warn("Progress not synced:", e.message)), 800);
}
