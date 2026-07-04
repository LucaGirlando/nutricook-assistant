/**
 * NutriCook & Fit - Local ML Recommendation Engine (v4)
 * Gestisce l'apprendimento delle preferenze utente tracciando voti reali,
 * preferenze specifiche per fascia oraria (Colazione, Pranzo, Cena, Spuntino)
 * e apprendimento automatico dalle sostituzioni manuali (swap feedback loop).
 */

const ML = {
  // Salva il voto di una ricetta consumata (associandola alla fascia oraria)
  saveMealRating(recipeId, rating, slot = "") {
    let history = this.getEatingHistory();
    const existingIndex = history.findIndex(h => h.recipeId === recipeId && h.slot === slot);
    
    const entry = {
      recipeId: recipeId,
      rating: Number(rating),
      timestamp: Date.now(),
      slot: slot,
      isVirtual: false
    };

    if (existingIndex !== -1) {
      history[existingIndex] = entry;
    } else {
      history.push(entry);
    }
    
    localStorage.setItem("nutricook_eating_history", JSON.stringify(history));
    console.log(`[ML] Salvato voto ${rating}★ per ${recipeId} nello slot [${slot}]`);
  },

  // Logica Swap: impara se un utente sostituisce una ricetta consigliata
  logMealSwap(originalId, swappedId, slot = "") {
    let history = this.getEatingHistory();
    
    // Penalizzazione virtuale della ricetta rifiutata nello slot
    history.push({
      recipeId: originalId,
      rating: 1.5, // Punteggio basso (rifiuto)
      timestamp: Date.now(),
      slot: slot,
      isVirtual: true
    });

    // Incentivo virtuale della ricetta scelta
    history.push({
      recipeId: swappedId,
      rating: 4.5, // Punteggio alto (preferenza)
      timestamp: Date.now(),
      slot: slot,
      isVirtual: true
    });

    // Mantieni la cronologia pulita (ultimi 150 record)
    if (history.length > 150) {
      history.shift();
    }

    localStorage.setItem("nutricook_eating_history", JSON.stringify(history));
    console.log(`[ML Swap] Imparato: Sostituito ${originalId} con ${swappedId} nello slot [${slot}]`);
  },

  getEatingHistory() {
    const data = localStorage.getItem("nutricook_eating_history");
    return data ? JSON.parse(data) : [];
  },

  clearHistory() {
    localStorage.removeItem("nutricook_eating_history");
  },

  // Calcola il profilo preferenze, opzionalmente filtrato per fascia oraria
  calculatePreferenceProfile(slotFilter = "") {
    const history = this.getEatingHistory();
    
    const profile = {
      cuisines: {},
      tags: {},
      ingredients: {},
      totalMealsRated: 0
    };

    // Filtra la cronologia: preferisci i dati della stessa fascia oraria
    // se non ci sono dati, ricadi sulla cronologia generale
    let filteredHistory = history;
    if (slotFilter) {
      const slotSpecific = history.filter(h => h.slot === slotFilter);
      // Se abbiamo almeno 2 voti specifici per questo slot, usiamo solo quelli
      if (slotSpecific.length >= 2) {
        filteredHistory = slotSpecific;
      }
    }

    profile.totalMealsRated = filteredHistory.length;
    if (filteredHistory.length === 0) return profile;

    const cuisineStats = {};
    const tagStats = {};
    const ingredientStats = {};

    filteredHistory.forEach(item => {
      const recipe = window.RECIPES_DATABASE.find(r => r.id === item.recipeId);
      if (!recipe) return;

      const rating = item.rating;
      const weight = rating - 3.0; // Neutro = 3.0 (-2.0 a +2.0)

      // Cuisines
      if (!cuisineStats[recipe.cuisine]) cuisineStats[recipe.cuisine] = { sum: 0, count: 0 };
      cuisineStats[recipe.cuisine].sum += weight;
      cuisineStats[recipe.cuisine].count += 1;

      // Tags
      recipe.tags.forEach(tag => {
        if (!tagStats[tag]) tagStats[tag] = { sum: 0, count: 0 };
        tagStats[tag].sum += weight;
        tagStats[tag].count += 1;
      });

      // Ingredients
      recipe.ingredients.forEach(ing => {
        const name = ing.name.toLowerCase();
        if (!ingredientStats[name]) ingredientStats[name] = { sum: 0, count: 0 };
        ingredientStats[name].sum += weight;
        ingredientStats[name].count += 1;
      });
    });

    for (const cuisine in cuisineStats) {
      profile.cuisines[cuisine] = cuisineStats[cuisine].sum / cuisineStats[cuisine].count;
    }
    for (const tag in tagStats) {
      profile.tags[tag] = tagStats[tag].sum / tagStats[tag].count;
    }
    for (const ing in ingredientStats) {
      profile.ingredients[ing] = ingredientStats[ing].sum / ingredientStats[ing].count;
    }

    return profile;
  },

  // Ritorna il coefficiente ML per una ricetta in uno slot specifico
  getRecommendationScore(recipe, slot = "") {
    const profile = this.calculatePreferenceProfile(slot);
    if (profile.totalMealsRated === 0) return 1.0;

    let scoreModifier = 0;

    // Cucina (Peso 40%)
    if (profile.cuisines[recipe.cuisine]) {
      scoreModifier += profile.cuisines[recipe.cuisine] * 0.4;
    }

    // Tag (Peso 25%)
    recipe.tags.forEach(tag => {
      if (profile.tags[tag]) {
        scoreModifier += profile.tags[tag] * 0.25;
      }
    });

    // Ingredienti (Peso 15%)
    recipe.ingredients.forEach(ing => {
      const name = ing.name.toLowerCase();
      if (profile.ingredients[name]) {
        scoreModifier += profile.ingredients[name] * 0.15;
      }
    });

    // Penalizzazione rotazione pasti recente
    const history = this.getEatingHistory();
    if (history.length > 0) {
      const sortedHistory = [...history].sort((a, b) => b.timestamp - a.timestamp);
      const recentIndex = sortedHistory.findIndex(h => h.recipeId === recipe.id);
      if (recentIndex !== -1) {
        if (recentIndex === 0) scoreModifier -= 0.4;
        else if (recentIndex === 1) scoreModifier -= 0.2;
        else if (recentIndex === 2) scoreModifier -= 0.1;
      }
    }

    return Math.max(0.1, Math.min(2.5, 1.0 + scoreModifier));
  },

  // Ottiene la lista raccomandata per uno slot specifico
  getRecommendations(slot = "") {
    const db = window.RECIPES_DATABASE;
    const scoredList = db.map(recipe => {
      const mlScore = this.getRecommendationScore(recipe, slot);
      return {
        recipe: recipe,
        score: mlScore
      };
    });

    return scoredList.sort((a, b) => b.score - a.score);
  }
};

window.ML = ML;
