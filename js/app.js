/**
 * NutriCook & Fit - Main App Orchestrator (v5 - Personal Trainer Update)
 * Gestisce l'interfaccia SPA, l'autenticazione, la dispensa, il ricettario esteso,
 * la pianificazione pasti flessibile, le schede palestra salvate, la progressione dei carichi
 * (SVG Line Chart), il check-in periodico del peso per TDEE e il feedback ML.
 */

// Stato globale dell'applicazione
const AppState = {
  user: null,
  currentSection: "dashboard",
  activeCookingRecipe: null,
  activeCookingStep: 0,
  activeTimerInterval: null,
  activeTimerSecondsLeft: 0,
  activeTimerIsRunning: false,
  activeTimerDuration: 0,
  selectedRating: 0,
  
  // Stato del piano attivo
  activePlan: null,
  activePlannerSettings: {},
  activeSwapTarget: { dayIndex: 0, slotKey: "" },

  // Esercizi correnti nel builder di allenamento
  workoutBuilderExercises: []
};

// ==================== 1. INIZIALIZZAZIONE & AUTH FLOW ====================

document.addEventListener("DOMContentLoaded", () => {
  initApp();
  setupEventListeners();
});

function initApp() {
  const savedUser = localStorage.getItem("nutricook_user_profile");
  
  if (savedUser) {
    AppState.user = JSON.parse(savedUser);
    showAppShell();
  } else {
    showAuthScreen();
  }
}

function showAuthScreen() {
  document.getElementById("auth-view").style.display = "flex";
  document.getElementById("app-shell").style.display = "none";
  resetRegisterWizard();
}

function showAppShell() {
  document.getElementById("auth-view").style.display = "none";
  document.getElementById("app-shell").style.display = "block";
  
  document.getElementById("user-display-name").innerText = AppState.user.username;
  
  const goalsMap = {
    "dimagrire": "Deficit Calorico (Definizione)",
    "mantenere": "Mantenimento Forma",
    "aumentare": "Surplus Calorico (Massa)"
  };
  document.getElementById("user-display-goal").innerText = goalsMap[AppState.user.goal] || "Massa Muscolare";
  
  navigateToSection("dashboard");
}

let wizardStep = 1;
const wizardAppliances = { oven: false, microwave: false, airfryer: false };

function resetRegisterWizard() {
  wizardStep = 1;
  updateWizardUI();
  const boxes = document.querySelectorAll(".appliance-box");
  boxes.forEach(b => {
    b.classList.remove("selected");
    wizardAppliances[b.dataset.tool] = false;
  });
}

function updateWizardUI() {
  document.querySelectorAll(".wizard-view").forEach(v => v.classList.remove("active"));
  document.getElementById(`wizard-step-${wizardStep}-view`).classList.add("active");
  
  document.querySelectorAll(".wizard-step-indicator").forEach((ind, idx) => {
    ind.classList.remove("active", "complete");
    const num = idx + 1;
    if (num === wizardStep) {
      ind.classList.add("active");
    } else if (num < wizardStep) {
      ind.classList.add("complete");
    }
  });
}

// ==================== 2. EVENT LISTENERS ====================

function setupEventListeners() {
  const toggleAuthSpan = document.getElementById("toggle-auth-mode");
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  
  toggleAuthSpan.addEventListener("click", () => {
    if (loginForm.style.display === "none") {
      loginForm.style.display = "block";
      registerForm.style.display = "none";
      toggleAuthSpan.innerText = "Non hai un account? Registrati ora";
      document.getElementById("auth-subtitle").innerText = "Accedi per pianificare i tuoi pasti ed allenamenti";
    } else {
      loginForm.style.display = "none";
      registerForm.style.display = "block";
      toggleAuthSpan.innerText = "Hai già un account? Accedi";
      document.getElementById("auth-subtitle").innerText = "Configuriamo la tua alimentazione e cucina";
      resetRegisterWizard();
    }
  });

  const burnersSlider = document.getElementById("reg-burners");
  const burnersValText = document.getElementById("burners-val");
  burnersSlider.addEventListener("input", (e) => {
    burnersValText.innerText = e.target.value;
  });

  const applianceBoxes = document.querySelectorAll(".appliance-box");
  applianceBoxes.forEach(box => {
    box.addEventListener("click", () => {
      const tool = box.dataset.tool;
      box.classList.toggle("selected");
      wizardAppliances[tool] = box.classList.contains("selected");
    });
  });

  const nextButtons = document.querySelectorAll(".next-wizard-btn");
  nextButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      if (wizardStep === 1) {
        const username = document.getElementById("reg-username").value.trim();
        const pass = document.getElementById("reg-password").value.trim();
        if (username.length < 2 || pass.length < 4) {
          alert("Inserisci un nome utente e password validi.");
          return;
        }
      }
      wizardStep++;
      updateWizardUI();
    });
  });

  const prevButtons = document.querySelectorAll(".prev-wizard-btn");
  prevButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      wizardStep--;
      updateWizardUI();
    });
  });

  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const profile = {
      username: document.getElementById("reg-username").value.trim(),
      password: document.getElementById("reg-password").value.trim(),
      burners: Number(document.getElementById("reg-burners").value),
      oven: wizardAppliances.oven,
      microwave: wizardAppliances.microwave,
      airfryer: wizardAppliances.airfryer,
      gender: document.getElementById("reg-gender").value,
      age: Number(document.getElementById("reg-age").value),
      height: Number(document.getElementById("reg-height").value),
      weight: Number(document.getElementById("reg-weight").value),
      activityLevel: document.getElementById("reg-activity").value,
      goal: document.getElementById("reg-goal").value
    };

    localStorage.setItem("nutricook_user_profile", JSON.stringify(profile));
    AppState.user = profile;
    showAppShell();
  });

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("login-username").value.trim();
    const password = document.getElementById("login-password").value.trim();

    const saved = localStorage.getItem("nutricook_user_profile");
    if (saved) {
      const prof = JSON.parse(saved);
      if (prof.username === username && prof.password === password) {
        AppState.user = prof;
        showAppShell();
        return;
      }
    }
    
    if (username === "luca" && password === "pass") {
      const demoProfile = {
        username: "luca",
        password: "pass",
        burners: 4,
        oven: true,
        microwave: true,
        airfryer: true,
        gender: "M",
        age: 24,
        height: 180,
        weight: 78,
        activityLevel: "moderato",
        goal: "aumentare"
      };
      localStorage.setItem("nutricook_user_profile", JSON.stringify(demoProfile));
      AppState.user = demoProfile;
      showAppShell();
    } else {
      alert("Credenziali non valide. Usa luca / pass o registrati.");
    }
  });

  document.getElementById("sidebar-logout").addEventListener("click", () => {
    if (confirm("Vuoi davvero uscire?")) {
      localStorage.removeItem("nutricook_user_profile");
      AppState.user = null;
      showAuthScreen();
    }
  });

  // --- SPA NAVIGATION ---
  const navItems = document.querySelectorAll(".nav-item, .mobile-nav-item");
  navItems.forEach(item => {
    item.addEventListener("click", () => {
      navigateToSection(item.dataset.section);
    });
  });

  document.getElementById("dash-go-recipes-btn").addEventListener("click", () => {
    navigateToSection("recipes");
  });

  // --- PANTRY ---
  const pantryForm = document.getElementById("add-pantry-form");
  const pantryIngSelect = document.getElementById("pantry-ing-select");
  
  pantryIngSelect.addEventListener("change", () => {
    const ingData = window.INGREDIENT_DATA[pantryIngSelect.value];
    document.getElementById("pantry-unit-display").innerText = ingData ? ingData.unit : "g";
  });

  pantryForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = pantryIngSelect.value;
    const qty = Number(document.getElementById("pantry-ing-qty").value);
    
    window.PLANNER.updatePantryItem(name, qty);
    pantryForm.reset();
    document.getElementById("pantry-unit-display").innerText = "g";
    renderPantryView();
  });

  // --- RECIPES ---
  document.getElementById("recipe-search-input").addEventListener("input", renderRecipesView);

  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderRecipesView();
    });
  });

  // --- PLANNER ---
  document.getElementById("btn-generate-plan").addEventListener("click", () => {
    const numDays = Number(document.getElementById("planner-num-days").value);
    
    const colTime = Number(document.getElementById("play-col-time").value);
    const praTime = Number(document.getElementById("play-pra-time").value);
    const spuTime = Number(document.getElementById("play-spu-time").value);
    const cenTime = Number(document.getElementById("play-cen-time").value);

    const schChks = document.querySelectorAll(".schiscetta-chk:checked");
    const schDays = Array.from(schChks).map(el => Number(el.value));

    const schMode = document.getElementById("planner-schiscetta-mode").value;

    const settings = {
      colazioneMax: colTime,
      pranzoMax: praTime,
      spuntinoMax: spuTime,
      cenaMax: cenTime,
      schiscettaDays: schDays,
      schiscettaMode: schMode
    };

    AppState.activePlannerSettings = settings;

    const plan = window.PLANNER.generateCalendarPlan(numDays, AppState.user, settings);
    AppState.activePlan = plan;
    
    renderCalendarPlanResults(plan);
  });

  document.getElementById("btn-reset-planner").addEventListener("click", () => {
    document.getElementById("planner-setup-view").style.display = "block";
    document.getElementById("planner-results-view").style.display = "none";
  });

  // Swap Modal close
  document.getElementById("btn-close-swap-modal").addEventListener("click", () => {
    document.getElementById("swap-modal-overlay").classList.remove("active");
  });

  // --- GYM / PT SUB-TABS ---
  const subTabBtns = document.querySelectorAll(".sub-tab-btn");
  subTabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      subTabBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const targetTab = btn.dataset.tab;
      document.querySelectorAll(".sub-tab-panel").forEach(panel => {
        panel.classList.remove("active");
        if (panel.id === `panel-${targetTab}`) {
          panel.classList.add("active");
        }
      });

      if (targetTab === "fit-stats") {
        renderFitnessCharts();
      }
    });
  });

  // Dynamic Workout Builder Actions & Saved Routines (v5)
  document.getElementById("btn-fit-add-exercise").addEventListener("click", addExerciseToBuilder);
  document.getElementById("workout-session-form").addEventListener("submit", saveGymSession);
  document.getElementById("fit-session-duration").addEventListener("input", recalculateLiveWorkoutStats);
  
  // Gestione caricamento schede salvate
  const routineSelect = document.getElementById("fit-load-routine-select");
  routineSelect.addEventListener("change", (e) => {
    const val = e.target.value;
    if (!val) return;
    
    const routines = window.NUTRITION.getSavedRoutines();
    const match = routines.find(r => r.id === val);
    if (match) {
      // Clona gli esercizi della scheda
      AppState.workoutBuilderExercises = JSON.parse(JSON.stringify(match.exercises));
      document.getElementById("fit-session-name").value = match.name.split(":")[1]?.trim() || match.name;
      renderExerciseBuilder();
    }
  });

  // Gestione salvataggio schede come modello
  document.getElementById("btn-fit-save-routine").addEventListener("click", () => {
    const name = document.getElementById("fit-save-routine-name").value.trim();
    if (!name) {
      alert("Inserisci un nome per il modello della scheda (es: Upper Body A).");
      return;
    }
    
    const success = window.NUTRITION.saveRoutineTemplate(name, AppState.workoutBuilderExercises);
    if (success) {
      alert(`Modello scheda "${name}" salvato con successo!`);
      document.getElementById("fit-save-routine-name").value = "";
      populateRoutineSelectors();
    } else {
      alert("Aggiungi almeno un esercizio valido prima di salvare.");
    }
  });

  // Selettore storico carichi esercizi
  document.getElementById("fit-progression-exercise-select").addEventListener("change", renderExerciseProgressionChart);

  // --- PROFILE ---
  const profBurnersRange = document.getElementById("prof-burners");
  const profBurnersVal = document.getElementById("prof-burners-val");
  profBurnersRange.addEventListener("input", (e) => {
    profBurnersVal.innerText = e.target.value;
  });

  document.getElementById("profile-kitchen-form").addEventListener("submit", (e) => {
    e.preventDefault();
    AppState.user.burners = Number(profBurnersRange.value);
    AppState.user.oven = document.getElementById("prof-oven").checked;
    AppState.user.microwave = document.getElementById("prof-microwave").checked;
    AppState.user.airfryer = document.getElementById("prof-airfryer").checked;
    
    localStorage.setItem("nutricook_user_profile", JSON.stringify(AppState.user));
    alert("Cucina salvata!");
    initProfileView();
  });

  document.getElementById("profile-body-form").addEventListener("submit", (e) => {
    e.preventDefault();
    AppState.user.gender = document.getElementById("prof-gender").value;
    AppState.user.age = Number(document.getElementById("prof-age").value);
    AppState.user.height = Number(document.getElementById("prof-height").value);
    AppState.user.weight = Number(document.getElementById("prof-weight").value);
    AppState.user.activityLevel = document.getElementById("prof-activity").value;
    AppState.user.goal = document.getElementById("prof-goal").value;

    localStorage.setItem("nutricook_user_profile", JSON.stringify(AppState.user));
    alert("Profilo e obiettivi aggiornati!");
    showAppShell();
  });

  // --- COOKING & TIMERS ---
  document.getElementById("btn-timer-toggle").addEventListener("click", toggleStepTimer);
  document.getElementById("btn-timer-reset").addEventListener("click", resetStepTimer);
  document.getElementById("btn-cook-cancel").addEventListener("click", quitCookingSession);
  document.getElementById("btn-cook-prev").addEventListener("click", () => navigateCookingStep(-1));
  document.getElementById("btn-cook-next").addEventListener("click", () => navigateCookingStep(1));
  document.getElementById("btn-cook-complete").addEventListener("click", completeCookingSession);

  // --- RATINGS ---
  const stars = document.querySelectorAll("#rating-stars-container i");
  stars.forEach(star => {
    star.addEventListener("click", () => {
      const rating = parseInt(star.dataset.index);
      AppState.selectedRating = rating;
      stars.forEach(s => {
        const idx = parseInt(s.dataset.index);
        if (idx <= rating) {
          s.classList.remove("fa-regular");
          s.classList.add("fa-solid");
        } else {
          s.classList.remove("fa-solid");
          s.classList.add("fa-regular");
        }
      });
    });
  });

  document.getElementById("btn-submit-rating").addEventListener("click", submitMealRating);
}

