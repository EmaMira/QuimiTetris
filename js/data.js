/* Elementos químicos e receitas. Para incluir um novo item, basta editar as listas abaixo. */
// A família define a forma no jogo: metais são octógonos, gases nobres são círculos, não-metais são quadrados
const ELEMENTS = {
    H:  { symbol: 'H',  atomic: 1,  valence: '1e⁻', name: 'Hidrogênio', role: 'Não-metal (1 ligação)',     noble: false, color: '#f1f5fb', weight: 24 },
    O:  { symbol: 'O',  atomic: 8,  valence: '6e⁻', name: 'Oxigênio',   role: 'Não-metal (2 ligações)',    noble: false, color: '#f87171', weight: 19 },
    C:  { symbol: 'C',  atomic: 6,  valence: '4e⁻', name: 'Carbono',    role: 'Tetravalente (4 ligações)', noble: false, color: '#9aa5bd', weight: 11 },
    N:  { symbol: 'N',  atomic: 7,  valence: '5e⁻', name: 'Nitrogênio', role: 'Trivalente (3 ligações)',   noble: false, color: '#6ea0ff', weight: 9 },
    S:  { symbol: 'S',  atomic: 16, valence: '6e⁻', name: 'Enxofre',    role: 'Não-metal (2 ou mais ligações)', noble: false, color: '#d3b54a', weight: 5 },
    Na: { symbol: 'Na', atomic: 11, valence: '1e⁻', name: 'Sódio',      role: 'Metal Alcalino (+1)',       noble: false, metal: true, color: '#b794f6', weight: 11 },
    Cl: { symbol: 'Cl', atomic: 17, valence: '7e⁻', name: 'Cloro',      role: 'Halogênio (-1)',            noble: false, color: '#5fd38a', weight: 15 },
    K:  { symbol: 'K',  atomic: 19, valence: '1e⁻', name: 'Potássio',   role: 'Metal Alcalino (+1)',       noble: false, metal: true, color: '#f28ac8', weight: 8 },
    Ca: { symbol: 'Ca', atomic: 20, valence: '2e⁻', name: 'Cálcio',     role: 'Alcalino-terroso (+2)',     noble: false, metal: true, color: '#fba55a', weight: 8 },
    Mg: { symbol: 'Mg', atomic: 12, valence: '2e⁻', name: 'Magnésio',   role: 'Alcalino-terroso (+2)',     noble: false, metal: true, color: '#45cdbb', weight: 8 },
    He: { symbol: 'He', atomic: 2,  valence: '2e⁻', name: 'Hélio',      role: 'Gás Nobre (Inerte)',        noble: true,  color: '#fbdc5c', weight: 4 },
    Ne: { symbol: 'Ne', atomic: 10, valence: '8e⁻', name: 'Neônio',     role: 'Gás Nobre (Inerte)',        noble: true,  color: '#c5e35f', weight: 4 }
};

// Carga do íon que cada elemento forma nos compostos iônicos
const ION_CHARGES = { Na: 1, K: 1, Ca: 2, Mg: 2, Cl: -1, O: -2, S: -2 };

