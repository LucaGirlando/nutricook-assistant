/**
 * NutriCook & Fit - Pantry & Calendar Planner (v4 - Student Survival Mode)
 * Gestisce la dispensa, il matching flessibile (Cucinabile in Emergenza),
 * il filtraggio per tempi di cottura limitati, lo scheduling della schiscetta
 * da ufficio (con raddoppio porzioni cena) e l'aggregazione spesa.
 */

const PLANNER = {
  getPantry() {
    const data = localStorage.getItem("nutricook_pantry");
    if (!data) {
      const defaultPantry = {
        "pasta": 500,
        "riso": 300,
        "uova": 6,
        "olio d'oliva": 200,
        "pomodori": 300,
        "cipolla": 200,
        "parmigiano": 80,
        "avena": 250,
        "miele": 100,
        "banana": 3,
        "yogurt greco": 300,
        "gallette": 100,
        "biscotti": 200,
        "tè": 10
      };
      localStorage.setItem("nutricook_pantry", JSON.stringify(defaultPantry));
      return defaultPantry;
    }
    return JSON.parse(data);
  },

  savePantry(pantry) {
    localStorage.setItem("nutricook_pantry", JSON.stringify(pantry));
  },

  updatePantryItem(name, quantity) {
    const pantry = this.getPantry();
    const cleanName = name.toLowerCase().trim();
    if (quantity <= 0) {
      delete pantry[cleanName];
    } else {
      pantry[cleanName] = Number(quantity);
    }
    this.savePantry(pantry);
  },

  consumeRecipeIngredients(recipe) {
    const pantry = this.getPantry();
    recipe.ingredients.forEach(ing => {
      const name = ing.name.toLowerCase();
      // Consumiamo solo se non opzionale, o se presente
      if (pantry[name] !== undefined) {
        pantry[name] = Math.max(0, pantry[name] - ing.quantity);
        if (pantry[name] === 0) {
          delete pantry[name];
        }
      }
    });
    this.savePantry(pantry);
  },

  isToolsCompatible(recipe, userTools) {
    if (!recipe.tools || recipe.tools.length === 0) return true;
    for (const tool of recipe.tools) {
      if (tool === "fornelli" && (!userTools.burners || userTools.burners < 1)) return false;
      if (tool === "forno" && !userTools.oven) return false;
      if (tool === "microonde" && !userTools.microwave) return false;
      if (tool === "friggitrice" && !userTools.airfryer) return false;
    }
    return true;
  },

  // Matcher Flessibile "Survival Mode"
  matchRecipe(recipe, pantryState) {
    let matchedCritical = 0;
    let totalCritical = 0;
    
    const missing = [];
    const criticalMissing = [];
    const optionalMissing = [];

    recipe.ingredients.forEach(req => {
      const name = req.name.toLowerCase();
      const pantryQty = pantryState[name] || 0;
      const isOptional = req.optional === true;

      if (!isOptional) {
        totalCritical++;
      }

      if (pantryQty >= req.quantity) {
        if (!isOptional) matchedCritical++;
      } else {
        const missingQty = req.quantity - pantryQty;
        const missingItem = {
          name: req.name,
          quantity: missingQty,
          unit: req.unit,
          optional: isOptional,
          alternatives: req.alternatives || []
        };
        
        missing.push(missingItem);
        if (isOptional) {
          optionalMissing.push(missingItem);
        } else {
          criticalMissing.push(missingItem);
        }
      }
    });

    const isCookable = missing.length === 0;
    const isEmergencyCookable = criticalMissing.length === 0;
    
    // Calcoliamo la percentuale di match basandoci solo sulle cose critiche
    const matchPct = totalCritical > 0 ? Math.round((matchedCritical / totalCritical) * 100) : 100;

    return {
      matchPct: matchPct,
      isCookable: isCookable,
      isEmergencyCookable: isEmergencyCookable,
      missing: missing,
      criticalMissing: criticalMissing,
      optionalMissing: optionalMissing,
      missingCount: missing.length
    };
  },

  // Genera il piano pasti inserendo i limiti di tempo e la gestione della Schiscetta
  generateCalendarPlan(numDays, userProfile, customSettings = {}) {
    const allRecipes = window.RECIPES_DATABASE;
    
    const userTools = {
      burners: Number(userProfile.burners) || 2,
      oven: userProfile.oven === true || userProfile.oven === "true",
      microwave: userProfile.microwave === true || userProfile.microwave === "true",
      airfryer: userProfile.airfryer === true || userProfile.airfryer === "true"
    };

    // Impostazioni di tempo limite ed ufficio
    const settings = {
      colazioneMax: Number(customSettings.colazioneMax) || 15,
      pranzoMax: Number(customSettings.pranzoMax) || 30,
      spuntinoMax: Number(customSettings.spuntinoMax) || 10,
      cenaMax: Number(customSettings.cenaMax) || 40,
      schiscettaDays: customSettings.schiscettaDays || [], // Indici 1=Lunedì, 5=Venerdì...
      schiscettaMode: customSettings.schiscettaMode || "leftover" // "leftover" o "portable"
    };

    const compatibleRecipes = allRecipes.filter(r => this.isToolsCompatible(r, userTools));
    let simulatedPantry = { ...this.getPantry() };
    const calendarPlan = [];
    const recentMeals = [];

    const dayNames = ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"];
    const mealSlots = ["colazione", "pranzo", "spuntino", "cena"];

    for (let day = 0; day < numDays; day++) {
      const weekNum = Math.ceil((day + 1) / 7);
      const dayOfWeekIndex = (day % 7) + 1; // 1 to 7
      
      const dayName = numDays > 7 
        ? `${dayNames[day % 7]} (Sett. ${weekNum})`
        : dayNames[day % 7];

      const dayMeals = {};

      mealSlots.forEach(slot => {
        // Controlla se Pranzo richiede la schiscetta da ufficio
        const isSchiscettaMeal = slot === "pranzo" && settings.schiscettaDays.includes(dayOfWeekIndex);

        if (isSchiscettaMeal && settings.schiscettaMode === "leftover" && day > 0) {
          // MODALITÀ SCHISCETTA AVANZO: mangiamo la cena della sera prima
          const yesterdayDinner = calendarPlan[day - 1]?.meals?.cena;
          if (yesterdayDinner && yesterdayDinner.recipe && !yesterdayDinner.isLeftover) {
            
            // Assegniamo lo stesso pasto contrassegnandolo come avanzo
            dayMeals[slot] = {
              recipe: yesterdayDinner.recipe,
              isLeftover: true,
              leftoverDayIndex: day - 1,
              isCookable: yesterdayDinner.isCookable,
              missing: []
            };

            // Incrementa il moltiplicatore di porzioni della cena di ieri
            yesterdayDinner.portionMultiplier = (yesterdayDinner.portionMultiplier || 1) + 1;
            
            console.log(`[Planner] Schiscetta: Raddoppiata porzione cena del giorno ${day-1} per il pranzo del giorno ${day}`);
            return; // Salta la ricerca di ricette per questo slot
          }
        }

        // Recuperiamo il tempo massimo per questo slot
        let slotMaxTime = 30;
        if (slot === "colazione") slotMaxTime = settings.colazioneMax;
        else if (slot === "pranzo") slotMaxTime = settings.pranzoMax;
        else if (slot === "spuntino") slotMaxTime = settings.spuntinoMax;
        else if (slot === "cena") slotMaxTime = settings.cenaMax;

        // Filtra le ricette compatibili per slot e tempo di preparazione
        let slotRecipes = compatibleRecipes.filter(r => {
          const totalTime = r.prepTime + r.cookTime;
          const matchesTime = totalTime <= slotMaxTime;
          
          if (slot === "cena") {
            return matchesTime && (r.types.includes("cena") || r.types.includes("pranzo"));
          }
          return matchesTime && r.types.includes(slot);
        });

        // Se Pranzo richiede schiscetta ed è in modalità "portable", preferiamo piatti contrassegnati
        if (isSchiscettaMeal && settings.schiscettaMode === "portable") {
          const portableList = slotRecipes.filter(r => r.tags.includes("schiscetta"));
          if (portableList.length > 0) {
            slotRecipes = portableList;
          }
        }

        // Se non troviamo ricette sotto il tempo limite, allarghiamo il filtro temporale per sopravvivenza
        if (slotRecipes.length === 0) {
          slotRecipes = compatibleRecipes.filter(r => {
            if (slot === "cena") return r.types.includes("cena") || r.types.includes("pranzo");
            return r.types.includes(slot);
          });
        }

        // Valutazione
        const scored = slotRecipes.map(recipe => {
          const matchResult = this.matchRecipe(recipe, simulatedPantry);
          const mlScore = window.ML.getRecommendationScore(recipe, slot);
          
          // I match in Emergenza (solo ingredienti opzionali mancanti) valgono quasi come i match pieni
          const matchFactor = matchResult.isCookable ? 1.0 : (matchResult.isEmergencyCookable ? 0.85 : 0.0);
          let score = (matchResult.matchPct / 100) * 15 * (1 + matchFactor) + mlScore;

          if (recentMeals.includes(recipe.id)) {
            score -= 12;
          }

          return {
            recipe: recipe,
            match: matchResult,
            score: score
          };
        });

        scored.sort((a, b) => b.score - a.score);
        
        const selected = scored[0];
        if (selected) {
          dayMeals[slot] = {
            recipe: selected.recipe,
            missing: selected.match.missing,
            isCookable: selected.match.isCookable,
            isEmergencyCookable: selected.match.isEmergencyCookable,
            portionMultiplier: 1, // Porzione standard
            isLeftover: false
          };

          recentMeals.push(selected.recipe.id);
          if (recentMeals.length > 6) recentMeals.shift();

          // Sottrai scorte (solo se non è un avanzo, che consuma già ieri)
          selected.recipe.ingredients.forEach(ing => {
            const name = ing.name.toLowerCase();
            // Consuma anche se opzionale per la simulazione
            if (simulatedPantry[name]) {
              simulatedPantry[name] = Math.max(0, simulatedPantry[name] - ing.quantity);
              if (simulatedPantry[name] === 0) delete simulatedPantry[name];
            }
          });
        }
      });

      calendarPlan.push({
        dayIndex: day + 1,
        dayName: dayName,
        meals: dayMeals
      });
    }

    return calendarPlan;
  },

  // Aggrega gli ingredienti detraendo la dispensa ed evidenziando gli articoli Opzionali
  compileCalendarShoppingList(calendarPlan) {
    const pantry = this.getPantry();
    const totalRequired = {};
    
    // Mappa per controllare se un ingrediente è sempre opzionale in tutte le ricette del piano
    const ingredientCriticalTrack = {};

    calendarPlan.forEach(dayPlan => {
      for (const slot in dayPlan.meals) {
        const meal = dayPlan.meals[slot];
        if (meal && meal.recipe && !meal.isLeftover) {
          const mult = meal.portionMultiplier || 1;
          
          meal.recipe.ingredients.forEach(ing => {
            const name = ing.name.toLowerCase();
            const isOptional = ing.optional === true;

            if (!totalRequired[name]) {
              totalRequired[name] = { quantity: 0, unit: ing.unit };
            }
            totalRequired[name].quantity += (ing.quantity * mult);

            // Se l'ingrediente viene richiesto come CRITICO almeno una volta,
            // allora non potrà essere comprato come opzionale generico.
            if (!isOptional) {
              ingredientCriticalTrack[name] = true;
            } else if (ingredientCriticalTrack[name] === undefined) {
              ingredientCriticalTrack[name] = false; // Finora solo opzionale
            }
          });
        }
      }
    });

    const shoppingList = [];

    for (const name in totalRequired) {
      const requiredQty = totalRequired[name].quantity;
      const unit = totalRequired[name].unit;
      const pantryQty = pantry[name] || 0;

      if (pantryQty < requiredQty) {
        const missingQty = requiredQty - pantryQty;
        const ingData = window.INGREDIENT_DATA[name];
        const category = ingData ? ingData.category : "condimenti";
        const displayName = ingData ? ingData.name : name;
        
        // È opzionale solo se in tutto il piano è stato richiesto esclusivamente come opzionale
        const isAlwaysOptional = ingredientCriticalTrack[name] === false;

        shoppingList.push({
          name: displayName,
          rawName: name,
          quantity: Math.round(missingQty * 10) / 10,
          unit: unit,
          category: category,
          optional: isAlwaysOptional
        });
      }
    }

    const categoryLabels = {
      "carbo": "🍞 Pane, Pasta e Cereali",
      "protein": "🥩 Carne, Pesce e Proteine",
      "veg": "🥦 Frutta e Verdura",
      "fat": "🧀 Latticini e Condimenti",
      "condimenti": "🧂 Spezie, Dolci e Altro"
    };

    const grouped = {};
    shoppingList.forEach(item => {
      const catLabel = categoryLabels[item.category] || "Altro";
      if (!grouped[catLabel]) grouped[catLabel] = [];
      grouped[catLabel].push(item);
    });

    return grouped;
  }
};

window.PLANNER = PLANNER;
