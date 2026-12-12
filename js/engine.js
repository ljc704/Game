// Realistic Taiwanese Coffee Shop & Multi-Store Operations Engine (Monthly NT$ Accounting)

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
    cupCost: 4.5, // Cup, lid, sleeve, napkin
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
    milkCost: 48, // Base wholesale pastry cost including ~8% daily unsold waste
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
    desc: '配方豆與單品／低因豆獨立分機研磨，減少尖峰清豆換粉時間，出杯速度 +14%。'
  },
  {
    id: 'lamarzocco',
    name: '換購 La Marzocco Linea PB 三孔恆溫義式機',
    price: 340000, // Net after trading in standard 2-group machine
    capBonus: 0.34,
    ratingBonus: 0.05,
    desc: '舊雙孔機折抵 NT$8 萬後淨支 NT$34 萬；鍋爐溫控極穩，早午尖峰出杯產能 +34%。'
  },
  {
    id: 'automilk',
    name: '加裝商用自動精準奶泡機（Ubermilk）',
    price: 240000,
    capBonus: 0.28,
    ratingBonus: 0.02,
    desc: '一鍵產出綿密微奶泡並精準控量，大幅減輕兼職夥伴負荷並減少鮮乳浪費。'
  },
  {
    id: 'oven',
    name: '添購 Unox 商用旋風烤箱與發酵箱',
    price: 145000,
    capBonus: 0.04,
    ratingBonus: 0.04,
    enablesBaking: true,
    desc: '門市可每日現烤法式可頌與司康，降低甜點外叫成本並以現烤香氣拉升過路入店率。'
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
    renovationCost: 480000, // Lower because AC/plumbing/grease trap exist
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
    minCredit: 0,
    desc: '政策利率補貼年息 2.2%，分 36 期本息均攤。每間企業限申請一次，開分店或購置設備首選。'
  },
  {
    id: 'sme_credit',
    name: '往來銀行中小企業信保週轉貸',
    amount: 1200000,
    annualRate: 0.048,
    termMonths: 24,
    minCredit: 1,
    desc: '年息 4.8%，分 24 期攤還。需由銀行檢核近期營業額與負債比，適合展店裝潢資金補位。'
  },
  {
    id: 'equip_lease',
    name: '商用設備分期融資專案',
    amount: 600000,
    annualRate: 0.058,
    termMonths: 18,
    minCredit: 0,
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

const SAVE_KEY = 'roast_order_desk_v2';

export function calcMonthlyPayment(principal, annualRate, termMonths) {
  const r = annualRate / 12;
  if (r === 0) return Math.round(principal / termMonths);
  return Math.round((principal * r * Math.pow(1 + r, termMonths)) / (Math.pow(1 + r, termMonths) - 1));
}

export class CafeBusinessEngine {
  constructor() {
    this.init('independent', '拾光珈琲事務所');
  }

  init(startMode = 'independent', brandName = '拾光珈琲事務所') {
    this.brandName = brandName.trim() || '拾光珈琲事務所';
    this.startMode = startMode; // 'independent' | 'takeover' | 'franchisee'
    this.needsSetup = false;

    this.year = 2026;
    this.monthNum = 1; // 1..12
    this.elapsedMonths = 1;

    this.cash = startMode === 'independent' ? 920000 : startMode === 'takeover' ? 780000 : 720000;
    this.hasRoasteryWorkshop = false;
    this.youthLoanUsed = false;
    this.insolvent = false;

    // Suppliers & Pricing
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

    // Initial Store #1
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
            investedCapex: 820000,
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
            investedCapex: 1050000,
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

    // Active Franchisees (signed from incoming proposals)
    this.franchisees = [];
    // Active B2B Corporate Bean Contracts
    this.b2bContracts = [];
    // Bank Loans
    this.loans = [];

    // Real Estate Market Listings (4 active listings refreshed dynamically)
    this.listings = REAL_ESTATE_POOL.slice(0, 4).map((item) => ({ ...item, monthsOnMarket: 1 }));
    this.listingCursor = 4;

    // Boss Inbox (Proposals, HR, Suppliers, Maintenance)
    this.inbox = [
      {
        uid: 'msg_welcome',
        category: '營運備忘',
        type: 'notice',
        date: '2026年 1月',
        sender: '會計師事務所・林會計師',
        title: `${this.brandName} 開業初始財務與稅務提醒`,
        body:
          startMode === 'franchisee'
            ? '老闆恭喜開業！目前為加盟合約體系，提醒您每月須預留營收 5% 給原總部，且原物料進貨由總部供貨成本較高。建議密切追蹤各品項食材成本率與外送抽成。'
            : '老闆恭喜開業！帳上初始週轉金已入公司戶。建議先檢視各品項定價與食材成本率（理想控制在 28%–33%），並留意早午尖峰排班負荷。未來口碑累積後，陸續會有商業合作或加盟提案寄到收件匣。',
        unread: true,
        resolved: false
      }
    ];

    this.pendingJoinFees = 0;
    this.pendingOneOffExpense = 0;

    // Historical P&L (last 6 months)
    this.history = [];
    this.lastPnl = null;
  }

  get dateLabel() {
    return `${this.year}年 ${this.monthNum}月`;
  }

  get avgGoogleRating() {
    if (!this.stores.length) return 4.0;
    const sum = this.stores.reduce((s, st) => s + st.googleRating, 0);
    return +(sum / this.stores.length).toFixed(2);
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

  // Dynamic bank credit limit based on revenue & debt
  get creditLimit() {
    const baseRev = this.lastPnl ? this.lastPnl.totalRevenue : 380000;
    return Math.round(Math.max(2500000, baseRev * 6.5));
  }

  // Unit COGS per item (with realistic bean/milk/pastry supplier & franchisee markup)
  getItemUnitCost(itemId, store = null) {
    const it = MENU_ITEMS[itemId];
    const beanSpec = BEAN_SUPPLIERS.find((b) => b.id === this.beanSupplier) || BEAN_SUPPLIERS[1];
    const milkSpec = MILK_SUPPLIERS.find((m) => m.id === this.milkSupplier) || MILK_SUPPLIERS[0];
    const pastrySpec = PASTRY_SUPPLIERS.find((p) => p.id === this.pastrySupplier) || PASTRY_SUPPLIERS[0];

    let cost = 0;
    if (itemId === 'pastry') {
      if (pastrySpec.id === 'consign') {
        cost = Math.round(this.prices.pastry * pastrySpec.consignRate);
      } else if (pastrySpec.id === 'inhouse_bake' && (!store || store.equipment.includes('oven'))) {
        cost = Math.round(it.milkCost * pastrySpec.costMult + it.cupCost);
      } else {
        cost = Math.round(it.milkCost + it.cupCost);
      }
    } else {
      const bCost = it.beanCost * beanSpec.costMult;
      const mCost = it.milkCost * milkSpec.costMult;
      cost = bCost + mCost + it.cupCost;
    }

    if (this.startMode === 'franchisee') {
      cost *= 1.15; // Parent HQ mandatory supply markup
    }
    return Math.round(cost);
  }

  getStorePayroll(st) {
    // Taiwan realistic payroll incl. ~18% employer labor/health/pension burden
    // Manager: NT$48k -> NT$56,600; Full-time barista: NT$38k -> NT$44,800; Part-time: NT$20,500
    return st.managerCount * 56600 + st.fullTimeCount * 44800 + st.partTimeCount * 20500;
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

  // Actions
  setPrice(itemId, value) {
    const it = MENU_ITEMS[itemId];
    if (!it) return;
    this.prices[itemId] = Math.max(it.minPrice, Math.min(it.maxPrice, Math.round(value)));
    this.save();
  }

  setBeanSupplier(id) {
    const spec = BEAN_SUPPLIERS.find((x) => x.id === id);
    if (!spec) return false;
    if (spec.requiresRoastery && !this.hasRoasteryWorkshop) return false;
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
    const cost = 680000;
    if (this.hasRoasteryWorkshop || this.cash < cost) return false;
    this.cash -= cost;
    this.hasRoasteryWorkshop = true;
    this.beanSupplier = 'inhouse';
    this.save();
    return true;
  }

  adjustStoreStaff(storeId, role, delta) {
    const st = this.stores.find((s) => s.id === storeId);
    if (!st) return false;
    if (role === 'manager') {
      const next = st.managerCount + delta;
      if (next < 0 || next > 2) return false;
      if (next + st.fullTimeCount < 1) return false;
      st.managerCount = next;
    } else if (role === 'fullTime') {
      const next = st.fullTimeCount + delta;
      if (next < 0 || next > 6) return false;
      if (st.managerCount + next < 1) return false;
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

    this.cash -= eq.price;
    st.equipment.push(equipId);
    st.investedCapex += eq.price;
    this.save();
    return true;
  }

  signRealEstateListing(listingId) {
    const idx = this.listings.findIndex((l) => l.id === listingId);
    if (idx === -1) return false;
    const L = this.listings[idx];
    const deposit = L.rent * L.depositMonths;
    const parentBrandFee = this.startMode === 'franchisee' ? 280000 : 0;
    const upfront = deposit + L.transferFee + L.renovationCost + parentBrandFee;
    if (this.cash < upfront) return false;

    this.cash -= upfront;
    const newStore = {
      id: 'st_' + Math.random().toString(36).slice(2, 7),
      name: `${L.district.replace('台北市', '').replace('新北市', '').replace('新竹縣', '')}・${L.address.slice(0, 6)}店`,
      district: L.district,
      address: L.address,
      areaPing: L.areaPing,
      seats: L.seats,
      rent: L.rent,
      depositPaid: deposit,
      investedCapex: L.renovationCost + L.transferFee,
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
    this.save();
    return newStore;
  }

  closeStore(storeId) {
    if (this.stores.length <= 1) return false;
    const idx = this.stores.findIndex((s) => s.id === storeId);
    if (idx === -1) return false;
    const st = this.stores[idx];
    // Salvage value of equipment & transfer ~30% of capex, deposit forfeited on early exit
    const salvage = Math.round(st.investedCapex * 0.3);
    this.cash += salvage;
    this.stores.splice(idx, 1);
    if (this.selectedStoreId === storeId) {
      this.selectedStoreId = this.stores[0].id;
    }
    this.save();
    return salvage;
  }

  rebrandIndependent() {
    if (this.startMode !== 'franchisee' || this.cash < 900000) return false;
    this.cash -= 900000;
    this.startMode = 'independent';
    this.stores.forEach((st) => {
      st.repeatRate = Math.max(0.22, +(st.repeatRate * 0.88).toFixed(2));
    });
    this.save();
    return true;
  }

  // Bank Loans
  applyLoan(loanId) {
    const prod = BANK_LOANS.find((l) => l.id === loanId);
    if (!prod) return false;
    if (prod.oneTime && this.youthLoanUsed) return false;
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
    this.save();
    return true;
  }

  repayLoan(uid) {
    const idx = this.loans.findIndex((l) => l.uid === uid);
    if (idx === -1) return false;
    const ln = this.loans[idx];
    if (this.cash < ln.remainingPrincipal) return false;
    this.cash -= ln.remainingPrincipal;
    this.loans.splice(idx, 1);
    this.save();
    return true;
  }

  // Inbox Proposal Decisions (Franchise, B2B, HR, Maintenance)
  markRead(uid) {
    const msg = this.inbox.find((m) => m.uid === uid);
    if (msg) msg.unread = false;
  }

  respondFranchiseProposal(uid, action) {
    // action: 'accept' | 'counter' | 'reject'
    const msg = this.inbox.find((m) => m.uid === uid);
    if (!msg || msg.resolved || msg.type !== 'franchise_proposal') return null;

    msg.unread = false;
    const p = msg.payload;

    if (action === 'reject') {
      msg.resolved = true;
      msg.outcome = '已婉拒此份加盟提案。';
      this.save();
      return msg.outcome;
    }

    let finalJoinFee = p.proposedJoinFee;
    let finalRoyalty = p.proposedRoyalty;

    if (action === 'counter') {
      // Boss counters: +NT$120,000 join fee & +1% royalty
      finalJoinFee += 120000;
      finalRoyalty = +(p.proposedRoyalty + 0.01).toFixed(3);
      // Acceptance depends on brand Google rating & store count
      const acceptProb = Math.min(0.88, 0.35 + (this.avgGoogleRating - 4.0) * 0.45 + this.stores.length * 0.08);
      if (Math.random() > acceptProb) {
        msg.resolved = true;
        msg.outcome = `對方評估總部反提案（加盟金 NT$${finalJoinFee.toLocaleString()} / 權利金 ${(finalRoyalty * 100).toFixed(1)}%）超出其預算，最終破局未簽約。`;
        this.save();
        return msg.outcome;
      }
    }

    // Signed Franchise Contract!
    this.cash += finalJoinFee;
    this.pendingJoinFees += finalJoinFee;
    this.franchisees.push({
      id: 'fr_' + Math.random().toString(36).slice(2, 7),
      owner: p.sender,
      city: p.city,
      estMonthlyRev: p.estMonthlyRev,
      royaltyRate: finalRoyalty,
      reliability: p.operatorReliability,
      supervision: 'standard', // 'standard' ($14k/mo) | 'minimal' ($5k/mo)
      lastRoyalty: 0,
      lastBeanProfit: 0,
      lastAuditNote: '剛簽約籌備完成，營運初期穩定'
    });

    msg.resolved = true;
    msg.outcome =
      action === 'counter'
        ? `談判成功！對方接受反提案條件（加盟金 NT$${finalJoinFee.toLocaleString()}、月權利金 ${(finalRoyalty * 100).toFixed(1)}%），加盟金已匯入公司戶！`
        : `已核准簽約！加盟金 NT$${finalJoinFee.toLocaleString()} 已入帳，未來每月收取 ${(finalRoyalty * 100).toFixed(1)}% 權利金與熟豆供貨毛利。`;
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
    this.franchisees = this.franchisees.filter((x) => x.id !== frId);
    this.save();
  }

  respondB2bProposal(uid, accept) {
    const msg = this.inbox.find((m) => m.uid === uid);
    if (!msg || msg.resolved || msg.type !== 'b2b_proposal') return;
    msg.unread = false;
    msg.resolved = true;
    if (accept) {
      this.b2bContracts.push({
        id: 'b2b_' + Math.random().toString(36).slice(2, 7),
        client: msg.sender,
        pounds: msg.payload.poundsPerMonth,
        pricePerPound: msg.payload.pricePerPound,
        monthsLeft: msg.payload.durationMonths
      });
      msg.outcome = `已簽署企業叫豆合約（每月 ${msg.payload.poundsPerMonth} 磅，合約期 ${msg.payload.durationMonths} 個月）。`;
    } else {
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
      if (ch.cashDelta) {
        this.cash += ch.cashDelta;
        if (ch.cashDelta < 0) this.pendingOneOffExpense += Math.abs(ch.cashDelta);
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

  // Monthly Accounting & Simulation Close
  closeMonth() {
    if (this.insolvent || this.needsSetup) return;

    const beanSpec = BEAN_SUPPLIERS.find((b) => b.id === this.beanSupplier) || BEAN_SUPPLIERS[1];
    const milkSpec = MILK_SUPPLIERS.find((m) => m.id === this.milkSupplier) || MILK_SUPPLIERS[0];
    const pastrySpec = PASTRY_SUPPLIERS.find((p) => p.id === this.pastrySupplier) || PASTRY_SUPPLIERS[0];

    // Taiwan subtle seasonal factor (summer iced coffee + winter hot latte steady)
    const seasonal = [0.96, 0.92, 1.0, 1.02, 1.04, 1.08, 1.1, 1.09, 1.02, 1.03, 1.04, 1.08][this.monthNum - 1] || 1.0;

    let directInStoreRev = 0;
    let directDeliveryRev = 0;
    let deliveryCommissionTotal = 0;
    let totalCogs = 0;
    let totalRent = 0;
    let totalPayroll = 0;
    let totalUtilities = 0;
    let parentRoyaltyTotal = 0;

    // 1. Direct Stores Monthly Operations
    this.stores.forEach((st) => {
      const seatPol = SEAT_POLICIES.find((p) => p.id === st.seatPolicy) || SEAT_POLICIES[0];
      const delPol = DELIVERY_POLICIES.find((p) => p.id === st.deliveryPolicy) || DELIVERY_POLICIES[0];

      const ratingFactor = 0.65 + (st.googleRating - 3.0) * 0.24; // 4.2★ -> 0.94, 4.7★ -> 1.06
      const repeatFactor = 0.85 + st.repeatRate * 0.5;
      const mktFactor = 1 + Math.min(0.18, (this.monthlyMarketing / 90000) * 0.14);
      const seatEffect = 1 + (seatPol.turnoverMult - 1) * st.dineInWeight;
      const ovenSmellBonus = st.equipment.includes('oven') && this.pastrySupplier === 'inhouse_bake' ? 1.06 : 1.0;

      // Calculate wanted in-store + delivery orders per menu item
      let wantedTotal = 0;
      const itemWants = {};
      Object.values(MENU_ITEMS).forEach((it) => {
        const effPrice = this.prices[it.id] * (seatPol.priceFactor || 1.0);
        const ratio = effPrice / (it.marketRef * st.priceTolerance);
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

      let sInStoreRev = 0;
      let sDeliveryRev = 0;
      let sDelComm = 0;
      let sCogs = 0;
      let sServed = 0;

      Object.values(MENU_ITEMS).forEach((it) => {
        const soldIn = Math.round(itemWants[it.id].inStoreQty * serveRatio);
        const soldDel = Math.round(itemWants[it.id].deliveryQty * serveRatio);
        const inPrice = Math.round(this.prices[it.id] * (seatPol.priceFactor || 1.0));
        const delPrice = Math.round(this.prices[it.id] * delPol.markup);
        const uCost = this.getItemUnitCost(it.id, st);

        sInStoreRev += soldIn * inPrice;
        const dGross = soldDel * delPrice;
        sDeliveryRev += dGross;
        sDelComm += Math.round(dGross * delPol.commission);
        sCogs += (soldIn + soldDel) * uCost;
        sServed += soldIn + soldDel;
      });

      const storeGrossRev = sInStoreRev + sDeliveryRev;
      const mallFee = st.mallCut > 0 ? Math.round(storeGrossRev * st.mallCut) : 0;
      const sRent = st.rent + mallFee;
      const sPayroll = this.getStorePayroll(st);
      const sUtil = Math.round(8500 + st.areaPing * 340 + sServed * 2.2);
      const sParentRoy = this.startMode === 'franchisee' ? Math.round(storeGrossRev * 0.05) : 0;
      const sProfit = storeGrossRev - sDelComm - sCogs - sRent - sPayroll - sUtil - sParentRoy;

      const utilPct = Math.round((wantedTotal / Math.max(1, capacity)) * 100);

      st.lastMonth = {
        served: sServed,
        lostOrders,
        utilizationPct: utilPct,
        inStoreRev: sInStoreRev,
        deliveryRev: sDeliveryRev,
        deliveryCommission: sDelComm,
        cogs: sCogs,
        rent: sRent,
        payroll: sPayroll,
        utilities: sUtil,
        parentRoyalty: sParentRoy,
        profit: sProfit
      };

      // Update Google Rating & Repeat Rate organically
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

      directInStoreRev += sInStoreRev;
      directDeliveryRev += sDeliveryRev;
      deliveryCommissionTotal += sDelComm;
      totalCogs += sCogs;
      totalRent += sRent;
      totalPayroll += sPayroll;
      totalUtilities += sUtil;
      parentRoyaltyTotal += sParentRoy;
    });

    // 2. Franchisees Monthly Royalties & Bean Supply Margin
    let franchiseIncome = 0;
    let hqSupervisionCost = 0;
    this.franchisees.forEach((f) => {
      const supMult = f.supervision === 'standard' ? 1.06 : 0.93;
      const rev = Math.round(f.estMonthlyRev * seasonal * f.reliability * supMult * (0.85 + (this.avgGoogleRating - 4.0) * 0.25));
      const roy = Math.round(rev * f.royaltyRate);
      const beanSupplyMargin = Math.round(rev * (this.hasRoasteryWorkshop ? 0.13 : 0.075));
      f.lastRoyalty = roy;
      f.lastBeanProfit = beanSupplyMargin;
      f.lastAuditNote =
        f.supervision === 'standard'
          ? '總部督導巡店正常，出杯與配方標準一致'
          : f.reliability < 0.95
            ? '⚠ 神秘客回報該店鮮乳配方疑有縮水，建議調高督導頻率'
            : '營運大致穩定，尚未發現重大客訴';

      franchiseIncome += roy + beanSupplyMargin;
      hqSupervisionCost += f.supervision === 'standard' ? 14000 : 5000;
    });

    // 3. B2B Corporate Bean Contracts
    let b2bNetProfit = 0;
    for (let i = this.b2bContracts.length - 1; i >= 0; i--) {
      const c = this.b2bContracts[i];
      const costPerLb = this.hasRoasteryWorkshop ? 210 : 345;
      b2bNetProfit += Math.round(c.pounds * Math.max(40, c.pricePerPound - costPerLb));
      c.monthsLeft -= 1;
      if (c.monthsLeft <= 0) this.b2bContracts.splice(i, 1);
    }

    // 4. Bank Loans Interest & Principal Amortization
    let interestExpense = 0;
    let principalPaid = 0;
    for (let i = this.loans.length - 1; i >= 0; i--) {
      const ln = this.loans[i];
      const intr = Math.round(ln.remainingPrincipal * (ln.annualRate / 12));
      const prin = Math.min(ln.remainingPrincipal, Math.max(0, ln.monthlyPayment - intr));
      interestExpense += intr;
      principalPaid += prin;
      ln.remainingPrincipal -= prin;
      ln.remainingMonths -= 1;
      if (ln.remainingPrincipal <= 100 || ln.remainingMonths <= 0) {
        this.loans.splice(i, 1);
      }
    }

    const joinFees = this.pendingJoinFees;
    this.pendingJoinFees = 0;
    const oneOff = this.pendingOneOffExpense;
    this.pendingOneOffExpense = 0;

    const totalRevenue = directInStoreRev + directDeliveryRev + franchiseIncome + b2bNetProfit + joinFees;
    const grossProfit = totalRevenue - deliveryCommissionTotal - totalCogs;
    const opex =
      totalRent +
      totalPayroll +
      totalUtilities +
      this.monthlyMarketing +
      hqSupervisionCost +
      parentRoyaltyTotal +
      oneOff;
    const netProfit = grossProfit - opex - interestExpense;
    const netCashFlow = netProfit - principalPaid;

    // Join fees & one-off mail cash deltas were already reflected in this.cash immediately upon decision
    this.cash += netCashFlow - joinFees + oneOff;

    this.lastPnl = {
      label: this.dateLabel,
      directInStoreRev,
      directDeliveryRev,
      deliveryCommissionTotal,
      franchiseIncome,
      joinFees,
      b2bNetProfit,
      totalRevenue,
      cogs: totalCogs,
      grossProfit,
      rent: totalRent,
      payroll: totalPayroll,
      utilities: totalUtilities,
      marketingAndHq: this.monthlyMarketing + hqSupervisionCost,
      parentRoyaltyTotal,
      oneOff,
      interestExpense,
      netProfit,
      principalPaid,
      netCashFlow
    };

    this.history.push({
      label: `${this.monthNum}月`,
      revenue: totalRevenue,
      netProfit
    });
    if (this.history.length > 6) this.history.shift();

    // Advance calendar date
    this.monthNum += 1;
    if (this.monthNum > 12) {
      this.monthNum = 1;
      this.year += 1;
    }
    this.elapsedMonths += 1;

    // Rotate 1 old real-estate listing occasionally so market feels alive
    this.listings.forEach((l) => (l.monthsOnMarket += 1));
    const staleIdx = this.listings.findIndex((l) => l.monthsOnMarket >= 4);
    if (staleIdx >= 0) {
      this.listings.splice(staleIdx, 1);
      this.refillOneListing();
    }

    // Generate Realistic Incoming Proposals & Operational Emails
    this.generateMonthlyInboxMail();

    if (this.cash < -300000) {
      this.insolvent = true;
    }

    this.save();
  }

  generateMonthlyInboxMail() {
    const unresolvedFranchiseCount = this.inbox.filter((m) => m.type === 'franchise_proposal' && !m.resolved).length;

    // 1. Incoming Franchise Proposal (organic! when brand is independent and builds reputation)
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

    // 2. Incoming B2B Corporate Bean Contract Proposal (every ~3 months)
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

    // 3. Realistic Day-to-Day Cafe Owner Operational Emails (every ~2 months)
    if (this.elapsedMonths % 2 === 0) {
      const opsPool = [
        {
          category: '設備維修',
          sender: '詮格咖啡設備維修部・陳技師',
          title: '創始店義式機蒸氣鍋爐墊片滲水報修',
          body: '今天早上門市回報義式機右側蒸氣棒壓力不穩且底部微漏水。我們初估更換原廠矽膠墊片、壓力閥與管路除鈣保養共需 NT$24,000，明天一早可到店處理完畢。',
          choices: [
            {
              label: '核准原廠零件維修與全機除鈣保養（支出 NT$24,000）',
              cashDelta: -24000,
              ratingDelta: 0.02,
              resultText: '已安排技師完成原廠維修與除鈣保養，萃取壓力恢復穩定。'
            },
            {
              label: '先做臨時止漏處理撐過本月（支出 NT$6,500，奶泡品質略受影響）',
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
          body: '老闆您好，這幾個月店內早午尖峰單量成長不少，我也協助帶了兩位新進兼職夥伴熟悉拉花與帳務。希望能申請一次性激勵獎金與進修杯測補助 NT$18,000，讓我有更多動力繼續帶新人。',
          choices: [
            {
              label: '核准杯測進修補助與獎金（支出 NT$18,000，穩定團隊與品質）',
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

    if (this.inbox.length > 24) this.inbox.pop();
  }

  save() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(
        SAVE_KEY,
        JSON.stringify({
          brandName: this.brandName,
          startMode: this.startMode,
          year: this.year,
          monthNum: this.monthNum,
          elapsedMonths: this.elapsedMonths,
          cash: this.cash,
          hasRoasteryWorkshop: this.hasRoasteryWorkshop,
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
          listings: this.listings,
          listingCursor: this.listingCursor,
          inbox: this.inbox,
          history: this.history,
          lastPnl: this.lastPnl
        })
      );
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
      if (!d || typeof d.cash !== 'number') {
        this.needsSetup = true;
        return false;
      }
      Object.assign(this, d);
      this.needsSetup = false;
      this.insolvent = false;
      return true;
    } catch (_) {
      this.needsSetup = true;
      return false;
    }
  }

  resetAll() {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(SAVE_KEY);
    this.init('independent', '拾光珈琲事務所');
    this.needsSetup = true;
  }
}
