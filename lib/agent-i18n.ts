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
    /** 已登录但不是中介账户（例如管理员） */
    notAgent: string; registerLink: string; adminLink: string;
  };
  /** 点重设密码邮件里的链接后，设新密码的页面 */
  reset: {
    title: string; intro: string; password: string; confirm: string; hint: string; submit: string; submitting: string;
    done: string; toLogin: string; checking: string; invalidLink: string; requestAgain: string;
    errors: Record<string, string>;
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
    notAgent: "你已登录，但这个账户还没有中介资料。", registerLink: "注册成为中介", adminLink: "管理员核实页",
  },
  reset: {
    title: "设新密码", intro: "请输入新的登录密码。", password: "新密码", confirm: "再输入一次", hint: "至少 8 个字符",
    submit: "保存新密码", submitting: "保存中…", done: "密码已更新。", toLogin: "前往登录", checking: "正在核对链接…",
    invalidLink: "这个链接已失效或已用过。请回到登录页，输入电邮后点“忘记密码”，重新寄一封。", requestAgain: "回到登录页",
    errors: { too_short: "密码至少 8 个字符。", mismatch: "两次输入的密码不一样。", same_password: "新密码不能和旧密码相同。", not_configured: "系统还在设置中，请稍后再试。", generic: "出了点问题，请稍后再试。" },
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
    notAgent: "You're logged in, but this account has no agent profile yet.", registerLink: "Sign up as an agent", adminLink: "Admin verification page",
  },
  reset: {
    title: "Set a new password", intro: "Enter your new login password.", password: "New password", confirm: "Enter it again", hint: "At least 8 characters",
    submit: "Save new password", submitting: "Saving…", done: "Your password has been updated.", toLogin: "Go to login", checking: "Checking your link…",
    invalidLink: "This link has expired or was already used. Go back to login, enter your email and click \"Forgot password\" to get a new one.", requestAgain: "Back to login",
    errors: { too_short: "Password must be at least 8 characters.", mismatch: "The two passwords don't match.", same_password: "Your new password must be different from the old one.", not_configured: "The system is still being set up. Please try later.", generic: "Something went wrong. Please try again." },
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
    notAgent: "Anda telah log masuk, tetapi akaun ini belum ada profil ejen.", registerLink: "Daftar sebagai ejen", adminLink: "Halaman pengesahan admin",
  },
  reset: {
    title: "Tetapkan kata laluan baharu", intro: "Masukkan kata laluan log masuk yang baharu.", password: "Kata laluan baharu", confirm: "Masukkan sekali lagi", hint: "Sekurang-kurangnya 8 aksara",
    submit: "Simpan kata laluan", submitting: "Menyimpan…", done: "Kata laluan anda telah dikemas kini.", toLogin: "Pergi ke log masuk", checking: "Menyemak pautan anda…",
    invalidLink: "Pautan ini telah tamat tempoh atau sudah digunakan. Kembali ke log masuk, isi e-mel dan klik \"Lupa kata laluan\" untuk pautan baharu.", requestAgain: "Kembali ke log masuk",
    errors: { too_short: "Kata laluan mesti sekurang-kurangnya 8 aksara.", mismatch: "Kedua-dua kata laluan tidak sama.", same_password: "Kata laluan baharu mesti berbeza daripada yang lama.", not_configured: "Sistem masih disediakan. Sila cuba kemudian.", generic: "Ada masalah. Sila cuba lagi." },
  },
};

const dicts: Record<Locale, AgentDict> = { zh, en, ms };
export function getAgentDict(locale: Locale): AgentDict {
  return dicts[locale];
}
