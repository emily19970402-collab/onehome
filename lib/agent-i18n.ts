import type { Locale } from "./i18n";

/** 中介登录、核实证件页的三语文字（t027 / r303） */
export type AgentDict = {
  login: {
    title: string; email: string; password: string; submit: string; submitting: string;
    forgot: string; resetSent: string; noAccount: string; register: string;
    errors: Record<string, string>;
  };
  verify: {
    title: string; loading: string; needLogin: string; logout: string;
    status: Record<string, string>; statusHint: Record<string, string>;
    uploadTitle: string; uploadHint: string; kindLabel: string; kind: Record<string, string>; choose: string; upload: string; uploading: string;
    uploaded: string; docs: string; none: string; errors: Record<string, string>;
  };
};

const zh: AgentDict = {
  login: {
    title: "中介登录", email: "电邮", password: "密码", submit: "登录", submitting: "登录中…",
    forgot: "忘记密码？输入电邮后点这里", resetSent: "重设密码的链接已寄到你的电邮。", noAccount: "还没有账户？", register: "中介注册",
    errors: { invalid: "电邮或密码不对。", unconfirmed: "请先到电邮点确认链接。", not_configured: "系统还在设置中，请稍后再试。", email_required: "请先填电邮。", generic: "出了点问题，请稍后再试。" },
  },
  verify: {
    title: "资格核实", loading: "载入中…", needLogin: "请先登录。", logout: "登出",
    status: { pending: "待核实", verified: "已核实", rejected: "未通过", expired: "注册已过期", suspended: "已停用" },
    statusHint: {
      pending: "我们会在 LPPEH 网站核对你的注册号码。上传 REN / REA / PEA 卡可以加快核实。核实前可以存草稿，但不能提交刊登。",
      verified: "核实通过，你可以刊登房源。", rejected: "核实未通过，请看下面的说明，更正后重新上传证件。",
      expired: "你的注册已过期，请更新 LPPEH 注册后上传新卡。", suspended: "账户已停用，请联系 One Home。",
    },
    uploadTitle: "上传证件", kindLabel: "证件类别", uploadHint: "JPG / PNG / WebP / PDF，最大 5 MB。证件只给核实人员看，不会公开。",
    kind: { ren_card: "REN / REA / PEA 卡", agency_letter: "公司证明信", other: "其他" },
    choose: "选择文件", upload: "上传", uploading: "上传中…", uploaded: "已上传，我们会尽快核实。", docs: "已上传的证件", none: "还没有上传证件。",
    errors: { too_big: "文件超过 5 MB。", bad_type: "只接受 JPG、PNG、WebP 或 PDF。", no_file: "请先选择文件。", generic: "上传失败，请稍后再试。" },
  },
};

const en: AgentDict = {
  login: {
    title: "Agent login", email: "Email", password: "Password", submit: "Log in", submitting: "Logging in…",
    forgot: "Forgot password? Enter your email and click here", resetSent: "A password reset link has been sent to your email.", noAccount: "No account yet?", register: "Agent sign-up",
    errors: { invalid: "Wrong email or password.", unconfirmed: "Please click the confirmation link in your email first.", not_configured: "The system is still being set up. Please try later.", email_required: "Please enter your email first.", generic: "Something went wrong. Please try again." },
  },
  verify: {
    title: "Verification", loading: "Loading…", needLogin: "Please log in first.", logout: "Log out",
    status: { pending: "Pending", verified: "Verified", rejected: "Not approved", expired: "Registration expired", suspended: "Suspended" },
    statusHint: {
      pending: "We check your registration number on the LPPEH website. Uploading your REN / REA / PEA card speeds this up. You can save drafts, but can't submit listings until verified.",
      verified: "You're verified and can list properties.", rejected: "Verification was not approved. See the note below, fix it and upload again.",
      expired: "Your registration has expired. Renew it with LPPEH and upload your new card.", suspended: "This account is suspended. Please contact One Home.",
    },
    uploadTitle: "Upload documents", kindLabel: "Document type", uploadHint: "JPG / PNG / WebP / PDF, max 5 MB. Only our verification team can see them.",
    kind: { ren_card: "REN / REA / PEA card", agency_letter: "Letter from firm", other: "Other" },
    choose: "Choose file", upload: "Upload", uploading: "Uploading…", uploaded: "Uploaded. We'll verify you soon.", docs: "Uploaded documents", none: "No documents yet.",
    errors: { too_big: "File is over 5 MB.", bad_type: "Only JPG, PNG, WebP or PDF.", no_file: "Please choose a file.", generic: "Upload failed. Please try again." },
  },
};

const ms: AgentDict = {
  login: {
    title: "Log masuk ejen", email: "E-mel", password: "Kata laluan", submit: "Log masuk", submitting: "Sedang log masuk…",
    forgot: "Lupa kata laluan? Isi e-mel dan klik di sini", resetSent: "Pautan tetapan semula telah dihantar ke e-mel anda.", noAccount: "Belum ada akaun?", register: "Daftar ejen",
    errors: { invalid: "E-mel atau kata laluan salah.", unconfirmed: "Sila klik pautan pengesahan dalam e-mel dahulu.", not_configured: "Sistem masih disediakan. Sila cuba kemudian.", email_required: "Sila isi e-mel dahulu.", generic: "Ada masalah. Sila cuba lagi." },
  },
  verify: {
    title: "Pengesahan", loading: "Memuatkan…", needLogin: "Sila log masuk dahulu.", logout: "Log keluar",
    status: { pending: "Menunggu", verified: "Disahkan", rejected: "Tidak diluluskan", expired: "Pendaftaran tamat", suspended: "Digantung" },
    statusHint: {
      pending: "Kami menyemak nombor pendaftaran anda di laman LPPEH. Muat naik kad REN / REA / PEA untuk mempercepat. Anda boleh simpan draf, tetapi belum boleh hantar penyenaraian.",
      verified: "Anda telah disahkan dan boleh menyenarai hartanah.", rejected: "Pengesahan tidak diluluskan. Lihat nota di bawah, betulkan dan muat naik semula.",
      expired: "Pendaftaran anda telah tamat. Perbaharui dengan LPPEH dan muat naik kad baharu.", suspended: "Akaun ini digantung. Sila hubungi One Home.",
    },
    uploadTitle: "Muat naik dokumen", kindLabel: "Jenis dokumen", uploadHint: "JPG / PNG / WebP / PDF, maks 5 MB. Hanya pasukan pengesahan kami boleh melihatnya.",
    kind: { ren_card: "Kad REN / REA / PEA", agency_letter: "Surat firma", other: "Lain-lain" },
    choose: "Pilih fail", upload: "Muat naik", uploading: "Memuat naik…", uploaded: "Berjaya dimuat naik. Kami akan sahkan segera.", docs: "Dokumen dimuat naik", none: "Belum ada dokumen.",
    errors: { too_big: "Fail melebihi 5 MB.", bad_type: "Hanya JPG, PNG, WebP atau PDF.", no_file: "Sila pilih fail.", generic: "Muat naik gagal. Sila cuba lagi." },
  },
};

const dicts: Record<Locale, AgentDict> = { zh, en, ms };
export function getAgentDict(locale: Locale): AgentDict {
  return dicts[locale];
}
