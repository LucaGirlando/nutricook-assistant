/**
 * NutriCook & Fit - Recipes Database & Variation Generator (v4 - Student Survival Mode)
 * Database esteso con 60+ ingredienti, colazioni rapide, spuntini, cene
 * e metadati di flessibilità (ingredienti opzionali e sostituzioni).
 */

const INGREDIENT_DATA = {
  // Carboidrati e Cereali
  "pasta": { kcal: 3.5, unit: "g", category: "carbo", name: "Pasta" },
  "riso": { kcal: 3.4, unit: "g", category: "carbo", name: "Riso Basmati/Carnaroli" },
  "patate": { kcal: 0.8, unit: "g", category: "carbo", name: "Patate" },
  "pane": { kcal: 2.6, unit: "g", category: "carbo", name: "Pane in cassetta/integrale" },
  "noodles": { kcal: 3.5, unit: "g", category: "carbo", name: "Noodles all'uovo" },
  "gnocchi": { kcal: 1.6, unit: "g", category: "carbo", name: "Gnocchi di patate" },
  "avena": { kcal: 3.7, unit: "g", category: "carbo", name: "Fiocchi d'Avena" },
  "gallette": { kcal: 3.8, unit: "g", category: "carbo", name: "Gallette di riso/mais" },
  "piadina": { kcal: 3.2, unit: "g", category: "carbo", name: "Piadina/Tortilla" },
  "muesli": { kcal: 4.0, unit: "g", category: "carbo", name: "Muesli/Granola" },
  "biscotti": { kcal: 4.5, unit: "g", category: "carbo", name: "Biscotti secchi" },

  // Proteine
  "petto di pollo": { kcal: 1.2, unit: "g", category: "protein", name: "Petto di Pollo" },
  "carne macinata": { kcal: 2.2, unit: "g", category: "protein", name: "Carne Macinata di Manzo" },
  "spezzatino di maiale": { kcal: 1.8, unit: "g", category: "protein", name: "Spezzatino di Maiale" },
  "wurstel": { kcal: 2.8, unit: "g", category: "protein", name: "Wurstel di pollo/suino" },
  "salmone": { kcal: 2.0, unit: "g", category: "protein", name: "Filetto di Salmone" },
  "tonno in scatola": { kcal: 1.9, unit: "g", category: "protein", name: "Tonno in scatola" },
  "tofu": { kcal: 0.8, unit: "g", category: "protein", name: "Tofu al naturale" },
  "uova": { kcal: 75, unit: "pz", category: "protein", name: "Uova intere" },
  "albumi": { kcal: 0.5, unit: "g", category: "protein", name: "Albumi d'uovo liquidi" },
  "ceci cotti": { kcal: 1.2, unit: "g", category: "protein", name: "Ceci in scatola" },
  "lenticchie cotte": { kcal: 1.1, unit: "g", category: "protein", name: "Lenticchie in scatola" },
  "fesa di tacchino": { kcal: 1.1, unit: "g", category: "protein", name: "Affettato Fesa di Tacchino" },
  "prosciutto cotto": { kcal: 1.3, unit: "g", category: "protein", name: "Prosciutto Cotto" },
  "proteine in polvere": { kcal: 3.8, unit: "g", category: "protein", name: "Proteine Whey" },
  "yogurt greco": { kcal: 0.6, unit: "g", category: "protein", name: "Yogurt Greco 0%" },

  // Verdure
  "pomodori": { kcal: 0.2, unit: "g", category: "veg", name: "Pomodori freschi" },
  "zucchine": { kcal: 0.17, unit: "g", category: "veg", name: "Zucchine" },
  "peperoni": { kcal: 0.3, unit: "g", category: "veg", name: "Peperoni" },
  "funghi": { kcal: 0.22, unit: "g", category: "veg", name: "Funghi champignon" },
  "spinaci": { kcal: 0.23, unit: "g", category: "veg", name: "Spinaci freschi" },
  "cipolla": { kcal: 0.4, unit: "g", category: "veg", name: "Cipolla" },
  "carota": { kcal: 0.4, unit: "g", category: "veg", name: "Carota" },
  "aglio": { kcal: 1.4, unit: "g", category: "veg", name: "Aglio" },
  "melanzane": { kcal: 0.25, unit: "g", category: "veg", name: "Melanzane" },
  "insalata": { kcal: 0.15, unit: "g", category: "veg", name: "Insalata" },
  "broccoli": { kcal: 0.35, unit: "g", category: "veg", name: "Broccoli" },

  // Frutta
  "banana": { kcal: 89, unit: "pz", category: "veg", name: "Banane" },
  "mele": { kcal: 52, unit: "pz", category: "veg", name: "Mele" },
  "mirtilli": { kcal: 0.57, unit: "g", category: "veg", name: "Mirtilli freschi" },
  "limone": { kcal: 30, unit: "pz", category: "veg", name: "Limoni" },

  // Grassi e Condimenti
  "olio d'oliva": { kcal: 9.0, unit: "g", category: "fat", name: "Olio d'oliva" },
  "burro": { kcal: 7.2, unit: "g", category: "fat", name: "Burro" },
  "parmigiano": { kcal: 4.0, unit: "g", category: "fat", name: "Parmigiano" },
  "mozzarella": { kcal: 2.5, unit: "g", category: "fat", name: "Mozzarella" },
  "panna da cucina": { kcal: 3.0, unit: "g", category: "fat", name: "Panna da cucina" },
  "pancetta": { kcal: 5.4, unit: "g", category: "fat", name: "Pancetta" },
  "pesto alla genovese": { kcal: 5.2, unit: "g", category: "fat", name: "Pesto" },
  "salsa di pomodoro": { kcal: 0.4, unit: "g", category: "fat", name: "Salsa Pomodoro" },
  "salsa di soia": { kcal: 0.6, unit: "g", category: "fat", name: "Salsa di Soia" },
  "curry in polvere": { kcal: 3.2, unit: "g", category: "fat", name: "Curry" },
  "burro d'arachidi": { kcal: 6.0, unit: "g", category: "fat", name: "Burro d'Arachidi" },
  "miele": { kcal: 3.0, unit: "g", category: "fat", name: "Miele" },
  "cioccolato fondente": { kcal: 5.5, unit: "g", category: "fat", name: "Cioccolato Fondente" },
  "latte di soia": { kcal: 0.4, unit: "ml", category: "fat", name: "Latte" },
  
  // Sopravvivenza extra
  "tè": { kcal: 2, unit: "pz", category: "condimenti", name: "Bustina di Tè" },
  "marmellata": { kcal: 2.5, unit: "g", category: "fat", name: "Marmellata" }
};

