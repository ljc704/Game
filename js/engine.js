// Realistic Taiwanese Coffee Shop & Multi-Store Operations Engine
// Full 3-Statement Double-Entry Accounting (Income Statement, Balance Sheet, Indirect Cash Flow, Taiwan 5% VAT & 20% Corporate Tax)

export const MENU_ITEMS = {
  americano: {
    id: 'americano',
    name: '美式黑咖啡',
    category: '義式濃縮',
    defaultPrice: 80,
    minPrice: 55,
    maxPrice: 150,
    marketRef: 80,
    beanCost: 11,
    milkCost: 0,
    cupCost: 4.5,
    elasticity: 1.4,
    mixWeight: 0.31
  },
  latte: {
    id: 'latte',
    name: '經典鮮乳拿鐵',
    category: '義式濃縮',
    defaultPrice: 115,
    minPrice: 80,
    maxPrice: 190,
    marketRef: 120,
    beanCost: 11,
    milkCost: 22,
    cupCost: 5,
    elasticity: 1.18,
    mixWeight: 0.34
  },
  oatLatte: {
    id: 'oatLatte',
    name: '燕麥奶拿鐵',
    category: '植物奶特調',
    defaultPrice: 135,
    minPrice: 95,
    maxPrice: 220,
    marketRef: 140,
    beanCost: 11,
    milkCost: 31,
    cupCost: 5,
    elasticity: 1.02,
    mixWeight: 0.12
  },
  pourover: {
    id: 'pourover',
    name: '單品手沖咖啡',
    category: '精品手沖',
    defaultPrice: 170,
    minPrice: 120,
    maxPrice: 300,
    marketRef: 175,
    beanCost: 36,
    milkCost: 0,
    cupCost: 6,
    elasticity: 0.88,
    mixWeight: 0.09
  },
  pastry: {
    id: 'pastry',
    name: '可頌與巴斯克乳酪',
    category: '輕食甜點',
    defaultPrice: 130,
    minPrice: 85,
    maxPrice: 230,
    marketRef: 135,
    beanCost: 0,
    milkCost: 48,
    cupCost: 5,
    elasticity: 1.08,
    mixWeight: 0.14
  }
};

export const BEAN_SUPPLIERS = [
  {
    id: 'commercial',
    label: '商業烘焙廠拼配熟豆',
    sub: '進貨價 NT$320/磅 · 成本省 15%，但手沖風味較單調',
    costMult: 0.85,
    ratingDelta: -0.04
  },
  {
    id: 'specialty',
    label: '精品烘焙廠客製配方豆',
    sub: '進貨價 NT$480/磅 · 品質穩定均衡，符合精品館標準',
    costMult: 1.0,
    ratingDelta: 0.02
  },
  {
    id: 'competition',
    label: '進口莊園微批次生豆代烘',
    sub: '進貨價 NT$660/磅 · 成本高 26%，大幅拉升單品口碑與回訪',
    costMult: 1.26,
    ratingDelta: 0.06
  },
  {
    id: 'inhouse',
    label: '自家烘豆工坊直供（需先建置烘豆室）',
    sub: '生豆自烘成本直降 32%，並能承接企業叫豆與穩定供應加盟店',
    costMult: 0.68,
    ratingDelta: 0.05,
    requiresRoastery: true
  }
];

export const MILK_SUPPLIERS = [
  {
    id: 'business',
    label: '一般營業用鮮乳＆標準植物奶',
    sub: '成本穩定，毛利較佳',
    costMult: 1.0,
    ratingDelta: 0
  },
  {
    id: 'farm',
    label: '台灣單一牧場小農鮮乳＋Oatly 燕麥奶',
    sub: '乳品成本高 18%，但拿鐵口感滑順、熟客黏著度高',
    costMult: 1.18,
    ratingDelta: 0.04
  }
];

export const PASTRY_SUPPLIERS = [
  {
    id: 'wholesale',
    label: '中央烘焙廠冷凍批發復熱',
    sub: '成本標準，但偶有賣不完的每日報廢耗損',
    costMult: 1.0,
    ratingDelta: -0.01
  },
  {
    id: 'consign',
    label: '獨立手作甜點師寄賣拆帳',
    sub: '零報廢風險、甜點口碑極佳，但進貨分潤佔售價 62%',
    consignRate: 0.62,
    costMult: 1.0,
    ratingDelta: 0.04
  },
  {
    id: 'inhouse_bake',
    label: '門市商用烤箱每日現烤（需店內添購烤箱）',
    sub: '食材成本降至 72%，店內奶油香氣能吸引過路客',
    costMult: 0.72,
    ratingDelta: 0.05
  }
];

export const STORE_EQUIPMENT_CATALOG = [
  {
    id: 'grinder2',
    name: '添購第二台 Mahlkönig 定量磨豆機',
    price: 65000,
    capBonus: 0.14,
    ratingBonus: 0.02,
    desc: '配方豆與單品／低因豆獨立分機研磨，減少尖峰清豆換粉時間，出杯速度 +14%（含稅價，耐用 5 年折舊）。'
  },
  {
    id: 'lamarzocco',
    name: '換購 La Marzocco Linea PB 三孔恆溫義式機',
    price: 340000,
    capBonus: 0.34,
    ratingBonus: 0.05,
    desc: '舊雙孔機折抵 NT$8 萬後淨支 NT$34 萬；鍋爐溫控極穩，早午尖峰出杯產能 +34%（耐用 5 年折舊）。'
  },
  {
    id: 'automilk',
    name: '加裝商用自動精準奶泡機（Ubermilk）',
    price: 240000,
    capBonus: 0.28,
    ratingBonus: 0.02,
    desc: '一鍵產出綿密微奶泡並精準控量，大幅減輕兼職夥伴負荷並減少鮮乳浪費（耐用 5 年折舊）。'
  },
  {
    id: 'oven',
    name: '添購 Unox 商用旋風烤箱與發酵箱',
    price: 145000,
    capBonus: 0.04,
    ratingBonus: 0.04,
    enablesBaking: true,
    desc: '門市可每日現烤法式可頌與司康，降低甜點外叫成本並以現烤香氣拉升過路入店率（耐用 5 年折舊）。'
  }
];

export const SEAT_POLICIES = [
  {
    id: 'unlimited',
    label: '不限時・提供免費插座與 Wi-Fi',
    sub: '適合工作與閱讀客群，Google 好評多，但假日翻桌率偏低',
    turnoverMult: 0.87,
    trafficMult: 1.05,
    ratingDelta: 0.03
  },
  {
    id: 'limit90',
    label: '客滿限時 90 分鐘・低消一杯飲品',
    sub: '兼顧尖峰翻桌效率與座位週轉，少部分久坐客可能留負評',
    turnoverMult: 1.22,
    trafficMult: 0.97,
    ratingDelta: -0.02
  },
  {
    id: 'grabgo',
    label: '外帶快取為主・提供寄杯買 10 送 2',
    sub: '高週轉與預收現金流，適合通勤商圈，平均客單價約折讓 10%',
    turnoverMult: 1.15,
    trafficMult: 1.18,
    priceFactor: 0.9,
    ratingDelta: 0.02
  }
];

export const DELIVERY_POLICIES = [
  {
    id: 'none',
    label: '不上架外送平台（專注店內與外帶）',
    sub: '零平台抽成，保有完整毛利與飲品最佳賞味品質',
    orderShare: 0,
    markup: 1.0,
    commission: 0
  },
  {
    id: 'same_price',
    label: '上架 Uber Eats / foodpanda（店內同價）',
    sub: '外送單量可增 +24%，但平台抽成 32% 會大幅壓縮毛利',
    orderShare: 0.24,
    markup: 1.0,
    commission: 0.32
  },
  {
    id: 'markup_18',
    label: '上架 Uber Eats / foodpanda（外送價加價 18%）',
    sub: '外送單量增 +16%，透過調高平台售價轉嫁部分 32% 抽成',
    orderShare: 0.16,
    markup: 1.18,
    commission: 0.32
  }
];

export const REAL_ESTATE_POOL = [
  {
    id: 'daan_yanji',
    district: '台北市大安區',
    address: '延吉街巷內 16 坪角間（前手早午餐店頂讓）',
    areaPing: 16,
    seats: 18,
    rent: 76000,
    depositMonths: 2,
    transferFee: 380000,
    renovationCost: 480000,
    mallCut: 0,
    monthlyBaseOrders: 3900,
    priceTolerance: 1.08,
    dineInWeight: 0.56,
    includedEquipment: ['grinder2'],
    note: '前手因合夥拆夥急讓，留有冷氣、三槽洗碗台與一台磨豆機，能省下大筆水電裝潢費。'
  },
  {
    id: 'neihu_ruiguang',
    district: '台北市內湖區',
    address: '瑞光路科技園區一樓 13 坪外帶店面',
    areaPing: 13,
    seats: 8,
    rent: 68000,
    depositMonths: 2,
    transferFee: 0,
    renovationCost: 980000,
    mallCut: 0,
    monthlyBaseOrders: 4800,
    priceTolerance: 0.96,
    dineInWeight: 0.22,
    includedEquipment: [],
    note: '平日早上 8–10 點與午休外帶與公司集體訂購極旺，但週六日園區人潮稀少。'
  },
  {
    id: 'zhongshan_chifeng',
    district: '台北市大同區',
    address: '赤峰街老宅一樓 24 坪文創街邊店',
    areaPing: 24,
    seats: 26,
    rent: 125000,
    depositMonths: 2,
    transferFee: 0,
    renovationCost: 1750000,
    mallCut: 0,
    monthlyBaseOrders: 5600,
    priceTolerance: 1.2,
    dineInWeight: 0.68,
    includedEquipment: [],
    note: '年輕客群與日韓觀光客密集，手沖單品與手作甜點接受度高，但老屋管線裝潢成本不低。'
  },
  {
    id: 'xinyi_office',
    district: '台北市信義區',
    address: '松仁路商辦大樓 18 坪挑高店面',
    areaPing: 18,
    seats: 16,
    rent: 138000,
    depositMonths: 2,
    transferFee: 0,
    renovationCost: 1620000,
    mallCut: 0,
    monthlyBaseOrders: 6300,
    priceTolerance: 1.06,
    dineInWeight: 0.34,
    includedEquipment: [],
    note: '金融與外商上班族消費力穩健，企業外送單多，非常吃吧台出杯速度與排班效率。'
  },
  {
    id: 'minsheng_tree',
    district: '台北市松山區',
    address: '民生社區富錦街 22 坪綠蔭街邊店',
    areaPing: 22,
    seats: 24,
    rent: 84000,
    depositMonths: 2,
    transferFee: 0,
    renovationCost: 1480000,
    mallCut: 0,
    monthlyBaseOrders: 4200,
    priceTolerance: 1.12,
    dineInWeight: 0.64,
    includedEquipment: [],
    note: '住戶消費質感佳、熟客回訪率高，適合建立品牌形象與穩定早午餐及手沖客源。'
  },
  {
    id: 'banqiao_station',
    district: '新北市板橋區',
    address: '新板特區商業廊道 15 坪店面（咖啡店頂讓）',
    areaPing: 15,
    seats: 14,
    rent: 86000,
    depositMonths: 2,
    transferFee: 450000,
    renovationCost: 420000,
    mallCut: 0,
    monthlyBaseOrders: 5200,
    priceTolerance: 0.94,
    dineInWeight: 0.38,
    includedEquipment: ['oven'],
    note: '三鐵共構通勤與逛街人流兼具，前手留有旋風烤箱與木作吧台，接手即可快速試營運。'
  },
  {
    id: 'xinyi_mall',
    district: '台北市信義區',
    address: '百貨商場 B1 精品咖啡專櫃（14 坪）',
    areaPing: 14,
    seats: 12,
    rent: 82000,
    depositMonths: 3,
    transferFee: 0,
    renovationCost: 1580000,
    mallCut: 0.12,
    monthlyBaseOrders: 6600,
    priceTolerance: 1.14,
    dineInWeight: 0.42,
    includedEquipment: [],
    note: '除保底月租外須另繳百貨營業額 12% 抽成，且須配合商場週年慶活動，但全天候無雨天風險。'
  },
  {
    id: 'zhubei_hsr',
    district: '新竹縣竹北市',
    address: '高鐵特區文興路 26 坪社區型街邊店',
    areaPing: 26,
    seats: 28,
    rent: 78000,
    depositMonths: 2,
    transferFee: 0,
    renovationCost: 1550000,
    mallCut: 0,
    monthlyBaseOrders: 4900,
    priceTolerance: 1.1,
    dineInWeight: 0.58,
    includedEquipment: [],
    note: '科技業家庭週末聚會與平日遠距工作客多，租金較北市親民、坪效表現亮眼。'
  }
];

