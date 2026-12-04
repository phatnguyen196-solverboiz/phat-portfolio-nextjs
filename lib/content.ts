import portfolioCover from '@/public/images/web.webp';
import temperatureCover from '@/public/images/data.webp';
import spectrumCover from '@/public/images/spectrum.webp';
import pendulumCover from '@/public/images/pendulum.webp';

export type Project = {
  slug: string;
  title: string;
  year: string;
  description: string;
  category: string;
  tags: string[];
  image: string;
  imageAlt: string;
  featured: boolean;
  highlights: string[];
  sections: { title: string; body: string }[];
  link?: { label: string; url: string };
};

export type SkillGroup = {
  title: string;
  icon: 'code' | 'chart' | 'cpu';
  description: string;
  stack: { name: string; badge: string }[];
  tags: string[];
};

export type JourneyItem = {
  period: string;
  org: string;
  title: string;
  detail: string;
  tags: string[];
};

export type ExperienceItem = {
  role: string;
  company: string;
  location: string;
  period: string;
  bullets: string[];
};

export type Profile = {
  name: string;
  headline: string;
  eyebrow: string;
  status: string;
  intro: string;
  bio: string;
  university: string;
  cohort: string;
  gpa: string;
  english: string;
  location: string;
  email: string;
  phone: string;
  phoneRaw: string;
  username: string;
  githubUrl: string;
  linkedinUrl: string;
  cvUrl: string;
  cvFileName: string;
  highlights: { value: string; label: string }[];
};

export const profile: Profile = {
  name: 'Nguyễn Trọng Phát',
  headline: 'Vật lý Kỹ thuật (HCMUS) · AI Systems · Nhúng ESP32 & Web',
  eyebrow: 'Vật lý Kỹ thuật & Vật lý Tin học · HCMUS (2023 – 2027)',
  status: 'Sẵn sàng cho vị trí Thực tập / Fresher AI & Nhúng · GMT+7',
  intro:
    'Sinh viên Vật lý Kỹ thuật tại HCMUS (GPA 3.08 / 4.0 · TOEIC 685 L&R / 250 S&W). Mình xây dựng các hệ thống thực tế ở giao điểm giữa AI ứng dụng (RAG, Text-to-SQL, Multi-Agent), phần mềm nhúng ESP32 và giao diện web.',
  bio:
    'Xuất phát từ nền tảng Vật lý Tin học, Tính toán và Mô phỏng tại ĐH Khoa học Tự nhiên (HCMUS), mình theo đuổi trọn vẹn vòng đời kỹ thuật: từ tín hiệu cảm biến, mạch KiCad và firmware ESP32, qua xử lý dữ liệu và hệ thống AI có đánh giá benchmark rõ ràng, đến giao diện web trực quan.',
  university: 'Trường ĐH Khoa học Tự nhiên, ĐHQG-HCM (HCMUS)',
  cohort: '2023 – 2027',
  gpa: '3.08 / 4.0',
  english: 'TOEIC L&R 685 · S&W 250',
  location: 'TP. Hồ Chí Minh, Việt Nam',
  email: 'phatnguyen1962005@gmail.com',
  phone: '+84 797 190 605',
  phoneRaw: '+84797190605',
  username: 'phatnguyen196-solverboiz',
  githubUrl: 'https://github.com/phatnguyen196-solverboiz',
  linkedinUrl: 'https://www.linkedin.com/in/tr%E1%BB%8Dng-ph%C3%A1t-nguy%E1%BB%85n-6714412bb/',
  cvUrl: '/cv-ai-engineer-nguyen-trong-phat.pdf',
  cvFileName: 'CV-Nguyen-Trong-Phat-AI-Engineer.pdf',
  highlights: [
    { value: '3.08 / 4.0', label: 'GPA · Vật lý Kỹ thuật HCMUS' },
    { value: '685 LR · 250 SW', label: 'Chứng chỉ tiếng Anh TOEIC' },
    { value: '20', label: 'Kho mã nguồn công khai GitHub' },
  ],
};