// Ricette Base con metadati di flessibilità e sopravvivenza
const BASE_RECIPES = [
  // ==================== COLAZIONI ====================
  {
    id: "te_biscotti",
    name: "Tè Caldo con Biscotti Secchi",
    cuisine: "Internazionale",
    prepTime: 2,
    cookTime: 1,
    tools: ["fornelli", "microonde"],
    types: ["colazione"],
    baseIngredients: [
      { name: "tè", quantity: 1, unit: "pz", optional: false, alternatives: ["caffè"] },
      { name: "biscotti", quantity: 40, unit: "g", optional: false, alternatives: ["pane", "gallette"] },
      { name: "miele", quantity: 10, unit: "g", optional: true, alternatives: ["marmellata", "omesso"] }
    ],
    variants: {},
    steps: [
      { text: "Riscalda una tazza d'acqua nel microonde o in un pentolino.", timer: 60 },
      { text: "Metti in infusione la bustina di tè per 3 minuti. Dolcifica con miele (se disponibile).", timer: 180 },
      { text: "Servi caldo accompagnato dai biscotti secchi." }
    ],
    tags: ["super-veloce", "base", "studente", "colazione"]
  },
  {
    id: "toast_marmellata",
    name: "Caffè con Pane e Marmellata",
    cuisine: "Internazionale",
    prepTime: 3,
    cookTime: 0,
    tools: ["fornelli", "forno"],
    types: ["colazione"],
    baseIngredients: [
      { name: "pane", quantity: 50, unit: "g", optional: false, alternatives: ["gallette", "biscotti"] },
      { name: "marmellata", quantity: 20, unit: "g", optional: false, alternatives: ["miele", "burro d'arachidi"] },
      { name: "burro", quantity: 10, unit: "g", optional: true, alternatives: ["burro d'arachidi", "omesso"] }
    ],
    variants: {},
    steps: [
      { text: "Tosta le fette di pane in padella o nel tostapane per 2 minuti.", timer: 120 },
      { text: "Spalma un velo di burro (facoltativo) e la marmellata sulle fette." },
      { text: "Prepara un caffè ed accompagna le fette di pane calde." }
    ],
    tags: ["super-veloce", "colazione", "economico"]
  },
  {
    id: "oatmeal_proteico",
    name: "Oatmeal Proteico Caldo",
    cuisine: "Internazionale",
    prepTime: 2,
    cookTime: 5,
    tools: ["fornelli", "microonde"],
    types: ["colazione"],
    baseIngredients: [
      { name: "avena", quantity: 50, unit: "g", optional: false, alternatives: ["biscotti", "pane"] },
      { name: "latte di soia", quantity: 200, unit: "ml", optional: false, alternatives: ["latte di mucca", "acqua"] },
      { name: "miele", quantity: 10, unit: "g", optional: true, alternatives: ["marmellata", "omesso"] },
      { name: "banana", quantity: 1, unit: "pz", optional: true, alternatives: ["mele", "mirtilli", "omesso"] }
    ],
    variants: {
      protein: [
        { name: "proteine in polvere", quantity: 20, unit: "g", optional: true, alternatives: ["yogurt greco", "omesso"], label: "con Whey Protein", desc: "Aggiungi le proteine in polvere a fuoco spento mescolando bene." },
        { name: "yogurt greco", quantity: 100, unit: "g", optional: true, alternatives: ["omesso"], label: "con Yogurt Greco", desc: "Guarnisci l'oatmeal caldo con yogurt greco fresco." }
      ],
      fat: [
        { name: "burro d'arachidi", quantity: 15, unit: "g", optional: true, alternatives: ["cioccolato", "omesso"], label: "e Burro d'Arachidi", desc: "Aggiungi un cucchiaino di burro d'arachidi in superficie." }
      ]
    },
    steps: [
      { text: "In un pentolino unisci l'avena ed il latte. Riscalda a fuoco moderato.", timer: 60 },
      { text: "Cuoci mescolando finché non si addensa. {PROTEIN_DESC}", timer: 240 },
      { text: "Spegni il fuoco, versa in una ciotola, metti il miele e la banana tagliata. Guarnisci con {FAT_DESC}." }
    ],
    tags: ["fit", "energia", "colazione"]
  },
  {
    id: "pancake_banana",
    name: "Pancake Proteici alla Banana",
    cuisine: "Internazionale",
    prepTime: 5,
    cookTime: 6,
    tools: ["fornelli"],
    types: ["colazione"],
    baseIngredients: [
      { name: "banana", quantity: 1, unit: "pz", optional: false, alternatives: ["mele"] },
      { name: "uova", quantity: 2, unit: "pz", optional: false, alternatives: ["albumi"] },
      { name: "avena", quantity: 30, unit: "g", optional: false, alternatives: ["pane frullato", "farina"] },
      { name: "burro", quantity: 5, unit: "g", optional: true, alternatives: ["olio d'oliva", "omesso"] }
    ],
    variants: {
      fat: [
        { name: "burro d'arachidi", quantity: 15, unit: "g", optional: true, alternatives: ["miele", "omesso"], label: "con Burro d'Arachidi", desc: "Spalma il burro d'arachidi sopra i pancake caldi." }
      ]
    },
    steps: [
      { text: "Schiaccia la banana in una ciotola ed unisci le uova e l'avena." },
      { text: "Scalda una padella con un filo di burro o olio.", timer: 60 },
      { text: "Versa la pastella e cuoci finché non si formano bollicine, poi gira.", timer: 180 },
      { text: "Cuoci l'altro lato e servi con {FAT_DESC}.", timer: 120 }
    ],
    tags: ["dolce", "colazione", "proteico"]
  },
  {
    id: "yogurt_bowl",
    name: "Yogurt Greco Fit Bowl",
    cuisine: "Internazionale",
    prepTime: 4,
    cookTime: 0,
    tools: [],
    types: ["colazione", "spuntino"],
    baseIngredients: [
      { name: "yogurt greco", quantity: 150, unit: "g", optional: false, alternatives: ["latte di soia"] },
      { name: "muesli", quantity: 30, unit: "g", optional: false, alternatives: ["biscotti sbriciolati", "avena"] },
      { name: "miele", quantity: 10, unit: "g", optional: true, alternatives: ["marmellata", "omesso"] }
    ],
    variants: {
      veg: [
        { name: "mirtilli", quantity: 50, unit: "g", optional: true, alternatives: ["banana", "mele", "omesso"], label: "con Mirtilli", desc: "Aggiungi una manciata di mirtilli freschi." }
      ]
    },
    steps: [
      { text: "Versa lo yogurt greco in una ciotola." },
      { text: "Disponi sopra lo yogurt il muesli e la frutta: {VEG_DESC}." },
      { text: "Completa con miele prima di consumare." }
    ],
    tags: ["freddo", "zero-cottura", "proteico", "veloce"]
  },

  // ==================== SPUNTINI ====================
  {
    id: "shake_proteico",
    name: "Frullato Proteico Energetico",
    cuisine: "Internazionale",
    prepTime: 2,
    cookTime: 0,
    tools: [],
    types: ["spuntino"],
    baseIngredients: [
      { name: "proteine in polvere", quantity: 30, unit: "g", optional: false, alternatives: ["yogurt greco"] },
      { name: "latte di soia", quantity: 250, unit: "ml", optional: false, alternatives: ["acqua", "latte vaccino"] },
      { name: "banana", quantity: 1, unit: "pz", optional: true, alternatives: ["mele", "omesso"] }
    ],
    variants: {},
    steps: [
      { text: "Versa il latte o l'acqua nello shaker." },
      { text: "Aggiungi le proteine in polvere ed eventualmente la banana tagliata a pezzi." },
      { text: "Agita vigorosamente per 30 secondi fino ad eliminare i grumi.", timer: 30 }
    ],
    tags: ["shaker", "zero-cottura", "fit"]
  },
  {
    id: "gallette_tacchino",
    name: "Gallette Salate Proteiche",
    cuisine: "Internazionale",
    prepTime: 2,
    cookTime: 0,
    tools: [],
    types: ["spuntino"],
    baseIngredients: [
      { name: "gallette", quantity: 30, unit: "g", optional: false, alternatives: ["pane"] },
      { name: "fesa di tacchino", quantity: 80, unit: "g", optional: false, alternatives: ["prosciutto cotto", "tonno"] },
      { name: "mozzarella", quantity: 50, unit: "g", optional: true, alternatives: ["parmigiano", "omesso"] }
    ],
    variants: {},
    steps: [
      { text: "Disponi le gallette su un piatto." },
      { text: "Adagia su di esse l'affettato di tacchino e le fette sottili di mozzarella (se presenti)." }
    ],
    tags: ["low-carb", "fit-veloce", "snack-salato"]
  },

  // ==================== CUCINA ITALIANA ====================
  {
    id: "pasta_classica",
    name: "Pasta al Sugo con Proteina",
    cuisine: "Italiana",
    prepTime: 5,
    cookTime: 12,
    tools: ["fornelli"],
    types: ["pranzo", "cena"],
    baseIngredients: [
      { name: "pasta", quantity: 100, unit: "g", optional: false, alternatives: ["riso", "gnocchi"] },
      { name: "salsa di pomodoro", quantity: 120, unit: "g", optional: false, alternatives: ["pomodori freschi", "pesto"] },
      { name: "olio d'oliva", quantity: 10, unit: "g", optional: false, alternatives: ["burro"] },
      { name: "aglio", quantity: 5, unit: "g", optional: true, alternatives: ["cipolla", "omesso"] },
      { name: "parmigiano", quantity: 15, unit: "g", optional: true, alternatives: ["mozzarella", "omesso"] }
    ],
    variants: {
      protein: [
        { name: "petto di pollo", quantity: 120, unit: "g", optional: true, alternatives: ["tonno in scatola", "ceci cotti", "omesso"], label: "con Pollo", desc: "Taglia il pollo a dadini e cuocilo nel pomodoro." },
        { name: "tonno in scatola", quantity: 80, unit: "g", optional: true, alternatives: ["omesso"], label: "con Tonno", desc: "Aggiungi il tonno sgocciolato a fine cottura del sugo." }
      ]
    },
    steps: [
      { text: "Cuoci la pasta in acqua salata bollente.", timer: 600 },
      { text: "Rosola l'aglio con l'olio in una padella. Aggiungi la {PROTEIN_DESC} per 4 minuti.", timer: 240 },
      { text: "Versa la salsa di pomodoro e cuoci a fuoco basso.", timer: 360 },
      { text: "Scola la pasta direttamente nel sugo, salta per 1 minuto e spolvera con parmigiano (se disponibile)." }
    ],
    tags: ["veloce", "primo", "base"]
  },
  {
    id: "risotto_facile",
    name: "Risotto Cremoso",
    cuisine: "Italiana",
    prepTime: 5,
    cookTime: 18,
    tools: ["fornelli"],
    types: ["pranzo", "cena"],
    baseIngredients: [
      { name: "riso", quantity: 90, unit: "g", optional: false, alternatives: ["pasta", "gnocchi"] },
      { name: "cipolla", quantity: 30, unit: "g", optional: true, alternatives: ["aglio", "omesso"] },
      { name: "olio d'oliva", quantity: 10, unit: "g", optional: false, alternatives: ["burro"] },
      { name: "burro", quantity: 10, unit: "g", optional: true, alternatives: ["olio d'oliva", "omesso"] },
      { name: "parmigiano", quantity: 20, unit: "g", optional: true, alternatives: ["mozzarella", "omesso"] }
    ],
    variants: {
      veg: [
        { name: "zucchine", quantity: 120, unit: "g", optional: true, alternatives: ["funghi", "omesso"], label: "alle Zucchine", desc: "Grattugia le zucchine e cuocile a metà cottura del riso." }
      ]
    },
    steps: [
      { text: "Prepara 500ml di acqua calda salata o brodo." },
      { text: "Trita la cipolla e appassiscila in pentola con l'olio.", timer: 120 },
      { text: "Aggiungi il riso e {VEG_DESC} tostalo per 2 minuti.", timer: 120 },
      { text: "Aggiungi acqua calda un mestolo alla volta finché non è cotto.", timer: 960 },
      { text: "Spegni il fuoco, aggiungi burro e parmigiano per mantecare." }
    ],
    tags: ["cremoso", "base"]
  },
  {
    id: "frittata_ricca",
    name: "Frittata dello Studente",
    cuisine: "Italiana",
    prepTime: 5,
    cookTime: 10,
    tools: ["fornelli"],
    types: ["pranzo", "cena"],
    baseIngredients: [
      { name: "uova", quantity: 3, unit: "pz", optional: false, alternatives: ["albumi"] },
      { name: "olio d'oliva", quantity: 5, unit: "g", optional: false, alternatives: ["burro"] },
      { name: "parmigiano", quantity: 15, unit: "g", optional: true, alternatives: ["mozzarella", "omesso"] }
    ],
    variants: {
      veg: [
        { name: "zucchine", quantity: 100, unit: "g", optional: true, alternatives: ["funghi", "omesso"], label: "alle Zucchine", desc: "Grattugia la zucchina e rosolala in padella prima delle uova." }
      ]
    },
    steps: [
      { text: "Sbatti le uova con sale, pepe e parmigiano (se disponibile)." },
      { text: "In padella scalda l'olio e cuoci {VEG_DESC}.", timer: 300 },
      { text: "Versa le uova sbattute, copri e lascia rassodare.", timer: 300 },
      { text: "Gira la frittata e finisci la cottura per altri 2 minuti.", timer: 120 }
    ],
    tags: ["rapido", "salva-cena", "proteico"]
  },
  {
    id: "pasta_puttanesca",
    name: "Pasta alla Puttanesca Veloce",
    cuisine: "Italiana",
    prepTime: 4,
    cookTime: 10,
    tools: ["fornelli"],
    types: ["pranzo", "cena"],
    baseIngredients: [
      { name: "pasta", quantity: 100, unit: "g", optional: false, alternatives: ["riso"] },
      { name: "salsa di pomodoro", quantity: 150, unit: "g", optional: false, alternatives: ["pomodori freschi"] },
      { name: "tonno in scatola", quantity: 80, unit: "g", optional: false, alternatives: ["uova", "ceci cotti"] },
      { name: "olio d'oliva", quantity: 10, unit: "g", optional: false, alternatives: ["burro"] },
      { name: "aglio", quantity: 5, unit: "g", optional: true, alternatives: ["cipolla", "omesso"] }
    ],
    variants: {},
    steps: [
      { text: "Cuoci la pasta in abbondante acqua salata.", timer: 600 },
      { text: "Rosola l'aglio in padella con l'olio ed unisci il tonno sgocciolato.", timer: 180 },
      { text: "Versa la salsa di pomodoro, sala e lascia cuocere.", timer: 360 },
      { text: "Scola la pasta al dente nel sugo e salta per 1 minuto." }
    ],
    tags: ["tonno", "veloce", "schiscetta"]
  },

  // ==================== CUCINA ASIATICA ====================
  {
    id: "riso_saltato_wok",
    name: "Riso Saltato Orientale",
    cuisine: "Asiatica",
    prepTime: 5,
    cookTime: 10,
    types: ["pranzo", "cena"],
    tools: ["fornelli"],
    baseIngredients: [
      { name: "riso", quantity: 100, unit: "g", optional: false, alternatives: ["pasta", "noodles"] },
      { name: "carota", quantity: 50, unit: "g", optional: true, alternatives: ["zucchine", "omesso"] },
      { name: "cipolla", quantity: 40, unit: "g", optional: true, alternatives: ["aglio", "omesso"] },
      { name: "olio d'oliva", quantity: 10, unit: "g", optional: false, alternatives: ["burro"] },
      { name: "salsa di soia", quantity: 15, unit: "g", optional: false, alternatives: ["sale ed aceto"] }
    ],
    variants: {
      protein: [
        { name: "uova", quantity: 2, unit: "pz", optional: true, alternatives: ["tofu", "pollo", "omesso"], label: "con Uovo strapazzato", desc: "Rompi le uova sul lato libero della padella e strapazzale." }
      ]
    },
    steps: [
      { text: "Cuoci il riso in acqua calda e lascialo raffreddare." },
      { text: "Trita carota e cipolla a dadini piccoli." },
      { text: "Scalda l'olio nel wok, cuoci la proteina: {PROTEIN_DESC}.", timer: 240 },
      { text: "Aggiungi le verdure e salta a fuoco vivo.", timer: 180 },
      { text: "Unisci il riso freddo, versa la salsa di soia e salta energicamente.", timer: 180 }
    ],
    tags: ["svuota-frigo", "orientale", "schiscetta"]
  },
  {
    id: "chicken_tikka_masala",
    name: "Chicken Tikka Masala Express",
    cuisine: "Asiatica",
    prepTime: 8,
    cookTime: 12,
    tools: ["fornelli"],
    types: ["pranzo", "cena"],
    baseIngredients: [
      { name: "petto di pollo", quantity: 160, unit: "g", optional: false, alternatives: ["tofu", "ceci cotti"] },
      { name: "salsa di pomodoro", quantity: 100, unit: "g", optional: false, alternatives: ["pomodori freschi"] },
      { name: "panna da cucina", quantity: 60, unit: "g", optional: true, alternatives: ["yogurt greco", "latte di soia"] },
      { name: "curry in polvere", quantity: 5, unit: "g", optional: false, alternatives: ["spezie miste"] },
      { name: "cipolla", quantity: 40, unit: "g", optional: true, alternatives: ["aglio", "omesso"] },
      { name: "olio d'oliva", quantity: 10, unit: "g", optional: false, alternatives: ["burro"] }
    ],
    variants: {},
    steps: [
      { text: "Taglia il petto di pollo a bocconcini regolari." },
      { text: "Rosola cipolla trita ed il curry in polvere in padella con l'olio.", timer: 120 },
      { text: "Aggiungi il pollo e sigilla la carne su tutti i lati.", timer: 240 },
      { text: "Versa la salsa di pomodoro e la panna. Riduci a consistenza cremosa.", timer: 360 }
    ],
    tags: ["speziato", "cremoso", "proteico"]
  },
  {
    id: "ramen_studente",
    name: "Ramen Veloce dello Studente",
    cuisine: "Asiatica",
    prepTime: 5,
    cookTime: 8,
    tools: ["fornelli"],
    types: ["pranzo", "cena"],
    baseIngredients: [
      { name: "noodles", quantity: 90, unit: "g", optional: false, alternatives: ["pasta", "riso"] },
      { name: "uova", quantity: 1, unit: "pz", optional: false, alternatives: ["tofu", "petto di pollo"] },
      { name: "spinaci", quantity: 50, unit: "g", optional: true, alternatives: ["zucchine", "broccoli", "omesso"] },
      { name: "salsa di soia", quantity: 20, unit: "g", optional: false, alternatives: ["sale"] },
      { name: "aglio", quantity: 5, unit: "g", optional: true, alternatives: ["cipolla", "omesso"] }
    ],
    variants: {},
    steps: [
      { text: "Bollisci 400ml di acqua salata con aglio e salsa di soia." },
      { text: "Cuoci l'uovo a parte per 6 minuti e mezzo per averlo cremoso, poi sbuccialo.", timer: 390 },
      { text: "Cala i noodles nel brodo speziato.", timer: 180 },
      { text: "Unisci gli spinaci nell'ultimo minuto di cottura.", timer: 60 },
      { text: "Taglia l'uovo a metà ed adagialo sopra i noodles nella ciotola." }
    ],
    tags: ["zuppa", "etnico", "comfort-food"]
  },

  // ==================== CUCINA INTERNAZIONALE ====================
  {
    id: "insalata_riso_fredda",
    name: "Insalata di Riso Veloce",
    cuisine: "Internazionale",
    prepTime: 12,
    cookTime: 15,
    tools: ["fornelli"],
    types: ["pranzo", "cena"],
    baseIngredients: [
      { name: "riso", quantity: 100, unit: "g", optional: false, alternatives: ["pasta"] },
      { name: "tonno in scatola", quantity: 80, unit: "g", optional: false, alternatives: ["uova", "fesa di tacchino"] },
      { name: "pomodori", quantity: 80, unit: "g", optional: true, alternatives: ["peperoni", "zucchine", "omesso"] },
      { name: "mozzarella", quantity: 50, unit: "g", optional: true, alternatives: ["parmigiano", "omesso"] },
      { name: "olio d'oliva", quantity: 10, unit: "g", optional: false, alternatives: ["omesso"] }
    ],
    variants: {},
    steps: [
      { text: "Lessa il riso in acqua salata, scolalo e passalo sotto l'acqua fredda per fermare la cottura.", timer: 900 },
      { text: "In una ciotola unisci il tonno sgocciolato, pomodori e mozzarella a dadini." },
      { text: "Unisci il riso ormai freddo nella ciotola, condisci con l'olio d'oliva e mescola bene." }
    ],
    tags: ["freddo", "schiscetta", "estate", "pranzo-ufficio"]
  },
  {
    id: "insalata_nicoise",
    name: "Insalata Niçoise Proteica",
    cuisine: "Francese",
    prepTime: 5,
    cookTime: 0,
    tools: [],
    types: ["pranzo", "cena"],
    baseIngredients: [
      { name: "insalata", quantity: 100, unit: "g", optional: false, alternatives: ["spinaci freschi"] },
      { name: "tonno in scatola", quantity: 80, unit: "g", optional: false, alternatives: ["uova", "fesa di tacchino"] },
      { name: "uova", quantity: 1, unit: "pz", optional: false, alternatives: ["mozzarella"] }, // Si assume uovo già sodo
      { name: "pomodori", quantity: 100, unit: "g", optional: true, alternatives: ["peperoni", "omesso"] },
      { name: "olio d'oliva", quantity: 10, unit: "g", optional: false, alternatives: ["omesso"] }
    ],
    variants: {},
    steps: [
      { text: "Disponi l'insalata e i pomodori a fette in una ciotola." },
      { text: "Sbriciola il tonno ed aggiungi l'uovo sodo a spicchi." },
      { text: "Irrora con l'olio d'oliva, un pizzico di sale e consuma fresco." }
    ],
    tags: ["insalatona", "fresco", "proteico", "zero-cottura", "schiscetta"]
  },
  {
    id: "fajitas_semplici",
    name: "Fajitas Express",
    cuisine: "Messicana",
    prepTime: 5,
    cookTime: 10,
    tools: ["fornelli"],
    types: ["pranzo", "cena"],
    baseIngredients: [
      { name: "peperoni", quantity: 150, unit: "g", optional: false, alternatives: ["zucchine", "melanzane"] },
      { name: "cipolla", quantity: 60, unit: "g", optional: true, alternatives: ["aglio", "omesso"] },
      { name: "olio d'oliva", quantity: 10, unit: "g", optional: false, alternatives: ["burro"] },
      { name: "piadina", quantity: 80, unit: "g", optional: false, alternatives: ["pane"] }
    ],
    variants: {
      protein: [
        { name: "petto di pollo", quantity: 150, unit: "g", optional: false, alternatives: ["tofu", "carne macinata"], label: "di Pollo", desc: "Taglia il pollo a straccetti sottili e speziati." }
      ]
    },
    steps: [
      { text: "Taglia a listarelle peperoni, cipolla ed il {PROTEIN_DESC}." },
      { text: "Rosola a fuoco vivace il pollo in padella con l'olio.", timer: 240 },
      { text: "Unisci peperoni e cipolla e salta a fuoco alto.", timer: 360 },
      { text: "Riscalda le piadine, farcisci e arrotola. Ottimo freddo il giorno dopo!" }
    ],
    tags: ["wrap", "sfizioso", "schiscetta"]
  },
  {
    id: "shakshuka_rapida",
    name: "Shakshuka Express (Uova al Pomodoro)",
    cuisine: "Mediorientale",
    prepTime: 5,
    cookTime: 12,
    tools: ["fornelli"],
    types: ["pranzo", "cena"],
    baseIngredients: [
      { name: "uova", quantity: 2, unit: "pz", optional: false, alternatives: ["tofu strapazzato"] },
      { name: "salsa di pomodoro", quantity: 200, unit: "g", optional: false, alternatives: ["pomodori freschi"] },
      { name: "peperoni", quantity: 80, unit: "g", optional: true, alternatives: ["zucchine", "omesso"] },
      { name: "cipolla", quantity: 40, unit: "g", optional: true, alternatives: ["aglio", "omesso"] },
      { name: "olio d'oliva", quantity: 10, unit: "g", optional: false, alternatives: ["burro"] },
      { name: "pane", quantity: 50, unit: "g", optional: false, alternatives: ["gallette"] }
    ],
    variants: {},
    steps: [
      { text: "Trita cipolla e peperoni e rosolali in padella con l'olio.", timer: 180 },
      { text: "Versa la salsa di pomodoro, un po' d'acqua e le spezie.", timer: 300 },
      { text: "Fai due incavi nel sugo e rompi le uova direttamente all'interno." },
      { text: "Copri la padella e cuoci a fuoco lento finché l'albume non è bianco.", timer: 300 }
    ],
    tags: ["uova", "scarpetta", "economico"]
  }
];

