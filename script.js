const STORAGE_KEY = "caretime-data-v1";
const defaults = {medicines:[],appointments:[],habits:[
  {id:1,name:"Drink water",detail:"Stay hydrated during the day",icon:"💧",done:false},
  {id:2,name:"Take a short walk",detail:"Add gentle movement to your day",icon:"🚶",done:false},
  {id:3,name:"Get enough sleep",detail:"Follow a regular sleep routine",icon:"🌙",done:false}
],profile:{name:"",email:""}};
let data = loadData();
let currentType = "";
let alertHistory = {};
let swRegistration = null;
let deferredInstallPrompt = null;
const $ = s => document.querySelector(s);
function loadData(){try{return {...defaults,...JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}")}}catch(e){return structuredClone(defaults)}}
function saveData(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(data));renderAll()}catch(e){toast("Unable to save. Device storage may be full.");}}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2400)}
function todayISO(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function showPage(id){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===id));document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===id));$("#page-title").textContent=({dashboard:"Dashboard",medicines:"Medicine reminders",appointments:"Appointments",habits:"Daily health",profile:"Profile"})[id];}
document.querySelectorAll(".nav-link").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.go)));
function empty(text){return `<div class="empty">${text}</div>`}
function renderAll(){renderDashboard();renderMedicines();renderAppointments();renderHabits();$("#profile-name").value=data.profile.name||"";$("#profile-email").value=data.profile.email||"";$("#avatar").textContent=(data.profile.name||"U").charAt(0).toUpperCase();$("#profile-name").closest(".profile-panel").querySelector(".profile-avatar").textContent=(data.profile.name||"U").charAt(0).toUpperCase()}
function renderDashboard(){
 $("#medicine-count").textContent=data.medicines.length;$("#appointment-count").textContent=data.appointments.length;$("#habit-count").textContent=data.habits.filter(h=>!h.done).length;
 const items=[...data.medicines.map(x=>({name:x.name,detail:`${x.dose} · Medicine`,time:x.time,icon:"＋"})),...data.appointments.filter(x=>x.date>=todayISO()).map(x=>({name:x.doctor,detail:`Appointment · ${x.date}`,time:x.time,icon:"▣"}))].sort((a,b)=>(a.time||"").localeCompare(b.time||""));
 $("#today-list").innerHTML=items.length?items.map(x=>`<div class="reminder-row"><div class="row-icon">${x.icon}</div><div class="row-main"><b>${escapeHTML(x.name)}</b><small>${escapeHTML(x.detail)}</small></div><span class="row-time">${escapeHTML(x.time||"")}</span></div>`).join(""):empty("No reminders yet. Add a medicine or appointment to get started.");
}
function renderMedicines(){$("#medicine-list").innerHTML=data.medicines.length?data.medicines.map(x=>`<div class="data-row"><div class="row-icon">＋</div><div class="data-info"><b>${escapeHTML(x.name)}</b><small>${escapeHTML(x.dose)} · ${escapeHTML(x.time)} · ${escapeHTML(x.frequency)}</small></div><button class="delete-btn" data-delete="medicines" data-id="${x.id}">Remove</button></div>`).join(""):empty("No medicine reminders added yet.") }
function renderAppointments(){$("#appointment-list").innerHTML=data.appointments.length?data.appointments.slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).map(x=>`<div class="data-row"><div class="row-icon">▣</div><div class="data-info"><b>${escapeHTML(x.doctor)}</b><small>${escapeHTML(x.date)} at ${escapeHTML(x.time)} · ${escapeHTML(x.reason)}</small></div><button class="delete-btn" data-delete="appointments" data-id="${x.id}">Remove</button></div>`).join(""):empty("No appointments added yet.") }
function renderHabits(){$("#habit-list").innerHTML=data.habits.map(x=>`<article class="habit-card ${x.done?"done":""}"><div class="habit-icon">${x.icon||"♡"}</div><h3>${escapeHTML(x.name)}</h3><p>${escapeHTML(x.detail||"Daily health habit")}</p><button data-habit="${x.id}">${x.done?"✓ Completed · Undo":"Mark as complete"}</button></article>`).join("")}
document.addEventListener("click",e=>{const del=e.target.closest("[data-delete]");if(del){data[del.dataset.delete]=data[del.dataset.delete].filter(x=>String(x.id)!==del.dataset.id);saveData();toast("Reminder removed.")}const habit=e.target.closest("[data-habit]");if(habit){const h=data.habits.find(x=>String(x.id)===habit.dataset.habit);h.done=!h.done;saveData()}});
function field(label,name,type="text",placeholder="",required=true){return `<label class="field-label">${label}<input class="field-input" name="${name}" type="${type}" placeholder="${placeholder}" ${required?"required":""}></label>`}
function openDialog(type){currentType=type;const isMed=type==="medicines",isAppt=type==="appointments";$("#dialog-title").textContent=isMed?"Add medicine reminder":isAppt?"Add doctor appointment":"Add daily habit";
 let fields=isMed?field("Medicine name","name","text","e.g. Vitamin tablet")+field("Dose / instructions","dose","text","e.g. 1 tablet")+field("Reminder time","time","time")+`<label class="field-label">Frequency<select class="field-input" name="frequency"><option>Once daily</option><option>Weekdays</option><option>Weekends</option><option>One time</option></select></label>`:isAppt?field("Doctor / clinic name","doctor","text","e.g. Dr. Silva")+field("Appointment date","date","date")+field("Appointment time","time","time")+field("Reason for visit","reason","text","e.g. General check-up",false):field("Habit name","name","text","e.g. Stretching")+field("Short description","detail","text","e.g. Stretch for five minutes",false);
 $("#dialog-fields").innerHTML=fields;$("#item-dialog").showModal()}
