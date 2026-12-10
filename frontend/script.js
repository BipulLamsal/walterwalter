import { API } from "./api.js";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
// the backend only accepts avatars for names made of these characters
const AVATAR_SAFE = /^[A-Za-z0-9_-]{1,50}$/;

const form = document.getElementById("user-form");
const nameInput = document.getElementById("name");
const avatarInput = document.getElementById("avatar");
const message = document.getElementById("message");
const list = document.getElementById("users");

function show(text, ok) {
  message.textContent = text;
  message.className = ok ? "ok" : "error";
}

async function errorMessage(res, fallback) {
  if (res.status === 413) return "Image is over 5 MB.";
  const err = await res.json().catch(() => ({}));
  const msg = Array.isArray(err.message) ? err.message.join(", ") : err.message;
  return msg || fallback;
}

async function loadUsers() {
  try {
    const res = await fetch(`${API}/users`);
    if (!res.ok) throw new Error();
    const users = await res.json();
    list.replaceChildren(...users.map(userRow));
  } catch {
    show("Can't reach the backend.", false);
  }
}

function userRow({ name, count }) {
  const li = document.createElement("li");

  const img = document.createElement("img");
  img.alt = "";
  // cache-buster so a new upload shows straight away
  img.src = `${API}/users/${encodeURIComponent(name)}/avatar?v=${Date.now()}`;
  img.onerror = () => { img.onerror = null; img.removeAttribute("src"); };

  const label = document.createElement("span");
  label.textContent = `${name} (${count})`;

  li.append(img, label);
  return li;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = nameInput.value.trim();
  const file = avatarInput.files[0];
  if (!name) return;

  if (file) {
    if (file.size > MAX_AVATAR_BYTES) return show("Image is over 5 MB.", false);
    if (!AVATAR_SAFE.test(name)) {
      return show("For an avatar, the name can only have letters, numbers, - and _.", false);
    }
  }

  try {
    const res = await fetch(`${API}/users/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) return show(await errorMessage(res, "Couldn't save the name."), false);

    if (file) {
      const body = new FormData();
      body.append("avatar", file);
      const up = await fetch(`${API}/users/${encodeURIComponent(name)}/avatar`, { method: "POST", body });
      if (!up.ok) return show(await errorMessage(up, "Name saved, but the avatar upload failed."), false);
    }
  } catch {
    return show("Can't reach the backend.", false);
  }

  show(file ? `Saved ${name} with avatar.` : `Saved ${name}.`, true);
  form.reset();
  loadUsers();
});

loadUsers();