export const BANK_LOANS = [
  {
    id: 'youth',
    name: '經濟部青年創業及啟動金貸款',
    amount: 2000000,
    annualRate: 0.022,
    termMonths: 36,
    oneTime: true,
    desc: '政策利率補貼年息 2.2%，分 36 期本息均攤。每間企業限申請一次，開分店或購置設備首選。'
  },
  {
    id: 'sme_credit',
    name: '往來銀行中小企業信保週轉貸',
    amount: 1200000,
    annualRate: 0.048,
    termMonths: 24,
    desc: '年息 4.8%，分 24 期攤還。需由銀行檢核近期營業額與負債比，適合展店裝潢資金補位。'
  },
  {
    id: 'equip_lease',
    name: '商用設備分期融資專案',
    amount: 600000,
    annualRate: 0.058,
    termMonths: 18,
    desc: '年息 5.8%，分 18 期攤還。撥款迅速，適合添購高階義式機、烘豆設備或短期資金調度。'
  }
];

const FRANCHISE_PROPOSAL_TEMPLATES = [
  {
    sender: '林柏宇（竹北科技業轉職創業者）',
    city: '新竹竹北高鐵周邊・20 坪自有店面',
    areaPing: 20,
    estMonthlyRev: 540000,
    proposedJoinFee: 580000,
    proposedRoyalty: 0.04,
    operatorReliability: 1.06,
    letter:
      '老闆您好，我過去在園區擔任專案經理，一直非常喜歡貴店的配方豆與品牌調性。家人剛好在竹北文興路有一間 20 坪一樓店面，希望能洽談單店加盟合作，並由貴總部協助員工吧台教育訓練與長期熟豆供應。'
  },
  {
    sender: '陳佳穎（前精品咖啡館資深店長）',
    city: '台中西區勤美草悟道巷弄・18 坪街邊店',
    areaPing: 18,
    estMonthlyRev: 510000,
    proposedJoinFee: 520000,
    proposedRoyalty: 0.045,
    operatorReliability: 1.12,
    letter:
      '您好！我在台中餐飲業帶店六年，看中勤美周邊一處 18 坪三角窗店面。很認同貴品牌的視覺與菜單結構，自備裝潢與週轉金已備妥，希望能申請加盟，我本人會親自站吧台顧品質。'
  },
  {
    sender: '王志明（連鎖餐飲投資合夥人）',
    city: '桃園藝文特區・26 坪角間店面',
    areaPing: 26,
    estMonthlyRev: 620000,
    proposedJoinFee: 680000,
    proposedRoyalty: 0.035,
    operatorReliability: 0.91,
    letter:
      '貴司負責人您好，我們團隊在桃園手握數間早午餐與手搖飲店面，看好精品咖啡成長潛力。我們出資力道強、願意給出較高加盟金，但會由聘任店長管理現場，希望每月抽成能壓在 3.5%。'
  },
  {
    sender: '許雅婷＆張凱翔（返鄉設計夫妻）',
    city: '台南中西區老屋街區・22 坪獨棟',
    areaPing: 22,
    estMonthlyRev: 470000,
    proposedJoinFee: 550000,
    proposedRoyalty: 0.05,
    operatorReliability: 1.04,
    letter:
      '老闆您好，我們夫妻原本在台北做室內設計，今年搬回台南整理了一棟老屋，很希望引進貴品牌的熟豆、飲品 SOP 與品牌識別，一起把好咖啡帶到南部！'
  },
  {
    sender: '周明憲（商辦物業投資主）',
    city: '高雄美術館特區・24 坪社區一樓',
    areaPing: 24,
    estMonthlyRev: 530000,
    proposedJoinFee: 620000,
    proposedRoyalty: 0.04,
    operatorReliability: 1.0,
    letter:
      '您好，我們長期關注貴店的社群評價，高雄美術館周邊高質感住戶多但缺乏俐落有質感的連鎖精品咖啡，希望能洽談區域首間加盟合作，並承諾全店使用總部供應豆材。'
  }
];

const B2B_PROPOSAL_TEMPLATES = [
  {
    sender: '雲端科技股份有限公司・福委會',
    title: '辦公室茶水間每月固定叫豆合約',
    poundsPerMonth: 38,
    pricePerPound: 510,
    durationMonths: 6,
    letter:
      '您好，我們公司在信義區約有 160 位員工，想更換辦公室全自動咖啡機的配合熟豆商。喝過貴店中深焙配方非常滿意，希望能簽訂 6 個月供豆合約，每月固定配送 38 磅熟豆。'
  },
  {
    sender: '築間建築設計事務所・行政部',
    title: '企業客戶接待用掛耳包與熟豆採購',
    poundsPerMonth: 28,
    pricePerPound: 560,
    durationMonths: 6,
    letter:
      '老闆您好，我們事務所每週都有許多業主開會，希望每月定期向貴店採購 28 磅精品單品與配方豆，若合作順利未來也想洽談企業年節禮盒。'
  },
  {
    sender: '共享辦公空間 HiveWork・營運部',
    title: '商務中心駐點咖啡吧熟豆供應',
    poundsPerMonth: 52,
    pricePerPound: 475,
    durationMonths: 8,
    letter:
      '您好，我們在南京復興有三個樓層的共享辦公室，每月耗豆量穩定達 52 磅。因為叫貨量較大，希望每磅能談到 NT$475 批發價，月結 30 天匯款。'
  }
];

const SAVE_KEY = 'roast_order_desk_v3';
const SLOTS_KEY = 'roast_order_desk_slots_v1';
const CAREER_KEY = 'roast_order_desk_career_v1';

