/* Elementos químicos e receitas. Para incluir um novo item, basta editar as listas abaixo. */
// A família define a forma no jogo: metais são octógonos, gases nobres são círculos, não-metais são quadrados
const ELEMENTS = {
    H:  { symbol: 'H',  atomic: 1,  valence: '1e⁻', name: 'Hidrogênio', role: 'Não-metal (1 ligação)',     noble: false, color: '#f1f5fb', weight: 24 },
    O:  { symbol: 'O',  atomic: 8,  valence: '6e⁻', name: 'Oxigênio',   role: 'Não-metal (2 ligações)',    noble: false, color: '#f87171', weight: 19 },
    C:  { symbol: 'C',  atomic: 6,  valence: '4e⁻', name: 'Carbono',    role: 'Tetravalente (4 ligações)', noble: false, color: '#9aa5bd', weight: 11 },
    N:  { symbol: 'N',  atomic: 7,  valence: '5e⁻', name: 'Nitrogênio', role: 'Trivalente (3 ligações)',   noble: false, color: '#6ea0ff', weight: 9 },
    Na: { symbol: 'Na', atomic: 11, valence: '1e⁻', name: 'Sódio',      role: 'Metal Alcalino (+1)',       noble: false, metal: true, color: '#b794f6', weight: 11 },
    Cl: { symbol: 'Cl', atomic: 17, valence: '7e⁻', name: 'Cloro',      role: 'Halogênio (-1)',            noble: false, color: '#5fd38a', weight: 15 },
    K:  { symbol: 'K',  atomic: 19, valence: '1e⁻', name: 'Potássio',   role: 'Metal Alcalino (+1)',       noble: false, metal: true, color: '#f28ac8', weight: 8 },
    Ca: { symbol: 'Ca', atomic: 20, valence: '2e⁻', name: 'Cálcio',     role: 'Alcalino-terroso (+2)',     noble: false, metal: true, color: '#fba55a', weight: 8 },
    Mg: { symbol: 'Mg', atomic: 12, valence: '2e⁻', name: 'Magnésio',   role: 'Alcalino-terroso (+2)',     noble: false, metal: true, color: '#45cdbb', weight: 8 },
    He: { symbol: 'He', atomic: 2,  valence: '2e⁻', name: 'Hélio',      role: 'Gás Nobre (Inerte)',        noble: true,  color: '#fbdc5c', weight: 4 },
    Ne: { symbol: 'Ne', atomic: 10, valence: '8e⁻', name: 'Neônio',     role: 'Gás Nobre (Inerte)',        noble: true,  color: '#c5e35f', weight: 4 }
};

// Receituário. "center" é o átomo que precisa tocar todos os outros (nos pares, qualquer um dos dois).
// A ordem define a prioridade: substâncias maiores primeiro.
const RECIPES = [
    { id: 'CH4', formula: 'CH₄', name: 'Metano', center: 'C', req: { C: 1, H: 4 }, points: 500, desc: 'C no centro, cercado por 4 H (covalente)' },
    { id: 'NH3', formula: 'NH₃', name: 'Amônia', center: 'N', req: { N: 1, H: 3 }, points: 400, desc: 'N no centro, ligado a 3 H (covalente)' },
    { id: 'CO2', formula: 'CO₂', name: 'Dióxido de Carbono', center: 'C', req: { C: 1, O: 2 }, points: 350, desc: 'C entre 2 O: O=C=O (covalente)' },
    { id: 'CaCl2', formula: 'CaCl₂', name: 'Cloreto de Cálcio', center: 'Ca', req: { Ca: 1, Cl: 2 }, points: 350, desc: 'Ca²⁺ entre 2 Cl⁻ (iônica)' },
    { id: 'MgCl2', formula: 'MgCl₂', name: 'Cloreto de Magnésio', center: 'Mg', req: { Mg: 1, Cl: 2 }, points: 350, desc: 'Mg²⁺ entre 2 Cl⁻ (iônica)' },
    { id: 'Na2O', formula: 'Na₂O', name: 'Óxido de Sódio', center: 'O', req: { Na: 2, O: 1 }, points: 340, desc: 'O²⁻ entre 2 Na⁺ (iônica)' },
    { id: 'K2O', formula: 'K₂O', name: 'Óxido de Potássio', center: 'O', req: { K: 2, O: 1 }, points: 340, desc: 'O²⁻ entre 2 K⁺ (iônica)' },
    { id: 'H2O', formula: 'H₂O', name: 'Água', center: 'O', req: { H: 2, O: 1 }, points: 300, desc: 'O no centro, ligado a 2 H (covalente)' },
    { id: 'CaO', formula: 'CaO', name: 'Óxido de Cálcio', center: 'Ca', req: { Ca: 1, O: 1 }, points: 260, desc: 'Cal virgem: Ca²⁺ + O²⁻ (iônica)' },
    { id: 'MgO', formula: 'MgO', name: 'Óxido de Magnésio', center: 'Mg', req: { Mg: 1, O: 1 }, points: 260, desc: 'Antiácido: Mg²⁺ + O²⁻ (iônica)' },
    { id: 'NaCl', formula: 'NaCl', name: 'Cloreto de Sódio', center: 'Na', req: { Na: 1, Cl: 1 }, points: 250, desc: 'Sal de cozinha: Na⁺ + Cl⁻ (iônica)' },
    { id: 'KCl', formula: 'KCl', name: 'Cloreto de Potássio', center: 'K', req: { K: 1, Cl: 1 }, points: 250, desc: 'Sal mineral: K⁺ + Cl⁻ (iônica)' },
    { id: 'HCl', formula: 'HCl', name: 'Cloreto de Hidrogênio', center: 'H', req: { H: 1, Cl: 1 }, points: 220, desc: 'Em água, forma o ácido clorídrico (covalente)' },
    { id: 'N2', formula: 'N₂', name: 'Gás Nitrogênio', center: 'N', req: { N: 2 }, points: 160, desc: 'Substância simples: N≡N (covalente)' },
    { id: 'Cl2', formula: 'Cl₂', name: 'Gás Cloro', center: 'Cl', req: { Cl: 2 }, points: 160, desc: 'Substância simples: Cl–Cl (covalente)' },
    { id: 'O2', formula: 'O₂', name: 'Gás Oxigênio', center: 'O', req: { O: 2 }, points: 150, desc: 'Substância simples: O=O (covalente)' },
    { id: 'H2', formula: 'H₂', name: 'Gás Hidrogênio', center: 'H', req: { H: 2 }, points: 140, desc: 'Substância simples: H–H (covalente)' }
];
