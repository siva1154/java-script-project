
let selectedTripId = null;

function getUsers(){
    return JSON.parse(localStorage.getItem("users")) || [];

}
function saveUsers(users){
    localStorage.setItem("users",JSON.stringify(users));
}


//   REGISTER USER
function register() {
  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPassword").value.trim();
  const error = document.getElementById("registerError");

  if (!name || !email || !password) {
    error.textContent = "All fields are required";
    return;
  }

  if (password.length < 6) {
    error.textContent = "Password must be at least 6 characters";
    return;
  }
  const users=getUsers();

  const exists=users.find(user=> user.email ===email);
    if (exists) {
    error.textContent = "Email already registered";
    return;
  }
  users.push({name,email,password});
  saveUsers(users);

  alert("Registration successful! Please login.");
  window.location.href = "login.html";
}

// loginusers

function login() {
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();
  const error = document.getElementById("loginError");

  if (!email || !password) {
    error.textContent = "Email and password required";
    return;
  }

  const users=getUsers();
   const user=users.find(
    u=>u.email === email && u.password === password
   );

     if (!user) {
    error.textContent = "Invalid email or password";
    return;
  }
 localStorage.setItem("loggedInUser", user.email);

  window.location.href = "dashboard.html";
}

//dashboard

function loadDashboard(){
    const email=localStorage.getItem("loggedInUser");
    if(!email) return;

    const users=getUsers();
    const user =users.find(u=>u.email === email);

    if(user){
        const nameEl=document.getElementById("userName");
        if(nameEl){
            nameEl.textContent="hi, "+user.name;
        }
    }
}
document.addEventListener("DOMContentLoaded", loadDashboard);
// protect dashboard witouht login

function protectDashboard(){
    const loggedInUser=localStorage.getItem("loggedInUser");
    if(!loggedInUser){
        window.location.href="login.html";
    }

}
document.addEventListener("DOMContentLoaded", () => {
  if (window.location.pathname.includes("dashboard.html")) {
    protectDashboard();
  }
});

//logout

function logout(){
    localStorage.removeItem("loggedInUser");
    window.location.href="index.html";
}

//create Trip
function getCurrentUser(){
  return localStorage.getItem("loggedInUser");
}

function getTrips(){
  const user=getCurrentUser();
  return JSON.parse(localStorage.getItem(`trips_${user}`)) || [];
}
function saveTrips(trips){
    const user = getCurrentUser();
    localStorage.setItem(`trips_${user}`,JSON.stringify(trips));
}




function createTrip(){
    const tripName = document.getElementById("tripName").value.trim();
  const destination = document.getElementById("destination").value.trim();
  const startDate = document.getElementById("startDate").value;
  const endDate = document.getElementById("endDate").value;
  const error = document.getElementById("tripError");

  if(!tripName || !destination || !startDate || !endDate){
    error.textContent ="All fiels are required";
    return;
  }

  if (new Date(startDate) > new Date(endDate)) {
    error.textContent = "Start date cannot be after end date";
    return;
  }

  const trips=getTrips();
  trips.push({
    id:Date.now(),
    tripName,
    destination,
    startDate,
    endDate,
    owner:getCurrentUser(),
    collaborators: []
  });

  saveTrips(trips);
  alert("Trip saved")
  window.location.href="view-trips.html";
}


//vriw trip
function loadTrips() {
  const upcoming = document.getElementById("upcomingTrips");
  const past = document.getElementById("pastTrips");
  if (!upcoming || !past) return;

  const trips = loadAllTrips(); // owned + shared
  const today = new Date().setHours(0, 0, 0, 0);

  upcoming.innerHTML = "";
  past.innerHTML = "";

  trips.forEach(trip => {
    const start = new Date(trip.startDate).setHours(0, 0, 0, 0);
    const end = new Date(trip.endDate).setHours(0, 0, 0, 0);

    const isShared = trip.sharedBy && trip.sharedBy !== getCurrentUser();

    const card = document.createElement("div");
    card.className = "trip-card";
    if (isShared) card.classList.add("shared");

    card.innerHTML = `
      <h3>${trip.tripName}</h3>
      <p><strong>Destination:</strong> ${trip.destination}</p>
      <p><strong>Dates:</strong> ${trip.startDate} → ${trip.endDate}</p>

      ${isShared ? `
        <div class="shared-info">
          <span class="shared-badge">Shared</span>
          <span class="shared-by">by ${trip.sharedBy}</span>
        </div>
      ` : ""}
    `;
    if (isShared) {
  card.classList.add("shared");
}


    card.addEventListener("click", () => {
      document.querySelectorAll(".trip-card")
        .forEach(c => c.classList.remove("selected"));

      card.classList.add("selected");
      selectedTripId = trip.id;
       localStorage.setItem("selectedTripId", trip.id);
      

      const actions = document.getElementById("tripActions");
      const role = getUserRole(trip);

      if (role === "owner") {
        actions.style.display = "block";
      } else {
        actions.style.display = "none";
      }
    });

    if (today < start) {
      upcoming.appendChild(card); 
    } else if (today >= start && today <= end) {
      upcoming.appendChild(card); 
    } else {
      past.appendChild(card);
    }
  });
  
}