function formatTimestamp(d = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function calcMonthlyPayment(principal, annualRate, termMonths) {
  const r = annualRate / 12;
  if (r === 0) return Math.round(principal / termMonths);
  return Math.round((principal * r * Math.pow(1 + r, termMonths)) / (Math.pow(1 + r, termMonths) - 1));
}

// Compute how much principal of a loan is due within the next 12 months (Current Portion of Long-Term Debt)
function calcCurrentPortionOfLoan(ln) {
  let rem = ln.remainingPrincipal;
  let paid12 = 0;
  const months = Math.min(12, ln.remainingMonths);
  const r = ln.annualRate / 12;
  for (let i = 0; i < months; i++) {
    const intr = Math.round(rem * r);
    const prin = Math.min(rem, Math.max(0, ln.monthlyPayment - intr));
    paid12 += prin;
    rem -= prin;
  }
  return paid12;
}

export class CafeBusinessEngine {
  constructor() {
    this.init('independent', '拾光珈琲事務所');
  }

  init(startMode = 'independent', brandName = '拾光珈琲事務所') {
    this.runId = 'run_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    this.lastSavedAt = null;
    this.brandName = brandName.trim() || '拾光珈琲事務所';
    this.startMode = startMode; // 'independent' | 'takeover' | 'franchisee'
    this.needsSetup = false;

    this.year = 2026;
    this.monthNum = 1;
    this.elapsedMonths = 1;
    this.priceIndex = 1.0; // CPI / commodity price index (1.000 = 2026年1月開業基準)
    this.lastMonthInflationPct = 0;

    this.cash = startMode === 'independent' ? 920000 : startMode === 'takeover' ? 780000 : 720000;
    this.hasRoasteryWorkshop = false;
    this.roasteryEquipCost = 0;
    this.roasteryAccumDep = 0;
    this.youthLoanUsed = false;
    this.insolvent = false;

    this.beanSupplier = 'specialty';
    this.milkSupplier = 'business';
    this.pastrySupplier = 'wholesale';
    this.prices = {
      americano: 80,
      latte: 115,
      oatLatte: 135,
      pourover: 170,
      pastry: 130
    };
    this.monthlyMarketing = 12000;

    // Initial Store #1 with split Equipment (PP&E) vs Leasehold Improvements (装潢工程)
    const firstStore =
      startMode === 'takeover'
        ? {
            id: 'store_init',
            name: '吳興街頂讓創始店',
            district: '台北市信義區',
            address: '吳興街 16 坪咖啡店面（頂讓承接）',
            areaPing: 16,
            seats: 18,
            rent: 66000,
            depositPaid: 132000,
            equipCost: 340000,
            leaseCost: 440000,
            accumDepEquip: 0,
            accumAmortLease: 0,
            mallCut: 0,
            leaseMonthsLeft: 24,
            monthlyBaseOrders: 4100,
            priceTolerance: 1.02,
            dineInWeight: 0.48,
            managerCount: 1,
            fullTimeCount: 1,
            partTimeCount: 1,
            equipment: ['grinder2'],
            seatPolicy: 'unlimited',
            deliveryPolicy: 'none',
            googleRating: 3.7,
            reviewCount: 84,
            repeatRate: 0.24,
            lastMonth: null
          }
        : {
            id: 'store_init',
            name: '泰順街創始店',
            district: '台北市大安區',
            address: '泰順街巷弄 12 坪街邊店',
            areaPing: 12,
            seats: 10,
            rent: 52000,
            depositPaid: 104000,
            equipCost: 380000,
            leaseCost: 620000,
            accumDepEquip: 0,
            accumAmortLease: 0,
            mallCut: 0,
            leaseMonthsLeft: 36,
            monthlyBaseOrders: 3650,
            priceTolerance: 1.04,
            dineInWeight: 0.36,
            managerCount: 1,
            fullTimeCount: 1,
            partTimeCount: 1,
            equipment: [],
            seatPolicy: 'unlimited',
            deliveryPolicy: 'none',
            googleRating: startMode === 'franchisee' ? 4.5 : 4.2,
            reviewCount: startMode === 'franchisee' ? 142 : 34,
            repeatRate: startMode === 'franchisee' ? 0.36 : 0.29,
            lastMonth: null
          };

    this.stores = [firstStore];
    this.selectedStoreId = firstStore.id;
    this.franchisees = [];
    this.b2bContracts = [];
    this.loans = [];

    // Double-Entry Balance Sheet Accounts (Exact Opening Balance)
    this.accountsReceivable = 0;
    this.inventory = 36000; // Initial beans, fresh milk, cups & packaging stock
    this.vatInputCarryforward = Math.round((firstStore.equipCost + firstStore.leaseCost) * 0.05); // 5% VAT paid on initial fit-out!
    this.accountsPayable = 0;
    this.vatPayable = 0;
    this.taxPayable = 0;

    // Opening Paid-In Capital = Exact Sum of Opening Assets
    this.paidInCapital =
      this.cash +
      this.inventory +
      this.vatInputCarryforward +
      firstStore.equipCost +
      firstStore.leaseCost +
      firstStore.depositPaid;
    this.retainedEarnings = 0;
    this.currentPeriodNetIncome = 0;

    // Period Cash Flow Accumulators (tracks mid-month events so CFO + CFI + CFF === ΔCash!)
    this.periodStart = this.snapshotPeriodBase();
    this.midMonth = this.emptyMidMonth();

    // YTD Cumulative P&L (resets every January)
    this.ytdPnl = this.emptyPnl('2026 年度累計');
    this.lastPnl = null;
    this.prevPnl = null;
    this.lastCashFlow = null;
    this.history = [];
    this.monthlyArchives = [];
    this.records = [];
    this.recordSeq = 1;

    // Opening historical vouchers (initial buildout, equipment, deposit, starter inventory)
    this.addRecord({
      type: 'equipment',
      prefix: 'RE',
      counterparty: startMode === 'takeover' ? '前手店東＆商用裝潢工程' : '室內裝潢工程＆義式設備商',
      title: `${firstStore.name} 開業裝潢、基礎設備與租賃押金建置`,
      detail: `裝潢未稅 NT$${firstStore.leaseCost.toLocaleString()} ＋ 設備未稅 NT$${firstStore.equipCost.toLocaleString()} ＋ 2個月押金 NT$${firstStore.depositPaid.toLocaleString()}`,
      netAmount: firstStore.leaseCost + firstStore.equipCost + firstStore.depositPaid,
      vatAmount: this.vatInputCarryforward,
      grossAmount: firstStore.leaseCost + firstStore.equipCost + firstStore.depositPaid + this.vatInputCarryforward,
      status: '已完工入帳'
    });
    this.addRecord({
      type: 'supply',
      prefix: 'PO',
      counterparty: '精品烘焙廠＆乳品包材供應商',
      title: `${firstStore.name} 開業首批原物料與包材進貨單`,
      detail: '熟豆、業務鮮乳、燕麥奶、外帶杯蓋、吸管與紙袋首波備料',
      netAmount: this.inventory,
      vatAmount: 0,
      grossAmount: this.inventory,
      status: '已驗收入庫'
    });

    this.listings = REAL_ESTATE_POOL.slice(0, 4).map((item) => ({ ...item, monthsOnMarket: 1 }));
    this.listingCursor = 4;

    this.inbox = [
      {
        uid: 'msg_welcome',
        category: '會計備忘',
        type: 'notice',
        date: '2026年 1月',
        sender: '會計師事務所・林會計師',
        title: `${this.brandName} 開業建帳與營業稅留抵說明`,
        body:
          `老闆恭喜開業！公司實收資本額 NT$${this.paidInCapital.toLocaleString()} 已完成建帳。初期裝潢與義式機購置產生之 5% 進項稅額（NT$${this.vatInputCarryforward.toLocaleString()}）已列帳為「留抵稅額」，可自動抵扣未來幾個月的銷項營業稅。台灣營業稅逢奇數月申報繳納，營所稅依稅前淨利暫估 20% 並於隔年 5 月申報。`,
        unread: true,
        resolved: false
      }
    ];
  }

  addRecord({ type, prefix = 'DOC', counterparty, title, detail, netAmount = 0, vatAmount = 0, grossAmount = 0, status = '已完成', refId = null }) {
    const ym = `${this.year}${String(this.monthNum).padStart(2, '0')}`;
    const seq = String(this.recordSeq++).padStart(3, '0');
    const rec = {
      id: `${prefix}-${ym}-${seq}`,
      refId,
      type, // 'supply' | 'equipment' | 'quote' | 'franchise' | 'finance'
      date: this.dateLabel,
      counterparty,
      title,
      detail,
      netAmount: Math.round(netAmount),
      vatAmount: Math.round(vatAmount),
      grossAmount: Math.round(grossAmount),
      status
    };
    this.records.unshift(rec);
    if (this.records.length > 200) this.records.pop();
    return rec;
  }

  emptyMidMonth() {
    return {
      joinFeeNet: 0,
      oneOffExpenseNet: 0,
      rebrandExpenseNet: 0,
      disposalGainLoss: 0,
      forfeitedDepositLoss: 0,
      investingEquipOut: 0,
      investingLeaseOut: 0,
      investingDepositOut: 0,
      investingDisposalIn: 0,
      financingLoanIn: 0,
      financingLoanOut: 0
    };
  }

  emptyPnl(label) {
    return {
      label,
      inStoreRevNet: 0,
      deliveryRevNet: 0,
      franchiseRoyaltyNet: 0,
      franchiseSupplyNet: 0,
      b2bBeanNet: 0,
      joinFeeNet: 0,
      totalRevenueNet: 0,
      grossTaxInclusiveSales: 0,
      vatOutput: 0,
      vatInput: 0,
      vatRemittedCash: 0,
      cogs: 0,
      grossProfit: 0,
      deliveryCommission: 0,
      rentExpense: 0,
      baseSalaries: 0,
      statutoryBenefits: 0,
      utilities: 0,
      marketingAndHq: 0,
      parentRoyalty: 0,
      oneOffAndMaintenance: 0,
      depreciationEquip: 0,
      amortizationLease: 0,
      totalOpex: 0,
      operatingIncome: 0, // EBIT
      ebitda: 0,
      interestExpense: 0,
      nonOperatingOther: 0, // Disposal gain/loss & forfeited deposit
      preTaxIncome: 0, // EBT
      incomeTaxExpense: 0,
      netIncome: 0
    };
  }

  snapshotPeriodBase() {
    return {
      cash: this.cash,
      ar: this.accountsReceivable,
      inv: this.inventory,
      vatIn: this.vatInputCarryforward,
      ap: this.accountsPayable,
      vatPay: this.vatPayable,
      taxPay: this.taxPayable
    };
  }

  // VAT Helper: Netting VAT Input against VAT Payable or adding to Carryforward
  applyVatInput(amount) {
    if (amount <= 0) return;
    if (this.vatPayable >= amount) {
      this.vatPayable -= amount;
    } else {
      const rem = amount - this.vatPayable;
      this.vatPayable = 0;
      this.vatInputCarryforward += rem;
    }
  }

  applyVatOutput(amount) {
    if (amount <= 0) return;
    if (this.vatInputCarryforward >= amount) {
      this.vatInputCarryforward -= amount;
    } else {
      const rem = amount - this.vatInputCarryforward;
      this.vatInputCarryforward = 0;
      this.vatPayable += rem;
    }
  }

  get dateLabel() {
    return `${this.year}年 ${this.monthNum}月`;
  }

  get avgGoogleRating() {
    if (!this.stores.length) return 4.0;
    return +(this.stores.reduce((s, st) => s + st.googleRating, 0) / this.stores.length).toFixed(2);
  }

  get totalReviews() {
    return this.stores.reduce((s, st) => s + st.reviewCount, 0);
  }

  get totalDebt() {
    return this.loans.reduce((s, l) => s + l.remainingPrincipal, 0);
  }

  get monthlyDebtService() {
    return this.loans.reduce((s, l) => s + l.monthlyPayment, 0);
  }

  get creditLimit() {
    const baseRev = this.lastPnl ? this.lastPnl.totalRevenueNet : 380000;
    return Math.round(Math.max(2500000, baseRev * 6.5));
  }

  // Live Balance Sheet (Always Balanced: Assets === Liabilities + Equity!)
  getBalanceSheet() {
    const equipGross = this.stores.reduce((s, st) => s + st.equipCost, 0) + this.roasteryEquipCost;
    const leaseGross = this.stores.reduce((s, st) => s + st.leaseCost, 0);
    const accumDep = this.stores.reduce((s, st) => s + st.accumDepEquip, 0) + this.roasteryAccumDep;
    const accumAmort = this.stores.reduce((s, st) => s + st.accumAmortLease, 0);
    const deposits = this.stores.reduce((s, st) => s + st.depositPaid, 0);

    const currentAssets = this.cash + this.accountsReceivable + this.inventory + this.vatInputCarryforward;
    const netFixedAssets = equipGross - accumDep + (leaseGross - accumAmort);
    const nonCurrentAssets = netFixedAssets + deposits;
    const totalAssets = currentAssets + nonCurrentAssets;

    const currentDebt = this.loans.reduce((s, l) => s + calcCurrentPortionOfLoan(l), 0);
    const longTermDebt = Math.max(0, this.totalDebt - currentDebt);

    const currentLiabilities = this.accountsPayable + this.vatPayable + this.taxPayable + currentDebt;
    const nonCurrentLiabilities = longTermDebt;
    const totalLiabilities = currentLiabilities + nonCurrentLiabilities;

    const unclosedMidMonthNet =
      this.midMonth.joinFeeNet -
      this.midMonth.oneOffExpenseNet -
      this.midMonth.rebrandExpenseNet +
      this.midMonth.disposalGainLoss -
      this.midMonth.forfeitedDepositLoss;

    const periodProfitDisplay = this.currentPeriodNetIncome + unclosedMidMonthNet;
    const totalEquity = this.paidInCapital + this.retainedEarnings + periodProfitDisplay;

    const currentRatio = currentLiabilities > 0 ? +(currentAssets / currentLiabilities).toFixed(2) : null;
    const debtRatio = totalAssets > 0 ? +((totalLiabilities / totalAssets) * 100).toFixed(1) : 0;
    const annualRoe =
      totalEquity > 0 && this.lastPnl ? +(((this.lastPnl.netIncome * 12) / totalEquity) * 100).toFixed(1) : null;

    return {
      asOf: this.lastPnl ? `${this.lastPnl.label}底` : `${this.dateLabel}期初`,
      cash: this.cash,
      accountsReceivable: this.accountsReceivable,
      inventory: this.inventory,
      vatInputCarryforward: this.vatInputCarryforward,
      currentAssets,
      equipGross,
      accumDep,
      equipNet: equipGross - accumDep,
      leaseGross,
      accumAmort,
      leaseNet: leaseGross - accumAmort,
      deposits,
      nonCurrentAssets,
      totalAssets,
      accountsPayable: this.accountsPayable,
      vatPayable: this.vatPayable,
      taxPayable: this.taxPayable,
      currentDebt,
      currentLiabilities,
      longTermDebt,
      nonCurrentLiabilities,
      totalLiabilities,
      paidInCapital: this.paidInCapital,
      retainedEarnings: this.retainedEarnings,
      currentPeriodNetIncome: periodProfitDisplay,
      totalEquity,
      balanceDiff: totalAssets - (totalLiabilities + totalEquity),
      currentRatio,
      debtRatio,
      annualRoe
    };
  }

  getMarketRef(itemId) {
    const it = MENU_ITEMS[itemId];
    if (!it) return 0;
    const idx = typeof this.priceIndex === 'number' && this.priceIndex > 0 ? this.priceIndex : 1.0;
    return Math.round(it.marketRef * idx);
  }

  getItemUnitCost(itemId, store = null) {
    const it = MENU_ITEMS[itemId];
    const beanSpec = BEAN_SUPPLIERS.find((b) => b.id === this.beanSupplier) || BEAN_SUPPLIERS[1];
    const milkSpec = MILK_SUPPLIERS.find((m) => m.id === this.milkSupplier) || MILK_SUPPLIERS[0];
    const pastrySpec = PASTRY_SUPPLIERS.find((p) => p.id === this.pastrySupplier) || PASTRY_SUPPLIERS[0];
    const idx = typeof this.priceIndex === 'number' && this.priceIndex > 0 ? this.priceIndex : 1.0;

    let cost = 0;
    if (itemId === 'pastry') {
      if (pastrySpec.id === 'consign') {
        cost = Math.round(this.prices.pastry * pastrySpec.consignRate);
      } else if (pastrySpec.id === 'inhouse_bake' && (!store || store.equipment.includes('oven'))) {
        cost = Math.round((it.milkCost * pastrySpec.costMult + it.cupCost) * idx);
      } else {
        cost = Math.round((it.milkCost + it.cupCost) * idx);
      }
    } else {
      cost = (it.beanCost * beanSpec.costMult + it.milkCost * milkSpec.costMult + it.cupCost) * idx;
    }

    if (this.startMode === 'franchisee') cost *= 1.15;
    return Math.round(cost);
  }

  getStorePayrollBreakdown(st) {
    // Base salary vs Employer Statutory Labor/Health Insurance & 6% Pension (~18%)
    const baseSalaries = st.managerCount * 48000 + st.fullTimeCount * 38000 + st.partTimeCount * 17500;
    const statutoryBenefits = st.managerCount * 8600 + st.fullTimeCount * 6800 + st.partTimeCount * 3000;
    return { baseSalaries, statutoryBenefits, total: baseSalaries + statutoryBenefits };
  }

  getStorePayroll(st) {
    return this.getStorePayrollBreakdown(st).total;
  }

  getStoreCapacity(st) {
    const baseStaff = st.managerCount * 1900 + st.fullTimeCount * 1750 + st.partTimeCount * 950;
    let equipBonus = 1.0;
    st.equipment.forEach((eqId) => {
      const eq = STORE_EQUIPMENT_CATALOG.find((x) => x.id === eqId);
      if (eq) equipBonus += eq.capBonus;
    });
    return Math.round(baseStaff * equipBonus);
  }

  // Operations Actions
  setPrice(itemId, value) {
    const it = MENU_ITEMS[itemId];
    if (!it) return;
    const idx = typeof this.priceIndex === 'number' && this.priceIndex > 0 ? this.priceIndex : 1.0;
    const dynMax = Math.round(it.maxPrice * Math.max(1, idx));
    this.prices[itemId] = Math.max(it.minPrice, Math.min(dynMax, Math.round(value)));
    this.save();
  }

  setBeanSupplier(id) {
    const spec = BEAN_SUPPLIERS.find((x) => x.id === id);
    if (!spec || (spec.requiresRoastery && !this.hasRoasteryWorkshop)) return false;
    this.beanSupplier = id;
    this.save();
    return true;
  }

  setMilkSupplier(id) {
    if (MILK_SUPPLIERS.some((x) => x.id === id)) {
      this.milkSupplier = id;
      this.save();
    }
  }

  setPastrySupplier(id) {
    if (PASTRY_SUPPLIERS.some((x) => x.id === id)) {
      this.pastrySupplier = id;
      this.save();
    }
  }

  buildRoasteryWorkshop() {
    const grossPrice = 680000;
    if (this.hasRoasteryWorkshop || this.cash < grossPrice) return false;
    const netCost = Math.round(grossPrice / 1.05);
    const vatIn = grossPrice - netCost;

    this.cash -= grossPrice;
    this.roasteryEquipCost += netCost;
    this.applyVatInput(vatIn);
    this.midMonth.investingEquipOut += netCost;
    this.hasRoasteryWorkshop = true;
    this.beanSupplier = 'inhouse';
    this.addRecord({
      type: 'equipment',
      prefix: 'EQ',
      counterparty: '商用烘焙機械設備商',
      title: '購置 15kg 商用烘豆機與排煙靜電處理室',
      detail: '列帳固定資產（5年直線折舊），啟用自家烘豆供應鏈',
      netAmount: netCost,
      vatAmount: vatIn,
      grossAmount: grossPrice,
      status: '已驗收安裝'
    });
    this.save();
    return true;
  }

  adjustStoreStaff(storeId, role, delta) {
    const st = this.stores.find((s) => s.id === storeId);
    if (!st) return false;
    if (role === 'manager') {
      const next = st.managerCount + delta;
      if (next < 0 || next > 2 || next + st.fullTimeCount < 1) return false;
      st.managerCount = next;
    } else if (role === 'fullTime') {
      const next = st.fullTimeCount + delta;
      if (next < 0 || next > 6 || st.managerCount + next < 1) return false;
      st.fullTimeCount = next;
    } else if (role === 'partTime') {
      const next = st.partTimeCount + delta;
      if (next < 0 || next > 8) return false;
      st.partTimeCount = next;
    }
    this.save();
    return true;
  }

  setStorePolicy(storeId, field, value) {
    const st = this.stores.find((s) => s.id === storeId);
    if (!st) return;
    st[field] = value;
    this.save();
  }

  buyStoreEquipment(storeId, equipId) {
    const st = this.stores.find((s) => s.id === storeId);
    const eq = STORE_EQUIPMENT_CATALOG.find((x) => x.id === equipId);
    if (!st || !eq || st.equipment.includes(equipId) || this.cash < eq.price) return false;

    const netCost = Math.round(eq.price / 1.05);
    const vatIn = eq.price - netCost;

    this.cash -= eq.price;
    st.equipCost += netCost;
    this.applyVatInput(vatIn);
    this.midMonth.investingEquipOut += netCost;
    st.equipment.push(equipId);
    this.addRecord({
      type: 'equipment',
      prefix: 'EQ',
      counterparty: '詮格咖啡商用設備商',
      title: `${st.name} · ${eq.name}`,
      detail: '列帳固定資產（耐用年限 5 年直線折舊），已開立三聯式進項發票',
      netAmount: netCost,
      vatAmount: vatIn,
      grossAmount: eq.price,
      status: '已驗收安裝'
    });
    this.save();
    return true;
  }

  signRealEstateListing(listingId) {
    const idx = this.listings.findIndex((l) => l.id === listingId);
    if (idx === -1) return false;
    const L = this.listings[idx];
    const deposit = L.rent * L.depositMonths;
    const parentBrandFee = this.startMode === 'franchisee' ? 280000 : 0;
    const capexGross = L.transferFee + L.renovationCost + parentBrandFee;
    const totalUpfront = deposit + capexGross;
    if (this.cash < totalUpfront) return false;

    const capexNet = Math.round(capexGross / 1.05);
    const vatIn = capexGross - capexNet;
    const equipNet = Math.round(capexNet * 0.38);
    const leaseNet = capexNet - equipNet;

    this.cash -= totalUpfront;
    this.applyVatInput(vatIn);
    this.midMonth.investingEquipOut += equipNet;
    this.midMonth.investingLeaseOut += leaseNet;
    this.midMonth.investingDepositOut += deposit;

    const newStore = {
      id: 'st_' + Math.random().toString(36).slice(2, 7),
      name: `${L.district.replace('台北市', '').replace('新北市', '').replace('新竹縣', '')}・${L.address.slice(0, 6)}店`,
      district: L.district,
      address: L.address,
      areaPing: L.areaPing,
      seats: L.seats,
      rent: L.rent,
      depositPaid: deposit,
      equipCost: equipNet,
      leaseCost: leaseNet,
      accumDepEquip: 0,
      accumAmortLease: 0,
      mallCut: L.mallCut,
      leaseMonthsLeft: 36,
      monthlyBaseOrders: L.monthlyBaseOrders,
      priceTolerance: L.priceTolerance,
      dineInWeight: L.dineInWeight,
      managerCount: 1,
      fullTimeCount: L.monthlyBaseOrders >= 5000 ? 2 : 1,
      partTimeCount: L.monthlyBaseOrders >= 5000 ? 2 : 1,
      equipment: [...L.includedEquipment],
      seatPolicy: L.dineInWeight > 0.5 ? 'unlimited' : 'limit90',
      deliveryPolicy: 'none',
      googleRating: Math.max(4.1, +(this.avgGoogleRating - 0.1).toFixed(2)),
      reviewCount: 18,
      repeatRate: 0.25,
      lastMonth: null
    };

    this.stores.push(newStore);
    this.selectedStoreId = newStore.id;
    this.listings.splice(idx, 1);
    this.refillOneListing();
    this.addRecord({
      type: 'equipment',
      prefix: 'RE',
      counterparty: `${L.district}房東＆裝潢統包`,
      title: `新展分店簽約：${newStore.name}（${L.areaPing}坪）`,
      detail: `月租 NT$${L.rent.toLocaleString()} · 押金 NT$${deposit.toLocaleString()} · 裝潢/頂讓含稅 NT$${capexGross.toLocaleString()}`,
      netAmount: deposit + capexNet,
      vatAmount: vatIn,
      grossAmount: totalUpfront,
      status: '已簽約開幕'
    });
    this.save();
    return newStore;
  }

  closeStore(storeId) {
    if (this.stores.length <= 1) return false;
    const idx = this.stores.findIndex((s) => s.id === storeId);
    if (idx === -1) return false;
    const st = this.stores[idx];

    const equipBookVal = st.equipCost - st.accumDepEquip;
    const leaseBookVal = st.leaseCost - st.accumAmortLease;
    const totalBookVal = equipBookVal + leaseBookVal;

    const grossProceeds = Math.round(equipBookVal * 0.48);
    const netProceeds = Math.round(grossProceeds / 1.05);
    const vatOut = grossProceeds - netProceeds;

    this.cash += grossProceeds;
    this.applyVatOutput(vatOut);

    this.midMonth.disposalGainLoss += netProceeds - totalBookVal;
    this.midMonth.forfeitedDepositLoss += st.depositPaid;
    this.midMonth.investingDisposalIn += netProceeds;

    this.addRecord({
      type: 'equipment',
      prefix: 'DS',
      counterparty: '二手餐飲設備頂讓買方',
      title: `結束營業與設備處分：${st.name}`,
      detail: `二手設備回收含稅 NT$${grossProceeds.toLocaleString()} · 沒收押金 NT$${st.depositPaid.toLocaleString()}`,
      netAmount: netProceeds,
      vatAmount: vatOut,
      grossAmount: grossProceeds,
      status: '已歇業結案'
    });

    this.stores.splice(idx, 1);
    if (this.selectedStoreId === storeId) this.selectedStoreId = this.stores[0].id;
    this.save();
    return grossProceeds;
  }

  rebrandIndependent() {
    const grossCost = 900000;
    if (this.startMode !== 'franchisee' || this.cash < grossCost) return false;
    const netCost = Math.round(grossCost / 1.05);
    const vatIn = grossCost - netCost;

    this.cash -= grossCost;
    this.applyVatInput(vatIn);
    this.midMonth.rebrandExpenseNet += netCost;
    this.startMode = 'independent';
    this.stores.forEach((st) => {
      st.repeatRate = Math.max(0.22, +(st.repeatRate * 0.88).toFixed(2));
    });
    this.addRecord({
      type: 'franchise',
      prefix: 'FR',
      counterparty: '原連鎖品牌總部',
      title: '加盟合約解約買斷與獨立品牌重塑',
      detail: '支付買斷與招牌更換費，脫離 5% 權利金與原物料加價綁約',
      netAmount: netCost,
      vatAmount: vatIn,
      grossAmount: grossCost,
      status: '已買斷獨立'
    });
    this.save();
    return true;
  }

  applyLoan(loanId) {
    const prod = BANK_LOANS.find((l) => l.id === loanId);
    if (!prod || (prod.oneTime && this.youthLoanUsed)) return false;
    if (this.totalDebt + prod.amount > this.creditLimit) return false;

    const pmt = calcMonthlyPayment(prod.amount, prod.annualRate, prod.termMonths);
    this.loans.push({
      uid: 'ln_' + Math.random().toString(36).slice(2, 7),
      productId: prod.id,
      name: prod.name,
      annualRate: prod.annualRate,
      remainingPrincipal: prod.amount,
      remainingMonths: prod.termMonths,
      monthlyPayment: pmt
    });
    if (prod.oneTime) this.youthLoanUsed = true;
    this.cash += prod.amount;
    this.midMonth.financingLoanIn += prod.amount;
    this.addRecord({
      type: 'finance',
      prefix: 'LN',
      counterparty: '往來企業銀行企金部',
      title: `核貸撥款：${prod.name}`,
      detail: `年利率 ${(prod.annualRate * 100).toFixed(1)}% · ${prod.termMonths} 期本息均攤（月付 NT$${pmt.toLocaleString()}）`,
      netAmount: prod.amount,
      vatAmount: 0,
      grossAmount: prod.amount,
      status: '已撥款入帳'
    });
    this.save();
    return true;
  }

  repayLoan(uid) {
    const idx = this.loans.findIndex((l) => l.uid === uid);
    if (idx === -1) return false;
    const ln = this.loans[idx];
    if (this.cash < ln.remainingPrincipal) return false;

    this.cash -= ln.remainingPrincipal;
    this.midMonth.financingLoanOut += ln.remainingPrincipal;
    this.addRecord({
      type: 'finance',
      prefix: 'LN',
      counterparty: '往來企業銀行企金部',
      title: `提前清償貸款：${ln.name}`,
      detail: `一次結清剩餘本金（原尚餘 ${ln.remainingMonths} 期）`,
      netAmount: ln.remainingPrincipal,
      vatAmount: 0,
      grossAmount: ln.remainingPrincipal,
      status: '已全額清償'
    });
    this.loans.splice(idx, 1);
    this.save();
    return true;
  }

  respondFranchiseProposal(uid, action) {
    const msg = this.inbox.find((m) => m.uid === uid);
    if (!msg || msg.resolved || msg.type !== 'franchise_proposal') return null;

    msg.unread = false;
    const p = msg.payload;

    if (action === 'reject') {
      msg.resolved = true;
      msg.outcome = '已婉拒此份加盟提案。';
      this.addRecord({
        type: 'franchise',
        prefix: 'FR',
        counterparty: p.sender,
        title: `加盟提案：${p.city}`,
        detail: `對方開價加盟金 NT$${p.proposedJoinFee.toLocaleString()} / 權利金 ${(p.proposedRoyalty * 100).toFixed(1)}%`,
        netAmount: Math.round(p.proposedJoinFee / 1.05),
        vatAmount: p.proposedJoinFee - Math.round(p.proposedJoinFee / 1.05),
        grossAmount: p.proposedJoinFee,
        status: '已婉拒'
      });
      this.save();
      return msg.outcome;
    }

    let finalJoinFee = p.proposedJoinFee;
    let finalRoyalty = p.proposedRoyalty;

    if (action === 'counter') {
      finalJoinFee += 120000;
      finalRoyalty = +(p.proposedRoyalty + 0.01).toFixed(3);
      const acceptProb = Math.min(0.88, 0.35 + (this.avgGoogleRating - 4.0) * 0.45 + this.stores.length * 0.08);
      if (Math.random() > acceptProb) {
        msg.resolved = true;
        msg.outcome = `對方評估總部反提案（加盟金 NT$${finalJoinFee.toLocaleString()} / 權利金 ${(finalRoyalty * 100).toFixed(1)}%）超出其預算，最終破局未簽約。`;
        this.addRecord({
          type: 'franchise',
          prefix: 'FR',
          counterparty: p.sender,
          title: `加盟議價：${p.city}`,
          detail: `原開價 NT$${p.proposedJoinFee.toLocaleString()} → 反提案 NT$${finalJoinFee.toLocaleString()} / ${(finalRoyalty * 100).toFixed(1)}% 未達共識`,
          netAmount: Math.round(finalJoinFee / 1.05),
          vatAmount: finalJoinFee - Math.round(finalJoinFee / 1.05),
          grossAmount: finalJoinFee,
          status: '議價破局'
        });
        this.save();
        return msg.outcome;
      }
    }

    const netFee = Math.round(finalJoinFee / 1.05);
    const vatOut = finalJoinFee - netFee;
    this.cash += finalJoinFee;
    this.applyVatOutput(vatOut);
    this.midMonth.joinFeeNet += netFee;

    const frId = 'fr_' + Math.random().toString(36).slice(2, 7);
    this.franchisees.push({
      id: frId,
      owner: p.sender,
      city: p.city,
      estMonthlyRev: p.estMonthlyRev,
      royaltyRate: finalRoyalty,
      reliability: p.operatorReliability,
      supervision: 'standard',
      lastRoyalty: 0,
      lastBeanProfit: 0,
      lastAuditNote: '剛簽約籌備完成，營運初期穩定'
    });

    this.addRecord({
      type: 'franchise',
      prefix: 'FR',
      refId: frId,
      counterparty: p.sender,
      title: `加盟簽約成交：${p.city}`,
      detail: `${action === 'counter' ? '反提案議價成交 · ' : ''}加盟金含稅 NT$${finalJoinFee.toLocaleString()} · 月權利金 ${(finalRoyalty * 100).toFixed(1)}%`,
      netAmount: netFee,
      vatAmount: vatOut,
      grossAmount: finalJoinFee,
      status: '加盟履約中'
    });

    msg.resolved = true;
    msg.outcome =
      action === 'counter'
        ? `談判成功！對方接受反提案（含稅加盟金 NT$${finalJoinFee.toLocaleString()}、權利金 ${(finalRoyalty * 100).toFixed(1)}%），已開立發票並入帳！`
        : `已核准簽約！含稅加盟金 NT$${finalJoinFee.toLocaleString()} 已匯入公司戶（未稅收入 NT$${netFee.toLocaleString()}、銷項稅額 NT$${vatOut.toLocaleString()}）。`;
    this.save();
    return msg.outcome;
  }

  setFranchiseSupervision(frId, mode) {
    const f = this.franchisees.find((x) => x.id === frId);
    if (f) {
      f.supervision = mode;
      this.save();
    }
  }

  terminateFranchisee(frId) {
    const target = this.franchisees.find((x) => x.id === frId);
    this.franchisees = this.franchisees.filter((x) => x.id !== frId);
    if (target) {
      const rec = this.records.find((r) => r.refId === frId);
      if (rec) rec.status = '已終止授權';
    }
    this.save();
  }

  respondB2bProposal(uid, accept) {
    const msg = this.inbox.find((m) => m.uid === uid);
    if (!msg || msg.resolved || msg.type !== 'b2b_proposal') return;
    msg.unread = false;
    msg.resolved = true;
    const p = msg.payload;
    const totalContractVal = p.poundsPerMonth * p.pricePerPound * p.durationMonths;
    const totalVat = Math.round(totalContractVal * 0.05);

    if (accept) {
      const b2bId = 'b2b_' + Math.random().toString(36).slice(2, 7);
      this.b2bContracts.push({
        id: b2bId,
        client: msg.sender,
        pounds: p.poundsPerMonth,
        pricePerPound: p.pricePerPound,
        monthsLeft: p.durationMonths
      });
      this.addRecord({
        type: 'quote',
        prefix: 'QT',
        refId: b2bId,
        counterparty: msg.sender,
        title: `企業供豆報價單：${p.title}`,
        detail: `每月 ${p.poundsPerMonth} 磅 × NT$${p.pricePerPound}/磅 × ${p.durationMonths} 個月`,
        netAmount: totalContractVal,
        vatAmount: totalVat,
        grossAmount: totalContractVal + totalVat,
        status: '合約履約中'
      });
      msg.outcome = `已簽署企業叫豆合約（每月 ${p.poundsPerMonth} 磅，合約期 ${p.durationMonths} 個月）。`;
    } else {
      this.addRecord({
        type: 'quote',
        prefix: 'QT',
        counterparty: msg.sender,
        title: `企業供豆報價單：${p.title}`,
        detail: `對方詢價：每月 ${p.poundsPerMonth} 磅 × NT$${p.pricePerPound}/磅 × ${p.durationMonths} 個月`,
        netAmount: totalContractVal,
        vatAmount: totalVat,
        grossAmount: totalContractVal + totalVat,
        status: '已婉拒報價'
      });
      msg.outcome = '已回覆婉拒此批發叫豆報價。';
    }
    this.save();
  }

  respondOperationalMail(uid, choiceIdx) {
    const msg = this.inbox.find((m) => m.uid === uid);
    if (!msg || msg.resolved || msg.type !== 'ops_mail') return;
    msg.unread = false;
    msg.resolved = true;
    const ch = msg.choices[choiceIdx];
    if (ch) {
      if (ch.cashDelta < 0) {
        const gross = Math.abs(ch.cashDelta);
        const net = Math.round(gross / 1.05);
        const vatIn = gross - net;
        this.cash -= gross;
        this.applyVatInput(vatIn);
        this.midMonth.oneOffExpenseNet += net;
        this.addRecord({
          type: 'finance',
          prefix: 'EX',
          counterparty: msg.sender,
          title: `${msg.category}：${msg.title}`,
          detail: ch.label,
          netAmount: net,
          vatAmount: vatIn,
          grossAmount: gross,
          status: '已核銷入帳'
        });
      }
      if (ch.ratingDelta) {
        this.stores.forEach((st) => {
          st.googleRating = Math.max(2.8, Math.min(5.0, +(st.googleRating + ch.ratingDelta).toFixed(2)));
        });
      }
      msg.outcome = ch.resultText;
    }
    this.save();
  }

  refillOneListing() {
    const usedIds = new Set(this.listings.map((l) => l.id));
    const ownedAddresses = new Set(this.stores.map((s) => s.address));
    const candidates = REAL_ESTATE_POOL.filter((r) => !usedIds.has(r.id) && !ownedAddresses.has(r.address));
    if (candidates.length > 0) {
      const pick = candidates[this.listingCursor % candidates.length];
      this.listingCursor += 1;
      this.listings.push({ ...pick, monthsOnMarket: 1 });
    }
  }

  // =========================================================================
  // Full Double-Entry Monthly Accounting Close
  // =========================================================================
  closeMonth() {
    if (this.insolvent || this.needsSetup) return;

    // 1. Roll prior period Net Income into Retained Earnings before closing new month
    this.retainedEarnings += this.currentPeriodNetIncome;
    this.currentPeriodNetIncome = 0;

    // Reset YTD in January (when starting a new fiscal year)
    if (this.monthNum === 1 && this.elapsedMonths > 1) {
      this.ytdPnl = this.emptyPnl(`${this.year} 年度累計`);
    }

    const beanSpec = BEAN_SUPPLIERS.find((b) => b.id === this.beanSupplier) || BEAN_SUPPLIERS[1];
    const milkSpec = MILK_SUPPLIERS.find((m) => m.id === this.milkSupplier) || MILK_SUPPLIERS[0];
    const pastrySpec = PASTRY_SUPPLIERS.find((p) => p.id === this.pastrySupplier) || PASTRY_SUPPLIERS[0];
    const seasonal = [0.96, 0.92, 1.0, 1.02, 1.04, 1.08, 1.1, 1.09, 1.02, 1.03, 1.04, 1.08][this.monthNum - 1] || 1.0;

    let grossSalesInStore = 0;
    let grossSalesDelivery = 0;
    let totalDeliveryCommNet = 0;
    let totalCogsNet = 0;
    let totalRent = 0;
    let totalBaseSalaries = 0;
    let totalStatutoryBenefits = 0;
    let totalUtilitiesNet = 0;
    let totalParentRoyaltyNet = 0;
    let totalDepEquip = 0;
    let totalAmortLease = 0;

    let monthVatOut = 0;
    let monthVatIn = 0;

    // 2. Direct Stores Operations & Store-Level Unit Economics
    this.stores.forEach((st) => {
      const seatPol = SEAT_POLICIES.find((p) => p.id === st.seatPolicy) || SEAT_POLICIES[0];
      const delPol = DELIVERY_POLICIES.find((p) => p.id === st.deliveryPolicy) || DELIVERY_POLICIES[0];

      const ratingFactor = 0.65 + (st.googleRating - 3.0) * 0.24;
      const repeatFactor = 0.85 + st.repeatRate * 0.5;
      const mktFactor = 1 + Math.min(0.18, (this.monthlyMarketing / 90000) * 0.14);
      const seatEffect = 1 + (seatPol.turnoverMult - 1) * st.dineInWeight;
      const ovenSmellBonus = st.equipment.includes('oven') && this.pastrySupplier === 'inhouse_bake' ? 1.06 : 1.0;

      let wantedTotal = 0;
      const itemWants = {};
      Object.values(MENU_ITEMS).forEach((it) => {
        const effPrice = this.prices[it.id] * (seatPol.priceFactor || 1.0);
        const curMarketRef = this.getMarketRef(it.id);
        const ratio = effPrice / (curMarketRef * st.priceTolerance);
        const demandMult = Math.pow(Math.max(0.4, ratio), -it.elasticity);
        const base =
          st.monthlyBaseOrders *
          it.mixWeight *
          seasonal *
          ratingFactor *
          repeatFactor *
          mktFactor *
          seatPol.trafficMult *
          seatEffect *
          ovenSmellBonus *
          demandMult;

        const inStoreQty = Math.max(15, Math.round(base));
        const deliveryQty = delPol.orderShare > 0 ? Math.round(base * delPol.orderShare) : 0;
        itemWants[it.id] = { inStoreQty, deliveryQty };
        wantedTotal += inStoreQty + deliveryQty;
      });

      const capacity = this.getStoreCapacity(st);
      const serveRatio = wantedTotal > capacity ? capacity / wantedTotal : 1.0;
      const lostOrders = Math.max(0, wantedTotal - capacity);

      let sInGross = 0;
      let sDelGross = 0;
      let sDelCommGross = 0;
      let sCogsGross = 0;
      let sServed = 0;

      Object.values(MENU_ITEMS).forEach((it) => {
        const soldIn = Math.round(itemWants[it.id].inStoreQty * serveRatio);
        const soldDel = Math.round(itemWants[it.id].deliveryQty * serveRatio);
        const inPrice = Math.round(this.prices[it.id] * (seatPol.priceFactor || 1.0));
        const delPrice = Math.round(this.prices[it.id] * delPol.markup);
        const uCost = this.getItemUnitCost(it.id, st);

        sInGross += soldIn * inPrice;
        const dGross = soldDel * delPrice;
        sDelGross += dGross;
        sDelCommGross += Math.round(dGross * delPol.commission);
        sCogsGross += (soldIn + soldDel) * uCost;
        sServed += soldIn + soldDel;
      });

      const sGrossRev = sInGross + sDelGross;
      const sNetRev = Math.round(sGrossRev / 1.05);
      const sVatOut = sGrossRev - sNetRev;

      const sCogsNet = Math.round(sCogsGross / 1.05);
      const sCogsVatIn = sCogsGross - sCogsNet;

      const sDelCommNet = Math.round(sDelCommGross / 1.05);
      const sDelCommVatIn = sDelCommGross - sDelCommNet;

      const mallFee = st.mallCut > 0 ? Math.round(sNetRev * st.mallCut) : 0;
      const sRent = st.rent + mallFee; // Individual landlord rent (exempt from VAT input)

      const payBreak = this.getStorePayrollBreakdown(st);
      const sUtilGross = Math.round(8500 + st.areaPing * 340 + sServed * 2.2);
      const sUtilNet = Math.round(sUtilGross / 1.05);
      const sUtilVatIn = sUtilGross - sUtilNet;

      const sParentRoyGross = this.startMode === 'franchisee' ? Math.round(sGrossRev * 0.05) : 0;
      const sParentRoyNet = Math.round(sParentRoyGross / 1.05);
      const sParentRoyVatIn = sParentRoyGross - sParentRoyNet;

      // Monthly Depreciation (60 mos) & Leasehold Amortization (36 mos)
      const depEquip = Math.min(st.equipCost - st.accumDepEquip, Math.round(st.equipCost / 60));
      const amortLease = Math.min(st.leaseCost - st.accumAmortLease, Math.round(st.leaseCost / 36));
      st.accumDepEquip += depEquip;
      st.accumAmortLease += amortLease;

      const sEbitda = sNetRev - sCogsNet - sDelCommNet - sRent - payBreak.total - sUtilNet - sParentRoyNet;
      const sOperatingProfit = sEbitda - depEquip - amortLease;
      const utilPct = Math.round((wantedTotal / Math.max(1, capacity)) * 100);

      // Break-even calculation (Fixed Costs / Contribution Margin Ratio)
      const variableCost = sCogsNet + sDelCommNet + sParentRoyNet + mallFee;
      const cmRatio = sNetRev > 0 ? Math.max(0.1, (sNetRev - variableCost) / sNetRev) : 0.6;
      const fixedCosts = st.rent + payBreak.total + sUtilNet + depEquip + amortLease;
      const breakEvenRev = Math.round(fixedCosts / cmRatio);
      const avgTicketNet = sServed > 0 ? sNetRev / sServed : 105;
      const breakEvenDailyCups = Math.ceil(breakEvenRev / avgTicketNet / 30);

      st.lastMonth = {
        served: sServed,
        lostOrders,
        utilizationPct: utilPct,
        grossRev: sGrossRev,
        netRev: sNetRev,
        inStoreRevNet: Math.round(sInGross / 1.05),
        deliveryRevNet: sNetRev - Math.round(sInGross / 1.05),
        deliveryCommission: sDelCommNet,
        cogs: sCogsNet,
        rent: sRent,
        payroll: payBreak.total,
        utilities: sUtilNet,
        parentRoyalty: sParentRoyNet,
        depreciation: depEquip + amortLease,
        ebitda: sEbitda,
        profit: sOperatingProfit,
        foodCostPct: sNetRev > 0 ? +((sCogsNet / sNetRev) * 100).toFixed(1) : 0,
        laborPct: sNetRev > 0 ? +((payBreak.total / sNetRev) * 100).toFixed(1) : 0,
        rentPct: sNetRev > 0 ? +((sRent / sNetRev) * 100).toFixed(1) : 0,
        primeCostPct: sNetRev > 0 ? +(((sCogsNet + payBreak.total) / sNetRev) * 100).toFixed(1) : 0,
        breakEvenRev,
        breakEvenDailyCups
      };

      // Update Store Google Rating & Repeat Rate
      let equipQuality = 0;
      st.equipment.forEach((eqId) => {
        const eq = STORE_EQUIPMENT_CATALOG.find((x) => x.id === eqId);
        if (eq) equipQuality += eq.ratingBonus;
      });
      const waitPenalty = utilPct > 110 ? -0.07 : utilPct > 98 ? -0.02 : 0.01;
      const noManagerPenalty = st.managerCount === 0 ? -0.04 : 0.02;
      const ratingShift =
        beanSpec.ratingDelta +
        milkSpec.ratingDelta +
        pastrySpec.ratingDelta +
        seatPol.ratingDelta +
        equipQuality * 0.5 +
        waitPenalty +
        noManagerPenalty;

      st.googleRating = Math.max(3.0, Math.min(4.95, +(st.googleRating + ratingShift).toFixed(2)));
      st.reviewCount += Math.max(3, Math.round(sServed / 240));
      st.repeatRate = Math.max(0.16, Math.min(0.58, +(st.repeatRate + ratingShift * 0.12).toFixed(3)));
      st.leaseMonthsLeft = Math.max(1, st.leaseMonthsLeft - 1);

      grossSalesInStore += sInGross;
      grossSalesDelivery += sDelGross;
      totalDeliveryCommNet += sDelCommNet;
      totalCogsNet += sCogsNet;
      totalRent += sRent;
      totalBaseSalaries += payBreak.baseSalaries;
      totalStatutoryBenefits += payBreak.statutoryBenefits;
      totalUtilitiesNet += sUtilNet;
      totalParentRoyaltyNet += sParentRoyNet;
      totalDepEquip += depEquip;
      totalAmortLease += amortLease;

      monthVatOut += sVatOut;
      monthVatIn += sCogsVatIn + sDelCommVatIn + sUtilVatIn + sParentRoyVatIn;
    });

    // Roastery Equipment Depreciation (60 mos)
    if (this.roasteryEquipCost > this.roasteryAccumDep) {
      const rDep = Math.min(this.roasteryEquipCost - this.roasteryAccumDep, Math.round(this.roasteryEquipCost / 60));
      this.roasteryAccumDep += rDep;
      totalDepEquip += rDep;
    }

    // 3. Franchisees Monthly Royalties & Bean Supply
    let franchiseRoyaltyNet = 0;
    let franchiseSupplyNet = 0;
    let hqSupervisionGross = 0;
    this.franchisees.forEach((f) => {
      const supMult = f.supervision === 'standard' ? 1.06 : 0.93;
      const rev = Math.round(f.estMonthlyRev * seasonal * f.reliability * supMult * (0.85 + (this.avgGoogleRating - 4.0) * 0.25));
      const roy = Math.round(rev * f.royaltyRate);
      const supply = Math.round(rev * (this.hasRoasteryWorkshop ? 0.13 : 0.075));
      f.lastRoyalty = roy;
      f.lastBeanProfit = supply;
      f.lastAuditNote =
        f.supervision === 'standard'
          ? '總部督導巡店正常，出杯與配方標準一致'
          : f.reliability < 0.95
            ? '⚠ 神秘客回報該店鮮乳配方疑有縮水，建議調高督導頻率'
            : '營運大致穩定，尚未發現重大客訴';

      franchiseRoyaltyNet += roy;
      franchiseSupplyNet += supply;
      hqSupervisionGross += f.supervision === 'standard' ? 14000 : 5000;
    });

    // 4. B2B Corporate Bean Contracts
    let b2bBeanNet = 0;
    for (let i = this.b2bContracts.length - 1; i >= 0; i--) {
      const c = this.b2bContracts[i];
      const costPerLb = this.hasRoasteryWorkshop ? 210 : 345;
      b2bBeanNet += Math.round(c.pounds * Math.max(40, c.pricePerPound - costPerLb));
      c.monthsLeft -= 1;
      if (c.monthsLeft <= 0) {
        const rec = this.records.find((r) => r.refId === c.id);
        if (rec) rec.status = '合約已屆滿結案';
        this.b2bContracts.splice(i, 1);
      }
    }

    // VAT on Franchise + B2B invoiced net revenue (5%)
    const b2bAndFranchiseNet = franchiseRoyaltyNet + franchiseSupplyNet + b2bBeanNet;
    const b2bFranchiseVatOut = Math.round(b2bAndFranchiseNet * 0.05);
    monthVatOut += b2bFranchiseVatOut;

    // Marketing + HQ Supervision (5% VAT input on marketing ads)
    const mktGross = this.monthlyMarketing + hqSupervisionGross;
    const mktNet = Math.round(mktGross / 1.05);
    const mktVatIn = mktGross - mktNet;
    monthVatIn += mktVatIn;

    // 5. Bank Loan Interest & Scheduled Principal Repayment
    let interestExpense = 0;
    let scheduledPrincipalPaid = 0;
    for (let i = this.loans.length - 1; i >= 0; i--) {
      const ln = this.loans[i];
      const intr = Math.round(ln.remainingPrincipal * (ln.annualRate / 12));
      const prin = Math.min(ln.remainingPrincipal, Math.max(0, ln.monthlyPayment - intr));
      interestExpense += intr;
      scheduledPrincipalPaid += prin;
      ln.remainingPrincipal -= prin;
      ln.remainingMonths -= 1;
      if (ln.remainingPrincipal <= 100 || ln.remainingMonths <= 0) {
        this.loans.splice(i, 1);
      }
    }

    // 6. Assemble Complete Income Statement (Net of VAT)
    const grossTaxInclusiveSales = grossSalesInStore + grossSalesDelivery;
    const directRevNetTotal = Math.round(grossTaxInclusiveSales / 1.05);
    const inStoreRevNet = Math.round(grossSalesInStore / 1.05);
    const deliveryRevNet = directRevNetTotal - inStoreRevNet;
    const joinFeeNet = this.midMonth.joinFeeNet;
    const totalRevenueNet =
      inStoreRevNet + deliveryRevNet + franchiseRoyaltyNet + franchiseSupplyNet + b2bBeanNet + joinFeeNet;

    const grossProfit = totalRevenueNet - totalCogsNet;
    const oneOffAndMaintenance = this.midMonth.oneOffExpenseNet + this.midMonth.rebrandExpenseNet;
    const totalOpex =
      totalDeliveryCommNet +
      totalRent +
      totalBaseSalaries +
      totalStatutoryBenefits +
      totalUtilitiesNet +
      mktNet +
      totalParentRoyaltyNet +
      oneOffAndMaintenance +
      totalDepEquip +
      totalAmortLease;

    const operatingIncome = grossProfit - totalOpex; // EBIT
    const ebitda = operatingIncome + totalDepEquip + totalAmortLease;
    const nonOperatingOther = this.midMonth.disposalGainLoss - this.midMonth.forfeitedDepositLoss;
    const preTaxIncome = operatingIncome - interestExpense + nonOperatingOther;

    // 7. Taiwan Corporate Income Tax Accrual (20% on positive profit when YTD EBT > NT$120k)
    const projectedYtdEbt = this.ytdPnl.preTaxIncome + preTaxIncome;
    const incomeTaxExpense = preTaxIncome > 0 && projectedYtdEbt > 120000 ? Math.round(preTaxIncome * 0.2) : 0;
    this.taxPayable += incomeTaxExpense;

    const netIncome = preTaxIncome - incomeTaxExpense;
    this.currentPeriodNetIncome = netIncome;

    // 8. Apply Monthly VAT Output / Input & Bi-Monthly VAT Remittance (Odd Months: Jan, Mar, May, Jul, Sep, Nov)
    this.applyVatOutput(monthVatOut);
    this.applyVatInput(monthVatIn);
    let vatRemittedCash = 0;
    if (this.monthNum % 2 === 1 && this.vatPayable > 0) {
      vatRemittedCash = this.vatPayable;
      this.vatPayable = 0;
    }

    // Annual Corporate Income Tax Filing & Payment in May
    let corpTaxPaidCash = 0;
    if (this.monthNum === 5 && this.taxPayable > 0) {
      corpTaxPaidCash = this.taxPayable;
      this.taxPayable = 0;
    }

    // 9. Update Working Capital Balances (AR, Inventory, AP)
    const prevAR = this.accountsReceivable;
    const prevInv = this.inventory;
    const prevAP = this.accountsPayable;

    this.accountsReceivable = Math.round(b2bAndFranchiseNet * 0.35);
    this.inventory = Math.max(20000, Math.round(totalCogsNet * 0.22));
    this.accountsPayable = Math.round(totalCogsNet * 0.25);

    const deltaAR = this.accountsReceivable - prevAR;
    const deltaInv = this.inventory - prevInv;
    const deltaAP = this.accountsPayable - prevAP;

    // 10. Exact Double-Entry Cash Settlement for Month-End Operations!
    const operatingNetExcludingMidMonth =
      netIncome -
      joinFeeNet +
      oneOffAndMaintenance -
      nonOperatingOther +
      totalDepEquip +
      totalAmortLease +
      incomeTaxExpense;

    const monthEndCashDelta =
      operatingNetExcludingMidMonth +
      (monthVatOut - monthVatIn) -
      vatRemittedCash -
      corpTaxPaidCash -
      deltaAR -
      deltaInv +
      deltaAP -
      scheduledPrincipalPaid;

    this.cash += monthEndCashDelta;

    // 11. Build Indirect Method Cash Flow Statement (Strictly Reconciled: Opening + CFO + CFI + CFF === Ending Cash!)
    const start = this.periodStart;
    const cfDeltaAR = -(this.accountsReceivable - start.ar);
    const cfDeltaInv = -(this.inventory - start.inv);
    const cfDeltaVatIn = -(this.vatInputCarryforward - start.vatIn);
    const cfDeltaAP = this.accountsPayable - start.ap;
    const cfDeltaVatPay = this.vatPayable - start.vatPay;
    const cfDeltaTaxPay = this.taxPayable - start.taxPay;
    const cfWorkingCapital = cfDeltaAR + cfDeltaInv + cfDeltaVatIn + cfDeltaAP + cfDeltaVatPay + cfDeltaTaxPay;

    const nonCashDisposalAdjust = -this.midMonth.disposalGainLoss + this.midMonth.forfeitedDepositLoss;
    const cfo = netIncome + totalDepEquip + totalAmortLease + nonCashDisposalAdjust + cfWorkingCapital;

    const cfi =
      -this.midMonth.investingEquipOut -
      this.midMonth.investingLeaseOut -
      this.midMonth.investingDepositOut +
      this.midMonth.investingDisposalIn;

    const totalLoanRepaid = scheduledPrincipalPaid + this.midMonth.financingLoanOut;
    const cff = this.midMonth.financingLoanIn - totalLoanRepaid;

    const netCashChange = cfo + cfi + cff;

    this.lastCashFlow = {
      label: this.dateLabel,
      openingCash: start.cash,
      netIncome,
      depreciationAndAmort: totalDepEquip + totalAmortLease,
      nonCashDisposalAdjust,
      cfDeltaAR,
      cfDeltaInv,
      cfDeltaAP,
      cfDeltaVatAndTax: cfDeltaVatIn + cfDeltaVatPay + cfDeltaTaxPay,
      cfo,
      investingEquipOut: -this.midMonth.investingEquipOut,
      investingLeaseOut: -this.midMonth.investingLeaseOut,
      investingDepositOut: -this.midMonth.investingDepositOut,
      investingDisposalIn: this.midMonth.investingDisposalIn,
      cfi,
      financingLoanIn: this.midMonth.financingLoanIn,
      financingLoanOut: -totalLoanRepaid,
      cff,
      netCashChange,
      endingCash: this.cash,
      reconcileDiff: start.cash + netCashChange - this.cash
    };

    // 12. Save Current Month & YTD P&L
    this.prevPnl = this.lastPnl;
    this.lastPnl = {
      label: this.dateLabel,
      inStoreRevNet,
      deliveryRevNet,
      franchiseRoyaltyNet,
      franchiseSupplyNet,
      b2bBeanNet,
      joinFeeNet,
      totalRevenueNet,
      grossTaxInclusiveSales,
      vatOutput: monthVatOut,
      vatInput: monthVatIn,
      vatRemittedCash,
      cogs: totalCogsNet,
      grossProfit,
      deliveryCommission: totalDeliveryCommNet,
      rentExpense: totalRent,
      baseSalaries: totalBaseSalaries,
      statutoryBenefits: totalStatutoryBenefits,
      utilities: totalUtilitiesNet,
      marketingAndHq: mktNet,
      parentRoyalty: totalParentRoyaltyNet,
      oneOffAndMaintenance,
      depreciationEquip: totalDepEquip,
      amortizationLease: totalAmortLease,
      totalOpex,
      operatingIncome,
      ebitda,
      interestExpense,
      nonOperatingOther,
      preTaxIncome,
      incomeTaxExpense,
      netIncome
    };

    // Log Monthly Supply Purchase Order & Tax Remittance Vouchers
    const totalCupsAllStores = this.stores.reduce((s, st) => s + (st.lastMonth ? st.lastMonth.served : 0), 0);
    const supplyVat = Math.round(totalCogsNet * 0.05);
    this.addRecord({
      type: 'supply',
      prefix: 'PO',
      counterparty: `${beanSpec.label}＆乳品甜點供應商`,
      title: `${this.dateLabel} 全門市原物料月結進貨單（共 ${this.stores.length} 店・${totalCupsAllStores.toLocaleString()} 杯）`,
      detail: `豆商：${beanSpec.label} · 乳品：${milkSpec.label} · 甜點：${pastrySpec.label}`,
      netAmount: totalCogsNet,
      vatAmount: supplyVat,
      grossAmount: totalCogsNet + supplyVat,
      status: '已月結入帳'
    });
    if (vatRemittedCash > 0) {
      this.addRecord({
        type: 'finance',
        prefix: 'TX',
        counterparty: '財政部國稅局（401 申報書）',
        title: `${this.dateLabel} 雙月營業稅進銷項抵扣實繳稅單`,
        detail: '前期銷項營業稅扣除進項與留抵稅額後實繳國庫',
        netAmount: vatRemittedCash,
        vatAmount: 0,
        grossAmount: vatRemittedCash,
        status: '已完稅繳納'
      });
    }
    if (corpTaxPaidCash > 0) {
      this.addRecord({
        type: 'finance',
        prefix: 'TX',
        counterparty: '財政部國稅局（營所稅）',
        title: `${this.year} 年度營利事業所得稅結算繳款書`,
        detail: '依台灣營所稅 20% 稅率完成年度結算申報繳納',
        netAmount: corpTaxPaidCash,
        vatAmount: 0,
        grossAmount: corpTaxPaidCash,
        status: '已完稅繳納'
      });
    }

    // Save immutable full monthly archive BEFORE resetting midMonth (wait: reset midMonth first so Balance Sheet snapshot has clean closed balances!)
    this.midMonth = this.emptyMidMonth();
    this.periodStart = this.snapshotPeriodBase();

    const closedBalanceSheet = this.getBalanceSheet();
    this.monthlyArchives.unshift({
      id: `${this.year}-${String(this.monthNum).padStart(2, '0')}`,
      label: this.dateLabel,
      pnl: { ...this.lastPnl },
      prevPnl: this.prevPnl ? { ...this.prevPnl } : null,
      balanceSheet: closedBalanceSheet,
      cashFlow: { ...this.lastCashFlow },
      roasteryEquipCost: this.roasteryEquipCost,
      roasteryAccumDep: this.roasteryAccumDep,
      storeSnapshots: this.stores.map((s) => ({
        name: s.name,
        equipCost: s.equipCost,
        accumDepEquip: s.accumDepEquip,
        leaseCost: s.leaseCost,
        accumAmortLease: s.accumAmortLease,
        depositPaid: s.depositPaid,
        lastMonth: s.lastMonth ? { ...s.lastMonth } : null
      }))
    });
    if (this.monthlyArchives.length > 36) this.monthlyArchives.pop();

    // Accumulate YTD
    Object.keys(this.ytdPnl).forEach((k) => {
      if (k !== 'label' && typeof this.lastPnl[k] === 'number') {
        this.ytdPnl[k] += this.lastPnl[k];
      }
    });

    this.history.push({
      label: `${this.monthNum}月`,
      revenue: totalRevenueNet,
      netProfit: netIncome
    });
    if (this.history.length > 6) this.history.shift();

    // Advance calendar
    this.monthNum += 1;
    if (this.monthNum > 12) {
      this.monthNum = 1;
      this.year += 1;
    }
    this.elapsedMonths += 1;

    // Compound Taiwanese F&B / Coffee Commodity CPI (~4.5%–6% annualized, higher during summer milk/freight crunch)
    const isSummerCrunch = [6, 7, 8].includes(this.monthNum);
    const monthlyCpi = (isSummerCrunch ? 0.0052 : 0.0034) + Math.random() * 0.0024;
    this.lastMonthInflationPct = +(monthlyCpi * 100).toFixed(2);
    this.priceIndex = +((this.priceIndex || 1.0) * (1 + monthlyCpi)).toFixed(4);

    // Rotate stale real-estate listing
    this.listings.forEach((l) => (l.monthsOnMarket += 1));
    const staleIdx = this.listings.findIndex((l) => l.monthsOnMarket >= 4);
    if (staleIdx >= 0) {
      this.listings.splice(staleIdx, 1);
      this.refillOneListing();
    }

    this.generateMonthlyInboxMail(vatRemittedCash, corpTaxPaidCash);

    if (this.cash < -300000 && !this.insolvent) {
      this.insolvent = true;
      this.archiveCurrentRun('資金周轉失靈歇業');
    }
    this.save();
  }

  generateMonthlyInboxMail(vatRemittedCash, corpTaxPaidCash) {
    if (vatRemittedCash > 0) {
      this.inbox.unshift({
        uid: 'tax_vat_' + Math.random().toString(36).slice(2, 7),
        category: '稅務申報',
        type: 'notice',
        date: this.dateLabel,
        sender: '會計師事務所・林會計師',
        title: `完成雙月營業稅（401 申報書）繳納 NT$${vatRemittedCash.toLocaleString()}`,
        body: `已於國稅局完成前期 5% 營業稅進銷項抵扣申報，扣抵進項稅額後實繳營業稅款 NT$${vatRemittedCash.toLocaleString()}，款項已由公司帳戶自動扣繳。`,
        unread: false,
        resolved: true
      });
    }
    if (corpTaxPaidCash > 0) {
      this.inbox.unshift({
        uid: 'tax_cit_' + Math.random().toString(36).slice(2, 7),
        category: '稅務申報',
        type: 'notice',
        date: this.dateLabel,
        sender: '會計師事務所・林會計師',
        title: `完成年度營利事業所得稅結算申報 NT$${corpTaxPaidCash.toLocaleString()}`,
        body: `已依 20% 稅率完成上一年度營所稅結算申報並繳納稅款 NT$${corpTaxPaidCash.toLocaleString()}。`,
        unread: false,
        resolved: true
      });
    }

    const unresolvedFranchiseCount = this.inbox.filter((m) => m.type === 'franchise_proposal' && !m.resolved).length;
    if (
      this.startMode === 'independent' &&
      unresolvedFranchiseCount < 2 &&
      (this.elapsedMonths >= 3 || this.stores.length >= 2) &&
      this.avgGoogleRating >= 4.15
    ) {
      const chance = this.stores.length >= 2 ? 0.52 : 0.35;
      if (Math.random() < chance) {
        const usedCities = new Set([
          ...this.franchisees.map((f) => f.city),
          ...this.inbox.filter((m) => m.type === 'franchise_proposal').map((m) => m.payload.city)
        ]);
        const avail = FRANCHISE_PROPOSAL_TEMPLATES.filter((t) => !usedCities.has(t.city));
        if (avail.length > 0) {
          const tpl = avail[Math.floor(Math.random() * avail.length)];
          this.inbox.unshift({
            uid: 'frp_' + Math.random().toString(36).slice(2, 7),
            category: '加盟提案',
            type: 'franchise_proposal',
            date: this.dateLabel,
            sender: tpl.sender,
            title: `【加盟合作提案】${tpl.city}`,
            body: tpl.letter,
            payload: { ...tpl },
            unread: true,
            resolved: false
          });
        }
      }
    }

    if (this.elapsedMonths % 3 === 0) {
      const tpl = B2B_PROPOSAL_TEMPLATES[Math.floor(Math.random() * B2B_PROPOSAL_TEMPLATES.length)];
      this.inbox.unshift({
        uid: 'b2b_' + Math.random().toString(36).slice(2, 7),
        category: '企業合作',
        type: 'b2b_proposal',
        date: this.dateLabel,
        sender: tpl.sender,
        title: `【叫豆詢價】${tpl.title}`,
        body: tpl.letter,
        payload: { ...tpl },
        unread: true,
        resolved: false
      });
    }

    if (this.elapsedMonths % 2 === 0) {
      const opsPool = [
        {
          category: '設備維修',
          sender: '詮格咖啡設備維修部・陳技師',
          title: '創始店義式機蒸氣鍋爐墊片滲水報修',
          body: '今天早上門市回報義式機右側蒸氣棒壓力不穩且底部微漏水。我們初估更換原廠矽膠墊片、壓力閥與管路除鈣保養共需 NT$24,000（含稅發票），明天一早可到店處理完畢。',
          choices: [
            {
              label: '核准原廠零件維修與全機除鈣保養（含稅 NT$24,000）',
              cashDelta: -24000,
              ratingDelta: 0.02,
              resultText: '已安排技師完成原廠維修與除鈣保養，萃取壓力恢復穩定。'
            },
            {
              label: '先做臨時止漏處理撐過本月（含稅 NT$6,500，奶泡品質略受影響）',
              cashDelta: -6500,
              ratingDelta: -0.05,
              resultText: '僅做臨時止漏，部分尖峰拿鐵奶泡綿密度下降。'
            }
          ]
        },
        {
          category: '人事管理',
          sender: `${this.stores[0].name}・資深正職咖啡師`,
          title: '關於年度績效調薪與訓練津貼討論',
          body: '老闆您好，這幾個月店內早午尖峰單量成長不少，我也協助帶了兩位新進兼職夥伴熟悉拉花與帳務。希望能申請一次性激勵獎金與進修杯測補助 NT$18,000。',
          choices: [
            {
              label: '核准杯測進修補助與獎金（NT$18,000，穩定團隊與品質）',
              cashDelta: -18000,
              ratingDelta: 0.05,
              resultText: '夥伴非常感謝公司肯定，門市服務品質與出杯穩定度明顯提升。'
            },
            {
              label: '說明目前展店資金吃緊，改口頭嘉勉暫緩發放',
              cashDelta: 0,
              ratingDelta: -0.04,
              resultText: '夥伴表示理解，但近月工作士氣略有下滑。'
            }
          ]
        },
        {
          category: '原物料採購',
          sender: '南美生豆進口貿易商・業務經理',
          title: '夏季鮮乳與國際生豆運費波動預警',
          body: '老闆您好，近期海運塞港加上夏季台灣酪農鮮乳配額吃緊，下個月現貨叫價預計上調 8%。若您願意先預付一批貨款鎖定配額，可維持原合約價。',
          choices: [
            {
              label: '預付 NT$48,000 鎖定貨源與鮮乳穩定配額',
              cashDelta: -48000,
              ratingDelta: 0.03,
              resultText: '成功鎖定穩定貨源，旺季完全沒有斷貨或被迫換奶的問題。'
            },
            {
              label: '暫不預付，視現場銷售臨時調貨（可能面臨局部缺貨）',
              cashDelta: 0,
              ratingDelta: -0.03,
              resultText: '保留帳上現金，但週末偶有鮮乳缺貨改推美式的情形。'
            }
          ]
        }
      ];

      const pick = opsPool[(this.elapsedMonths / 2) % opsPool.length];
      this.inbox.unshift({
        uid: 'ops_' + Math.random().toString(36).slice(2, 7),
        category: pick.category,
        type: 'ops_mail',
        date: this.dateLabel,
        sender: pick.sender,
        title: pick.title,
        body: pick.body,
        choices: pick.choices,
        unread: true,
        resolved: false
      });
    }

    if (this.inbox.length > 100) this.inbox.pop();
  }

  exportRecordsCsv() {
    const typeLabels = {
      supply: '原物料採購單',
      equipment: '設備與展店單據',
      quote: 'B2B叫豆報價',
      franchise: '加盟提案議價',
      finance: '銀行與稅務憑證'
    };
    const header = ['單據編號', '日期', '類別', '交易對象', '單據摘要', '明細說明', '未稅金額', '5%稅額', '含稅總額', '狀態'];
    const rows = [
      header,
      ...this.records.map((r) => [
        r.id,
        r.date,
        typeLabels[r.type] || r.type,
        r.counterparty,
        r.title,
        r.detail,
        r.netAmount,
        r.vatAmount,
        r.grossAmount,
        r.status
      ])
    ];
    return '\uFEFF' + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  }

  // Export Monthly 3-Statement Financial Package as UTF-8 BOM CSV for Excel
  exportFinancialsCsv(archiveId = null) {
    const arc = archiveId ? this.monthlyArchives.find((a) => a.id === archiveId) : null;
    const p = arc ? arc.pnl : this.lastPnl;
    const bs = arc ? arc.balanceSheet : this.getBalanceSheet();
    const cf = arc ? arc.cashFlow : this.lastCashFlow;
    const lines = [
      [`${this.brandName} 財務報表彙總`, `報表期間: ${p ? p.label : this.dateLabel}`],
      [],
      ['=== 一、綜合損益表 (Income Statement) ===', '金額 (NT$)', '佔營收淨額 %'],
      ...(p
        ? [
            ['4110 直營門市店內與外帶收入 (未稅)', p.inStoreRevNet, ((p.inStoreRevNet / Math.max(1, p.totalRevenueNet)) * 100).toFixed(1) + '%'],
            ['4120 外送平台銷貨收入 (未稅)', p.deliveryRevNet, ((p.deliveryRevNet / Math.max(1, p.totalRevenueNet)) * 100).toFixed(1) + '%'],
            ['4150 加盟權利金與供豆收入', p.franchiseRoyaltyNet + p.franchiseSupplyNet + p.joinFeeNet, ''],
            ['4160 企業 B2B 供豆收入', p.b2bBeanNet, ''],
            ['4000 營業收入淨額合計', p.totalRevenueNet, '100.0%'],
            ['5110 營業成本 (食材與杯材)', -p.cogs, ((p.cogs / Math.max(1, p.totalRevenueNet)) * 100).toFixed(1) + '%'],
            ['5900 營業毛利 (Gross Profit)', p.grossProfit, ((p.grossProfit / Math.max(1, p.totalRevenueNet)) * 100).toFixed(1) + '%'],
            ['6110 外送平台服務費 (32%)', -p.deliveryCommission, ''],
            ['6120 租金支出與百貨抽成', -p.rentExpense, ''],
            ['6210 薪資支出 (本薪與計時)', -p.baseSalaries, ''],
            ['6220 勞健保與6%退休金提撥', -p.statutoryBenefits, ''],
            ['6230 水電瓦斯與門市耗材', -p.utilities, ''],
            ['6240 行銷廣告與督導費', -p.marketingAndHq, ''],
            ['6260 折舊費用 (生財器具)', -p.depreciationEquip, ''],
            ['6270 攤銷費用 (租賃裝潢)', -p.amortizationLease, ''],
            ['6900 營業利益 (EBIT)', p.operatingIncome, ((p.operatingIncome / Math.max(1, p.totalRevenueNet)) * 100).toFixed(1) + '%'],
            ['7510 銀行借款利息費用', -p.interestExpense, ''],
            ['7900 稅前淨利 (EBT)', p.preTaxIncome, ''],
            ['7950 所得稅費用 (估列20%)', -p.incomeTaxExpense, ''],
            ['8200 本期稅後淨利 (Net Income)', p.netIncome, ((p.netIncome / Math.max(1, p.totalRevenueNet)) * 100).toFixed(1) + '%']
          ]
        : [['尚未結算首月損益', 0, '']]),
      [],
      ['=== 二、資產負債表 (Balance Sheet) ===', `截至 ${bs.asOf}`, ''],
      ['1100 現金及銀行存款', bs.cash, ''],
      ['1170 應收帳款', bs.accountsReceivable, ''],
      ['1300 原物料存貨', bs.inventory, ''],
      ['1410 留抵營業稅額', bs.vatInputCarryforward, ''],
      ['1610 生財器具與設備淨額', bs.equipNet, ''],
      ['1640 租賃權益改良淨額', bs.leaseNet, ''],
      ['1920 存出保證金 (押金)', bs.deposits, ''],
      ['1000 資產總計', bs.totalAssets, ''],
      ['2170 應付帳款', bs.accountsPayable, ''],
      ['2190 應付營業稅', bs.vatPayable, ''],
      ['2230 應付所得稅', bs.taxPayable, ''],
      ['2320 一年內到期長期借款', bs.currentDebt, ''],
      ['2540 長期銀行借款', bs.longTermDebt, ''],
      ['2000 負債總計', bs.totalLiabilities, ''],
      ['3100 實收資本額', bs.paidInCapital, ''],
      ['3350 累積盈虧', bs.retainedEarnings, ''],
      ['3351 本期損益', bs.currentPeriodNetIncome, ''],
      ['3000 權益總計', bs.totalEquity, ''],
      [],
      ['=== 三、間接法現金流量表 (Cash Flow) ===', '金額 (NT$)', ''],
      ...(cf
        ? [
            ['營業活動淨現金流量 (CFO)', cf.cfo, ''],
            ['投資活動淨現金流量 (CFI)', cf.cfi, ''],
            ['籌資活動淨現金流量 (CFF)', cf.cff, ''],
            ['期初現金餘額', cf.openingCash, ''],
            ['期末現金餘額', cf.endingCash, '']
          ]
        : [['尚未結算首月現金流量', 0, '']])
    ];

    return '\uFEFF' + lines.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
  }

  serializeState() {
    return {
      runId: this.runId,
      lastSavedAt: this.lastSavedAt,
      brandName: this.brandName,
      startMode: this.startMode,
      year: this.year,
      monthNum: this.monthNum,
      elapsedMonths: this.elapsedMonths,
      priceIndex: this.priceIndex,
      lastMonthInflationPct: this.lastMonthInflationPct,
      cash: this.cash,
      hasRoasteryWorkshop: this.hasRoasteryWorkshop,
      roasteryEquipCost: this.roasteryEquipCost,
      roasteryAccumDep: this.roasteryAccumDep,
      youthLoanUsed: this.youthLoanUsed,
      beanSupplier: this.beanSupplier,
      milkSupplier: this.milkSupplier,
      pastrySupplier: this.pastrySupplier,
      prices: this.prices,
      monthlyMarketing: this.monthlyMarketing,
      stores: this.stores,
      selectedStoreId: this.selectedStoreId,
      franchisees: this.franchisees,
      b2bContracts: this.b2bContracts,
      loans: this.loans,
      accountsReceivable: this.accountsReceivable,
      inventory: this.inventory,
      vatInputCarryforward: this.vatInputCarryforward,
      accountsPayable: this.accountsPayable,
      vatPayable: this.vatPayable,
      taxPayable: this.taxPayable,
      paidInCapital: this.paidInCapital,
      retainedEarnings: this.retainedEarnings,
      currentPeriodNetIncome: this.currentPeriodNetIncome,
      periodStart: this.periodStart,
      midMonth: this.midMonth,
      ytdPnl: this.ytdPnl,
      lastPnl: this.lastPnl,
      prevPnl: this.prevPnl,
      lastCashFlow: this.lastCashFlow,
      history: this.history,
      monthlyArchives: this.monthlyArchives,
      records: this.records,
      recordSeq: this.recordSeq,
      listings: this.listings,
      listingCursor: this.listingCursor,
      inbox: this.inbox
    };
  }

  hydrateState(d) {
    if (!d || typeof d !== 'object' || typeof d.paidInCapital !== 'number' || !Array.isArray(d.stores)) {
      return false;
    }
    const copy = JSON.parse(JSON.stringify(d));
    Object.assign(this, copy);
    if (!this.runId) this.runId = 'run_' + Date.now().toString(36);
    if (typeof this.priceIndex !== 'number' || this.priceIndex <= 0) this.priceIndex = 1.0;
    if (typeof this.lastMonthInflationPct !== 'number') this.lastMonthInflationPct = 0;
    if (!Array.isArray(this.monthlyArchives)) this.monthlyArchives = [];
    if (!Array.isArray(this.records)) this.records = [];
    if (typeof this.recordSeq !== 'number') this.recordSeq = this.records.length + 1;
    if (!Array.isArray(this.franchisees)) this.franchisees = [];
    if (!Array.isArray(this.b2bContracts)) this.b2bContracts = [];
    if (!Array.isArray(this.loans)) this.loans = [];
    if (!Array.isArray(this.inbox)) this.inbox = [];
    this.needsSetup = false;
    this.insolvent = this.cash < -300000;
    return true;
  }

  getRunSummary() {
    const bs = this.getBalanceSheet();
    const modeMap = {
      independent: '獨立自創精品品牌',
      takeover: '承接頂讓咖啡店面',
      franchisee: '加盟既有連鎖品牌'
    };
    return {
      brandName: this.brandName,
      startMode: this.startMode,
      startModeLabel: modeMap[this.startMode] || this.startMode,
      dateLabel: this.dateLabel,
      elapsedMonths: this.elapsedMonths,
      closedMonths: this.monthlyArchives.length,
      storeCount: this.stores.length,
      franchiseeCount: this.franchisees.length,
      cash: Math.round(this.cash),
      totalEquity: Math.round(bs.totalEquity),
      totalAssets: Math.round(bs.totalAssets),
      totalDebt: Math.round(this.totalDebt),
      cumulativeNetIncome: Math.round(bs.retainedEarnings + bs.currentPeriodNetIncome),
      avgRating: this.avgGoogleRating
    };
  }

  save() {
    this.lastSavedAt = formatTimestamp();
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.serializeState()));
    } catch (_) {}
  }

  load() {
    if (typeof localStorage === 'undefined') return false;
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) {
        this.needsSetup = true;
        return false;
      }
      const d = JSON.parse(raw);
      if (!this.hydrateState(d)) {
        this.needsSetup = true;
        return false;
      }
      return true;
    } catch (_) {
      this.needsSetup = true;
      return false;
    }
  }

  listSaveSlots() {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = localStorage.getItem(SLOTS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  writeSaveSlots(slots) {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(SLOTS_KEY, JSON.stringify(slots.slice(0, 20)));
    } catch (_) {}
  }

  saveToSlot(label = '', overwriteSlotId = null) {
    if (this.needsSetup) return { ok: false, msg: '請先完成開業登記後再建立存檔。' };
    const slots = this.listSaveSlots();
    const nowStr = formatTimestamp();
    this.lastSavedAt = nowStr;
    const cleanLabel = (label || '').trim() || `${this.brandName} · ${this.dateLabel}（${this.stores.length} 店）`;
    const summary = this.getRunSummary();
    const stateSnapshot = JSON.parse(JSON.stringify(this.serializeState()));

    if (overwriteSlotId) {
      const idx = slots.findIndex((s) => s.id === overwriteSlotId);
      if (idx >= 0) {
        slots[idx] = {
          ...slots[idx],
          label: label && label.trim() ? cleanLabel : slots[idx].label,
          savedAt: nowStr,
          summary,
          state: stateSnapshot
        };
        const updated = slots.splice(idx, 1)[0];
        slots.unshift(updated);
        this.writeSaveSlots(slots);
        this.save();
        return { ok: true, msg: `已更新存檔「${updated.label}」。`, slot: updated };
      }
    }

    const slot = {
      id: 'slot_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      label: cleanLabel,
      savedAt: nowStr,
      summary,
      state: stateSnapshot
    };
    slots.unshift(slot);
    this.writeSaveSlots(slots);
    this.save();
    return { ok: true, msg: `已建立手動存檔「${slot.label}」。`, slot };
  }

  loadFromSlot(slotId) {
    const slots = this.listSaveSlots();
    const slot = slots.find((s) => s.id === slotId);
    if (!slot || !slot.state) return { ok: false, msg: '找不到指定的存檔紀錄。' };
    if (!this.hydrateState(slot.state)) {
      return { ok: false, msg: '存檔格式損毀或版本不相容，無法讀取。' };
    }
    this.save();
    return { ok: true, msg: `已成功讀取存檔「${slot.label}」（${this.dateLabel}）。` };
  }

  deleteSaveSlot(slotId) {
    const slots = this.listSaveSlots();
    const target = slots.find((s) => s.id === slotId);
    const next = slots.filter((s) => s.id !== slotId);
    this.writeSaveSlots(next);
    return { ok: true, msg: target ? `已刪除存檔「${target.label}」。` : '已刪除存檔。' };
  }

  exportSaveJson(slotId = null) {
    let payloadState = null;
    let label = `${this.brandName} · ${this.dateLabel}`;
    if (slotId) {
      const slot = this.listSaveSlots().find((s) => s.id === slotId);
      if (!slot) return null;
      payloadState = slot.state;
      label = slot.label;
    } else {
      payloadState = this.serializeState();
    }
    return JSON.stringify(
      {
        app: 'roast_order_desk',
        version: 3,
        label,
        exportedAt: formatTimestamp(),
        state: payloadState
      },
      null,
      2
    );
  }

  importSaveJson(jsonText) {
    try {
      const parsed = JSON.parse(jsonText);
      const stateObj = parsed && parsed.state && typeof parsed.state === 'object' ? parsed.state : parsed;
      if (!this.hydrateState(stateObj)) {
        return { ok: false, msg: '匯入失敗：檔案不是有效的咖啡品牌營運系統存檔 (.json)。' };
      }
      this.save();
      return { ok: true, msg: `已匯入存檔「${this.brandName}（${this.dateLabel}）」並載入目前工作台。` };
    } catch (_) {
      return { ok: false, msg: '匯入失敗：JSON 檔案格式解析錯誤。' };
    }
  }

  listCareerRecords() {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = localStorage.getItem(CAREER_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  writeCareerRecords(list) {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(CAREER_KEY, JSON.stringify(list.slice(0, 50)));
    } catch (_) {}
  }

  archiveCurrentRun(statusLabel = '階段性封存紀錄') {
    if (this.needsSetup) return { ok: false, msg: '尚未開業，無法建立經營紀錄。' };
    const list = this.listCareerRecords();
    const summary = this.getRunSummary();
    const rec = {
      id: 'career_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      runId: this.runId,
      recordedAt: formatTimestamp(),
      status: statusLabel,
      ...summary
    };
    list.unshift(rec);
    this.writeCareerRecords(list);
    return { ok: true, msg: `已將「${summary.brandName}（${summary.dateLabel}）」封存至歷屆經營紀錄。`, record: rec };
  }

  deleteCareerRecord(recordId) {
    const list = this.listCareerRecords().filter((r) => r.id !== recordId);
    this.writeCareerRecords(list);
    return { ok: true, msg: '已移除該筆歷屆經營紀錄。' };
  }

  resetAll(archiveFirst = true) {
    if (archiveFirst && !this.needsSetup && !this.insolvent && (this.monthlyArchives.length > 0 || this.records.length > 2)) {
      this.archiveCurrentRun('主動結案另起爐灶');
    }
    if (typeof localStorage !== 'undefined') localStorage.removeItem(SAVE_KEY);
    this.init('independent', '拾光珈琲事務所');
    this.needsSetup = true;
  }
}