// Calcola le calorie precise in base agli ingredienti
function calculateCalories(ingredients) {
  let totalKcal = 0;
  ingredients.forEach(ing => {
    const data = INGREDIENT_DATA[ing.name.toLowerCase()];
    if (data) {
      if (data.unit === "g" || data.unit === "ml") {
        totalKcal += (ing.quantity * data.kcal);
      } else if (data.unit === "pz") {
        totalKcal += (ing.quantity * data.kcal);
      }
    }
  });
  return Math.round(totalKcal);
}

// Genera varianti combinatorie
function generateAllRecipes() {
  const allRecipes = [];

  BASE_RECIPES.forEach(base => {
    const variantKeys = Object.keys(base.variants || {});

    if (variantKeys.length === 0) {
      const ingList = base.baseIngredients.map(i => ({
        ...i,
        optional: i.optional !== undefined ? i.optional : false,
        alternatives: i.alternatives || []
      }));
      allRecipes.push({
        ...base,
        id: base.id,
        ingredients: ingList,
        calories: calculateCalories(ingList)
      });
      return;
    }

    function combine(keyIndex, currentSelection, currentLabels, currentDescs, addedIngredients) {
      if (keyIndex === variantKeys.length) {
        const combinedId = `${base.id}_${currentSelection.map(s => s.name).join("_")}`;
        const finalIngredients = JSON.parse(JSON.stringify(base.baseIngredients)).map(i => ({
          ...i,
          optional: i.optional !== undefined ? i.optional : false,
          alternatives: i.alternatives || []
        }));
        
        addedIngredients.forEach(added => {
          const existing = finalIngredients.find(f => f.name.toLowerCase() === added.name.toLowerCase());
          if (existing) {
            existing.quantity += added.quantity;
          } else {
            finalIngredients.push({ ...added });
          }
        });

        let finalName = base.name;
        if (finalName.includes("con Proteina")) {
          const protLabel = currentLabels.protein || "al Pomodoro";
          finalName = finalName.replace("con Proteina", protLabel);
        } else if (finalName.includes("Cremoso")) {
          const vegLabel = currentLabels.veg || "Bianco";
          finalName = finalName + " " + vegLabel;
        } else if (finalName.includes("dello Studente")) {
          const labels = [];
          if (currentLabels.veg) labels.push(currentLabels.veg);
          if (currentLabels.protein) labels.push(currentLabels.protein);
          if (currentLabels.fat) labels.push(currentLabels.fat);
          const combLabel = labels.join(" e ");
          finalName = finalName.replace("dello Studente", combLabel || "Semplice");
        } else if (finalName.includes("Arricchita")) {
          const label = currentLabels.protein || "Semplice";
          finalName = finalName.replace("Arricchita", label);
        } else if (finalName.includes("Morbida")) {
          const labels = [];
          if (currentLabels.veg) labels.push(currentLabels.veg);
          if (currentLabels.protein) labels.push(currentLabels.protein);
          const combLabel = labels.join(" e ");
          finalName = finalName.replace("Morbida", combLabel || "Classica");
        } else if (finalName.includes("Toast")) {
          const label = currentLabels.protein || "Semplice";
          finalName = finalName.replace("Toast", label);
        } else {
          variantKeys.forEach(k => {
            if (currentLabels[k]) {
              finalName += ` ${currentLabels[k]}`;
            }
          });
        }

        const finalSteps = base.steps.map(step => {
          let text = step.text;
          variantKeys.forEach(k => {
            const descPlaceholder = `{${k.toUpperCase()}_DESC}`;
            const descValue = currentDescs[k] || "";
            text = text.replace(descPlaceholder, descValue);
          });
          text = text.replace(/\{[A-Z]+_DESC\}/g, "").replace(/\s+/g, " ").trim();
          return {
            ...step,
            text: text
          };
        });

        const finalTags = [...base.tags];
        const containsMeatOrFish = finalIngredients.some(i => {
          const name = i.name.toLowerCase();
          return name.includes("pollo") || name.includes("macinata") || name.includes("maiale") || 
                 name.includes("wurstel") || name.includes("salmone") || name.includes("tonno") || name.includes("pancetta");
        });
        if (!containsMeatOrFish && !finalTags.includes("vegetariano")) {
          finalTags.push("vegetariano");
        }
        if (finalIngredients.some(i => i.name.toLowerCase() === "petto di pollo" || i.name.toLowerCase() === "uova" || i.name.toLowerCase() === "proteine in polvere") && !finalTags.includes("proteico")) {
          finalTags.push("proteico");
        }

        const finalTools = [...base.tools];

        allRecipes.push({
          id: combinedId,
          name: finalName,
          cuisine: base.cuisine,
          prepTime: base.prepTime,
          cookTime: base.cookTime,
          tools: finalTools,
          types: base.types,
          ingredients: finalIngredients,
          steps: finalSteps,
          tags: finalTags,
          calories: calculateCalories(finalIngredients)
        });
        return;
      }

      const key = variantKeys[keyIndex];
      const options = base.variants[key];

      if (key !== "protein" || (base.id !== "fajitas_semplici" && base.id !== "ramen_studente")) {
        combine(keyIndex + 1, currentSelection, currentLabels, currentDescs, addedIngredients);
      }

      options.forEach(opt => {
        const newSelection = [...currentSelection, opt];
        const newLabels = { ...currentLabels, [key]: opt.label };
        const newDescs = { ...currentDescs, [key]: opt.desc };
        const newAddedIngredients = [
          ...addedIngredients, 
          { 
            name: opt.name, 
            quantity: opt.quantity, 
            unit: opt.unit, 
            optional: opt.optional !== undefined ? opt.optional : false, 
            alternatives: opt.alternatives || [] 
          }
        ];

        combine(keyIndex + 1, newSelection, newLabels, newDescs, newAddedIngredients);
      });
    }

    combine(0, [], {}, {}, []);
  });

  const expandedRecipes = [];
  allRecipes.forEach(recipe => {
    expandedRecipes.push(recipe);

    const hasPasta = recipe.ingredients.some(i => i.name.toLowerCase() === "pasta");
    if (hasPasta && recipe.types.includes("pranzo")) {
      const risoIngs = recipe.ingredients.map(i => {
        if (i.name.toLowerCase() === "pasta") {
          return { ...i, name: "riso", quantity: i.quantity - 10 };
        }
        return i;
      });
      expandedRecipes.push({
        ...recipe,
        id: recipe.id.replace("pasta", "riso"),
        name: recipe.name.replace("Pasta", "Riso"),
        ingredients: risoIngs,
        steps: recipe.steps.map(s => ({
          ...s,
          text: s.text.replace("la pasta", "il riso").replace("della pasta", "del riso")
        })),
        calories: calculateCalories(risoIngs)
      });

      const gnocchiIngs = recipe.ingredients.map(i => {
        if (i.name.toLowerCase() === "pasta") {
          return { ...i, name: "gnocchi", quantity: i.quantity * 1.5 };
        }
        return i;
      });
      expandedRecipes.push({
        ...recipe,
        id: recipe.id.replace("pasta", "gnocchi"),
        name: recipe.name.replace("Pasta", "Gnocchi"),
        ingredients: gnocchiIngs,
        steps: recipe.steps.map(s => ({
          ...s,
          text: s.text.replace("la pasta", "gli gnocchi").replace("della pasta", "degli gnocchi").replace("bollore una pentola d'acqua salata e cuoci gli gnocchi.", "bollore acqua salata e cuoci gli gnocchi finché non salgono a galla.")
        })),
        calories: calculateCalories(gnocchiIngs)
      });
    }
  });

  return expandedRecipes;
}

window.INGREDIENT_DATA = INGREDIENT_DATA;
window.BASE_RECIPES = BASE_RECIPES;
window.RECIPES_DATABASE = generateAllRecipes();

console.log(`[Recipes DB v4] DB caricato. Ricette base: ${BASE_RECIPES.length}. Combinazioni: ${window.RECIPES_DATABASE.length}`);