// ==================== 3. SPA ROUTING ====================

function navigateToSection(sectionId) {
  AppState.currentSection = sectionId;
  
  document.querySelectorAll(".nav-item, .mobile-nav-item").forEach(item => {
    item.classList.remove("active");
    if (item.dataset.section === sectionId) {
      item.classList.add("active");
    }
  });

  document.querySelectorAll(".app-page").forEach(page => page.classList.remove("active"));
  const targetPage = document.getElementById(`section-${sectionId}`);
  if (targetPage) targetPage.classList.add("active");

  if (sectionId === "dashboard") initDashboardView();
  else if (sectionId === "pantry") renderPantryView();
  else if (sectionId === "recipes") renderRecipesView();
  else if (sectionId === "planner") initPlannerView();
  else if (sectionId === "fitness") initFitnessView();
  else if (sectionId === "profile") initProfileView();
}

// ==================== 4. DASHBOARD VIEW ====================

function initDashboardView() {
  document.getElementById("dash-user-name").innerText = AppState.user.username;
  
  // Controlla alert periodico del peso (v5)
  checkPeriodicWeightCheckin();

  const today = window.NUTRITION.getTodayDateString();
  const summary = window.NUTRITION.getDailySummary(today, AppState.user);
  
  document.getElementById("cal-val-base").innerText = summary.targetBase;
  document.getElementById("cal-val-burned").innerText = summary.burned;
  document.getElementById("cal-val-consumed").innerText = summary.consumed;
  
  const remaining = summary.remaining;
  const remainingEl = document.getElementById("cal-val-remaining");
  remainingEl.innerText = Math.abs(remaining);
  
  const unitLabel = document.getElementById("cal-unit-label");
  if (remaining >= 0) {
    unitLabel.innerText = "kcal rimaste";
    remainingEl.style.color = "var(--color-nutrition)";
  } else {
    unitLabel.innerText = "kcal in eccesso";
    remainingEl.style.color = "var(--color-warning)";
  }

  const circle = document.getElementById("cal-svg-progress");
  const radius = circle.r.baseVal.value;
  const circumference = 2 * Math.PI * radius;
  circle.style.strokeDasharray = `${circumference} ${circumference}`;
  const offset = circumference - (summary.pctConsumed / 100) * circumference;
  circle.style.strokeDashoffset = offset;

  renderDashboardMealsList(today);
  renderDashboardSuggestions();
}

function renderDashboardMealsList(dateStr) {
  const log = window.NUTRITION.getDailyLog(dateStr);
  const container = document.getElementById("dash-meals-log");
  container.innerHTML = "";

  if (log.eaten.length === 0) {
    container.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 20px;">Nessun pasto registrato oggi.</div>`;
    return;
  }

  log.eaten.forEach((meal, idx) => {
    const item = document.createElement("div");
    item.className = "pantry-item";
    item.style.marginBottom = "8px";
    
    const history = window.ML.getEatingHistory();
    const rated = history.find(h => h.recipeId === meal.id);
    const starString = rated ? `<span style="color: #eab308; font-size:12px; margin-left: 8px;">${"★".repeat(rated.rating)}</span>` : "";

    item.innerHTML = `
      <div>
        <div class="pantry-item-name">${meal.name} ${starString}</div>
        <div style="font-size: 12px; color: var(--text-muted);"><i class="fa-solid fa-fire"></i> ${meal.calories} kcal</div>
      </div>
      <button class="btn-icon btn-icon-danger" onclick="removeTodayMeal(${idx})"><i class="fa-solid fa-trash"></i></button>
    `;
    container.appendChild(item);
  });
}

window.removeTodayMeal = function(index) {
  if (confirm("Rimuovere questo pasto?")) {
    const today = window.NUTRITION.getTodayDateString();
    window.NUTRITION.removeEatenMeal(today, index);
    initDashboardView();
  }
};

