/* Elementos químicos e receitas. Para incluir um novo item, basta editar as listas abaixo. */
// Conjunto completo dos 11 Elementos Químicos com cores vibrantes e distintas
const ELEMENTS = {
    H:  { symbol: 'H',  atomic: 1,  valence: '1e⁻', name: 'Hidrogênio', role: 'Não-metal (1 ligação)',     noble: false, color: '#38bdf8', weight: 24 },
    O:  { symbol: 'O',  atomic: 8,  valence: '6e⁻', name: 'Oxigênio',   role: 'Não-metal (2 ligações)',    noble: false, color: '#f87171', weight: 19 },
    C:  { symbol: 'C',  atomic: 6,  valence: '4e⁻', name: 'Carbono',    role: 'Tetravalente (4 ligações)', noble: false, color: '#94a3b8', weight: 11 },
    N:  { symbol: 'N',  atomic: 7,  valence: '5e⁻', name: 'Nitrogênio', role: 'Trivalente (3 ligações)',   noble: false, color: '#818cf8', weight: 9 },
    Na: { symbol: 'Na', atomic: 11, valence: '1e⁻', name: 'Sódio',      role: 'Metal Alcalino (+1)',       noble: false, color: '#c084fc', weight: 11 },
    Cl: { symbol: 'Cl', atomic: 17, valence: '7e⁻', name: 'Cloro',      role: 'Halogênio (-1)',            noble: false, color: '#4ade80', weight: 15 },
    K:  { symbol: 'K',  atomic: 19, valence: '1e⁻', name: 'Potássio',   role: 'Metal Alcalino (+1)',       noble: false, color: '#e879f9', weight: 8 },
    Ca: { symbol: 'Ca', atomic: 20, valence: '2e⁻', name: 'Cálcio',     role: 'Alcalino-terroso (+2)',     noble: false, color: '#fb923c', weight: 8 },
    Mg: { symbol: 'Mg', atomic: 12, valence: '2e⁻', name: 'Magnésio',   role: 'Alcalino-terroso (+2)',     noble: false, color: '#2dd4bf', weight: 8 },
    He: { symbol: 'He', atomic: 2,  valence: '2e⁻', name: 'Hélio',      role: 'Gás Nobre (Inerte)',        noble: true,  color: '#facc15', weight: 4 },
    Ne: { symbol: 'Ne', atomic: 10, valence: '8e⁻', name: 'Neônio',     role: 'Gás Nobre (Inerte)',        noble: true,  color: '#fde047', weight: 4 }
};

// Receituário. "center" é o átomo que precisa tocar todos os outros (nos pares, qualquer um dos dois).
// A ordem define a prioridade: substâncias maiores primeiro.
const RECIPES = [
    { id: 'CH4', formula: 'CH₄', name: 'Metano', center: 'C', req: { C: 1, H: 4 }, points: 500, badgeColor: '#cbd5e1', desc: 'C no centro, cercado por 4 H (covalente)' },
    { id: 'NH3', formula: 'NH₃', name: 'Amônia', center: 'N', req: { N: 1, H: 3 }, points: 400, badgeColor: '#a5b4fc', desc: 'N no centro, ligado a 3 H (covalente)' },
    { id: 'CO2', formula: 'CO₂', name: 'Dióxido de Carbono', center: 'C', req: { C: 1, O: 2 }, points: 350, badgeColor: '#fca5a5', desc: 'C entre 2 O: O=C=O (covalente)' },
    { id: 'CaCl2', formula: 'CaCl₂', name: 'Cloreto de Cálcio', center: 'Ca', req: { Ca: 1, Cl: 2 }, points: 350, badgeColor: '#fdba74', desc: 'Ca²⁺ entre 2 Cl⁻ (iônica)' },
    { id: 'MgCl2', formula: 'MgCl₂', name: 'Cloreto de Magnésio', center: 'Mg', req: { Mg: 1, Cl: 2 }, points: 350, badgeColor: '#5eead4', desc: 'Mg²⁺ entre 2 Cl⁻ (iônica)' },
    { id: 'Na2O', formula: 'Na₂O', name: 'Óxido de Sódio', center: 'O', req: { Na: 2, O: 1 }, points: 340, badgeColor: '#d8b4fe', desc: 'O²⁻ entre 2 Na⁺ (iônica)' },
    { id: 'K2O', formula: 'K₂O', name: 'Óxido de Potássio', center: 'O', req: { K: 2, O: 1 }, points: 340, badgeColor: '#f0abfc', desc: 'O²⁻ entre 2 K⁺ (iônica)' },
    { id: 'H2O', formula: 'H₂O', name: 'Água', center: 'O', req: { H: 2, O: 1 }, points: 300, badgeColor: '#7dd3fc', desc: 'O no centro, ligado a 2 H (covalente)' },
    { id: 'CaO', formula: 'CaO', name: 'Óxido de Cálcio', center: 'Ca', req: { Ca: 1, O: 1 }, points: 260, badgeColor: '#fdba74', desc: 'Cal virgem: Ca²⁺ + O²⁻ (iônica)' },
    { id: 'MgO', formula: 'MgO', name: 'Óxido de Magnésio', center: 'Mg', req: { Mg: 1, O: 1 }, points: 260, badgeColor: '#5eead4', desc: 'Antiácido: Mg²⁺ + O²⁻ (iônica)' },
    { id: 'NaCl', formula: 'NaCl', name: 'Cloreto de Sódio', center: 'Na', req: { Na: 1, Cl: 1 }, points: 250, badgeColor: '#d8b4fe', desc: 'Sal de cozinha: Na⁺ + Cl⁻ (iônica)' },
    { id: 'KCl', formula: 'KCl', name: 'Cloreto de Potássio', center: 'K', req: { K: 1, Cl: 1 }, points: 250, badgeColor: '#f0abfc', desc: 'Sal mineral: K⁺ + Cl⁻ (iônica)' },
    { id: 'HCl', formula: 'HCl', name: 'Cloreto de Hidrogênio', center: 'H', req: { H: 1, Cl: 1 }, points: 220, badgeColor: '#86efac', desc: 'Em água, forma o ácido clorídrico (covalente)' },
    { id: 'N2', formula: 'N₂', name: 'Gás Nitrogênio', center: 'N', req: { N: 2 }, points: 160, badgeColor: '#a5b4fc', desc: 'Substância simples: N≡N (covalente)' },
    { id: 'Cl2', formula: 'Cl₂', name: 'Gás Cloro', center: 'Cl', req: { Cl: 2 }, points: 160, badgeColor: '#86efac', desc: 'Substância simples: Cl–Cl (covalente)' },
    { id: 'O2', formula: 'O₂', name: 'Gás Oxigênio', center: 'O', req: { O: 2 }, points: 150, badgeColor: '#fca5a5', desc: 'Substância simples: O=O (covalente)' },
    { id: 'H2', formula: 'H₂', name: 'Gás Hidrogênio', center: 'H', req: { H: 2 }, points: 140, badgeColor: '#7dd3fc', desc: 'Substância simples: H–H (covalente)' }
];