export const cvRows: { label: string; value: string; highlight?: boolean }[] = [
  { label: 'Trường đại học', value: 'ĐH Khoa học Tự nhiên, ĐHQG-HCM (HCMUS) · 2023 – 2027' },
  { label: 'Chuyên ngành', value: 'Vật lý Kỹ thuật · Vật lý Tin học, Tính toán & Mô phỏng' },
  { label: 'Điểm tích lũy', value: '3.08 / 4.0', highlight: true },
  { label: 'Chứng chỉ tiếng Anh', value: 'TOEIC L&R 685 · S&W 250', highlight: true },
  { label: 'Khu vực', value: 'TP. Hồ Chí Minh, Việt Nam (Linh hoạt On-site, Hybrid, Remote)' },
  { label: 'Vị trí hướng tới', value: 'AI Engineer Intern · Mô phỏng Tính toán · Nhúng ESP32 / IoT · Phát triển Web' },
];

export const experience: ExperienceItem[] = [
  {
    role: 'AI Developer',
    company: 'Lazinet',
    location: 'TP. Hồ Chí Minh',
    period: 'Kinh nghiệm thực tế',
    bullets: [
      'Phát triển và tích hợp các module AI/ML bằng Python cho quy trình xử lý dữ liệu tự động và hệ thống thông minh.',
      'Xây dựng pipeline tiền xử lý dữ liệu, đánh giá đầu ra mô hình trên dữ liệu thực tế và gỡ lỗi tích hợp suy luận trên toàn stack phần mềm.',
    ],
  },
];

export const skills: SkillGroup[] = [
  {
    title: 'AI ứng dụng, LLM & Tính toán khoa học',
    icon: 'code',
    description:
      'Xây dựng hệ thống RAG, luồng Multi-Agent, Text-to-SQL tiếng Việt, voice agent thời gian thực, mô phỏng số và đánh giá LLM theo benchmark.',
    stack: [
      { name: 'Python', badge: 'Chính' },
      { name: 'RAG / Multi-Agent', badge: 'LLM' },
      { name: 'FastAPI', badge: 'Backend' },
      { name: 'Docker', badge: 'Linux' },
      { name: 'MATLAB', badge: 'Mô phỏng' },
    ],
    tags: ['ai', 'python'],
  },
  {
    title: 'Dữ liệu, Backend & Giao diện Web',
    icon: 'chart',
    description:
      'Thiết kế pipeline dữ liệu, phân tích bán lẻ SQL, workbench tra cứu tài liệu và giao diện web responsive với React, Next.js và TypeScript.',
    stack: [
      { name: 'React / Next.js', badge: 'Web' },
      { name: 'TypeScript', badge: 'App Router' },
      { name: 'SQL / SQLite', badge: 'Dữ liệu' },
      { name: 'OriginLab', badge: 'Đồ thị' },
    ],
    tags: ['web', 'data'],
  },
  {
    title: 'Nhúng ESP32, PCB & Đo kiểm',
    icon: 'cpu',
    description:
      'Lập trình C/C++ trên ESP32 và STM32 cho gateway RS-485 Modbus RTU – MQTT, A/B OTA rollback, thiết kế mạch KiCad, dựng hình 3D FreeCAD và đo dao động ký.',
    stack: [
      { name: 'ESP32 / STM32', badge: 'Firmware' },
      { name: 'Modbus RTU · MQTT', badge: 'IoT' },
      { name: 'KiCad', badge: 'PCB' },
      { name: 'FreeCAD', badge: '3D CAD' },
      { name: 'Oscilloscope', badge: 'Đo kiểm' },
    ],
    tags: ['embedded'],
  },
];

export const journey: JourneyItem[] = [
  {
    period: '2023 – 2027 · HCMUS',
    org: 'ĐH Khoa học Tự nhiên, ĐHQG-HCM',
    title: 'Vật lý Kỹ thuật & Tư duy thực nghiệm',
    detail:
      'Nền tảng toán lý, xử lý tín hiệu số, thiết kế mạch điện tử số, hệ thống nhúng & IoT, đo kiểm cảm biến với GPA tích lũy 3.08 / 4.0 và TOEIC 685 L&R · 250 S&W.',
    tags: ['HCMUS', 'GPA 3.08/4.0', 'TOEIC 685/250', 'KiCad', 'MATLAB'],
  },
  {
    period: 'Lazinet & Labs ESP32',
    org: 'AI Developer & Embedded Prototyping',
    title: 'AI Developer tại Lazinet & Cụm Lab Nhúng ESP32',
    detail:
      'Phát triển module Python AI/ML cho quy trình xử lý dữ liệu tự động tại Lazinet; đồng thời hoàn thiện bộ lab ESP32 gồm gateway RS-485 Modbus RTU–MQTT, A/B OTA rollback và ghi xung va chạm MPU6050.',
    tags: ['Python AI/ML', 'C / ESP32', 'Modbus RTU', 'A/B OTA', 'MPU6050'],
  },
  {
    period: 'AI Systems & Web',
    org: '20 Open-source Repositories',
    title: 'RAG, Text-to-SQL, Voice Agent & PR Verification',
    detail:
      'Phát triển Clause Atlas (78/80 top-1), Market Lens SQL (23/23 hard queries), TableTalk VI, Switchboard Inference và Proofline (Docker verification) cùng giao diện Next.js App Router.',
    tags: ['RAG', 'Text-to-SQL', 'FastAPI', 'Docker', 'Next.js'],
  },
];

