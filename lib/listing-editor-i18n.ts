import type { Locale } from "./i18n";

/** 刊登房源编辑页的三语文字（t028 / r304） */
export type EditorDict = {
  title: string; loading: string; needLogin: string; notVerified: string;
  purpose: string; sale: string; rent: string; market: string; subsale: string; newLaunch: string;
  type: string; sourceLocale: string; sourceHint: string; langTabs: Record<Locale, string>;
  titleLabel: string; descLabel: string; price: string; priceRent: string; state: string; city: string; project: string;
  bedrooms: string; bathrooms: string; builtUp: string; land: string; tenure: string; furnishing: string; none: string;
  photos: string; photosHint: string; addPhotos: string; remove: string; moveLeft: string; cover: string;
  save: string; saving: string; saved: string; submit: string; submitting: string; submitted: string;
  /** 占位符 {reg} {eno}（字典要传给客户端组件，不能放函数） */
  regNote: string;
  errors: Record<string, string>;
};

const zhErr = {
  invalid: "请检查标红的栏位。", title_required: "原文语言那一栏要填标题。", source_title_required: "原文语言那一栏要填标题。",
  agent_not_verified: "你的注册还没核实，可以先存草稿，核实通过后再提交。", agency_e_no_required: "你的资料还没有公司 E 号，请联系 One Home 补上后再提交。",
  listing_quota_exceeded: "已达到配套的刊登条数上限。", photo_required: "提交前至少上传 1 张照片。", too_many_photos: "每条房源最多 20 张照片。",
  bad_photo: "照片只接受 JPG、PNG 或 WebP，每张原图最大 25 MB。", upload_failed: "照片上传失败，请再试。", unauthorized: "登录已过期，请重新登录。",
  no_agent_profile: "找不到你的中介资料。", not_submittable: "这条房源现在不能提交。", not_configured: "系统还在设置中，请稍后再试。", generic: "出了点问题，请稍后再试。",
};

const zh: EditorDict = {
  title: "刊登房源", loading: "载入中…", needLogin: "请先登录。", notVerified: "你的注册还在核实中：现在可以先写好存草稿，核实通过后才能提交审核。",
  purpose: "租 / 买", sale: "出售", rent: "出租", market: "类别", subsale: "二手", newLaunch: "新盘",
  type: "房型", sourceLocale: "原文语言", sourceHint: "至少填原文语言的标题；另外两种语言可以自己补，没填的会显示原文。",
  langTabs: { zh: "中文", en: "English", ms: "Bahasa Melayu" },
  titleLabel: "标题", descLabel: "描述", price: "售价 (RM)", priceRent: "月租 (RM)", state: "州属", city: "地区", project: "项目名（可不填）",
  bedrooms: "房间", bathrooms: "浴室", builtUp: "建筑面积 (sq ft)", land: "土地面积 (sq ft)", tenure: "地契", furnishing: "家私", none: "—",
  photos: "照片", photosHint: "JPG / PNG / WebP，每张原图最大 25 MB，最多 20 张，上传前会自动压缩并去掉位置资料。第一张是封面。", addPhotos: "加照片", remove: "删除", moveLeft: "往前", cover: "封面",
  save: "存草稿", saving: "保存中…", saved: "草稿已保存。", submit: "提交审核", submitting: "提交中…", submitted: "已提交，审核通过后会上线。",
  regNote: "提交时房源会自动显示你的注册号 {reg} 和公司 E 号 {eno}。",
  errors: zhErr,
};

