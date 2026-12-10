// Toàn bộ nội dung portfolio — chỉ cần sửa file này.
// Chữ song ngữ viết dạng { en: '...', vi: '...' }; chữ giống nhau ở 2 ngôn ngữ viết chuỗi thường.
// "today" for the season timeline: the real date, kept inside the 2026 season window
export const TODAY = new Date(Math.min(Math.max(new Date().setHours(0, 0, 0, 0), +new Date(2026, 8, 1)), +new Date(2026, 11, 21)))
export const parseDate = (s) => {
  const [d, m] = s.split('/').map(Number)
  return new Date(2026, m - 1, d)
}
// inclusive length in days; ongoing competitions run up to today
export const daysOf = (c) => Math.round(((c.end ? parseDate(c.end) : TODAY) - parseDate(c.start)) / 86400000) + 1

export const profile = {
  name: 'Huỳnh Mai Phong',
  role: { en: '2nd-year Computer Engineering student · UIT – VNU-HCM', vi: 'Sinh viên năm 2 Kỹ thuật Máy tính · UIT – ĐHQG TP.HCM' },
  tagline: { en: 'I turn ideas into products — from circuits and code to business.', vi: 'Mình biến ý tưởng thành sản phẩm — từ mạch, code đến kinh doanh.' },
  birth: '05/09/2007',
  hometown: { en: 'Quảng Nam, Vietnam', vi: 'Quảng Nam' },
  location: { en: 'Ho Chi Minh City', vi: 'TP. Hồ Chí Minh' },
  school: { en: 'University of Information Technology (UIT) — Computer Engineering', vi: 'Trường ĐH Công nghệ Thông tin (UIT) — Kỹ thuật Máy tính' },
  avatar: 'avatar.webp', // bản nén của public/avatar.png
  about: [
    {
      en: "Hi, I'm Phong — a second-year Computer Engineering student at UIT, born in Quảng Nam and now living in Ho Chi Minh City.",
      vi: 'Mình là Phong, sinh viên năm 2 ngành Kỹ thuật Máy tính tại UIT, quê Quảng Nam và đang sống ở TP.HCM.',
    },
    {
      en: "I work across the stack — from digital logic, IoT and computer architecture to 3D web apps with AI — and I test them where it counts: competitions. This season I entered 9 of them, and I'm currently in the final of UIT AISC'26.",
      vi: "Mình làm xuyên suốt từ thiết kế luận lý số, IoT, kiến trúc máy tính đến web app 3D có AI — và đem chúng ra thử lửa ở các cuộc thi. Mùa này mình tham gia 9 cuộc thi và đang có mặt ở chung kết UIT AISC'26.",
    },
  ],
  skills: ['TypeScript', 'React', 'Next.js', 'Three.js / R3F', 'Supabase / PostgreSQL', 'Gemini API', 'Docker', 'C / C++', 'Arduino / ESP32', 'IoT', 'Digital Logic Design'],
  coursework: [
    'CE118 Digital Logic Design', 'IT006 Computer Architecture', 'CE119 Computer Architecture Lab', 'NT532 Modern IoT Technology',
    'CE122 Circuit Analysis', 'IT005 Computer Networks', 'IT003 Data Structures & Algorithms', 'IT004 Databases', 'IT002 OOP',
  ],
  // Để trống '' = icon vẫn hiện nhưng mờ (chưa có link). Điền link vào là bấm được.
  email: '',
  github: '',
  linkedin: '',
  facebook: '',
  discord: '', // link profile, ví dụ https://discord.com/users/<id>
  cv: '', // đặt CV vào public/cv.pdf rồi ghi '/cv.pdf'
  discordId: '', // tuỳ chọn: Discord user ID (đã join discord.gg/lanyard) để hiện trạng thái online
}