function renderDashboardSuggestions() {
  const container = document.getElementById("dash-smart-recommendations");
  container.innerHTML = "";

  const pantry = window.PLANNER.getPantry();
  const userTools = {
    burners: AppState.user.burners,
    oven: AppState.user.oven,
    microwave: AppState.user.microwave,
    airfryer: AppState.user.airfryer
  };

  const mlRecommendations = window.ML.getRecommendations();
  
  const filtered = mlRecommendations
    .filter(item => window.PLANNER.isToolsCompatible(item.recipe, userTools))
    .map(item => ({
      ...item,
      match: window.PLANNER.matchRecipe(item.recipe, pantry)
    }));

  filtered.sort((a, b) => {
    if (a.match.matchPct !== b.match.matchPct) {
      return b.match.matchPct - a.match.matchPct;
    }
    return b.score - a.score;
  });

  const topSuggestions = filtered.slice(0, 3);

  if (topSuggestions.length === 0) {
    container.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 10px;">Nessuna ricetta disponibile per i tuoi strumenti.</div>`;
    return;
  }

  topSuggestions.forEach(item => {
    const div = document.createElement("div");
    div.className = "match-item";
    
    let badgeClass = "badge-nutrition";
    let badgeText = "Pronto";
    if (item.match.isEmergencyCookable && !item.match.isCookable) {
      badgeClass = "badge-emergency";
      badgeText = "Emergenza";
    } else if (item.match.matchPct < 100 && item.match.matchPct >= 70) {
      badgeClass = "badge-cooking";
      badgeText = `Manca ${item.match.missingCount} ing.`;
    } else if (item.match.matchPct < 70) {
      badgeClass = "badge-warning";
      badgeText = "Spesa";
    }

    div.innerHTML = `
      <div class="match-info">
        <h4>${item.recipe.name}</h4>
        <div class="match-meta">
          <span><i class="fa-solid fa-fire"></i> ${item.recipe.calories} kcal</span>
          <span><i class="fa-solid fa-clock"></i> ${item.recipe.prepTime + item.recipe.cookTime} min</span>
          <span>${item.recipe.cuisine}</span>
        </div>
      </div>
      <div style="display: flex; align-items: center; gap: 12px;">
        <span class="badge ${badgeClass}">${badgeText}</span>
        <button class="btn-cooking" style="padding: 6px 12px; font-size: 13px;" onclick="startCookingSession('${item.recipe.id}')">
          Cucina <i class="fa-solid fa-kitchen-set"></i>
        </button>
      </div>
    `;
    container.appendChild(div);
  });
}

// Check-in periodico peso (Ogni 12 allenamenti) (v5)
function checkPeriodicWeightCheckin() {
  const sessions = window.NUTRITION.getWorkoutSessions();
  const alertContainer = document.getElementById("dash-weight-checkin-alert");
  alertContainer.innerHTML = "";
  
  if (sessions.length === 0) return;

  const lastCheckinCount = Number(localStorage.getItem("nutricook_last_checkin_session_count") || 0);
  
  // Se abbiamo fatto più di 12 allenamenti dall'ultimo peso salvato, mostra l'avviso
  if (sessions.length - lastCheckinCount >= 12) {
    const checkinCard = document.createElement("div");
    checkinCard.className = "glass-card card-fitness";
    checkinCard.style.marginBottom = "24px";
    checkinCard.style.borderLeft = "4px solid var(--color-fitness)";
    checkinCard.style.background = "rgba(59, 130, 246, 0.08)";
    
    checkinCard.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
        <div style="flex-grow:1; min-width:260px;">
          <h3 style="color:var(--color-fitness); margin-bottom:4px;"><i class="fa-solid fa-weight-scale"></i> Check-in Peso Periodico (3 Mesi / 12 Sessioni)</h3>
          <p style="font-size:13px; color:var(--text-muted); margin:0;">È ora di aggiornare il tuo peso corporeo per calibrare i fabbisogni BMR/TDEE e la nutrizione.</p>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <input type="number" id="dash-weight-checkin-input" class="form-control" style="width:100px; text-align:center;" value="${AppState.user.weight}" min="30" max="200">
          <button class="btn-accent" style="padding:10px 16px; white-space:nowrap;" onclick="submitWeightCheckin()">Aggiorna Peso</button>
        </div>
      </div>
    `;
    alertContainer.appendChild(checkinCard);
  }
}

window.submitWeightCheckin = function() {
  const inputVal = Number(document.getElementById("dash-weight-checkin-input").value);
  if (inputVal < 30 || inputVal > 200) {
    alert("Inserisci un peso valido in kg.");
    return;
  }

  const sessions = window.NUTRITION.getWorkoutSessions();
  
  AppState.user.weight = inputVal;
  localStorage.setItem("nutricook_user_profile", JSON.stringify(AppState.user));
  localStorage.setItem("nutricook_last_checkin_session_count", sessions.length.toString());

  alert(`Fisico aggiornato! Peso modificato a ${inputVal} kg. Fabbisogno calorico ricalcolato con successo.`);
  
  // Nasconde alert
  document.getElementById("dash-weight-checkin-alert").innerHTML = "";

  // Rinfresca dashboard
  initDashboardView();
};

// ==================== 5. PANTRY VIEW ====================

function renderPantryView() {
  const pantry = window.PLANNER.getPantry();
  const select = document.getElementById("pantry-ing-select");
  select.innerHTML = "";

  const sortedKeys = Object.keys(window.INGREDIENT_DATA).sort((a, b) => {
    const catA = window.INGREDIENT_DATA[a].category;
    const catB = window.INGREDIENT_DATA[b].category;
    if (catA !== catB) return catA.localeCompare(catB);
    return window.INGREDIENT_DATA[a].name.localeCompare(window.INGREDIENT_DATA[b].name);
  });

  sortedKeys.forEach(key => {
    const ing = window.INGREDIENT_DATA[key];
    const opt = document.createElement("option");
    opt.value = key;
    opt.innerText = `[${ing.category.toUpperCase()}] ${ing.name} (${ing.unit})`;
    select.appendChild(opt);
  });

  if (sortedKeys.length > 0) {
    document.getElementById("pantry-unit-display").innerText = window.INGREDIENT_DATA[sortedKeys[0]].unit;
  }

  const container = document.getElementById("pantry-items-list");
  container.innerHTML = "";
  const pantryKeys = Object.keys(pantry).sort();

  if (pantryKeys.length === 0) {
    container.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 40px;">La tua dispensa è vuota. Inserisci cibo a sinistra!</div>`;
    return;
  }

  pantryKeys.forEach(key => {
    const qty = pantry[key];
    const ingInfo = window.INGREDIENT_DATA[key];
    const displayName = ingInfo ? ingInfo.name : key;
    const unit = ingInfo ? ingInfo.unit : "g";
    const totalKcal = Math.round(qty * (ingInfo ? ingInfo.kcal : 0));

    const div = document.createElement("div");
    div.className = "pantry-item";
    div.innerHTML = `
      <div>
        <span class="pantry-item-name">${displayName}</span>
        <div style="font-size: 11px; color: var(--text-muted);"><i class="fa-solid fa-bolt"></i> Circa ${totalKcal} kcal</div>
      </div>
      <div style="display: flex; align-items: center; gap: 12px;">
        <span class="pantry-item-qty">${qty} ${unit}</span>
        <div class="pantry-actions">
          <button class="btn-icon" onclick="adjustPantryQty('${key}', 100)"><i class="fa-solid fa-plus"></i></button>
          <button class="btn-icon" onclick="adjustPantryQty('${key}', -100)"><i class="fa-solid fa-minus"></i></button>
          <button class="btn-icon btn-icon-danger" onclick="adjustPantryQty('${key}', 0)"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
    `;
    container.appendChild(div);
  });
}

// ==================== 6. RECIPES VIEW ====================