// Receituário. "center" é o átomo que precisa tocar todos os outros (nos pares, qualquer um dos dois).
// A ordem define a prioridade: substâncias maiores primeiro.
// "bond" é a ordem da ligação covalente (1 simples, 2 dupla, 3 tripla); "state" define o efeito visual.
// "use" (uso no dia a dia) e "fact" (curiosidade) aparecem no álbum.
// "secret" esconde a receita até ser descoberta.
const RECIPES = [
    { id: 'CH4', formula: 'CH₄', name: 'Metano', center: 'C', req: { C: 1, H: 4 }, points: 500, desc: 'C no centro, cercado por 4 H (covalente)',
      state: 'gas', bond: 1, use: 'Gás encanado das cozinhas e combustível de veículos (GNV).',
      fact: 'O metano é o principal componente do gás natural.' },
    { id: 'NH3', formula: 'NH₃', name: 'Amônia', center: 'N', req: { N: 1, H: 3 }, points: 400, desc: 'N no centro, ligado a 3 H (covalente)',
      state: 'gas', bond: 1, use: 'Produtos de limpeza e refrigeração industrial.',
      fact: 'A amônia é usada na fabricação de fertilizantes.' },
    { id: 'CO2', formula: 'CO₂', name: 'Dióxido de Carbono', center: 'C', req: { C: 1, O: 2 }, points: 350, desc: 'C entre 2 O: O=C=O (covalente)',
      state: 'gas', bond: 2, use: 'Bolhas dos refrigerantes e extintores de incêndio.',
      fact: 'As plantas usam o gás carbônico na fotossíntese.' },
    { id: 'SO2', formula: 'SO₂', name: 'Dióxido de Enxofre', center: 'S', req: { S: 1, O: 2 }, points: 350, desc: 'S no centro, ligado a 2 O (covalente)',
      state: 'gas', bond: 2, use: 'Conservação de vinhos e frutas secas.',
      fact: 'Sai dos vulcões e da queima de combustíveis, e contribui para a chuva ácida.' },
    { id: 'CaCl2', formula: 'CaCl₂', name: 'Cloreto de Cálcio', center: 'Ca', req: { Ca: 1, Cl: 2 }, points: 350, desc: 'Ca²⁺ entre 2 Cl⁻ (iônica)',
      state: 'solid', use: 'Fabricação de queijos, para firmar a massa.',
      fact: 'Absorve a umidade do ar e por isso é usado como secante.' },
    { id: 'MgCl2', formula: 'MgCl₂', name: 'Cloreto de Magnésio', center: 'Mg', req: { Mg: 1, Cl: 2 }, points: 350, desc: 'Mg²⁺ entre 2 Cl⁻ (iônica)',
      state: 'solid', use: 'Suplementos de magnésio e degelo de estradas.',
      fact: 'Está na água do mar e é usado para fazer tofu.' },
    { id: 'Na2O', formula: 'Na₂O', name: 'Óxido de Sódio', center: 'O', req: { Na: 2, O: 1 }, points: 340, desc: 'O²⁻ entre 2 Na⁺ (iônica)',
      state: 'solid', use: 'Componente do vidro comum.',
      fact: 'Reage com a água e forma soda cáustica (NaOH).' },
    { id: 'K2O', formula: 'K₂O', name: 'Óxido de Potássio', center: 'O', req: { K: 2, O: 1 }, points: 340, desc: 'O²⁻ entre 2 K⁺ (iônica)',
      state: 'solid', use: 'Componente de vidros e esmaltes de cerâmica.',
      fact: 'Os rótulos de adubo indicam o teor de potássio como K₂O.' },
    { id: 'Na2S', formula: 'Na₂S', name: 'Sulfeto de Sódio', center: 'S', req: { Na: 2, S: 1 }, points: 340, desc: 'S²⁻ entre 2 Na⁺ (iônica)',
      state: 'solid', use: 'Fabricação de papel e de corantes.',
      fact: 'É usado nos curtumes para tirar os pelos do couro.' },
    { id: 'H2O', formula: 'H₂O', name: 'Água', center: 'O', req: { H: 2, O: 1 }, points: 300, desc: 'O no centro, ligado a 2 H (covalente)',
      state: 'liquid', bond: 1, use: 'Beber, cozinhar, limpar e gerar energia.',
      fact: 'A água é polar e por isso dissolve muitas substâncias.' },
    { id: 'H2S', formula: 'H₂S', name: 'Sulfeto de Hidrogênio', center: 'S', req: { H: 2, S: 1 }, points: 300, secret: true, desc: 'S no centro, ligado a 2 H (covalente)',
      state: 'gas', bond: 1, use: 'É tóxico, mas a indústria o usa para obter enxofre.',
      fact: 'É o gás com cheiro de ovo podre, um dos responsáveis pelo mau cheiro do pum.' },
    { id: 'CaO', formula: 'CaO', name: 'Óxido de Cálcio', center: 'Ca', req: { Ca: 1, O: 1 }, points: 260, desc: 'Cal virgem: Ca²⁺ + O²⁻ (iônica)',
      state: 'solid', use: 'Argamassa e correção da acidez do solo.',
      fact: 'A cal virgem libera bastante calor ao reagir com a água.' },
    { id: 'MgO', formula: 'MgO', name: 'Óxido de Magnésio', center: 'Mg', req: { Mg: 1, O: 1 }, points: 260, desc: 'Antiácido: Mg²⁺ + O²⁻ (iônica)',
      state: 'solid', use: 'Suplementos de magnésio e ração animal.',
      fact: 'É usado em antiácidos e em materiais que resistem a altas temperaturas.' },
    { id: 'NaCl', formula: 'NaCl', name: 'Cloreto de Sódio', center: 'Na', req: { Na: 1, Cl: 1 }, points: 250, desc: 'Sal de cozinha: Na⁺ + Cl⁻ (iônica)',
      state: 'solid', use: 'Temperar e conservar alimentos.',
      fact: 'No cristal de sal, íons Na⁺ e Cl⁻ se alternam em uma rede cúbica.' },
    { id: 'KCl', formula: 'KCl', name: 'Cloreto de Potássio', center: 'K', req: { K: 1, Cl: 1 }, points: 250, desc: 'Sal mineral: K⁺ + Cl⁻ (iônica)',
      state: 'solid', use: 'Soro de reidratação oral.',
      fact: 'É usado em fertilizantes e no sal com menos sódio.' },
    { id: 'HCl', formula: 'HCl', name: 'Cloreto de Hidrogênio', center: 'H', req: { H: 1, Cl: 1 }, points: 220, desc: 'Em água, forma o ácido clorídrico (covalente)',
      state: 'gas', bond: 1, use: 'Em água, limpa pisos e metais (ácido muriático).',
      fact: 'Dissolvido em água, forma o ácido clorídrico, presente no estômago.' },
    { id: 'N2', formula: 'N₂', name: 'Gás Nitrogênio', center: 'N', req: { N: 2 }, points: 160, desc: 'Substância simples: N≡N (covalente)',
      state: 'gas', bond: 3, use: 'Embalagens de salgadinhos, para conservá-los.',
      fact: 'O gás nitrogênio é cerca de 78% do ar.' },
    { id: 'Cl2', formula: 'Cl₂', name: 'Gás Cloro', center: 'Cl', req: { Cl: 2 }, points: 160, desc: 'Substância simples: Cl–Cl (covalente)',
      state: 'gas', bond: 1, use: 'Fabricação do plástico PVC.',
      fact: 'É um gás tóxico, mas compostos de cloro ajudam a tratar a água.' },
    { id: 'O2', formula: 'O₂', name: 'Gás Oxigênio', center: 'O', req: { O: 2 }, points: 150, desc: 'Substância simples: O=O (covalente)',
      state: 'gas', bond: 2, use: 'Cilindros de hospitais e maçaricos de solda.',
      fact: 'É produzido na fotossíntese e usado na respiração.' },
    { id: 'H2', formula: 'H₂', name: 'Gás Hidrogênio', center: 'H', req: { H: 2 }, points: 140, desc: 'Substância simples: H–H (covalente)',
      state: 'gas', bond: 1, use: 'Produção de amônia para fertilizantes.',
      fact: 'É a molécula mais leve que existe e pode servir de combustível.' }
];