document.addEventListener("DOMContentLoaded", loadTrips);


//checlist
function getSelectedTripId() {
  
  return localStorage.getItem("selectedTripId");
  
}

function getTripChecklist() {
  const tripId = getSelectedTripId();
  if (!tripId) return [];
  return JSON.parse(localStorage.getItem(`checklist_${tripId}`)) || [];
}

function saveTripChecklist(items) {
  const tripId = getSelectedTripId();
  if (!tripId) return;
  localStorage.setItem(`checklist_${tripId}`, JSON.stringify(items));
}

function getCurrentTrip() {
  const tripId = getSelectedTripId();
  if (!tripId) return null;

  const allTrips = loadAllTrips();
  return allTrips.find(t => t.id == tripId);
}


function addChecklistItem() {
  const trip = getCurrentTrip();
  if (!trip) {
    alert("Select a trip first");
    return;
  }

  const role = getUserRole(trip);
  if (role === "viewer") {
    alert("You have view-only access");
    return;
  }

  const input = document.getElementById("checklistInput");
  const text = input.value.trim();
  if (!text) return;

  const items = getTripChecklist();
  items.push({
    id: Date.now(),
    text,
    completed: false
  });

  saveTripChecklist(items);
  input.value = "";
  renderChecklist();

  trip.collaborators.forEach(c => {
  addNotification(c.email, {
    id: Date.now(),
    user: c.email,
    type: "task",
    tripId: trip.id,
    message: `New checklist item added in "${trip.tripName}"`,
    read: false,
    createdAt: new Date().toISOString()
  });
});

}



function renderChecklist() {
  const list = document.getElementById("checklistItems");
  if (!list) return;

  const trip = getCurrentTrip();
  if (!trip) {
    list.innerHTML = "<li>Select a trip to view checklist</li>";
    return;
  }

  const role = getUserRole(trip);
  const items = getTripChecklist();

  list.innerHTML = "";

  items.forEach(item => {
    const li = document.createElement("li");
    li.className = "checklist-item" + (item.completed ? " completed" : "");

    li.innerHTML = `
      <span>${item.text}</span>
      <div class="item-actions">
        ${role !== "viewer" ? `
          <button onclick="mark(${item.id})">✔</button>
          <button onclick="editItem(${item.id})">✏</button>
          <button onclick="deleteItem(${item.id})">🗑</button>
        ` : ""}
      </div>
    `;

    list.appendChild(li);
  });

  const addBar = document.querySelector(".checklist-add");
  if (addBar) {
    addBar.style.display = role === "viewer" ? "none" : "flex";
  }
}



function mark(id) {
  const trip = getCurrentTrip();
  if (getUserRole(trip) === "viewer") return;

  const items = getTripChecklist();
  const item = items.find(i => i.id === id);
  item.completed = !item.completed;

  saveTripChecklist(items);
  renderChecklist();
}

function editItem(id) {
  const trip = getCurrentTrip();
  if (getUserRole(trip) === "viewer") return;

  const items = getTripChecklist();
  const item = items.find(i => i.id === id);

  const newText = prompt("Edit item", item.text);
  if (!newText) return;

  item.text = newText;
  saveTripChecklist(items);
  renderChecklist();
}

function deleteItem(id) {
  const trip = getCurrentTrip();
  if (getUserRole(trip) === "viewer") return;

  if (!confirm("Delete this item?")) return;

  let items = getTripChecklist();
  items = items.filter(i => i.id !== id);
  saveTripChecklist(items);
  renderChecklist();
}
document.addEventListener("DOMContentLoaded", () => {
  if (window.location.pathname.includes("checklist.html")) {
    renderChecklist();
  }
});


// //cplloboration

function inviteCollaborator(tripId,email,role){
  const trips=getTrips()
  const trip=trips.find(ele=>ele.id===tripId);

  if(trip.owner!==getCurrentUser()){
     alert("Only owner can invite collaborators");
    return;
  }
  
   if (email === trip.owner) {
    alert("Owner cannot be collaborator");
    return;
  }

  const exists = trip.collaborators.find(c => c.email === email);
  if (exists) {
    alert("Already a collaborator");
    return;
  }

  trip.collaborators.push({ email, role });

  saveTrips(trips);
  addSharedTripForUser(email, trip);

  alert("Collaborator invited");

  addNotification(email, {
  id: Date.now(),
  user: email,
  type: "collaboration",
  tripId: trip.id,
  message: `You were added to trip "${trip.tripName}" by ${trip.owner}`,
  read: false,
  createdAt: new Date().toISOString()
});

}

