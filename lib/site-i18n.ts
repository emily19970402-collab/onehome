import type { Locale } from "./i18n";

/** 搜索、房源页、中介注册的三语文字（t027 / t029 / t030） */
export type SiteDict = {
  nav: { search: string; agentRegister: string };
  search: {
    title: string;
    purpose: string;
    sale: string;
    rent: string;
    any: string;
    state: string;
    city: string;
    cityPlaceholder: string;
    type: string;
    minPrice: string;
    maxPrice: string;
    bedrooms: string;
    sort: string;
    newest: string;
    priceAsc: string;
    priceDesc: string;
    submit: string;
    results: (n: number) => string;
    empty: string;
    notConfigured: string;
    promoted: string;
    verified: string;
    perMonth: string;
    prev: string;
    next: string;
  };
  listing: {
    back: string;
    details: string;
    bedrooms: string;
    bathrooms: string;
    builtUp: string;
    land: string;
    tenure: string;
    furnishing: string;
    type: string;
    market: string;
    description: string;
    map: string;
    agent: string;
    regNo: string;
    agencyENo: string;
    whatsapp: string;
    waMessage: (title: string, url: string) => string;
    report: string;
    testNote: string;
  };
  types: Record<string, string>;
  states: Record<string, string>;
  tenure: Record<string, string>;
  furnishing: Record<string, string>;
  markets: Record<string, string>;
  register: {
    title: string;
    intro: string;
    email: string;
    password: string;
    passwordHint: string;
    name: string;
    regType: string;
    regNo: string;
    agency: string;
    agencyENo: string;
    whatsapp: string;
    area: string;
    pdpa: string;
    submit: string;
    submitting: string;
    doneTitle: string;
    doneText: string;
    errors: Record<string, string>;
  };
};

const states = {
  zh: { kl: "吉隆坡", selangor: "雪兰莪", johor: "柔佛", penang: "槟城", putrajaya: "布城", negeri_sembilan: "森美兰", melaka: "马六甲", perak: "霹雳", kedah: "吉打", pahang: "彭亨", kelantan: "吉兰丹", terengganu: "登嘉楼", perlis: "玻璃市", sabah: "沙巴", sarawak: "砂拉越", labuan: "纳闽" },
  en: { kl: "Kuala Lumpur", selangor: "Selangor", johor: "Johor", penang: "Penang", putrajaya: "Putrajaya", negeri_sembilan: "Negeri Sembilan", melaka: "Melaka", perak: "Perak", kedah: "Kedah", pahang: "Pahang", kelantan: "Kelantan", terengganu: "Terengganu", perlis: "Perlis", sabah: "Sabah", sarawak: "Sarawak", labuan: "Labuan" },
  ms: { kl: "Kuala Lumpur", selangor: "Selangor", johor: "Johor", penang: "Pulau Pinang", putrajaya: "Putrajaya", negeri_sembilan: "Negeri Sembilan", melaka: "Melaka", perak: "Perak", kedah: "Kedah", pahang: "Pahang", kelantan: "Kelantan", terengganu: "Terengganu", perlis: "Perlis", sabah: "Sabah", sarawak: "Sarawak", labuan: "Labuan" },
};

