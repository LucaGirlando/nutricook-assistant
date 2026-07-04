/**
 * NutriCook & Fit - Nutrition & Personal Trainer Calculations (v5)
 * Gestisce BMR/TDEE, il calcolo delle calorie bruciate, i registri giornalieri
 * del cibo consumato, l'archivio allenamenti con tonnellaggio sollevato,
 * i modelli di schede palestra preimpostate/personalizzate e la progressione carichi.
 */

const NUTRITION = {
  // Database Esercizi standard
  EXERCISE_DATABASE: [
    { id: "panca_piana", name: "Panca Piana", muscle: "Pettorali" },
    { id: "panca_inclinata", name: "Spinte su Inclinata", muscle: "Pettorali" },
    { id: "croci_cavi", name: "Croci ai Cavi", muscle: "Pettorali" },
    { id: "trazioni", name: "Trazioni alla Sbarra", muscle: "Dorsali" },
    { id: "lat_machine", name: "Lat Machine Avanti", muscle: "Dorsali" },
    { id: "rematore_manubrio", name: "Rematore Singolo", muscle: "Dorsali" },
    { id: "rematore_bilanciere", name: "Rematore con Bilanciere", muscle: "Dorsali" },
    { id: "military_press", name: "Military Press", muscle: "Spalle" },
    { id: "alzate_laterali", name: "Alzate Laterali", muscle: "Spalle" },
    { id: "deltoidi_posteriori", name: "Alzate a 90°", muscle: "Spalle" },
    { id: "squat", name: "Squat con Bilanciere", muscle: "Quadricipiti" },
    { id: "leg_press", name: "Leg Press 45°", muscle: "Quadricipiti" },
    { id: "leg_extension", name: "Leg Extension", muscle: "Quadricipiti" },
    { id: "stacco_rumeno", name: "Stacco Rumeno", muscle: "Femorali" },
    { id: "leg_curl", name: "Leg Curl", muscle: "Femorali" },
    { id: "calf_raise", name: "Calf Raise in piedi", muscle: "Femorali" }, // Polpacci mapped to legs/femorali
    { id: "curl_bilanciere", name: "Curl con Bilanciere Kambered", muscle: "Bicipiti" },
    { id: "curl_manubri", name: "Curl Bicipiti Alternato", muscle: "Bicipiti" },
    { id: "curl_martello", name: "Curl a Martello", muscle: "Bicipiti" },
    { id: "panca_stretta", name: "Panca Presa Stretta", muscle: "Tricipiti" },
    { id: "french_press", name: "French Press", muscle: "Tricipiti" },
    { id: "pushdown", name: "Pushdown ai Cavi", muscle: "Tricipiti" },
    { id: "crunch_addominale", name: "Crunch Addominale", muscle: "Core" },
    { id: "plank", name: "Plank Addominale", muscle: "Core" },
    { id: "russian_twist", name: "Russian Twist", muscle: "Core" }
  ],

  // Calcola BMR e TDEE scientifico (Mifflin-St Jeor)
  calculateTDEE(profile) {
    let bmr = 0;
    const w = Number(profile.weight);
    const h = Number(profile.height);
    const a = Number(profile.age);

    if (profile.gender === "M") {
      bmr = 10 * w + 6.25 * h - 5 * a + 5;
    } else {
      bmr = 10 * w + 6.25 * h - 5 * a - 161;
    }

    const activityFactors = {
      "sedentario": 1.2,
      "leggero": 1.375,
      "moderato": 1.55,
      "attivo": 1.725
    };
    const factor = activityFactors[profile.activityLevel] || 1.2;
    const tdee = Math.round(bmr * factor);

    let targetCalories = tdee;
    if (profile.goal === "dimagrire") {
      targetCalories = Math.round(tdee - 400); // Deficit di 400 kcal
    } else if (profile.goal === "aumentare") {
      targetCalories = Math.round(tdee + 300); // Surplus di 300 kcal (massa pulita)
    }

    return {
      bmr: Math.round(bmr),
      tdee: tdee,
      targetBase: targetCalories
    };
  },

  // Formula scientifica per le calorie bruciate durante l'allenamento coi pesi
  calculateScientificCalories(volumeKg, durationMin) {
    // Spesa energetica stimata = Volume (tonnellaggio) * 0.08 + Durata * 4.0 kcal/min
    const calories = Math.round(volumeKg * 0.08 + durationMin * 4.0);
    return Math.max(50, calories);
  },

  getTodayDateString() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  },

  // --- NUTRITION REGISTRY LOGS ---
  getDailyLog(dateStr) {
    const data = localStorage.getItem(`nutricook_daily_${dateStr}`);
    if (data) return JSON.parse(data);
    return { eaten: [], burnedBonus: 0 };
  },

  saveDailyLog(dateStr, log) {
    localStorage.setItem(`nutricook_daily_${dateStr}`, JSON.stringify(log));
  },

  addEatenMeal(dateStr, recipe) {
    const log = this.getDailyLog(dateStr);
    log.eaten.push({
      id: recipe.id,
      name: recipe.name,
      calories: recipe.calories,
      timestamp: Date.now()
    });
    this.saveDailyLog(dateStr, log);
  },

  removeEatenMeal(dateStr, index) {
    const log = this.getDailyLog(dateStr);
    log.eaten.splice(index, 1);
    this.saveDailyLog(dateStr, log);
  },

  // --- PT WORKOUT SESSIONS ---
  getWorkoutSessions() {
    const data = localStorage.getItem("nutricook_workout_sessions");
    return data ? JSON.parse(data) : [];
  },

  saveWorkoutSession(session) {
    const sessions = this.getWorkoutSessions();
    sessions.push(session);
    localStorage.setItem("nutricook_workout_sessions", JSON.stringify(sessions));

    // Aggiungi le calorie bruciate al log nutrizionale odierno
    const log = this.getDailyLog(session.date);
    log.burnedBonus = (log.burnedBonus || 0) + session.burnedCalories;
    this.saveDailyLog(session.date, log);
  },

  deleteWorkoutSession(id) {
    let sessions = this.getWorkoutSessions();
    const sessionToDelete = sessions.find(s => s.id === id);
    
    if (sessionToDelete) {
      // Sottrai il bonus calorico bruciato
      const log = this.getDailyLog(sessionToDelete.date);
      log.burnedBonus = Math.max(0, (log.burnedBonus || 0) - sessionToDelete.burnedCalories);
      this.saveDailyLog(sessionToDelete.date, log);

      sessions = sessions.filter(s => s.id !== id);
      localStorage.setItem("nutricook_workout_sessions", JSON.stringify(sessions));
    }
  },

  // Analisi percentuale per gruppo muscolare
  getMuscleGroupDistribution(sessions) {
    const distribution = {};
    let totalVolume = 0;

    sessions.forEach(s => {
      s.exercises.forEach(ex => {
        let exVol = 0;
        ex.sets.forEach(set => {
          exVol += (set.reps * set.weight);
        });
        if (!distribution[ex.muscle]) {
          distribution[ex.muscle] = 0;
        }
        distribution[ex.muscle] += exVol;
        totalVolume += exVol;
      });
    });

    const percentages = {};
    for (const muscle in distribution) {
      percentages[muscle] = totalVolume > 0 
        ? Math.round((distribution[muscle] / totalVolume) * 100) 
        : 0;
    }

    return {
      volumes: distribution,
      percentages: percentages,
      totalVolume: totalVolume
    };
  },

  // Ottieni lo storico del tonnellaggio degli ultimi 7 allenamenti
  getVolumeProgress() {
    const sessions = this.getWorkoutSessions();
    // Ordina cronologicamente
    const sorted = [...sessions].sort((a,b) => a.date.localeCompare(b.date));
    const recent = sorted.slice(-7);
    return recent.map(s => ({
      date: s.date.substring(5), // Formato MM-DD
      volume: s.totalVolume,
      name: s.name
    }));
  },

  // Calcola il budget totale per la dashboard
  getDailySummary(dateStr, profile) {
    const targets = this.calculateTDEE(profile);
    const log = this.getDailyLog(dateStr);
    
    const consumed = log.eaten.reduce((sum, item) => sum + item.calories, 0);
    const burned = log.burnedBonus || 0;
    
    // Budget finale = Target Base + Bruciate - Consumate
    const remaining = targets.targetBase + burned - consumed;
    const pctConsumed = Math.min(100, Math.round((consumed / (targets.targetBase + burned)) * 100)) || 0;

    return {
      targetBase: targets.targetBase,
      burned: burned,
      consumed: consumed,
      remaining: remaining,
      pctConsumed: pctConsumed
    };
  },

  // ==================== NUOVA API SCHEDE PALESTRA (V5) ====================
  
  getSavedRoutines() {
    const data = localStorage.getItem("nutricook_saved_routines");
    if (!data) {
      // Inizializza 3 schede modello preimpostate (Spinta, Trazione, Gambe/Core)
      const defaultRoutines = [
        {
          id: "routine_spinta",
          name: "Scheda A: Spinta (Petto/Spalle/Tricipiti)",
          exercises: [
            { id: "panca_piana", name: "Panca Piana", muscle: "Pettorali", sets: [{ reps: 10, weight: 40 }, { reps: 8, weight: 50 }, { reps: 8, weight: 50 }] },
            { id: "military_press", name: "Military Press", muscle: "Spalle", sets: [{ reps: 10, weight: 20 }, { reps: 10, weight: 20 }] },
            { id: "panca_stretta", name: "Panca Presa Stretta", muscle: "Tricipiti", sets: [{ reps: 10, weight: 30 }, { reps: 10, weight: 30 }] }
          ]
        },
        {
          id: "routine_trazione",
          name: "Scheda B: Trazione (Dorso/Bicipiti)",
          exercises: [
            { id: "trazioni", name: "Trazioni alla Sbarra", muscle: "Dorsali", sets: [{ reps: 8, weight: 0 }, { reps: 8, weight: 0 }] },
            { id: "rematore_manubrio", name: "Rematore Singolo", muscle: "Dorsali", sets: [{ reps: 10, weight: 16 }, { reps: 10, weight: 16 }] },
            { id: "curl_manubri", name: "Curl Bicipiti Alternato", muscle: "Bicipiti", sets: [{ reps: 12, weight: 10 }, { reps: 12, weight: 10 }] }
          ]
        },
        {
          id: "routine_gambe",
          name: "Scheda C: Gambe & Core",
          exercises: [
            { id: "squat", name: "Squat con Bilanciere", muscle: "Quadricipiti", sets: [{ reps: 10, weight: 50 }, { reps: 10, weight: 60 }, { reps: 8, weight: 70 }] },
            { id: "stacco_rumeno", name: "Stacco Rumeno", muscle: "Femorali", sets: [{ reps: 10, weight: 40 }, { reps: 10, weight: 40 }] },
            { id: "crunch_addominale", name: "Crunch Addominale", muscle: "Core", sets: [{ reps: 15, weight: 0 }, { reps: 15, weight: 0 }] }
          ]
        }
      ];
      localStorage.setItem("nutricook_saved_routines", JSON.stringify(defaultRoutines));
      return defaultRoutines;
    }
    return JSON.parse(data);
  },

  saveRoutineTemplate(name, exercises) {
    const routines = this.getSavedRoutines();
    
    // Filtra per non salvare dati vuoti
    const cleanExercises = exercises.filter(ex => ex.id !== "").map(ex => ({
      id: ex.id,
      name: ex.name,
      muscle: ex.muscle,
      sets: ex.sets.map(s => ({ reps: s.reps, weight: s.weight }))
    }));

    if (cleanExercises.length === 0) return false;

    const newRoutine = {
      id: "routine_" + Date.now(),
      name: name,
      exercises: cleanExercises
    };

    routines.push(newRoutine);
    localStorage.setItem("nutricook_saved_routines", JSON.stringify(routines));
    console.log(`[PT Routine] Salvato modello scheda "${name}" con ${cleanExercises.length} esercizi`);
    return true;
  },

  deleteRoutineTemplate(id) {
    let routines = this.getSavedRoutines();
    routines = routines.filter(r => r.id !== id);
    localStorage.setItem("nutricook_saved_routines", JSON.stringify(routines));
  },

  // Storico progressione carico su singolo esercizio
  getExerciseWeightHistory(exerciseId) {
    const sessions = this.getWorkoutSessions();
    const history = [];

    sessions.forEach(s => {
      const match = s.exercises.find(ex => ex.id === exerciseId);
      if (match) {
        // Estrai il carico massimo di quella sessione
        const maxWeight = Math.max(...match.sets.map(se => se.weight));
        history.push({
          date: s.date,
          maxWeight: maxWeight,
          workoutName: s.name
        });
      }
    });

    // Ordina per data crescente (cronologico)
    return history.sort((a,b) => a.date.localeCompare(b.date));
  }
};

window.NUTRITION = NUTRITION;