// Mùa giải: sắp theo ngày bắt đầu. rounds = các vòng của cuộc thi, reached = số vòng đã vào (tính từ 1).
// status: 'ongoing' | 'done'. project = id dự án liên quan (bấm để mở dự án).
// TODO(Phong): kiểm tra lại số vòng & mô tả cho đúng thực tế.
export const competitions = [
  {
    id: 'aisc', team: 2, icon: 'bulb', name: "UIT AISC'26", track: 'Digital Business Ideas', start: '15/09', end: null, month: 'SEP',
    status: 'ongoing', result: { en: 'Final', vi: 'Chung kết' }, rounds: ['R1', 'R2', 'Final'], reached: 3, project: 'circuitcraft',
    desc: {
      en: 'Pitched CircuitCraft 3D — a 3D circuit learning & simulation platform with an AI assistant — as a digital business idea. Now competing in the final round.',
      vi: 'Mang CircuitCraft 3D — nền tảng học & mô phỏng mạch 3D có trợ lý AI — vào bảng ý tưởng kinh doanh số. Đang thi vòng chung kết.',
    },
  },
  {
    id: 'racing', team: 4, icon: 'car', name: 'UIT Racing Car 2026', track: { en: 'Professional track', vi: 'Bảng Chuyên nghiệp' }, start: '22/09', end: '03/10', month: 'SEP',
    status: 'done', result: { en: 'Round 1', vi: 'Dừng ở Round 1' }, rounds: ['R1', 'R2', 'Final'], reached: 1,
    desc: {
      en: 'Wrote a self-driving controller for a simulated race car: computer-vision lane tracking, intersection handling, path planner and PID steering, in Python on Docker.',
      vi: 'Viết bộ điều khiển xe tự hành trong simulator: bám làn bằng thị giác máy tính, xử lý giao lộ, planner và lái PID, chạy Python trên Docker.',
    },
    tags: ['Python', 'OpenCV', 'PID', 'Docker'],
  },
  {
    id: 'ueh', team: 3, icon: 'cart', name: 'Business Challenge 2026', track: 'E-commerce', start: '23/09', end: '11/10', month: 'SEP',
    status: 'done', result: 'Top 40', rounds: ['R1', 'R2'], reached: 1, project: 'fashion',
    desc: {
      en: 'Built an AI-native fashion commerce concept: 3D virtual try-on, an AI stylist and size recommendations, plus a merchant analytics portal.',
      vi: 'Xây ý tưởng thương mại điện tử thời trang AI: thử đồ 3D, AI stylist, gợi ý size và cổng phân tích cho người bán.',
    },
  },
  {
    id: 'icc', team: 3, icon: 'briefcase', name: 'IT Consultant Challenge 2026', start: '15/10', end: '21/11', month: 'OCT',
    status: 'done', result: 'Top 10', rounds: ['R1', 'R2', 'R3'], reached: 3, project: 'onsite',
    desc: {
      en: "As team PYRAMID, designed and built OnSite — B2B order middleware on top of a retailer's legacy ERP/WMS — through three rounds to the Top 10.",
      vi: 'Cùng team PYRAMID thiết kế và xây OnSite — middleware đơn hàng B2B trên ERP/WMS cũ của nhà bán lẻ — qua 3 vòng, vào Top 10.',
    },
  },
  {
    id: 'rmit', team: 4, icon: 'rocket', name: 'RMIT Hack-A-Venture 2026', start: '15/10', end: null, month: 'OCT',
    status: 'ongoing', result: { en: 'Round 2', vi: 'Vòng 2' }, rounds: ['R1', 'R2', 'Final'], reached: 2,
    desc: { en: 'Developing a venture solution for the official problem statement. Through to round 2.', vi: 'Phát triển giải pháp khởi nghiệp theo đề bài chính thức. Đã vào vòng 2.' },
  },
  {
    id: 'hist', team: 4, icon: 'landmark', name: 'HIST 2026', track: { en: 'Student track', vi: 'Bảng Sinh viên' }, start: '23/10', end: '23/11', month: 'OCT',
    status: 'done', result: 'Top 20', rounds: ['R1', 'R2', 'Final'], reached: 2, project: 'saigon3d',
    desc: {
      en: 'Built Saigon 3D: a 3D map of downtown Saigon from OpenStreetMap data and a walk-through of Independence Palace with an AI tour guide.',
      vi: 'Xây Sài Gòn 3D: sa bàn 3D trung tâm TP.HCM từ dữ liệu OpenStreetMap và tham quan Dinh Độc Lập cùng hướng dẫn viên AI.',
    },
  },
  {
    id: 'svthm', team: 4, icon: 'star', name: { en: 'New-Generation Student 2026', vi: 'Sinh viên Thế hệ mới 2026' }, track: 'Online', start: '24/11', end: '30/11', month: 'NOV',
    status: 'done', result: 'Top 100', rounds: ['Online'], reached: 1,
    desc: { en: 'Online round of the national New-Generation Student contest. Finished in the Top 100.', vi: 'Vòng online cuộc thi Sinh viên Thế hệ mới. Kết thúc trong Top 100.' },
  },
  {
    id: 'momo', team: 2, icon: 'wallet', name: 'MoMo Tech Contest 2026', start: '25/11', end: '08/12', month: 'NOV',
    status: 'done', result: { en: 'Round 1', vi: 'Dừng ở Round 1' }, rounds: ['R1', 'R2', 'Final'], reached: 1,
    desc: { en: 'Fintech tech contest by MoMo. Went out in round 1 on 08/12 — lessons banked for next season.', vi: 'Cuộc thi công nghệ của MoMo. Dừng chân ở vòng 1 ngày 08/12 — rút kinh nghiệm cho mùa sau.' },
  },
  {
    id: 'gentea', team: 3, icon: 'leaf', name: 'GENTEA 2026', start: '26/11', end: null, month: 'NOV',
    status: 'ongoing', result: { en: 'Round 1', vi: 'Vòng 1' }, rounds: ['R1', 'R2', 'Final'], reached: 1,
    desc: { en: 'Competing in round 1.', vi: 'Đang thi vòng 1.' },
  },
]