function getSharedTrips(email) {
  return JSON.parse(localStorage.getItem(`sharedTrips_${email}`)) || [];
}

function addSharedTripForUser(email, trip) {
  const shared = getSharedTrips(email);

  shared.push({
    ...trip,
    sharedBy: trip.owner
  });

  localStorage.setItem(`sharedTrips_${email}`, JSON.stringify(shared));
}



function loadAllTrips() {
  const ownedTrips = getTrips();
  const sharedTrips = getSharedTrips(getCurrentUser());

  return [...ownedTrips, ...sharedTrips];
}

function getUserRole(trip) {
  const user = getCurrentUser();

  if (trip.owner === user) return "owner";

  const collaborator = trip.collaborators.find(c => c.email === user);
  return collaborator ? collaborator.role : null;
}



window.addEventListener("storage", (event) => {
  if (event.key?.includes("trips_") || event.key?.includes("sharedTrips_")) {
    location.reload(); // simplest real-time sync
  }
});


function shareTrip() {
  if (!selectedTripId) {
    alert("Please select a trip first");
    return;
  }

  const email = document.getElementById("collabEmail").value.trim();
  const role = document.getElementById("collabRole").value;

  if (!email) {

    alert("Enter collaborator email");
    return;
  }

  inviteCollaborator(selectedTripId, email, role);

  document.getElementById("collabEmail").value = "";
}




//notifications

function getNotifications(user) {
  return JSON.parse(localStorage.getItem(`notifications_${user}`)) || [];
}

function saveNotifications(user, notifications) {
  localStorage.setItem(`notifications_${user}`, JSON.stringify(notifications));
}

function addNotification(user, notification) {
  const notifications = getNotifications(user);
  notifications.unshift(notification); // newest first
  saveNotifications(user, notifications);
}

function checkTripReminders() {
  const user = getCurrentUser();
  if (!user) return;

  const trips = loadAllTrips();
  const today = new Date().setHours(0, 0, 0, 0);

  trips.forEach(trip => {
    const start = new Date(trip.startDate).setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((start - today) / (1000 * 60 * 60 * 24));

    const reminderKey = `tripReminder_${user}_${trip.id}`;

    if (diffDays === 1 && !localStorage.getItem(reminderKey)) {
      addNotification(user, {
        id: Date.now(),
        user,
        type: "trip",
        tripId: trip.id,
        message: `Trip "${trip.tripName}" starts tomorrow`,
        read: false,
        createdAt: new Date().toISOString()
      });

      localStorage.setItem(reminderKey, "true");
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  if (window.location.pathname.includes("dashboard.html")) {
    checkTripReminders();
  }
});


function renderNotifications() {
  const list = document.getElementById("notificationList");
  if (!list) return;

  const user = getCurrentUser();
  let notifications = getNotifications(user);

  list.innerHTML = "";

  if (notifications.length === 0) {
    list.innerHTML = "<li>No notifications</li>";
    updateNotificationBadge();
    return;
  }

  notifications.forEach((n, index) => {
    const li = document.createElement("li");
    li.className = "notification-item" + (n.read ? "" : " unread");

    li.innerHTML = `
      <div class="notification-content">
        <p>${n.message}</p>
        <small>${new Date(n.createdAt).toLocaleString()}</small>
      </div>
      <button class="delete-notification">✖</button>
    `;

    li.querySelector(".notification-content").onclick = () => {
      n.read = true;
      saveNotifications(user, notifications);
      renderNotifications();
      updateNotificationBadge();
    };

    li.querySelector(".delete-notification").onclick = (e) => {
      e.stopPropagation();
      deleteNotification(index);
    };

    list.appendChild(li);
  });

  updateNotificationBadge();
}


document.addEventListener("DOMContentLoaded", renderNotifications);


function updateNotificationBadge() {
  const badge = document.getElementById("notificationBadge");
  if (!badge) return;

  const user = getCurrentUser();
  if (!user) return;

  const notifications = getNotifications(user);
  const unreadCount = notifications.filter(n => !n.read).length;

  if (unreadCount > 0) {
    badge.textContent = unreadCount;
    badge.style.display = "inline-block";
  } else {
    badge.style.display = "none";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  updateNotificationBadge();
});

function deleteNotification(index) {
  const user = getCurrentUser();
  let notifications = getNotifications(user);

  notifications.splice(index, 1); // remove one item
  saveNotifications(user, notifications);

  renderNotifications();
  updateNotificationBadge();
}
