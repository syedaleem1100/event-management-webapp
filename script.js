// ===== INITIAL DATA =====
const initialEvents = [
  {
    id: 1,
    name: "Annual Tech Summit 2025",
    date: "2025-11-15",
    description: "A premier gathering of tech innovators, developers, and entrepreneurs to explore the future of AI and software."
  },
  {
    id: 2,
    name: "Web Dev Workshop",
    date: "2025-08-22",
    description: "Hands-on workshop covering modern HTML, CSS, and JavaScript best practices for beginners and intermediates."
  },
  {
    id: 3,
    name: "Startup Networking Night",
    date: "2025-12-05",
    description: "Connect with local founders, investors, and builders over an informal evening of networking and pitching."
  },
  {
    id: 4,
    name: "UI/UX Design Bootcamp",
    date: "2024-06-10",
    description: "An intensive two-day bootcamp covering user research, wireframing, prototyping, and usability testing."
  },
  {
    id: 5,
    name: "Open Source Hackathon",
    date: "2024-09-18",
    description: "48 hours of building, learning, and collaborating on open source projects with contributors worldwide."
  }
];

// ===== STATE =====
let events = [...initialEvents];
let nextId = initialEvents.length + 1;

// ===== DOM REFS =====
const form        = document.getElementById('eventForm');
const nameInput   = document.getElementById('eventName');
const dateInput   = document.getElementById('eventDate');
const descInput   = document.getElementById('eventDesc');
const warning     = document.getElementById('formWarning');
const grid        = document.getElementById('eventsGrid');
const countBadge  = document.getElementById('eventCount');
const noEvents    = document.getElementById('noEvents');
const searchInput = document.getElementById('searchInput');
const footerYear  = document.getElementById('footerYear');

// ===== FOOTER YEAR =====
footerYear.textContent = new Date().getFullYear();

// ===== HELPERS =====
function isPast(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(dateStr) < today;
}

function formatDate(dateStr) {
  const [year, month, day] = dateStr.split('-');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${months[parseInt(month,10)-1]} ${parseInt(day,10)}, ${year}`;
}

function sortByDate(arr) {
  return [...arr].sort((a, b) => new Date(a.date) - new Date(b.date));
}

// ===== RENDER =====
function renderEvents(list) {
  grid.innerHTML = '';

  if (list.length === 0) {
    noEvents.classList.remove('hidden');
    countBadge.textContent = 0;
    return;
  }

  noEvents.classList.add('hidden');
  countBadge.textContent = list.length;

  list.forEach((ev, index) => {
    const past = isPast(ev.date);
    const card = document.createElement('div');
    card.className = `event-card${past ? ' past' : ''}`;
    card.style.animationDelay = `${index * 0.05}s`;

    card.innerHTML = `
      <div class="event-name">${escapeHTML(ev.name)}</div>
      <div class="event-date">
        📅 ${formatDate(ev.date)}
        ${past ? '<span class="past-tag">Past</span>' : ''}
      </div>
      <div class="event-desc">${escapeHTML(ev.description)}</div>
      <button class="btn-delete" data-id="${ev.id}" aria-label="Delete event ${escapeHTML(ev.name)}">
        🗑 Delete
      </button>
    `;

    grid.appendChild(card);
  });

  // Attach delete listeners
  grid.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', () => deleteEvent(parseInt(btn.dataset.id)));
  });
}

// Prevent XSS
function escapeHTML(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// ===== FILTER (SEARCH) =====
function getFilteredEvents() {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) return sortByDate(events);
  return sortByDate(events).filter(ev =>
    ev.name.toLowerCase().includes(query) ||
    ev.date.includes(query)
  );
}

function refresh() {
  renderEvents(getFilteredEvents());
}

// ===== ADD EVENT =====
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = nameInput.value.trim();
  const date = dateInput.value;
  const desc = descInput.value.trim();

  // Validate
  if (!name || !date || !desc) {
    warning.classList.remove('hidden');
    return;
  }

  warning.classList.add('hidden');

  const newEvent = { id: nextId++, name, date, description: desc };
  events.push(newEvent);

  // Reset form
  form.reset();

  // Refresh (sorted)
  refresh();

  // Scroll to events
  document.querySelector('.events-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// Hide warning as user types
[nameInput, dateInput, descInput].forEach(el => {
  el.addEventListener('input', () => {
    if (nameInput.value.trim() && dateInput.value && descInput.value.trim()) {
      warning.classList.add('hidden');
    }
  });
});

// ===== DELETE EVENT =====
function deleteEvent(id) {
  events = events.filter(ev => ev.id !== id);
  refresh();
}

// ===== SEARCH =====
searchInput.addEventListener('input', refresh);

// ===== INIT =====
refresh();