function renderRecipesView() {
  const container = document.getElementById("recipes-grid-container");
  container.innerHTML = "";

  const query = document.getElementById("recipe-search-input").value.toLowerCase().trim();
  const filter = document.querySelector(".filter-btn.active").dataset.filter;
  const pantry = window.PLANNER.getPantry();
  
  const userTools = {
    burners: AppState.user.burners,
    oven: AppState.user.oven,
    microwave: AppState.user.microwave,
    airfryer: AppState.user.airfryer
  };

  const processed = window.ML.getRecommendations()
    .filter(item => window.PLANNER.isToolsCompatible(item.recipe, userTools))
    .map(item => ({
      ...item,
      match: window.PLANNER.matchRecipe(item.recipe, pantry)
    }));

  const filtered = processed.filter(item => {
    const r = item.recipe;
    
    if (query) {
      const matchName = r.name.toLowerCase().includes(query);
      const matchIng = r.ingredients.some(i => i.name.toLowerCase().includes(query));
      if (!matchName && !matchIng) return false;
    }

    if (filter === "all") return true;
    if (filter === "cookable") return item.match.isEmergencyCookable;
    if (filter === "quick") return (r.prepTime + r.cookTime) <= 15;
    if (filter === "protein") return r.tags.includes("proteico");
    if (filter === "veg") return r.tags.includes("vegetariano");
    if (filter === "colazione") return r.types.includes("colazione");
    if (filter === "pranzo") return r.types.includes("pranzo") || r.types.includes("cena");
    if (filter === "spuntino") return r.types.includes("spuntino");
    if (r.cuisine === filter) return true;
    if (filter === "Internazionale" && r.cuisine !== "Italiana" && r.cuisine !== "Asiatica") return true;

    return false;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div style="grid-column: 1 / -1; text-align: center; color: var(--text-muted); padding: 40px;">
      Nessuna ricetta trovata per questi filtri.
    </div>`;
    return;
  }

  filtered.forEach(item => {
    const r = item.recipe;
    const card = document.createElement("div");
    card.className = "glass-card recipe-card card-cooking";

    let badgeClass = "badge-nutrition";
    let badgeText = "Pronta (100%)";
    if (item.match.isEmergencyCookable && !item.match.isCookable) {
      badgeClass = "badge-emergency";
      badgeText = "Emergenza";
    } else if (item.match.matchPct < 100 && item.match.matchPct >= 70) {
      badgeClass = "badge-cooking";
      badgeText = `Manca ${item.match.missingCount}`;
    } else if (item.match.matchPct < 70) {
      badgeClass = "badge-warning";
      badgeText = `Spesa`;
    }

    const typeLabels = r.types.map(t => {
      if (t === "colazione") return "🥞 Colaz.";
      if (t === "spuntino") return "🥤 Snack";
      return "🍲 Pasto";
    }).join(" ");

    const ingPreview = r.ingredients.map(ing => {
      const meta = window.INGREDIENT_DATA[ing.name.toLowerCase()];
      const displayName = meta ? meta.name : ing.name;
      
      let str = `${ing.quantity}${ing.unit} ${displayName}`;
      if (ing.optional) {
        str = `<span class="ing-optional">${str} (Opzionale)</span>`;
      }
      if (ing.alternatives && ing.alternatives.length > 0) {
        str += `<span class="ing-alternatives">Alternativa: ${ing.alternatives.join(", ")}</span>`;
      }
      return `<li style="margin-left: 12px; margin-bottom: 4px;">${str}</li>`;
    }).join("");

    card.innerHTML = `
      <div class="recipe-header">
        <span class="badge badge-cooking">${r.cuisine} | ${typeLabels}</span>
        <span class="badge ${badgeClass}">${badgeText}</span>
      </div>
      <h3 class="recipe-title" style="min-height:44px; margin-bottom:4px;">${r.name}</h3>
      
      <div style="font-size: 11px; margin-bottom:12px; max-height: 120px; overflow-y:auto; border: 1px solid rgba(255,255,255,0.03); padding: 8px; border-radius:6px; background:rgba(0,0,0,0.1);">
        <strong style="color:var(--color-cooking);">Ingredienti:</strong>
        <ul style="padding-left:4px; margin-top:4px;">${ingPreview}</ul>
      </div>

      <div class="recipe-stats" style="margin-top:auto;">
        <span><i class="fa-solid fa-fire"></i> <strong>${r.calories}</strong> kcal</span>
        <span><i class="fa-solid fa-clock"></i> <strong>${r.prepTime + r.cookTime}</strong> min</span>
      </div>
      <button class="btn-cooking recipe-card-btn" onclick="startCookingSession('${r.id}')">
        Cucina Ora <i class="fa-solid fa-play"></i>
      </button>
    `;
    container.appendChild(card);
  });
}

// ==================== 7. WEEKLY CALENDAR PLANNER ====================

function renderCalendarPlanResults(plan) {
  document.getElementById("planner-setup-view").style.display = "none";
  document.getElementById("planner-results-view").style.display = "grid";

  const container = document.getElementById("planner-days-container");
  container.innerHTML = "";

  plan.forEach(dayPlan => {
    const dayCard = document.createElement("div");
    dayCard.className = "calendar-day-card";
    
    dayCard.innerHTML = `<div class="calendar-day-title"><i class="fa-solid fa-calendar-day"></i> ${dayPlan.dayName}</div>`;
    
    const slotsGrid = document.createElement("div");
    slotsGrid.className = "calendar-slots-grid";

    const slotNamesMap = {
      colazione: "🥞 Colazione",
      pranzo: "🍲 Pranzo",
      spuntino: "🥤 Spuntino",
      cena: "🥗 Cena"
    };

    for (const slotKey in slotNamesMap) {
      const meal = dayPlan.meals[slotKey];
      const slotDiv = document.createElement("div");
      slotDiv.className = "calendar-slot";

      if (meal && meal.recipe) {
        let badgeColor = "var(--color-nutrition)";
        let badgeText = "Cucina";
        
        if (meal.isLeftover) {
          badgeColor = "#8b5cf6";
          badgeText = "Avanzo";
        } else if (meal.isEmergencyCookable && !meal.isCookable) {
          badgeColor = "#fbbf24";
          badgeText = "Emergenza";
        } else if (!meal.isEmergencyCookable) {
          badgeColor = "var(--color-warning)";
          badgeText = "Manca Spesa";
        }

        const leftoverBadge = meal.isLeftover 
          ? `<span class="badge badge-leftover" style="margin-bottom:6px;">🧺 Avanzo Cena Ieri</span>`
          : "";

        const emergencyBadge = (!meal.isLeftover && meal.isEmergencyCookable && !meal.isCookable)
          ? `<span class="badge badge-emergency" style="margin-bottom:6px;">🛡️ Emergenza (Opzionali assenti)</span>`
          : "";

        const swapButton = `
          <button class="btn-swap-pasto" onclick="openSwapModal(${dayPlan.dayIndex}, '${slotKey}')" title="Sostituisci questo pasto">
            <i class="fa-solid fa-rotate"></i> Cambia
          </button>
        `;

        slotDiv.innerHTML = `
          <div class="calendar-slot-name">
            <span>${slotNamesMap[slotKey]}</span>
            ${swapButton}
          </div>
          ${leftoverBadge}
          ${emergencyBadge}
          <div class="calendar-slot-recipe">${meal.recipe.name}</div>
          <div class="calendar-slot-meta">
            <span><i class="fa-solid fa-fire"></i> ${meal.recipe.calories} kcal</span>
            <button class="btn-icon" style="background:${badgeColor}; border:none; width:22px; height:22px; color:#fff;" onclick="startCookingSession('${meal.recipe.id}')" title="Avvia preparazione">
              <i class="fa-solid fa-kitchen-set" style="font-size:10px;"></i>
            </button>
          </div>
        `;
      } else {
        slotDiv.innerHTML = `
          <div class="calendar-slot-name">${slotNamesMap[slotKey]}</div>
          <div style="color:var(--text-muted); font-size:13px; font-style:italic;">Nessuna opzione</div>
        `;
      }
      slotsGrid.appendChild(slotDiv);
    }

    dayCard.appendChild(slotsGrid);
    container.appendChild(dayCard);
  });

  const shopGrouped = window.PLANNER.compileCalendarShoppingList(plan);
  const shopContainer = document.getElementById("shopping-list-categories");
  shopContainer.innerHTML = "";

  const keys = Object.keys(shopGrouped);
  if (keys.length === 0) {
    shopContainer.innerHTML = `<div style="text-align: center; color: var(--color-nutrition); font-weight: 600; padding: 30px;">
      <i class="fa-solid fa-circle-check" style="font-size: 28px; margin-bottom: 12px; display: block;"></i>
      Tutti gli ingredienti per questi giorni sono già in dispensa!
    </div>`;
    return;
  }

  keys.forEach(catTitle => {
    const groupDiv = document.createElement("div");
    groupDiv.className = "shop-category";
    groupDiv.innerHTML = `<div class="shop-category-title">${catTitle}</div>`;
    
    const list = shopGrouped[catTitle];
    list.forEach((item, idx) => {
      const itemDiv = document.createElement("div");
      itemDiv.className = "shop-item";
      
      if (item.optional) {
        itemDiv.classList.add("optional-item");
      }

      itemDiv.innerHTML = `
        <input type="checkbox" id="shop-chk-${catTitle.replace(/\s+/g,'')}-${idx}">
        <label for="shop-chk-${catTitle.replace(/\s+/g,'')}-${idx}" style="cursor: pointer; flex-grow: 1;">
          <strong>${item.name}</strong>: ${item.quantity} ${item.unit}
        </label>
      `;
      const checkbox = itemDiv.querySelector("input");
      checkbox.addEventListener("change", () => {
        if (checkbox.checked) itemDiv.classList.add("checked");
        else itemDiv.classList.remove("checked");
      });
      groupDiv.appendChild(itemDiv);
    });
    shopContainer.appendChild(groupDiv);
  });
}

// ==================== 7.1. INTERACTIVE SWAP MODAL CONTROLLERS ====================

window.openSwapModal = function(dayIndex, slotKey) {
  AppState.activeSwapTarget = { dayIndex, slotKey };
  
  const plan = AppState.activePlan;
  const meal = plan[dayIndex - 1].meals[slotKey];
  if (!meal || !meal.recipe) return;

  document.getElementById("swap-pasto-original-name").innerText = meal.recipe.name;
  
  let slotMaxTime = 40;
  const settings = AppState.activePlannerSettings;
  if (slotKey === "colazione") slotMaxTime = settings.colazioneMax || 15;
  else if (slotKey === "pranzo") slotMaxTime = settings.pranzoMax || 30;
  else if (slotKey === "spuntino") slotMaxTime = settings.spuntinoMax || 10;
  else if (slotKey === "cena") slotMaxTime = settings.cenaMax || 40;

  const userTools = {
    burners: AppState.user.burners,
    oven: AppState.user.oven,
    microwave: AppState.user.microwave,
    airfryer: AppState.user.airfryer
  };

  const pantry = window.PLANNER.getPantry();

  const candidates = window.RECIPES_DATABASE.filter(r => {
    if (r.id === meal.recipe.id) return false;
    if (!window.PLANNER.isToolsCompatible(r, userTools)) return false;

    if (slotKey === "cena") {
      if (!r.types.includes("cena") && !r.types.includes("pranzo")) return false;
    } else {
      if (!r.types.includes(slotKey)) return false;
    }

    const totalTime = r.prepTime + r.cookTime;
    if (totalTime > slotMaxTime) return false;

    return true;
  });

  const evaluated = candidates.map(r => {
    const matchResult = window.PLANNER.matchRecipe(r, pantry);
    const mlScore = window.ML.getRecommendationScore(r, slotKey);
    
    let matchRank = 0;
    if (matchResult.isCookable) matchRank = 2;
    else if (matchResult.isEmergencyCookable) matchRank = 1;
    
    return {
      recipe: r,
      match: matchResult,
      mlScore: mlScore,
      matchRank: matchRank
    };
  });

  evaluated.sort((a, b) => {
    if (a.matchRank !== b.matchRank) return b.matchRank - a.matchRank;
    return b.mlScore - a.mlScore;
  });

  const listContainer = document.getElementById("swap-candidates-list");
  listContainer.innerHTML = "";

  const displayCandidates = evaluated.slice(0, 10);

  if (displayCandidates.length === 0) {
    listContainer.innerHTML = `<div style="text-align:center; padding:20px; color:var(--text-muted);">Nessuna ricetta alternativa soddisfa i limiti di tempo e strumenti.</div>`;
  } else {
    displayCandidates.forEach(cand => {
      const card = document.createElement("div");
      card.className = "pantry-item";
      card.style.gap = "8px";
      card.style.marginBottom = "8px";

      let badgeClass = "badge-warning";
      let badgeText = "Spesa";
      if (cand.match.isCookable) {
        badgeClass = "badge-nutrition";
        badgeText = "Pronto";
      } else if (cand.match.isEmergencyCookable) {
        badgeClass = "badge-emergency";
        badgeText = "Emergenza";
      }

      card.innerHTML = `
        <div style="flex-grow:1;">
          <div style="font-weight:700; font-size:14px; display:flex; align-items:center; gap:8px;">
            ${cand.recipe.name} <span class="badge ${badgeClass}" style="padding:2px 6px; font-size:9px;">${badgeText}</span>
          </div>
          <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">
            <span><i class="fa-solid fa-fire"></i> ${cand.recipe.calories} kcal</span> | 
            <span><i class="fa-solid fa-clock"></i> ${cand.recipe.prepTime + cand.recipe.cookTime} min</span> | 
            <span>Cucina: ${cand.recipe.cuisine}</span>
          </div>
        </div>
        <button class="btn-cooking" style="padding: 6px 12px; font-size:12px;" onclick="executeMealSwap('${cand.recipe.id}')">
          Scegli <i class="fa-solid fa-check"></i>
        </button>
      `;
      listContainer.appendChild(card);
    });
  }

  document.getElementById("swap-modal-overlay").classList.add("active");
};

window.executeMealSwap = function(newRecipeId) {
  const target = AppState.activeSwapTarget;
  const plan = AppState.activePlan;
  
  const dayPlan = plan[target.dayIndex - 1];
  const oldMeal = dayPlan.meals[target.slotKey];
  
  const newRecipe = window.RECIPES_DATABASE.find(r => r.id === newRecipeId);
  if (!newRecipe || !oldMeal) return;

  window.ML.logMealSwap(oldMeal.recipe.id, newRecipe.id, target.slotKey);

  const pantry = window.PLANNER.getPantry();
  const match = window.PLANNER.matchRecipe(newRecipe, pantry);

  dayPlan.meals[target.slotKey] = {
    recipe: newRecipe,
    isCookable: match.isCookable,
    isEmergencyCookable: match.isEmergencyCookable,
    missing: match.missing,
    portionMultiplier: 1,
    isLeftover: false
  };

  if (oldMeal.isLeftover) {
    const yesterdayDinner = plan[oldMeal.leftoverDayIndex]?.meals?.cena;
    if (yesterdayDinner && yesterdayDinner.portionMultiplier > 1) {
      yesterdayDinner.portionMultiplier--;
    }
  }

  renderCalendarPlanResults(plan);
  document.getElementById("swap-modal-overlay").classList.remove("active");
};

// ==================== 8. GYM & PERSONAL TRAINER VIEW ====================

function initFitnessView() {
  document.getElementById("fit-session-date").value = window.NUTRITION.getTodayDateString();
  AppState.workoutBuilderExercises = [];
  
  populateRoutineSelectors();
  populateProgressionExerciseSelector();
  
  renderExerciseBuilder();
  renderExerciseLibrary();
  renderLoggedSessionsList();

  const activeSubTab = document.querySelector(".sub-tab-btn.active").dataset.tab;
  if (activeSubTab === "fit-stats") {
    renderFitnessCharts();
  }
}

// Popola il selettore schede palestra (v5)
function populateRoutineSelectors() {
  const select = document.getElementById("fit-load-routine-select");
  select.innerHTML = '<option value="">-- Seleziona Scheda --</option>';
  
  const routines = window.NUTRITION.getSavedRoutines();
  routines.forEach(r => {
    const opt = document.createElement("option");
    opt.value = r.id;
    opt.innerText = r.name;
    select.appendChild(opt);
  });
}

// Popola selettore per grafici progresso (v5)
function populateProgressionExerciseSelector() {
  const select = document.getElementById("fit-progression-exercise-select");
  const lastVal = select.value;
  select.innerHTML = "";

  window.NUTRITION.EXERCISE_DATABASE.forEach(ex => {
    const opt = document.createElement("option");
    opt.value = ex.id;
    opt.innerText = `[${ex.muscle.toUpperCase()}] ${ex.name}`;
    select.appendChild(opt);
  });

  if (lastVal) {
    select.value = lastVal;
  } else {
    // Di base panca piana
    select.value = "panca_piana";
  }
}

function renderExerciseBuilder() {
  const container = document.getElementById("fit-exercises-list-builder");
  container.innerHTML = "";

  AppState.workoutBuilderExercises.forEach((ex, exIdx) => {
    const card = document.createElement("div");
    card.className = "exercise-log-card";
    
    let optionsHtml = `<option value="">-- Seleziona Esercizio --</option>`;
    window.NUTRITION.EXERCISE_DATABASE.forEach(dbEx => {
      const selectedStr = dbEx.id === ex.id ? "selected" : "";
      optionsHtml += `<option value="${dbEx.id}" ${selectedStr}>[${dbEx.muscle}] ${dbEx.name}</option>`;
    });

    let setsHtml = "";
    ex.sets.forEach((set, setIdx) => {
      setsHtml += `
        <div class="set-row-grid">
          <span class="set-row-label">Set ${setIdx + 1}</span>
          <input type="number" class="form-control fit-input-reps" placeholder="Reps" min="1" value="${set.reps}" oninput="updateBuilderSet(${exIdx}, ${setIdx}, 'reps', this.value)" required>
          <input type="number" class="form-control fit-input-weight" placeholder="Peso (kg)" min="0" value="${set.weight}" oninput="updateBuilderSet(${exIdx}, ${setIdx}, 'weight', this.value)" required>
          <button type="button" class="btn-icon btn-icon-danger" onclick="removeSetFromExercise(${exIdx}, ${setIdx})" title="Rimuovi serie"><i class="fa-solid fa-minus"></i></button>
        </div>
      `;
    });

    card.innerHTML = `
      <div class="exercise-log-header">
        <select class="form-control" style="width: 75%;" onchange="selectBuilderExercise(${exIdx}, this.value)" required>
          ${optionsHtml}
        </select>
        <button type="button" class="btn-icon btn-icon-danger" onclick="removeExerciseFromBuilder(${exIdx})" title="Rimuovi esercizio"><i class="fa-solid fa-trash"></i></button>
      </div>
      
      <div class="sets-container" style="margin-bottom: 12px;">
        ${setsHtml}
      </div>

      <button type="button" class="btn-secondary" style="padding: 4px 10px; font-size: 12px;" onclick="addSetToExercise(${exIdx})">
        Aggiungi Serie <i class="fa-solid fa-plus"></i>
      </button>
    `;
    container.appendChild(card);
  });

  recalculateLiveWorkoutStats();
}

function addExerciseToBuilder() {
  AppState.workoutBuilderExercises.push({
    id: "",
    name: "",
    muscle: "",
    sets: [{ reps: 10, weight: 0 }]
  });
  renderExerciseBuilder();
}

window.removeExerciseFromBuilder = function(exIdx) {
  AppState.workoutBuilderExercises.splice(exIdx, 1);
  renderExerciseBuilder();
};

window.selectBuilderExercise = function(exIdx, exId) {
  const dbEx = window.NUTRITION.EXERCISE_DATABASE.find(e => e.id === exId);
  if (dbEx) {
    AppState.workoutBuilderExercises[exIdx].id = dbEx.id;
    AppState.workoutBuilderExercises[exIdx].name = dbEx.name;
    AppState.workoutBuilderExercises[exIdx].muscle = dbEx.muscle;
  } else {
    AppState.workoutBuilderExercises[exIdx].id = "";
    AppState.workoutBuilderExercises[exIdx].name = "";
    AppState.workoutBuilderExercises[exIdx].muscle = "";
  }
  recalculateLiveWorkoutStats();
};

window.addSetToExercise = function(exIdx) {
  const sets = AppState.workoutBuilderExercises[exIdx].sets;
  const lastSet = sets[sets.length - 1] || { reps: 10, weight: 0 };
  sets.push({ reps: lastSet.reps, weight: lastSet.weight });
  renderExerciseBuilder();
};

window.removeSetFromExercise = function(exIdx, setIdx) {
  AppState.workoutBuilderExercises[exIdx].sets.splice(setIdx, 1);
  if (AppState.workoutBuilderExercises[exIdx].sets.length === 0) {
    AppState.workoutBuilderExercises[exIdx].sets.push({ reps: 10, weight: 0 });
  }
  renderExerciseBuilder();
};

window.updateBuilderSet = function(exIdx, setIdx, field, val) {
  AppState.workoutBuilderExercises[exIdx].sets[setIdx][field] = Number(val) || 0;
  recalculateLiveWorkoutStats();
};

function recalculateLiveWorkoutStats() {
  let volume = 0;
  AppState.workoutBuilderExercises.forEach(ex => {
    ex.sets.forEach(s => {
      volume += (s.reps * s.weight);
    });
  });

  const duration = Number(document.getElementById("fit-session-duration").value) || 60;
  const burned = window.NUTRITION.calculateScientificCalories(volume, duration);
  
  document.getElementById("fit-lbl-live-volume").innerText = `${volume} kg`;
  document.getElementById("fit-lbl-live-calories").innerText = `${burned} kcal`;
}

function saveGymSession(e) {
  e.preventDefault();
  
  const name = document.getElementById("fit-session-name").value.trim();
  const date = document.getElementById("fit-session-date").value;
  const duration = Number(document.getElementById("fit-session-duration").value);

  const validExercises = AppState.workoutBuilderExercises.filter(ex => ex.id !== "");
  if (validExercises.length === 0) {
    alert("Aggiungi almeno un esercizio valido all'allenamento.");
    return;
  }

  let volume = 0;
  validExercises.forEach(ex => {
    ex.sets.forEach(s => { volume += (s.reps * s.weight); });
  });

  const burned = window.NUTRITION.calculateScientificCalories(volume, duration);

  const session = {
    id: "work_" + Date.now(),
    name: name,
    date: date,
    duration: duration,
    exercises: validExercises,
    totalVolume: volume,
    burnedCalories: burned
  };

  window.NUTRITION.saveWorkoutSession(session);
  alert(`Allenamento salvato! Dispendio: +${burned} kcal nel budget nutrizionale.`);

  document.getElementById("workout-session-form").reset();
  document.getElementById("fit-session-date").value = window.NUTRITION.getTodayDateString();
  AppState.workoutBuilderExercises = [];
  
  // Resetta select
  document.getElementById("fit-load-routine-select").value = "";

  initFitnessView();
}

function renderLoggedSessionsList() {
  const sessions = window.NUTRITION.getWorkoutSessions();
  const container = document.getElementById("fit-logged-sessions-list");
  container.innerHTML = "";

  const sorted = [...sessions].sort((a,b) => b.date.localeCompare(a.date));

  if (sorted.length === 0) {
    container.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 40px;">Nessuna sessione registrata. Inserisci i tuoi esercizi a sinistra!</div>`;
    return;
  }

  sorted.forEach(s => {
    const card = document.createElement("div");
    card.className = "pantry-item";
    card.style.flexDirection = "column";
    card.style.alignItems = "stretch";
    card.style.gap = "8px";
    card.style.marginBottom = "12px";

    let exLines = "";
    s.exercises.forEach(ex => {
      const setsStr = ex.sets.map(se => `${se.reps}x${se.weight}kg`).join(", ");
      exLines += `<div style="font-size:12px; color:var(--text-muted); margin-top:2px;">• <strong>${ex.name}</strong> (${ex.muscle}): ${setsStr}</div>`;
    });

    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div>
          <h4 style="color:var(--color-fitness); margin:0;">${s.name}</h4>
          <span style="font-size:11px; color:var(--text-muted);">${s.date} | ${s.duration} min</span>
        </div>
        <div style="text-align:right; display:flex; align-items:center; gap:16px;">
          <div>
            <div style="font-weight:800; color:#fff; font-size:14px;">Vol: ${s.totalVolume} kg</div>
            <div style="font-size:11px; color:var(--color-fitness); font-weight:700;">+${s.burnedCalories} kcal</div>
          </div>
          <button class="btn-icon btn-icon-danger" onclick="deleteSession('${s.id}')"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
      <div style="border-top:1px solid rgba(255,255,255,0.04); padding-top:6px;">
        ${exLines}
      </div>
    `;
    container.appendChild(card);
  });
}

window.deleteSession = function(id) {
  if (confirm("Sei sicuro di voler cancellare questa sessione di allenamento?")) {
    window.NUTRITION.deleteWorkoutSession(id);
    initFitnessView();
  }
};

function renderExerciseLibrary() {
  const grid = document.getElementById("fit-library-grid");
  grid.innerHTML = "";

  const grouped = {};
  window.NUTRITION.EXERCISE_DATABASE.forEach(ex => {
    if (!grouped[ex.muscle]) grouped[ex.muscle] = [];
    grouped[ex.muscle].push(ex.name);
  });

  for (const muscle in grouped) {
    const card = document.createElement("div");
    card.className = "pantry-item";
    card.style.flexDirection = "column";
    card.style.alignItems = "stretch";
    card.style.background = "rgba(255,255,255,0.01)";
    card.style.padding = "16px";
    
    let listHtml = "";
    grouped[muscle].forEach(name => {
      listHtml += `<li style="font-size:13px; color:var(--text-muted); list-style:square; margin-left:16px; margin-top:4px;">${name}</li>`;
    });

    card.innerHTML = `
      <div style="font-weight:700; color:var(--color-fitness); border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:6px; margin-bottom:8px;">
        ${muscle}
      </div>
      <ul style="padding-left: 0;">
        ${listHtml}
      </ul>
    `;
    grid.appendChild(card);
  }
}

// ==================== 9. SVG STATISTICAL CHARTS RENDERING ====================

function renderFitnessCharts() {
  const sessions = window.NUTRITION.getWorkoutSessions();
  renderRadarChart(sessions);
  renderBarChart();
  renderExerciseProgressionChart();
}

function renderRadarChart(sessions) {
  const svg = document.getElementById("fit-radar-svg");
  svg.innerHTML = "";

  const dist = window.NUTRITION.getMuscleGroupDistribution(sessions);
  
  const radarAxes = [
    { label: "Petto", pct: dist.percentages["Pettorali"] || 0 },
    { label: "Dorso", pct: dist.percentages["Dorsali"] || 0 },
    { label: "Spalle", pct: dist.percentages["Spalle"] || 0 },
    { label: "Gambe", pct: (dist.percentages["Quadricipiti"] || 0) + (dist.percentages["Femorali"] || 0) },
    { label: "Braccia", pct: (dist.percentages["Bicipiti"] || 0) + (dist.percentages["Tricipiti"] || 0) },
    { label: "Core", pct: dist.percentages["Core"] || 0 }
  ];

  const maxPctVal = Math.max(...radarAxes.map(a => a.pct));
  const scaleFactor = maxPctVal > 0 ? 100 / maxPctVal : 1.0;

  const numAxes = radarAxes.length;
  const radiusMax = 95;

  const ringSteps = [20, 40, 60, 80, 100];
  ringSteps.forEach(val => {
    const ringRadius = (val / 100) * radiusMax;
    let points = [];
    for (let i = 0; i < numAxes; i++) {
      const angle = i * (2 * Math.PI / numAxes) - Math.PI / 2;
      const x = ringRadius * Math.cos(angle);
      const y = ringRadius * Math.sin(angle);
      points.push(`${x},${y}`);
    }
    const polygon = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
    polygon.setAttribute("points", points.join(" "));
    polygon.setAttribute("class", "radar-grid-line");
    svg.appendChild(polygon);
  });

  radarAxes.forEach((axis, i) => {
    const angle = i * (2 * Math.PI / numAxes) - Math.PI / 2;
    
    const xMax = radiusMax * Math.cos(angle);
    const yMax = radiusMax * Math.sin(angle);
    const axisLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
    axisLine.setAttribute("x1", "0");
    axisLine.setAttribute("y1", "0");
    axisLine.setAttribute("x2", xMax.toString());
    axisLine.setAttribute("y2", yMax.toString());
    axisLine.setAttribute("class", "radar-axis-line");
    svg.appendChild(axisLine);

    const labelDistance = radiusMax + 18;
    const xLabel = labelDistance * Math.cos(angle);
    const yLabel = labelDistance * Math.sin(angle) + 4;
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", xLabel.toString());
    text.setAttribute("y", yLabel.toString());
    text.setAttribute("class", "radar-label");
    text.setAttribute("text-anchor", "middle");
    text.textContent = `${axis.label} (${axis.pct}%)`;
    svg.appendChild(text);
  });

  let dataPoints = [];
  radarAxes.forEach((axis, i) => {
    const angle = i * (2 * Math.PI / numAxes) - Math.PI / 2;
    const targetVal = axis.pct * scaleFactor;
    const valRadius = Math.max(8, (targetVal / 100) * radiusMax);
    const x = valRadius * Math.cos(angle);
    const y = valRadius * Math.sin(angle);
    dataPoints.push(`${x},${y}`);
  });

  if (sessions.length > 0) {
    const dataPoly = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
    dataPoly.setAttribute("points", dataPoints.join(" "));
    dataPoly.setAttribute("class", "radar-polygon");
    svg.appendChild(dataPoly);

    radarAxes.forEach((axis, i) => {
      const angle = i * (2 * Math.PI / numAxes) - Math.PI / 2;
      const targetVal = axis.pct * scaleFactor;
      const valRadius = Math.max(8, (targetVal / 100) * radiusMax);
      const x = valRadius * Math.cos(angle);
      const y = valRadius * Math.sin(angle);
      
      const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      dot.setAttribute("cx", x.toString());
      dot.setAttribute("cy", y.toString());
      dot.setAttribute("r", "4");
      dot.setAttribute("fill", "#fff");
      dot.setAttribute("stroke", "var(--color-fitness)");
      dot.setAttribute("stroke-width", "2");
      svg.appendChild(dot);
    });
  } else {
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", "0");
    text.setAttribute("y", "0");
    text.setAttribute("fill", "var(--text-muted)");
    text.setAttribute("font-size", "12px");
    text.setAttribute("text-anchor", "middle");
    text.textContent = "Nessun dato allenamento";
    svg.appendChild(text);
  }
}

function renderBarChart() {
  const svg = document.getElementById("fit-volume-svg");
  svg.innerHTML = "";

  const progress = window.NUTRITION.getVolumeProgress();

  if (progress.length === 0) {
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", "190");
    text.setAttribute("y", "120");
    text.setAttribute("fill", "var(--text-muted)");
    text.setAttribute("font-size", "13px");
    text.setAttribute("text-anchor", "middle");
    text.textContent = "Registra allenamenti per osservare la progressione";
    svg.appendChild(text);
    return;
  }

  const chartWidth = 380;
  const chartHeight = 240;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 30;
  const paddingBottom = 40;

  const graphWidth = chartWidth - paddingLeft - paddingRight;
  const graphHeight = chartHeight - paddingTop - paddingBottom;

  const maxVolume = Math.max(...progress.map(p => p.volume));
  const maxVal = maxVolume > 0 ? maxVolume : 1000;

  const numBars = progress.length;
  const spacing = 18;
  const barWidth = (graphWidth - (spacing * (numBars - 1))) / numBars;

  progress.forEach((p, idx) => {
    const pct = p.volume / maxVal;
    const barHeight = Math.max(10, pct * graphHeight);
    
    const x = paddingLeft + (idx * (barWidth + spacing));
    const y = chartHeight - paddingBottom - barHeight;

    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("x", x.toString());
    rect.setAttribute("y", y.toString());
    rect.setAttribute("width", barWidth.toString());
    rect.setAttribute("height", barHeight.toString());
    rect.setAttribute("class", "bar-chart-rect");
    svg.appendChild(rect);

    const textVal = document.createElementNS("http://www.w3.org/2000/svg", "text");
    textVal.setAttribute("x", (x + barWidth / 2).toString());
    textVal.setAttribute("y", (y - 8).toString());
    textVal.setAttribute("class", "bar-chart-text");
    textVal.setAttribute("fill", "#fff");
    textVal.textContent = `${p.volume}kg`;
    svg.appendChild(textVal);

    const textDate = document.createElementNS("http://www.w3.org/2000/svg", "text");
    textDate.setAttribute("x", (x + barWidth / 2).toString());
    textDate.setAttribute("y", (chartHeight - paddingBottom + 18).toString());
    textDate.setAttribute("class", "bar-chart-text");
    textDate.textContent = p.date;
    svg.appendChild(textDate);
  });

  const baseLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
  baseLine.setAttribute("x1", paddingLeft.toString());
  baseLine.setAttribute("y1", (chartHeight - paddingBottom).toString());
  baseLine.setAttribute("x2", (chartWidth - paddingRight).toString());
  baseLine.setAttribute("y2", (chartHeight - paddingBottom).toString());
  baseLine.setAttribute("stroke", "rgba(255,255,255,0.2)");
  baseLine.setAttribute("stroke-width", "1");
  svg.appendChild(baseLine);
}

// Renderizza il grafico lineare dei carichi su singolo esercizio (v5)
function renderExerciseProgressionChart() {
  const select = document.getElementById("fit-progression-exercise-select");
  const exId = select.value;
  const svg = document.getElementById("fit-exercise-progression-svg");
  svg.innerHTML = "";

  if (!exId) return;

  const history = window.NUTRITION.getExerciseWeightHistory(exId);

  if (history.length === 0) {
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", "190");
    text.setAttribute("y", "120");
    text.setAttribute("fill", "var(--text-muted)");
    text.setAttribute("font-size", "13px");
    text.setAttribute("text-anchor", "middle");
    text.textContent = "Nessun carico registrato per questo esercizio.";
    svg.appendChild(text);
    return;
  }

  const chartWidth = 380;
  const chartHeight = 240;
  const paddingLeft = 45;
  const paddingRight = 20;
  const paddingTop = 30;
  const paddingBottom = 40;

  const graphWidth = chartWidth - paddingLeft - paddingRight;
  const graphHeight = chartHeight - paddingTop - paddingBottom;

  const maxWeight = Math.max(...history.map(h => h.maxWeight));
  // Aggiungi 10kg come padding in alto nel grafico
  const maxY = Math.max(10, maxWeight + 10);

  const n = history.length;
  let points = [];

  history.forEach((pt, idx) => {
    // Distribuisce in larghezza
    const x = n > 1 
      ? paddingLeft + (idx * (graphWidth / (n - 1))) 
      : paddingLeft + (graphWidth / 2);
    
    // Calcola altezza invertita
    const y = (chartHeight - paddingBottom) - ((pt.maxWeight / maxY) * graphHeight);
    
    points.push({ x, y, val: pt.maxWeight, date: pt.date.substring(5) });
  });

  // Disegna l'area di riempimento sottostante la linea (sfumata)
  if (points.length > 1) {
    let fillD = `M ${points[0].x} ${chartHeight - paddingBottom} `;
    points.forEach(p => {
      fillD += `L ${p.x} ${p.y} `;
    });
    fillD += `L ${points[points.length - 1].x} ${chartHeight - paddingBottom} Z`;

    const areaPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
    areaPath.setAttribute("d", fillD);
    areaPath.setAttribute("fill", "rgba(59, 130, 246, 0.08)");
    svg.appendChild(areaPath);

    // Disegna la linea del grafico
    let lineD = `M ${points[0].x} ${points[0].y} `;
    for (let i = 1; i < points.length; i++) {
      lineD += `L ${points[i].x} ${points[i].y} `;
    }

    const linePath = document.createElementNS("http://www.w3.org/2000/svg", "path");
    linePath.setAttribute("d", lineD);
    linePath.setAttribute("fill", "none");
    linePath.setAttribute("stroke", "var(--color-fitness)");
    linePath.setAttribute("stroke-width", "3");
    linePath.setAttribute("stroke-linecap", "round");
    svg.appendChild(linePath);
  }

  // Disegna i pallini, i carichi in Kg e le date
  points.forEach(p => {
    // Pallino
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", p.x.toString());
    circle.setAttribute("cy", p.y.toString());
    circle.setAttribute("r", "5");
    circle.setAttribute("fill", "#fff");
    circle.setAttribute("stroke", "var(--color-fitness)");
    circle.setAttribute("stroke-width", "2.5");
    svg.appendChild(circle);

    // Valore peso sopra
    const textVal = document.createElementNS("http://www.w3.org/2000/svg", "text");
    textVal.setAttribute("x", p.x.toString());
    textVal.setAttribute("y", (p.y - 10).toString());
    textVal.setAttribute("class", "bar-chart-text");
    textVal.setAttribute("fill", "#fff");
    textVal.setAttribute("font-weight", "700");
    textVal.textContent = `${p.val}kg`;
    svg.appendChild(textVal);

    // Data sotto
    const textDate = document.createElementNS("http://www.w3.org/2000/svg", "text");
    textDate.setAttribute("x", p.x.toString());
    textDate.setAttribute("y", (chartHeight - paddingBottom + 18).toString());
    textDate.setAttribute("class", "bar-chart-text");
    textDate.textContent = p.date;
    svg.appendChild(textDate);
  });

  // Disegna gli assi cartesiani di riferimento
  const baseLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
  baseLine.setAttribute("x1", paddingLeft.toString());
  baseLine.setAttribute("y1", (chartHeight - paddingBottom).toString());
  baseLine.setAttribute("x2", (chartWidth - paddingRight).toString());
  baseLine.setAttribute("y2", (chartHeight - paddingBottom).toString());
  baseLine.setAttribute("stroke", "rgba(255,255,255,0.2)");
  baseLine.setAttribute("stroke-width", "1");
  svg.appendChild(baseLine);

  const yAxis = document.createElementNS("http://www.w3.org/2000/svg", "line");
  yAxis.setAttribute("x1", paddingLeft.toString());
  yAxis.setAttribute("y1", paddingTop.toString());
  yAxis.setAttribute("x2", paddingLeft.toString());
  yAxis.setAttribute("y2", (chartHeight - paddingBottom).toString());
  yAxis.setAttribute("stroke", "rgba(255,255,255,0.15)");
  yAxis.setAttribute("stroke-width", "1");
  svg.appendChild(yAxis);
}

// ==================== 10. ACTIVE COOKING SESSION ====================

window.startCookingSession = function(recipeId) {
  const recipe = window.RECIPES_DATABASE.find(r => r.id === recipeId);
  if (!recipe) return;

  const pantry = window.PLANNER.getPantry();
  const match = window.PLANNER.matchRecipe(recipe, pantry);
  
  if (!match.isEmergencyCookable) {
    const missingNames = match.missing.map(m => {
      const meta = window.INGREDIENT_DATA[m.name.toLowerCase()];
      return `${m.quantity}${m.unit} di ${meta ? meta.name : m.name}`;
    }).join("\n- ");
    
    const goOn = confirm(`Attenzione: ti mancano ingredienti critici:\n- ${missingNames}\n\nVuoi forzare la preparazione col cibo disponibile?`);
    if (!goOn) return;
  }

  AppState.activeCookingRecipe = recipe;
  AppState.activeCookingStep = 0;
  
  showCookingStep();
  document.getElementById("cooking-modal-overlay").classList.add("active");
};

function showCookingStep() {
  const recipe = AppState.activeCookingRecipe;
  const currentStepIdx = AppState.activeCookingStep;
  const totalSteps = recipe.steps.length;

  document.getElementById("cook-recipe-name").innerText = recipe.name;
  document.getElementById("cook-step-current").innerText = currentStepIdx + 1;
  document.getElementById("cook-step-total").innerText = totalSteps;

  const step = recipe.steps[currentStepIdx];
  document.getElementById("cook-step-text").innerText = step.text;

  stopStepTimer();

  const timerContainer = document.getElementById("cook-timer-container");
  if (step.timer && step.timer > 0) {
    timerContainer.style.display = "flex";
    AppState.activeTimerDuration = step.timer;
    AppState.activeTimerSecondsLeft = step.timer;
    updateTimerDisplay();
  } else {
    timerContainer.style.display = "none";
  }

  const btnPrev = document.getElementById("btn-cook-prev");
  const btnNext = document.getElementById("btn-cook-next");
  const btnComplete = document.getElementById("btn-cook-complete");

  if (currentStepIdx === 0) {
    btnPrev.style.visibility = "hidden";
  } else {
    btnPrev.style.visibility = "visible";
  }

  if (currentStepIdx === totalSteps - 1) {
    btnNext.style.display = "none";
    btnComplete.style.display = "inline-flex";
  } else {
    btnNext.style.display = "inline-flex";
    btnComplete.style.display = "none";
  }
}

function navigateCookingStep(direction) {
  const nextIdx = AppState.activeCookingStep + direction;
  const recipe = AppState.activeCookingRecipe;
  
  if (nextIdx >= 0 && nextIdx < recipe.steps.length) {
    AppState.activeCookingStep = nextIdx;
    showCookingStep();
  }
}

function quitCookingSession() {
  if (confirm("Vuoi interrompere la preparazione? I progressi andranno persi.")) {
    stopStepTimer();
    document.getElementById("cooking-modal-overlay").classList.remove("active");
    AppState.activeCookingRecipe = null;
  }
}

function updateTimerDisplay() {
  const mins = Math.floor(AppState.activeTimerSecondsLeft / 60);
  const secs = AppState.activeTimerSecondsLeft % 60;
  document.getElementById("cook-timer-display").innerText = 
    `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function toggleStepTimer() {
  const btn = document.getElementById("btn-timer-toggle");
  
  if (AppState.activeTimerIsRunning) {
    stopStepTimer();
    btn.innerHTML = `<i class="fa-solid fa-play"></i> Riprendi`;
  } else {
    AppState.activeTimerIsRunning = true;
    btn.innerHTML = `<i class="fa-solid fa-pause"></i> Pausa`;
    btn.style.color = "var(--color-warning)";
    
    AppState.activeTimerInterval = setInterval(() => {
      AppState.activeTimerSecondsLeft--;
      updateTimerDisplay();
      
      if (AppState.activeTimerSecondsLeft <= 0) {
        stopStepTimer();
        playTimerChime();
        alert("Fase di cottura terminata!");
        btn.innerHTML = `<i class="fa-solid fa-play"></i> Riavvia`;
        btn.style.color = "";
      }
    }, 1000);
  }
}

function stopStepTimer() {
  if (AppState.activeTimerInterval) {
    clearInterval(AppState.activeTimerInterval);
    AppState.activeTimerInterval = null;
  }
  AppState.activeTimerIsRunning = false;
  const btn = document.getElementById("btn-timer-toggle");
  if (btn) {
    btn.innerHTML = `<i class="fa-solid fa-play"></i> Start`;
    btn.style.color = "";
  }
}

function resetStepTimer() {
  stopStepTimer();
  AppState.activeTimerSecondsLeft = AppState.activeTimerDuration;
  updateTimerDisplay();
}

function playTimerChime() {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    let time = audioCtx.currentTime;
    for (let i = 0; i < 3; i++) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, time);
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.3, time + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.25);
      osc.start(time);
      osc.stop(time + 0.3);
      time += 0.4;
    }
  } catch (e) {
    console.warn(e);
  }
}