const zh: SiteDict = {
  nav: { search: "找房", agentRegister: "中介注册" },
  search: {
    title: "找房子", purpose: "租 / 买", sale: "买", rent: "租", any: "不限", state: "州属", city: "地区 / 项目",
    cityPlaceholder: "例如 Cheras、Mont Kiara", type: "房型", minPrice: "最低价 (RM)", maxPrice: "最高价 (RM)",
    bedrooms: "房间", sort: "排序", newest: "最新", priceAsc: "价格低到高", priceDesc: "价格高到低", submit: "搜索",
    results: (n) => `找到 ${n} 个房源`, empty: "没有符合条件的房源，试试放宽条件。",
    notConfigured: "系统还在设置中，房源暂时无法显示。", promoted: "推广", verified: "核实中介", perMonth: "/月",
    prev: "上一页", next: "下一页",
  },
  listing: {
    back: "返回搜索", details: "房源资料", bedrooms: "房间", bathrooms: "浴室", builtUp: "建筑面积", land: "土地面积",
    tenure: "地契", furnishing: "家私", type: "房型", market: "类别", description: "描述", map: "在 Google 地图查看",
    agent: "负责中介", regNo: "注册号", agencyENo: "公司 E 号", whatsapp: "WhatsApp 询问",
    waMessage: (title, url) => `你好，我在 One Home 看到这个房源，想了解更多：${title} ${url}`,
    report: "举报这个房源", testNote: "这是测试房源，仅供开发测试。",
  },
  types: { condo: "公寓 (Condo)", apartment: "组屋式公寓", flat: "组屋", terrace: "排屋", townhouse: "联排屋", semi_d: "半独立洋房", bungalow: "独立洋房", shop: "店屋", land: "土地", other: "其他" },
  states: states.zh,
  tenure: { freehold: "永久地契", leasehold: "租赁地契" },
  furnishing: { unfurnished: "无家私", partial: "半家私", full: "全家私" },
  markets: { subsale: "二手", new_launch: "新盘" },
  register: {
    title: "中介注册", intro: "只限 LPPEH 注册的 REN / REA / PEA。注册后我们会在 LPPEH 网站核对你的资料，核实通过才可以刊登房源。",
    email: "电邮", password: "密码", passwordHint: "至少 8 个字符", name: "姓名（与 LPPEH 记录相同）", regType: "注册类别",
    regNo: "注册号码", agency: "所属公司", agencyENo: "公司 E 号（刊登时必填）", whatsapp: "WhatsApp 号码", area: "主要地区",
    pdpa: "我同意 One Home 收集与使用以上资料来核实资格、开通账户与联系我，可随时撤回。",
    submit: "注册", submitting: "提交中…", doneTitle: "注册成功，等待核实",
    doneText: "请到电邮点确认链接。我们核实你的注册号码后会通知你，核实通过才可以刊登房源。",
    errors: { invalid: "请检查标红的栏位。", duplicate: "这个注册号码或电邮已经注册过。", not_configured: "系统还在设置中，请稍后再试。", rate_limited: "提交太频繁，请一小时后再试。", generic: "出了点问题，请稍后再试。" },
  },
};

const en: SiteDict = {
  nav: { search: "Find a home", agentRegister: "Agent sign-up" },
  search: {
    title: "Find a home", purpose: "Buy / Rent", sale: "Buy", rent: "Rent", any: "Any", state: "State", city: "Area / project",
    cityPlaceholder: "e.g. Cheras, Mont Kiara", type: "Property type", minPrice: "Min price (RM)", maxPrice: "Max price (RM)",
    bedrooms: "Bedrooms", sort: "Sort", newest: "Newest", priceAsc: "Price: low to high", priceDesc: "Price: high to low", submit: "Search",
    results: (n) => `${n} listing${n === 1 ? "" : "s"} found`, empty: "No listings match. Try widening your search.",
    notConfigured: "The system is still being set up, so listings can't be shown yet.", promoted: "Promoted", verified: "Verified agent", perMonth: "/mo",
    prev: "Previous", next: "Next",
  },
  listing: {
    back: "Back to search", details: "Details", bedrooms: "Bedrooms", bathrooms: "Bathrooms", builtUp: "Built-up", land: "Land area",
    tenure: "Tenure", furnishing: "Furnishing", type: "Type", market: "Market", description: "Description", map: "View on Google Maps",
    agent: "Listed by", regNo: "Reg. no.", agencyENo: "Firm E no.", whatsapp: "WhatsApp the agent",
    waMessage: (title, url) => `Hi, I saw this listing on One Home and would like to know more: ${title} ${url}`,
    report: "Report this listing", testNote: "This is a test listing for development only.",
  },
  types: { condo: "Condominium", apartment: "Apartment", flat: "Flat", terrace: "Terrace", townhouse: "Townhouse", semi_d: "Semi-D", bungalow: "Bungalow", shop: "Shop lot", land: "Land", other: "Other" },
  states: states.en,
  tenure: { freehold: "Freehold", leasehold: "Leasehold" },
  furnishing: { unfurnished: "Unfurnished", partial: "Partly furnished", full: "Fully furnished" },
  markets: { subsale: "Subsale", new_launch: "New launch" },
  register: {
    title: "Agent sign-up", intro: "For LPPEH-registered REN / REA / PEA only. We check your details on the LPPEH website; you can list once you're verified.",
    email: "Email", password: "Password", passwordHint: "At least 8 characters", name: "Full name (as on LPPEH)", regType: "Registration type",
    regNo: "Registration no.", agency: "Firm", agencyENo: "Firm E no. (needed to list)", whatsapp: "WhatsApp number", area: "Main area",
    pdpa: "I agree One Home may collect and use these details to verify my eligibility, open my account and contact me. I can withdraw anytime.",
    submit: "Sign up", submitting: "Submitting…", doneTitle: "Signed up – pending verification",
    doneText: "Please click the confirmation link in your email. We'll notify you once your registration is verified; you can list after that.",
    errors: { invalid: "Please check the highlighted fields.", duplicate: "This registration number or email is already registered.", not_configured: "The system is still being set up. Please try later.", rate_limited: "Too many attempts. Please try again in an hour.", generic: "Something went wrong. Please try again." },
  },
};