const en: EditorDict = {
  title: "New listing", loading: "Loading…", needLogin: "Please log in first.", notVerified: "Your registration is still being verified. You can save a draft now and submit once you're verified.",
  purpose: "Sale / Rent", sale: "For sale", rent: "For rent", market: "Market", subsale: "Subsale", newLaunch: "New launch",
  type: "Property type", sourceLocale: "Original language", sourceHint: "Fill in at least the title in the original language. Empty languages show the original text.",
  langTabs: { zh: "中文", en: "English", ms: "Bahasa Melayu" },
  titleLabel: "Title", descLabel: "Description", price: "Price (RM)", priceRent: "Monthly rent (RM)", state: "State", city: "Area", project: "Project name (optional)",
  bedrooms: "Bedrooms", bathrooms: "Bathrooms", builtUp: "Built-up (sq ft)", land: "Land area (sq ft)", tenure: "Tenure", furnishing: "Furnishing", none: "—",
  photos: "Photos", photosHint: "JPG / PNG / WebP, up to 25 MB each, max 20. Photos are compressed and location data removed before upload. The first photo is the cover.", addPhotos: "Add photos", remove: "Remove", moveLeft: "Move up", cover: "Cover",
  save: "Save draft", saving: "Saving…", saved: "Draft saved.", submit: "Submit for review", submitting: "Submitting…", submitted: "Submitted. It goes live once approved.",
  regNote: "Your registration no. {reg} and firm E no. {eno} will be shown on the listing.",
  errors: {
    invalid: "Please check the highlighted fields.", title_required: "Add a title in the original language.", source_title_required: "Add a title in the original language.",
    agent_not_verified: "You're not verified yet. Save a draft and submit after verification.", agency_e_no_required: "Your profile has no firm E no. Contact One Home to add it before submitting.",
    listing_quota_exceeded: "You've reached your plan's listing limit.", photo_required: "Add at least 1 photo before submitting.", too_many_photos: "Up to 20 photos per listing.",
    bad_photo: "Photos must be JPG, PNG or WebP, max 25 MB each.", upload_failed: "Photo upload failed. Please try again.", unauthorized: "Your session expired. Please log in again.",
    no_agent_profile: "Agent profile not found.", not_submittable: "This listing can't be submitted now.", not_configured: "The system is still being set up.", generic: "Something went wrong. Please try again.",
  },
};

const ms: EditorDict = {
  title: "Penyenaraian baharu", loading: "Memuatkan…", needLogin: "Sila log masuk dahulu.", notVerified: "Pendaftaran anda masih disemak. Simpan draf dahulu dan hantar selepas disahkan.",
  purpose: "Jual / Sewa", sale: "Dijual", rent: "Disewa", market: "Pasaran", subsale: "Subjual", newLaunch: "Projek baharu",
  type: "Jenis hartanah", sourceLocale: "Bahasa asal", sourceHint: "Isi sekurang-kurangnya tajuk dalam bahasa asal. Bahasa yang kosong akan memaparkan teks asal.",
  langTabs: { zh: "中文", en: "English", ms: "Bahasa Melayu" },
  titleLabel: "Tajuk", descLabel: "Penerangan", price: "Harga (RM)", priceRent: "Sewa bulanan (RM)", state: "Negeri", city: "Kawasan", project: "Nama projek (pilihan)",
  bedrooms: "Bilik tidur", bathrooms: "Bilik air", builtUp: "Keluasan binaan (sq ft)", land: "Keluasan tanah (sq ft)", tenure: "Pegangan", furnishing: "Perabot", none: "—",
  photos: "Gambar", photosHint: "JPG / PNG / WebP, maks 25 MB setiap satu, sehingga 20. Gambar dimampatkan dan data lokasi dibuang sebelum dimuat naik. Gambar pertama ialah kulit.", addPhotos: "Tambah gambar", remove: "Buang", moveLeft: "Ke depan", cover: "Kulit",
  save: "Simpan draf", saving: "Menyimpan…", saved: "Draf disimpan.", submit: "Hantar untuk semakan", submitting: "Menghantar…", submitted: "Dihantar. Akan disiarkan selepas diluluskan.",
  regNote: "No. pendaftaran {reg} dan No. E firma {eno} akan dipaparkan pada penyenaraian.",
  errors: {
    invalid: "Sila semak ruangan yang ditanda.", title_required: "Isi tajuk dalam bahasa asal.", source_title_required: "Isi tajuk dalam bahasa asal.",
    agent_not_verified: "Anda belum disahkan. Simpan draf dan hantar selepas pengesahan.", agency_e_no_required: "Profil anda tiada No. E firma. Hubungi One Home sebelum menghantar.",
    listing_quota_exceeded: "Had penyenaraian pelan anda telah dicapai.", photo_required: "Tambah sekurang-kurangnya 1 gambar.", too_many_photos: "Maksimum 20 gambar.",
    bad_photo: "Gambar mesti JPG, PNG atau WebP, maks 25 MB.", upload_failed: "Muat naik gambar gagal. Cuba lagi.", unauthorized: "Sesi tamat. Sila log masuk semula.",
    no_agent_profile: "Profil ejen tidak dijumpai.", not_submittable: "Penyenaraian ini tidak boleh dihantar sekarang.", not_configured: "Sistem masih disediakan.", generic: "Ada masalah. Sila cuba lagi.",
  },
};

const dicts: Record<Locale, EditorDict> = { zh, en, ms };
export function getEditorDict(locale: Locale): EditorDict {
  return dicts[locale];
}