function completeCookingSession() {
  const recipe = AppState.activeCookingRecipe;
  const today = window.NUTRITION.getTodayDateString();

  window.PLANNER.consumeRecipeIngredients(recipe);
  window.NUTRITION.addEatenMeal(today, recipe);

  stopStepTimer();
  document.getElementById("cooking-modal-overlay").classList.remove("active");

  openRatingModal(recipe.id);
}

// ==================== 11. FEEDBACK / RATING POPUP ====================

function openRatingModal(recipeId) {
  AppState.activeCookingRecipeId = recipeId;
  AppState.selectedRating = 3;
  
  const stars = document.querySelectorAll("#rating-stars-container i");
  stars.forEach(s => {
    const idx = parseInt(s.dataset.index);
    if (idx <= 3) {
      s.classList.remove("fa-regular");
      s.classList.add("fa-solid");
    } else {
      s.classList.remove("fa-solid");
      s.classList.add("fa-regular");
    }
  });

  document.getElementById("rating-modal-overlay").classList.add("active");
}

function submitMealRating() {
  const recipeId = AppState.activeCookingRecipeId;
  const rating = AppState.selectedRating;

  window.ML.saveMealRating(recipeId, rating, "pranzo");
  document.getElementById("rating-modal-overlay").classList.remove("active");
  alert("Voto salvato! Le tue preferenze ML sono state aggiornate.");

  navigateToSection("dashboard");
}

window.adjustPantryQty = function(key, delta) {
  const pantry = window.PLANNER.getPantry();
  if (delta === 0) {
    delete pantry[key];
  } else {
    const current = pantry[key] || 0;
    pantry[key] = Math.max(0, current + delta);
    if (pantry[key] === 0) {
      delete pantry[key];
    }
  }
  window.PLANNER.savePantry(pantry);
  renderPantryView();
};

function initProfileView() {
  document.getElementById("prof-burners").value = AppState.user.burners;
  document.getElementById("prof-burners-val").innerText = AppState.user.burners;
  document.getElementById("prof-oven").checked = AppState.user.oven;
  document.getElementById("prof-microwave").checked = AppState.user.microwave;
  document.getElementById("prof-airfryer").checked = AppState.user.airfryer;

  document.getElementById("prof-gender").value = AppState.user.gender;
  document.getElementById("prof-age").value = AppState.user.age;
  document.getElementById("prof-height").value = AppState.user.height;
  document.getElementById("prof-weight").value = AppState.user.weight;
  document.getElementById("prof-activity").value = AppState.user.activityLevel;
  document.getElementById("prof-goal").value = AppState.user.goal;
}