// TODO: điền link repo/demo + ảnh chụp (public/projects/*.jpg) cho từng project
export const projects = [
  {
    id: 'circuitcraft', title: 'CircuitCraft 3D', comp: 'aisc', size: 'xl',
    badge: { en: "UIT AISC'26 · Final", vi: "UIT AISC'26 · Chung kết" },
    desc: {
      en: 'A 3D platform to learn, design and simulate electronic circuits, with a Gemini-powered AI assistant and an interactive Minibot.',
      vi: 'Nền tảng học, thiết kế và mô phỏng mạch điện 3D trực quan, có trợ lý AI (Gemini) và Minibot tương tác.',
    },
    features: {
      en: ['3D circuit builder with live simulation', 'AI assistant explains circuits and answers questions', 'Interactive Minibot guide for learners', 'Express server + Supabase backend'],
      vi: ['Lắp mạch 3D, mô phỏng trực tiếp', 'Trợ lý AI giải thích mạch và trả lời câu hỏi', 'Minibot hướng dẫn người học tương tác', 'Backend Express + Supabase'],
    },
    tags: ['React', 'Three.js', 'Gemini API', 'Supabase', 'Express'],
    repo: '', demo: '', image: '',
  },
  {
    id: 'soundaware', title: 'Sound Aware IoT', size: 'md',
    badge: { en: 'NT532 IoT · Team of 3', vi: 'Đồ án NT532 IoT · Nhóm 3 người' },
    desc: {
      en: 'A wearable-style IoT device that helps deaf and hard-of-hearing people notice surrounding sounds — on-device AI on an ESP32-S3 streams alerts to an Android dashboard.',
      vi: 'Thiết bị IoT giúp người khiếm thính nhận biết âm thanh xung quanh — AI chạy ngay trên ESP32-S3, gửi cảnh báo tới dashboard Android.',
    },
    features: {
      en: ['My part: firmware & on-device AI on the ESP32-S3', 'I2S mic → log-Mel spectrogram (FFT 512, 40 bins) with esp-dsp', 'TFLite Micro INT8 model in a 160KB PSRAM arena, 1s sliding window', 'Results over Wi-Fi SoftAP + WebSocket JSON to an Android app'],
      vi: ['Phần của mình: firmware & AI on-device trên ESP32-S3', 'Mic I2S → log-Mel spectrogram (FFT 512, 40 bins) bằng esp-dsp', 'Model TFLite Micro INT8, arena 160KB trong PSRAM, cửa sổ trượt 1s', 'Gửi kết quả qua Wi-Fi SoftAP + WebSocket JSON tới app Android'],
    },
    tags: ['ESP32-S3', 'C++', 'TFLite Micro', 'DSP', 'WebSocket'],
    repo: '', demo: '', image: '',
  },
  {
    id: 'saigon3d', title: 'Saigon 3D', comp: 'hist', size: 'lg',
    badge: 'HIST 2026 · Top 20',
    desc: {
      en: 'A 3D model of downtown Saigon built from OpenStreetMap data, with a walk-through of Independence Palace guided by an AI tour guide.',
      vi: 'Sa bàn 3D trung tâm TP.HCM dựng từ dữ liệu OpenStreetMap, tham quan Dinh Độc Lập cùng hướng dẫn viên AI.',
    },
    features: {
      en: ['City-scale 3D map generated from real OSM data', 'First-person walk-through of Independence Palace', 'AI tour guide "Minh Anh" with voice', '98 automated tests'],
      vi: ['Sa bàn 3D quy mô thành phố từ dữ liệu OSM thật', 'Đi bộ góc nhìn thứ nhất trong Dinh Độc Lập', 'Hướng dẫn viên AI "Minh Anh" có giọng nói', '98 bài kiểm thử tự động'],
    },
    tags: ['Next.js', 'Three.js', 'TypeScript', 'OSM'],
    repo: '', demo: '', image: '',
  },
  {
    id: 'onsite', title: 'OnSite Platform', comp: 'icc', size: 'md',
    badge: 'IT Consultant Challenge · Top 10',
    desc: {
      en: 'B2B middleware on top of an existing ERP/WMS: stock checks across 11 sites, deterministic order routing & splitting, atomic reservations, AI order reading.',
      vi: 'Middleware B2B trên ERP/WMS có sẵn: kiểm tồn 11 kho, định tuyến & tách đơn, giữ hàng nguyên tử, AI đọc đơn hàng.',
    },
    features: {
      en: ['4 services: web, core backend, legacy simulator, monitoring', 'Deterministic routing and order splitting', 'Atomic stock reservation at the source system', 'AI drafts order lines from pasted messages, a human confirms'],
      vi: ['4 dịch vụ: web, backend lõi, simulator hệ thống cũ, giám sát', 'Định tuyến và tách đơn tất định', 'Giữ hàng nguyên tử ngay tại hệ thống nguồn', 'AI đọc tin nhắn thành dòng đơn, người duyệt lại'],
    },
    tags: ['Microservices', 'PostgreSQL', 'Docker', 'AI'],
    repo: '', demo: '', image: '',
  },
  {
    id: 'studylab', title: 'UIT StudyLab', size: 'md',
    badge: { en: 'Personal project', vi: 'Dự án cá nhân' },
    desc: {
      en: 'Exam-prep platform for UIT students: explained answers, AI-graded essays, and a VietQR coin wallet backed by a ledger and row-level security.',
      vi: 'Nền tảng ôn tập & thi thử cho sinh viên UIT: giải thích đáp án, AI chấm tự luận, ví xu VietQR có sổ cái và RLS.',
    },
    features: {
      en: ['Chapter practice with "why right / why wrong" explanations', 'Mock exams matching real exam structure', 'Coin wallet: ledger, RLS, anti-fraud tests', 'Admin dashboard for top-ups and support'],
      vi: ['Ôn theo chương, giải thích vì sao đúng / sai', 'Thi thử sát cấu trúc đề thật', 'Ví xu: sổ cái, RLS, test chống gian lận', 'Trang quản trị duyệt nạp và hỗ trợ'],
    },
    tags: ['Next.js', 'Supabase', 'Gemini', 'Vitest'],
    repo: '', demo: '', image: '',
  },
  {
    id: 'waretrack', title: 'WareTrack', size: 'md',
    badge: { en: 'Personal project', vi: 'Dự án cá nhân' },
    desc: {
      en: 'Warehouse management with a real-time 3D digital twin: AGVs path-finding with A*, and a bilingual operations dashboard.',
      vi: 'Quản lý kho kết hợp Digital Twin 3D thời gian thực: xe AGV tìm đường A*, dashboard điều phối song ngữ.',
    },
    features: {
      en: ['Real-time 3D warehouse digital twin', 'AGV / forklift path-finding with A*', 'RTS-style camera: orbit, pan, top-down, isometric', 'Bilingual VI / EN dashboard'],
      vi: ['Digital twin kho 3D thời gian thực', 'Xe AGV / xe nâng tìm đường A*', 'Camera kiểu RTS: xoay, lia, top-down, isometric', 'Dashboard song ngữ VI / EN'],
    },
    tags: ['React', 'R3F', 'Zustand', 'Supabase'],
    repo: '', demo: '', image: '',
  },
  {
    id: 'fashion', title: 'AI Fashion Commerce', comp: 'ueh', size: 'md',
    badge: 'Business Challenge · Top 40',
    desc: {
      en: 'AI-native fashion e-commerce: parametric 3D virtual try-on, an AI stylist, size recommendation and a merchant intelligence portal.',
      vi: 'Thương mại điện tử thời trang AI: thử đồ 3D theo số đo, AI stylist, gợi ý size và cổng phân tích cho người bán.',
    },
    features: {
      en: ['3D try-on model that adapts to body measurements', 'AI stylist understands Vietnamese requests', 'Size recommendation with confidence score', 'Works offline with a deterministic seed for demos'],
      vi: ['Mô hình thử đồ 3D theo số đo cơ thể', 'AI stylist hiểu yêu cầu tiếng Việt', 'Gợi ý size kèm điểm tin cậy', 'Chạy offline với dữ liệu mẫu để demo'],
    },
    tags: ['Next.js', 'Three.js', 'Supabase', 'AI'],
    repo: '', demo: '', image: '',
  },
]

