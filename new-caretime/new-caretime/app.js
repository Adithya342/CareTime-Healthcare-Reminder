
import { auth, db } from "../../firebase-config.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

onAuthStateChanged(auth, (user) => {
  if (!user) {
    console.log("User is not logged in");
    return;
  }

  console.log("User logged in:", user.email);
alert("Dashboard loading...");
  const card = document.querySelector(".card");

  card.innerHTML = `
    <h1>CareTime</h1>
    <p class="subtitle">Your Healthcare Dashboard</p>

    <p>Welcome, ${user.email}</p>

    <hr style="margin:20px 0">

    <h2>Add Medicine Reminder</h2>
<button type="button" id="enableNotificationsButton" class="secondary">
  Enable Notifications
</button>

<button type="button" id="demoNotificationButton">
  Test Demo Notification (10 seconds)
</button>
    <form id="medicineForm">
      <label>Medicine Name</label>
      <input id="medicineName" type="text"
        placeholder="Enter medicine name" required>

      <label>Reminder Time</label>
      <input id="medicineTime" type="time" required>

      <button type="submit">Add Medicine</button>
    </form>

    <h2 style="margin-top:25px">My Medicines</h2>
    <div id="medicineList">Loading...</div>

<h2 style="margin-top:25px">Doctor Appointment</h2>

<form id="appointmentForm">

  <label>Doctor Name</label>
  <input id="doctorName" type="text"
    placeholder="Enter doctor name" required>

  <label>Hospital / Clinic</label>
  <input id="hospitalName" type="text"
    placeholder="Enter hospital name" required>

  <label>Appointment Date</label>
  <input id="appointmentDate" type="date" required>

  <label>Appointment Time</label>
  <input id="appointmentTime" type="time" required>

  <button type="submit">Add Appointment</button>

</form>

<h2 style="margin-top:25px">My Appointments</h2>
<div id="appointmentList">Loading...</div>

    <button id="logoutButton" class="secondary">
      Logout
    </button>
  `;
document.getElementById("enableNotificationsButton")
  .addEventListener("click", async () => {
    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      alert("Notifications enabled!");
    } else {
      alert("Please allow notifications.");
    }
  });

document.getElementById("demoNotificationButton")
  .addEventListener("click", () => {
    if (Notification.permission !== "granted") {
      alert("Please enable notifications first.");
      return;
    }

    setTimeout(() => {
      new Notification("CareTime Reminder", {
        body: "Demo: Time to take your medicine."
      });
    }, 10000);

    alert("Demo notification will appear in 10 seconds!");
  });
  const medicineCollection = collection(
    db,
    "users",
    user.uid,
    "medicines"
  );
const appointmentCollection = collection(
  db,
  "users",
  user.uid,
  "appointments"
);
  document.getElementById("medicineForm")
    .addEventListener("submit", async (event) => {
      event.preventDefault();

      const name = document.getElementById("medicineName").value;
      const time = document.getElementById("medicineTime").value;

      try {
        await addDoc(medicineCollection, {
          name: name,
          time: time,
          createdAt: serverTimestamp()
        });

        document.getElementById("medicineForm").reset();
        alert("Medicine added successfully!");
      } catch (error) {
        alert("Error: " + error.message);
      }
    });

document.getElementById("appointmentForm")
  .addEventListener("submit", async (event) => {
    event.preventDefault();

    const doctor = document.getElementById("doctorName").value;
    const hospital = document.getElementById("hospitalName").value;
    const date = document.getElementById("appointmentDate").value;
    const time = document.getElementById("appointmentTime").value;

    try {
      await addDoc(appointmentCollection, {
        doctor: doctor,
        hospital: hospital,
        date: date,
        time: time,
        createdAt: serverTimestamp()
      });

      document.getElementById("appointmentForm").reset();
      alert("Appointment added successfully!");

    } catch (error) {
      alert("Appointment error: " + error.message);
    }
  });

  const medicineQuery = query(
    medicineCollection,
    orderBy("createdAt", "desc")
  );
let medicinesForReminders = [];
const notifiedToday = new Set();

let lastCheckedMinute = "";

setInterval(() => {
  if (!("Notification" in window)) return;
  if (Notification.permission !== "granted") return;

  const now = new Date();
  const currentTime = now.toTimeString().slice(0, 5);

  const todayKey =
    now.getFullYear() + "-" +
    now.getMonth() + "-" +
    now.getDate();

  if (lastCheckedMinute === todayKey + "-" + currentTime) return;

  lastCheckedMinute = todayKey + "-" + currentTime;

  medicinesForReminders.forEach((medicine) => {
    const reminderKey = medicine.id + "-" + todayKey;

    if (
      medicine.time === currentTime &&
      !notifiedToday.has(reminderKey)
    ) {
      new Notification("CareTime Medicine Reminder", {
        body: "Time to take " + medicine.name
      });

      notifiedToday.add(reminderKey);
    }
  });
}, 1000);
  
const appointmentQuery = query(
  appointmentCollection,
  orderBy("date", "asc")
);

onSnapshot(appointmentQuery, (snapshot) => {
  const list = document.getElementById("appointmentList");

  if (!list) return;

  list.innerHTML = "";

  if (snapshot.empty) {
    list.textContent = "No appointments added yet.";
    return;
  }

  snapshot.forEach((appointmentDoc) => {
    const appointment = appointmentDoc.data();

    const item = document.createElement("div");
    item.style.padding = "12px";
    item.style.marginTop = "10px";
    item.style.background = "#e8f7f5";
    item.style.borderRadius = "8px";

    const details = document.createElement("p");
    details.textContent =
      appointment.doctor + " - " +
      appointment.hospital + " - " +
      appointment.date + " - " +
      appointment.time;

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.style.background = "#e74c3c";

    deleteButton.addEventListener("click", async () => {
      if (!confirm("Delete this appointment?")) return;

      try {
        await deleteDoc(
          doc(db, "users", user.uid, "appointments", appointmentDoc.id)
        );
        alert("Appointment deleted successfully!");
      } catch (error) {
        alert("Delete error: " + error.message);
      }
    });

    item.appendChild(details);
    item.appendChild(deleteButton);
    list.appendChild(item);
  });
});

  onSnapshot(medicineQuery, (snapshot) => {
    const list = document.getElementById("medicineList");

    if (!list) return;

    list.innerHTML = "";
medicinesForReminders = snapshot.docs.map((doc) => ({
  id: doc.id,
  ...doc.data()
}));
    if (snapshot.empty) {
      list.textContent = "No medicines added yet.";
      return;
    }

   snapshot.forEach((medicineDoc) => {
  const medicine = medicineDoc.data();

      const item = document.createElement("div");
      item.style.padding = "12px";
      item.style.marginTop = "10px";
      item.style.background = "#e8f7f5";
      item.style.borderRadius = "8px";

      const medicineText = document.createElement("span");
medicineText.textContent =
  medicine.name + " - " + medicine.time;

const deleteButton = document.createElement("button");
deleteButton.textContent = "Delete";
deleteButton.style.marginLeft = "10px";
deleteButton.style.background = "#e74c3c";

deleteButton.addEventListener("click", async () => {
  const confirmDelete = confirm("Delete this medicine?");

  if (!confirmDelete) return;

  try {
    await deleteDoc(doc(db, "users", user.uid, "medicines", medicineDoc.id));
    alert("Medicine deleted successfully!");
  } catch (error) {
    alert("Delete error: " + error.message);
  }
});

item.appendChild(medicineText);
item.appendChild(deleteButton);

      list.appendChild(item);
    });
  });

  document.getElementById("logoutButton")
    .addEventListener("click", async () => {
      await signOut(auth);
      location.reload();
    });
});
 