export const tagLabels: Record<string, string> = {
  ai: 'AI & LLM',
  web: 'Web',
  data: 'Dữ liệu & SQL',
  python: 'Python',
  embedded: 'ESP32 & Nhúng',
};

export const projects: Project[] = [
  {
    slug: 'clause-atlas',
    title: 'Clause Atlas',
    year: '2026',
    description:
      'Workbench RAG tài liệu song ngữ trên trình duyệt với OCR cục bộ (PDF.js, Tesseract.js), trích dẫn theo tọa độ trang và benchmark 80 câu hỏi.',
    category: 'Web & Document RAG',
    tags: ['web', 'ai'],
    image: portfolioCover.src,
    imageAlt: 'Minh họa workbench tra cứu tài liệu và trích dẫn hợp đồng song ngữ',
    featured: true,
    highlights: [
      'Đạt 78/80 top-1 accuracy và 0.981 MRR@5 trên bộ benchmark 80 câu hỏi nhờ hybrid retrieval (BM25 + bilingual concept-space cosine similarity + deterministic reranking).',
      'Xử lý PDF.js và Tesseract.js OCR song ngữ Việt/Anh cục bộ kèm phân đoạn điều khoản theo tọa độ bounding box.',
      'Xác minh trích dẫn cấp trang và cơ chế từ chối trả lời khi ngoài phạm vi: chặn 51/51 trích dẫn bị sửa lệch và từ chối đúng 5/6 truy vấn ngoài ngữ cảnh.',
    ],
    sections: [
      {
        title: 'Bài toán',
        body: 'Khi rà soát hợp đồng dài hoặc bản scan, việc tìm đúng điều khoản và kiểm chứng lại nguyên văn theo số trang rất tốn thời gian, trong khi các pipeline RAG thông thường dễ bịa trích dẫn.',
      },
      {
        title: 'Cách mình thực hiện',
        body: 'Xây dựng pipeline RAG chạy trực tiếp trên trình duyệt kết hợp PDF.js, Tesseract.js OCR Việt/Anh nhận biết tọa độ, truy xuất lai BM25 + độ tương đồng ngữ nghĩa song ngữ và bộ kiểm tra đối chiếu trích dẫn theo từng trang PDF gốc.',
      },
      {
        title: 'Kết quả & Kiểm chứng',
        body: 'Đạt độ chính xác top-1 78/80 (MRR@5 0.981), từ chối 51/51 trích dẫn bị chỉnh sửa sai lệch và nhận diện 5/6 câu hỏi ngoài phạm vi.',
      },
    ],
    link: { label: 'Xem mã nguồn clause-atlas trên GitHub', url: 'https://github.com/phatnguyen196-solverboiz/clause-atlas' },
  },
  {
    slug: 'market-lens-sql',
    title: 'Market Lens SQL',
    year: '2026',
    description:
      'Agent phân tích dữ liệu bán lẻ tiếng Việt dùng Qwen2.5-Coder 1.5B (Ollama) với lập kế hoạch metric JSON có ràng buộc, tự sửa truy vấn và benchmark 100 câu hỏi.',
    category: 'Phân tích dữ liệu & AI',
    tags: ['data', 'ai', 'python'],
    image: temperatureCover.src,
    imageAlt: 'Minh họa hệ thống phân tích dữ liệu bán lẻ và biểu đồ SQL',
    featured: true,
    highlights: [
      'Chạy local Qwen2.5-Coder 1.5B qua Ollama kết hợp constrained JSON metric planning, bounded retry repair và thực thi SQLite chỉ đọc tham số hóa.',
      'Nâng độ chính xác trên tập truy vấn khó từ 1/23 (free-form SQL) lên 23/23 trên bộ benchmark 100 tình huống thực tế.',
      'Tự động từ chối an toàn các yêu cầu ngoài phạm vi dữ liệu hoặc có nguy cơ ghi đè cơ sở dữ liệu.',
    ],
    sections: [
      {
        title: 'Bài toán',
        body: 'Mô hình ngôn ngữ nhỏ sinh SQL tự do cho dữ liệu bán lẻ tiếng Việt thường sai tên cột, lỗi phép tính metric hoặc không đảm bảo an toàn chỉ đọc.',
      },
      {
        title: 'Hướng xử lý',
        body: 'Tách bước lập kế hoạch chỉ số dưới dạng JSON ràng buộc lược đồ trước khi sinh truy vấn tham số hóa trên SQLite read-only, kết hợp vòng lặp sửa lỗi có giới hạn (bounded retry repair).',
      },
      {
        title: 'Kết quả & Kiểm chứng',
        body: 'Trên benchmark 100 câu hỏi và bộ kiểm thử khó, độ chính xác nhóm truy vấn phức tăng từ 1/23 lên 23/23 đồng thời từ chối ổn định các truy vấn ngoài phạm vi.',
      },
    ],
    link: { label: 'Xem mã nguồn market-lens-sql trên GitHub', url: 'https://github.com/phatnguyen196-solverboiz/market-lens-sql' },
  },
  {
    slug: 'tabletalk-vi',
    title: 'TableTalk VI',
    year: '2026',
    description:
      'Hệ thống đặt chỗ bằng giọng nói tiếng Việt hỗ trợ ngắt lời (barge-in) thời gian thực với streaming Vosk STT, Piper TTS cục bộ và kho ghế SQLite.',
    category: 'AI giọng nói tiếng Việt',
    tags: ['ai', 'python', 'web'],
    image: spectrumCover.src,
    imageAlt: 'Minh họa xử lý phổ tín hiệu giọng nói tiếng Việt theo thời gian thực',
    featured: true,
    highlights: [
      'Nhận diện giọng nói streaming với Vosk STT và tổng hợp tiếng Việt cục bộ bằng Piper TTS.',
      'Hỗ trợ browser barge-in cho phép người dùng ngắt lời trợ lý tự nhiên ngay khi đang phát âm.',
      'Đồng bộ trạng thái đặt chỗ và tồn kho ghế ngồi nhất quán trên SQLite.',
    ],
    sections: [
      {
        title: 'Bài toán',
        body: 'Trợ lý thoại khóa lượt nói khiến người dùng phải chờ hết câu trả lời mới nói tiếp được, làm trải nghiệm đặt bàn tiếng Việt bị chậm và gượng.',
      },
      {
        title: 'Cách mình thực hiện',
        body: 'Kết nối luồng streaming Vosk STT với Piper TTS chạy local độ trễ thấp, xử lý sự kiện ngắt phát trên trình duyệt (barge-in) và cập nhật giao dịch đặt chỗ vào SQLite.',
      },
      {
        title: 'Điều mình rút ra',
        body: 'Đồng bộ chặt chẽ giữa luồng audio thời gian thực và state máy trạng thái hội thoại là chìa khóa để voice agent phản hồi tự nhiên.',
      },
    ],
    link: { label: 'Xem mã nguồn tabletalk-vi trên GitHub', url: 'https://github.com/phatnguyen196-solverboiz/tabletalk-vi' },
  },
  {
    slug: 'switchboard-inference',
    title: 'Switchboard Inference',
    year: '2026',
    description:
      'Streaming LLM gateway với định tuyến phân tầng, semantic cache theo miền nghiệp vụ, chuyển dự phòng provider và hệ thống đo lường Prometheus.',
    category: 'Hạ tầng LLM Gateway',
    tags: ['ai', 'web'],
    image: portfolioCover.src,
    imageAlt: 'Minh họa giao diện điều phối và giám sát hiệu năng LLM gateway',
    featured: false,
    highlights: [
      'Định tuyến phân tầng (tiered routing) giúp cân bằng độ trễ, chi phí và năng lực mô hình.',
      'Semantic cache theo từng domain giúp tái sử dụng phản hồi tương đồng nhanh chóng.',
      'Tích hợp provider failover tự động và xuất metric giám sát chuẩn Prometheus.',
    ],
    sections: [
      { title: 'Bài toán', body: 'Phụ thuộc một provider LLM duy nhất dễ gặp nghẽn giới hạn truy cập, tốn chi phí lặp lại và thiếu số liệu đo đạc thời gian thực.' },
      { title: 'Cách mình thực hiện', body: 'Xây dựng streaming gateway bằng JavaScript hỗ trợ phân tầng model, bộ đệm ngữ nghĩa theo miền, chuyển dự phòng khi lỗi và endpoint Prometheus.' },
      { title: 'Điều mình rút ra', body: 'Tách lớp điều phối suy luận ra khỏi logic sản phẩm giúp dễ kiểm soát SLA và tối ưu chi phí vận hành LLM.' },
    ],
    link: { label: 'Xem mã nguồn switchboard-inference trên GitHub', url: 'https://github.com/phatnguyen196-solverboiz/switchboard-inference' },
  },
  {
    slug: 'esp32-modbus-mqtt-bridge',
    title: 'Cụm Lab Nhúng ESP32',
    year: '2026',
    description:
      'Bộ 3 dự án phần mềm nhúng C cho ESP32: gateway RS-485 Modbus RTU–MQTT, A/B OTA tự động rollback và bộ ghi nhận xung va chạm MPU6050.',
    category: 'Nhúng & IoT công nghiệp',
    tags: ['embedded', 'data'],
    image: pendulumCover.src,
    imageAlt: 'Minh họa hệ thống cảm biến, ghi nhận dao động và giao tiếp nhúng ESP32',
    featured: false,
    highlights: [
      'esp32-modbus-mqtt-bridge: cầu nối RS-485 Modbus RTU sang MQTT có cơ chế phát hiện dữ liệu cũ (stale-data).',
      'esp32-ota-rollback-lab: cập nhật firmware phân vùng A/B có kiểm tra sức khỏe và tự quay lui.',
      'esp32-impact-recorder: ghi nhận sự kiện va chạm tiền kích hoạt (pre-trigger) bằng ngắt MPU6050.',
    ],
    sections: [
      { title: 'Bài toán', body: 'Hệ thống nhúng ngoài thực địa dễ mất kết nối cảm biến, gửi lặp dữ liệu treo cũ hoặc hỏng thiết bị khi nâng cấp firmware từ xa.' },
      { title: 'Cách mình thực hiện', body: 'Triển khai 3 lab C trên ESP32: gắn cờ stale-data trên bus Modbus RTU, phân vùng A/B OTA rollback khi health-check lỗi và ring-buffer tiền kích hoạt cho MPU6050.' },
      { title: 'Điều mình rút ra', body: 'Khả năng tự phục hồi khi lỗi và lưu trữ ngữ cảnh trước thời điểm sự cố là yếu tố cốt lõi của firmware tin cậy.' },
    ],
    link: { label: 'Xem esp32-modbus-mqtt-bridge trên GitHub', url: 'https://github.com/phatnguyen196-solverboiz/esp32-modbus-mqtt-bridge' },
  },
  {
    slug: 'proofline',
    title: 'Proofline',
    year: '2026',
    description:
      'Agent review Pull Request Python dựa trên bằng chứng: tự sinh test hồi quy và kiểm chứng bản vá trong container Docker Linux cô lập, chỉ đọc.',
    category: 'AI Review & Kiểm thử',
    tags: ['ai', 'python'],
    image: temperatureCover.src,
    imageAlt: 'Minh họa quy trình kiểm chứng hồi quy và đánh giá bản vá trong Docker',
    featured: false,
    highlights: [
      'Tự động sinh regression & boundary tests từ commit gốc để tái hiện lỗi thực tế.',
      'Kiểm chứng các ứng viên bản vá trong container Docker Linux cô lập, chế độ chỉ đọc.',
      'Benchmark trên 30 lỗi lịch sử từ TheAlgorithms/Python: tái hiện 21/30 lỗi hồi quy và thêm behavioral input probing để loại bỏ gợi ý vá sai.',
    ],
    sections: [
      { title: 'Bài toán', body: 'Review Pull Request chỉ bằng LLM đọc văn bản dễ đưa ra nhận xét mơ hồ hoặc gợi ý bản vá sai khi chạy thực tế.' },
      { title: 'Cách mình thực hiện', body: 'Xây dựng agent sinh kiểm thử hồi quy và biên từ base commit, tìm bản vá trong ngân sách bước thử và chạy xác minh trong Linux Docker read-only.' },
      { title: 'Kết quả & Kiểm chứng', body: 'Đo trên 30 bug lịch sử từ TheAlgorithms/Python, tái hiện được 21/30 lỗi và loại bỏ false-positive nhờ kiểm thử hành vi đầu vào.' },
    ],
    link: { label: 'Xem mã nguồn proofline trên GitHub', url: 'https://github.com/phatnguyen196-solverboiz/proofline' },
  },
];
