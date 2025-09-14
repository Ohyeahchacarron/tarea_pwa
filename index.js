const db = new Dexie("ContactsDB");
db.version(1).stores({
  contacts: "++id, name, phone, email, createdAt"
});

const form = document.querySelector("#contact-form");
const nameInput = document.querySelector("#name");
const phoneInput = document.querySelector("#phone");
const emailInput = document.querySelector("#email");
const listEl = document.querySelector("#contacts");
const emptyEl = document.querySelector("#empty");
const searchInput = document.querySelector("#search");

const sanitize = (s = "") =>
  String(s).replace(/[&<>"'`=\/]/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "/": "&#x2F;", "`": "&#x60;", "=": "&#x3D;" }[c])
  );

async function renderContacts(filterText = "") {
  const q = filterText.trim().toLowerCase();
  let contacts = await db.contacts.reverse().toArray();

  if (q) {
    contacts = contacts.filter((c) =>
      [c.name, c.phone, c.email].some((v) => (v || "").toLowerCase().includes(q))
    );
  }

  emptyEl.hidden = contacts.length !== 0;

  listEl.innerHTML = contacts
    .map(
      (c) => `
      <tr data-id="${c.id}">
        <td data-field="name"><span>${sanitize(c.name)}</span></td>
        <td data-field="phone"><span>${sanitize(c.phone)}</span></td>
        <td data-field="email"><span>${sanitize(c.email)}</span></td>
      </tr>`
    )
    .join("");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const email = emailInput.value.trim();

  if (!name || !phone || !email) return;

  await db.contacts.add({ name, phone, email, createdAt: Date.now() });
  form.reset();
  nameInput.focus();
  renderContacts(searchInput.value);
});

searchInput.addEventListener("input", () => renderContacts(searchInput.value));

window.addEventListener("load", () => renderContacts());