// UI strings
export const ui = {
  en: {
    nav: ['About', 'Season', 'Projects', 'Contact'],
    kicker: 'CONTESTANT NO. 09 · SEASON 2026',
    seeProjects: 'See projects', contact: 'Contact me', cv: 'Download CV', hint: '↑ drag the badge',
    stats: ['competitions this season', 'competing right now', 'best result', 'projects built'],
    round: 'ROUND',
    titles: ['About', 'Season 2026', 'Projects', 'Contact'],
    facts: ['Born', 'Hometown', 'Based in', 'School'],
    coursework: 'Relevant coursework',
    live: 'Live', done: 'Finished', tapHint: 'Bars are drawn to scale — click one for details', railHint: 'Scroll to browse, the centre project expands — click for everything', today: 'TODAY', days: 'days', team: 'Team', people: 'people', duration: 'Duration', solo: 'Team size not set',
    ticket: { title: 'NEXT ROUND PASS', from: 'From', to: 'To', toVal: 'Your team', seat: 'Seat', seatVal: 'Intern · Teammate', status: 'Status', statusVal: 'Open', local: 'Local time', no: 'Pass no.' },
    available: 'Open to internships & competition teams', reach: 'Reach me', dragHint: 'scroll / swipe',
    rounds: 'Rounds', period: 'Period', result: 'Result', related: 'Related project', features: 'Highlights', stack: 'Stack', fromComp: 'Built for', close: 'Close', open: 'Details', now: 'now', nowDoing: 'Now', nowList: ['Competing in 3 contests', 'Building CircuitCraft 3D for the AISC final', 'Learning digital logic & IoT'], sayHi: 'Say hi',
    contactBig: 'Ready for the next round?',
    contactLead: 'Need a teammate for your next competition, or an intern who loves to grind? Say hi.',
    soon: 'link coming soon',
    footer: 'Made in Saigon, by a kid from Quảng Nam.',
    loading: 'Lighting the lanterns…',
    photo: 'Photo of Huỳnh Mai Phong',
    discord: { online: 'Online', idle: 'Idle', dnd: 'Do not disturb', offline: 'Offline' },
  },
  vi: {
    nav: ['Giới thiệu', 'Mùa giải', 'Dự án', 'Liên hệ'],
    kicker: 'THÍ SINH SỐ 09 · MÙA GIẢI 2026',
    seeProjects: 'Xem dự án', contact: 'Liên hệ', cv: 'Tải CV', hint: '↑ kéo thẻ thử xem',
    stats: ['cuộc thi mùa này', 'đang tranh tài', 'thành tích tốt nhất', 'dự án đã làm'],
    round: 'VÒNG',
    titles: ['Giới thiệu', 'Mùa giải 2026', 'Dự án', 'Liên hệ'],
    facts: ['Sinh', 'Quê', 'Sống', 'Trường'],
    coursework: 'Môn học liên quan',
    live: 'Đang thi', done: 'Đã xong', tapHint: 'Độ dài thanh đúng theo thời gian thi — bấm để xem chi tiết', railHint: 'Lăn chuột để lướt, dự án ở giữa sẽ phình to — bấm để xem đầy đủ', today: 'HÔM NAY', days: 'ngày', team: 'Đội', people: 'người', duration: 'Thời lượng', solo: 'Chưa ghi số người',
    ticket: { title: 'VÉ VÀO VÒNG SAU', from: 'Từ', to: 'Đến', toVal: 'Đội của bạn', seat: 'Vị trí', seatVal: 'Intern · Đồng đội', status: 'Trạng thái', statusVal: 'Sẵn sàng', local: 'Giờ địa phương', no: 'Số vé' },
    available: 'Sẵn sàng cho thực tập & đội thi', reach: 'Liên lạc', dragHint: 'cuộn / vuốt',
    rounds: 'Các vòng', period: 'Thời gian', result: 'Kết quả', related: 'Dự án liên quan', features: 'Điểm nổi bật', stack: 'Công nghệ', fromComp: 'Làm cho', close: 'Đóng', open: 'Chi tiết', now: 'nay', nowDoing: 'Hiện tại', nowList: ['Đang thi 3 cuộc thi', 'Hoàn thiện CircuitCraft 3D cho chung kết AISC', 'Học thiết kế luận lý số & IoT'], sayHi: 'Chào mình',
    contactBig: 'Cùng vào vòng tiếp theo?',
    contactLead: 'Cần một đồng đội cho cuộc thi tới, hay một intern chịu cày? Nhắn mình nhé.',
    soon: 'sắp có link',
    footer: 'Made in Sài Gòn, bởi một đứa con Quảng Nam.',
    loading: 'Đang thắp đèn…',
    photo: 'Ảnh Huỳnh Mai Phong',
    discord: { online: 'Đang online', idle: 'Đang treo máy', dnd: 'Đừng làm phiền', offline: 'Offline' },
  },
}