const ms: SiteDict = {
  nav: { search: "Cari rumah", agentRegister: "Daftar ejen" },
  search: {
    title: "Cari rumah", purpose: "Beli / Sewa", sale: "Beli", rent: "Sewa", any: "Semua", state: "Negeri", city: "Kawasan / projek",
    cityPlaceholder: "cth. Cheras, Mont Kiara", type: "Jenis hartanah", minPrice: "Harga min (RM)", maxPrice: "Harga maks (RM)",
    bedrooms: "Bilik", sort: "Susun", newest: "Terbaru", priceAsc: "Harga: rendah ke tinggi", priceDesc: "Harga: tinggi ke rendah", submit: "Cari",
    results: (n) => `${n} penyenaraian ditemui`, empty: "Tiada penyenaraian sepadan. Cuba luaskan carian.",
    notConfigured: "Sistem masih disediakan, penyenaraian belum boleh dipaparkan.", promoted: "Dipromosi", verified: "Ejen disahkan", perMonth: "/bln",
    prev: "Sebelum", next: "Seterusnya",
  },
  listing: {
    back: "Kembali ke carian", details: "Butiran", bedrooms: "Bilik tidur", bathrooms: "Bilik air", builtUp: "Keluasan binaan", land: "Keluasan tanah",
    tenure: "Pegangan", furnishing: "Perabot", type: "Jenis", market: "Pasaran", description: "Penerangan", map: "Lihat di Google Maps",
    agent: "Ejen", regNo: "No. pendaftaran", agencyENo: "No. E firma", whatsapp: "WhatsApp ejen",
    waMessage: (title, url) => `Hai, saya lihat penyenaraian ini di One Home dan ingin tahu lebih lanjut: ${title} ${url}`,
    report: "Laporkan penyenaraian ini", testNote: "Ini penyenaraian ujian untuk pembangunan sahaja.",
  },
  types: { condo: "Kondominium", apartment: "Pangsapuri", flat: "Flat", terrace: "Teres", townhouse: "Rumah bandar", semi_d: "Berkembar", bungalow: "Banglo", shop: "Lot kedai", land: "Tanah", other: "Lain-lain" },
  states: states.ms,
  tenure: { freehold: "Pegangan bebas", leasehold: "Pajakan" },
  furnishing: { unfurnished: "Tanpa perabot", partial: "Separa berperabot", full: "Lengkap berperabot" },
  markets: { subsale: "Subjual", new_launch: "Projek baharu" },
  register: {
    title: "Daftar ejen", intro: "Hanya untuk REN / REA / PEA berdaftar dengan LPPEH. Kami akan menyemak butiran anda di laman LPPEH; anda boleh menyenarai selepas disahkan.",
    email: "E-mel", password: "Kata laluan", passwordHint: "Sekurang-kurangnya 8 aksara", name: "Nama penuh (seperti di LPPEH)", regType: "Jenis pendaftaran",
    regNo: "No. pendaftaran", agency: "Firma", agencyENo: "No. E firma (perlu untuk menyenarai)", whatsapp: "No. WhatsApp", area: "Kawasan utama",
    pdpa: "Saya bersetuju One Home mengumpul dan menggunakan butiran ini untuk pengesahan, membuka akaun dan menghubungi saya. Saya boleh menarik balik bila-bila masa.",
    submit: "Daftar", submitting: "Menghantar…", doneTitle: "Berjaya didaftar – menunggu pengesahan",
    doneText: "Sila klik pautan pengesahan dalam e-mel anda. Kami akan maklumkan selepas pendaftaran anda disahkan.",
    errors: { invalid: "Sila semak ruangan yang ditanda.", duplicate: "No. pendaftaran atau e-mel ini sudah didaftarkan.", not_configured: "Sistem masih disediakan. Sila cuba kemudian.", rate_limited: "Terlalu banyak cubaan. Cuba lagi dalam sejam.", generic: "Ada masalah. Sila cuba lagi." },
  },
};

const dicts: Record<Locale, SiteDict> = { zh, en, ms };
export function getSiteDict(locale: Locale): SiteDict {
  return dicts[locale];
}