$("#add-medicine").addEventListener("click",()=>openDialog("medicines"));$("#add-appointment").addEventListener("click",()=>openDialog("appointments"));$("#add-habit").addEventListener("click",()=>openDialog("habits"));
$("#save-item").addEventListener("click",e=>{e.preventDefault();const form=$("#item-form");if(!form.reportValidity())return;const obj=Object.fromEntries(new FormData(form).entries());obj.id=Date.now();if(currentType==="medicines")obj.createdDate=todayISO();if(currentType==="habits"){obj.icon="♡";obj.done=false}data[currentType].push(obj);saveData();$("#item-dialog").close();toast("Saved successfully.")});
$("#save-profile").addEventListener("click",()=>{data.profile={name:$("#profile-name").value.trim(),email:$("#profile-email").value.trim()};saveData();toast("Profile saved.")});
async function sendCareTimeNotification(title, body, tag){
 
async function sendCareTimeNotification(title, body, tag) {
  if (!("Notification" in window)) {
    console.error("Notifications not supported");
    return false;
  }

  if (Notification.permission !== "granted") {
    console.error("Notification permission not granted");
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.ready;

    await registration.showNotification(title, {
      body: body,
      tag: tag,
      renotify: false
    });

    return true;
  } catch (err) {
    console.error("Notification failed:", err);
    return false;
  }
}

$("#enable-notifications").addEventListener("click",async()=>{
  if(!("Notification" in window)){toast("This browser does not support notifications.");return}
  if(!window.isSecureContext){toast("Notifications require HTTPS or localhost.");return}
  const result=await Notification.requestPermission();
  $("#notification-status").textContent=result==="granted"?"Notifications enabled on this device.":"Permission not granted. Change it in browser site settings.";
  toast($("#notification-status").textContent);
});
$("#test-notification").addEventListener("click",async()=>{
  if(!("Notification" in window)){toast("Notifications are not supported.");return}
  if(Notification.permission!=="granted"){
    const permission=await Notification.requestPermission();
    if(permission!=="granted"){toast("Please allow notifications first.");return}
  }
  const sent=await sendCareTimeNotification("CareTime test notification","Notifications are working on this device.","caretime-test");
  toast(sent?"Test notification sent.":"Could not send notification.");
});
function shouldNotifyMedicine(m, date, day){
  const frequency=(m.frequency||"Once daily").toLowerCase();
  if(frequency==="weekdays" && (day===0||day===6)) return false;
  if(frequency==="weekends" && day!==0&&day!==6) return false;
  if(frequency==="one time" && m.createdDate && m.createdDate!==date) return false;
  return true;
}
async function checkReminders(){
  if(!("Notification" in window)||Notification.permission!=="granted")return;
  const now=new Date(),date=todayISO(),time=`${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`;
  data.medicines.forEach(m=>{
    const key=`medicine-${date}-${time}-${m.id}`;
    if(m.time===time&&shouldNotifyMedicine(m,date,now.getDay())&&!alertHistory[key]){
      sendCareTimeNotification("CareTime medicine reminder",`Time for ${m.name} (${m.dose}).`,key);
      alertHistory[key]=true;
    }
  });
  data.appointments.forEach(a=>{
    const key=`appointment-${a.date}-${a.time}-${a.id}`;
    if(a.date===date&&a.time===time&&!alertHistory[key]){
      sendCareTimeNotification("CareTime appointment reminder",`Appointment: ${a.doctor}.`,key);
      alertHistory[key]=true;
    }
  });
}
window.addEventListener("beforeinstallprompt",e=>{
  e.preventDefault();deferredInstallPrompt=e;
  $("#install-app").hidden=false;$("#install-from-profile").hidden=false;
});
async function installCareTime(){
  if(!deferredInstallPrompt){toast("Use your browser menu and choose Install app or Add to Home Screen.");return}
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt=null;$("#install-app").hidden=true;$("#install-from-profile").hidden=true;
}
$("#install-app").addEventListener("click",installCareTime);
$("#install-from-profile").addEventListener("click",installCareTime);
if("serviceWorker" in navigator && window.isSecureContext){
  navigator.serviceWorker.register("./service-worker.js").then(reg=>{swRegistration=reg}).catch(err=>console.warn("Service worker registration failed",err));
}
if("Notification" in window){
  $("#notification-status").textContent=Notification.permission==="granted"?"Notifications are enabled.":Notification.permission==="denied"?"Notifications are blocked in browser settings.":"Notifications are not enabled.";
}
$("#today-label").textContent=new Date().toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric",year:"numeric"});
renderAll();checkReminders();setInterval(checkReminders,15000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkReminders()});
