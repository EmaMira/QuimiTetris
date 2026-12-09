/* Elementos químicos e receitas. Para incluir um novo item, basta editar as listas abaixo. */
// Conjunto completo dos 11 Elementos Químicos com cores vibrantes e distintas
const ELEMENTS = {
    H:  { symbol: 'H',  atomic: 1,  valence: '1e⁻', name: 'Hidrogênio', role: 'Não-metal (1 ligação)',     noble: false, color: '#38bdf8', weight: 24 },
    O:  { symbol: 'O',  atomic: 8,  valence: '6e⁻', name: 'Oxigênio',   role: 'Não-metal (2 ligações)',    noble: false, color: '#f87171', weight: 19 },
    C:  { symbol: 'C',  atomic: 6,  valence: '4e⁻', name: 'Carbono',    role: 'Tetravalente (4 ligações)', noble: false, color: '#94a3b8', weight: 11 },
    N:  { symbol: 'N',  atomic: 7,  valence: '5e⁻', name: 'Nitrogênio', role: 'Trivalente (3 ligações)',   noble: false, color: '#818cf8', weight: 9  },
    Na: { symbol: 'Na', atomic: 11, valence: '1e⁻', name: 'Sódio',      role: 'Metal Alcalino (+1)',       noble: false, color: '#c084fc', weight: 11 },
    Cl: { symbol: 'Cl', atomic: 17, valence: '7e⁻', name: 'Cloro',      role: 'Halogênio (-1)',            noble: false, color: '#4ade80', weight: 15 },
    K:  { symbol: 'K',  atomic: 19, valence: '1e⁻', name: 'Potássio',   role: 'Metal Alcalino (+1)',       noble: false, color: '#e879f9', weight: 8  },
    Ca: { symbol: 'Ca', atomic: 20, valence: '2e⁻', name: 'Cálcio',     role: 'Alcalino-terroso (+2)',     noble: false, color: '#fb923c', weight: 8  },
    Mg: { symbol: 'Mg', atomic: 12, valence: '2e⁻', name: 'Magnésio',   role: 'Alcalino-terroso (+2)',     noble: false, color: '#2dd4bf', weight: 8  },
    He: { symbol: 'He', atomic: 2,  valence: '2e⁻', name: 'Hélio',      role: 'Gás Nobre (Inerte)',        noble: true,  color: '#facc15', weight: 4  },
    Ne: { symbol: 'Ne', atomic: 10, valence: '8e⁻', name: 'Neônio',     role: 'Gás Nobre (Inerte)',        noble: true,  color: '#fde047', weight: 4  }
};

// Receituário completo de Moléculas (ordenadas das mais complexas para as mais simples)
const RECIPES = [
    { id: 'CH4',  formula: 'CH₄',  name: 'Metano',             req: { C: 1, H: 4 },   points: 500, badgeColor: '#cbd5e1', desc: '1 Carbono + 4 Hidrogênios (Covalente)' },
    { id: 'NH3',  formula: 'NH₃',  name: 'Amônia',             req: { N: 1, H: 3 },   points: 400, badgeColor: '#a5b4fc', desc: '1 Nitrogênio + 3 Hidrogênios (Covalente)' },
    { id: 'H2O',  formula: 'H₂O',  name: 'Água',               req: { H: 2, O: 1 },   points: 300, badgeColor: '#7dd3fc', desc: '2 Hidrogênios + 1 Oxigênio (Covalente)' },
    { id: 'CO2',  formula: 'CO₂',  name: 'Dióxido de Carbono', req: { C: 1, O: 2 },   points: 350, badgeColor: '#fca5a5', desc: '1 Carbono + 2 Oxigênios (Gás Carbônico)' },
    { id: 'NaCl', formula: 'NaCl', name: 'Cloreto de Sódio',   req: { Na: 1, Cl: 1 }, points: 250, badgeColor: '#d8b4fe', desc: 'Sal de cozinha — Ligação Iônica (Na + Cl)' },
    { id: 'KCl',  formula: 'KCl',  name: 'Cloreto de Potássio',req: { K: 1, Cl: 1 },  points: 250, badgeColor: '#f0abfc', desc: 'Sal mineral — Ligação Iônica (K + Cl)' },
    { id: 'CaO',  formula: 'CaO',  name: 'Óxido de Cálcio',    req: { Ca: 1, O: 1 },  points: 260, badgeColor: '#fdba74', desc: 'Cal virgem — Ligação Iônica (Ca + O)' },
    { id: 'MgO',  formula: 'MgO',  name: 'Óxido de Magnésio',  req: { Mg: 1, O: 1 },  points: 260, badgeColor: '#5eead4', desc: 'Antiácido — Ligação Iônica (Mg + O)' },
    { id: 'HCl',  formula: 'HCl',  name: 'Ácido Clorídrico',   req: { H: 1, Cl: 1 },  points: 220, badgeColor: '#86efac', desc: '1 Hidrogênio + 1 Cloro (Ácido forte)' },
    { id: 'O2',   formula: 'O₂',   name: 'Gás Oxigênio',       req: { O: 2 },         points: 150, badgeColor: '#fca5a5', desc: '2 Oxigênios adjacentes (Diatômica)' },
    { id: 'H2',   formula: 'H₂',   name: 'Gás Hidrogênio',     req: { H: 2 },         points: 140, badgeColor: '#7dd3fc', desc: '2 Hidrogênios adjacentes (Diatômica)' },
    { id: 'N2',   formula: 'N₂',   name: 'Gás Nitrogênio',     req: { N: 2 },         points: 160, badgeColor: '#a5b4fc', desc: '2 Nitrogênios adjacentes (Diatômica)' },
    { id: 'Cl2',  formula: 'Cl₂',  name: 'Gás Cloro',          req: { Cl: 2 },        points: 160, badgeColor: '#86efac', desc: '2 Cloros adjacentes (Diatômica)' }
];
