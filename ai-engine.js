/**
 * VocabAI Studio — Dual-Mode AI Engine
 * Supports:
 *  1. Google Gemini Interactions API v1 (gemini-4-hydrogen, gemini-3.5-flash-lite, gemini-4-argon)
 *  2. OpenAI-Compatible Chat Completions API
 *  3. Built-in Smart Local AI Engine (Curated Lexical DB + Public Dictionary API + Morphological NLP)
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'vocabai_ai_settings_v1';

  const PROVIDER_PRESETS = {
    'smart-local': { label: 'Smart Local Hybrid', provider: 'smart-local', model: 'hybrid-local-v2', baseUrl: '' },
    'gemini-flash': { label: 'Gemini 3.5 Flash-Lite', provider: 'gemini', model: 'gemini-3.5-flash-lite', baseUrl: '' },
    'groq-llama': { label: 'Groq Llama 3.3', provider: 'openai', model: 'llama-3.3-70b-versatile', baseUrl: 'https://api.groq.com/openai/v1' },
    'openrouter-free': { label: 'OpenRouter Free', provider: 'openai', model: 'meta-llama/llama-3.3-70b-instruct:free', baseUrl: 'https://openrouter.ai/api/v1' },
    'openai-mini': { label: 'OpenAI GPT-4o-mini', provider: 'openai', model: 'gpt-4o-mini', baseUrl: 'https://api.openai.com/v1' }
  };

  const DEFAULT_SETTINGS = {
    provider: 'smart-local', // 'smart-local' | 'gemini' | 'openai'
    apiKey: '',
    model: 'gemini-3.5-flash-lite',
    baseUrl: 'https://api.openai.com/v1'
  };

  // Curated High-Value Academic, IELTS, TOEIC & Technology Lexical Knowledge Base
  const LEXICAL_DB = {
    unprecedented: {
      ipa: '/ʌnˈpresɪdentɪd/', pos: 'adj', level: 'C1',
      meaning: 'chưa từng có tiền lệ, vô tiền khoáng hậu',
      example: 'Artificial intelligence is growing at an unprecedented pace.',
      mnemonic: 'Un (không) + precedent (tiền lệ): Điều mới mẻ chưa từng xảy ra trước đây.'
    },
    adaptive: {
      ipa: '/əˈdæptɪv/', pos: 'adj', level: 'B2',
      meaning: 'có khả năng thích ứng, linh hoạt thay đổi',
      example: 'Adaptive learning systems adjust difficulty to each student.',
      mnemonic: 'Adapt (thích nghi) + ive: Tự điều chỉnh mượt mà theo hoàn cảnh mới.'
    },
    personalize: {
      ipa: '/ˈpɜːrsənəlaɪz/', pos: 'verb', level: 'B2',
      meaning: 'cá nhân hóa theo nhu cầu riêng',
      example: 'Modern apps personalize study plans based on your weaknesses.',
      mnemonic: 'Personal (cá nhân) + ize: Thiết kế riêng biệt cho từng người.'
    },
    cognitive: {
      ipa: '/ˈkɒɡnətɪv/', pos: 'adj', level: 'C1',
      meaning: 'thuộc về nhận thức, tư duy trí tuệ',
      example: 'Reading regularly strengthens cognitive skills and memory.',
      mnemonic: 'Gốc Latin "cognoscere" (nhận biết): Liên quan đến bộ não xử lý thông tin.'
    },
    retention: {
      ipa: '/rɪˈtenʃn/', pos: 'noun', level: 'C1',
      meaning: 'khả năng ghi nhớ, lưu giữ thông tin',
      example: 'Active recall dramatically improves long-term vocabulary retention.',
      mnemonic: 'Danh từ của retain (giữ lại): Giữ kiến thức ở lại lâu trong trí nhớ.'
    },
    terminology: {
      ipa: '/ˌtɜːrməˈnɒlədʒi/', pos: 'noun', level: 'C1',
      meaning: 'thuật ngữ chuyên ngành',
      example: 'Medical students must master complex anatomical terminology.',
      mnemonic: 'Term (thuật ngữ) + ology (ngành học): Hệ thống từ vựng chuyên môn.'
    },
    authentic: {
      ipa: '/ɔːˈθentɪk/', pos: 'adj', level: 'B2',
      meaning: 'xác thực, nguyên bản, thực tế đời sống',
      example: 'Learning from authentic articles builds natural language intuition.',
      mnemonic: 'Au-then-tic: Hàng thật chính gốc (liên hệ với author - tác giả gốc).'
    },
    comprehension: {
      ipa: '/ˌkɒmprɪˈhenʃn/', pos: 'noun', level: 'B2',
      meaning: 'khả năng đọc hiểu, sự lĩnh hội',
      example: 'Context clues play a vital role in reading comprehension.',
      mnemonic: 'Comprehend (hiểu thấu): Nắm bắt trọn vẹn ý nghĩa văn bản.'
    },
    sustainable: {
      ipa: '/səˈsteɪnəbl/', pos: 'adj', level: 'B2',
      meaning: 'bền vững, duy trì được lâu dài',
      example: 'Fifteen minutes a day is a sustainable study habit.',
      mnemonic: 'Sustain (duy trì) + able: Có thể giữ vững lâu dài mà không kiệt sức.'
    },
    emphasize: {
      ipa: '/ˈemfəsaɪz/', pos: 'verb', level: 'B2',
      meaning: 'nhấn mạnh, làm nổi bật tầm quan trọng',
      example: 'Linguists emphasize learning words inside complete sentences.',
      mnemonic: 'Emphasis (sự nhấn mạnh) + ize: Tô đậm ý quan trọng nhất.'
    },
    complement: {
      ipa: '/ˈkɒmplɪment/', pos: 'verb', level: 'C1',
      meaning: 'bổ trợ, làm hoàn thiện lẫn nhau',
      example: 'AI tools complement human teachers rather than replacing them.',
      mnemonic: 'Khác với compliment (khen): Comple-ment giống complete (làm đầy đủ thêm).'
    },
    deliberate: {
      ipa: '/dɪˈlɪbərət/', pos: 'adj', level: 'C1',
      meaning: 'có chủ đích, có suy tính kỹ lưỡng',
      example: 'Mastery requires deliberate practice focusing on weak areas.',
      mnemonic: 'De-libra-te: Cân nhắc kỹ trên bàn cân (libra = cái cân) trước khi làm.'
    },
    consistent: {
      ipa: '/kənˈsɪstənt/', pos: 'adj', level: 'B2',
      meaning: 'nhất quán, kiên trì đều đặn',
      example: 'Consistent daily review beats cramming before an exam.',
      mnemonic: 'Con-sist-ent: Đứng vững (sist) đều đặn ngày này qua ngày khác.'
    },
    indispensable: {
      ipa: '/ˌɪndɪˈspensəbl/', pos: 'adj', level: 'C1',
      meaning: 'không thể thiếu, tối quan trọng',
      example: 'A rich vocabulary is indispensable for academic writing.',
      mnemonic: 'In (không) + dispense (bỏ đi) + able: Thứ quan trọng không thể bỏ đi được.'
    },
    fragile: {
      ipa: '/ˈfrædʒaɪl/', pos: 'adj', level: 'B2',
      meaning: 'mong manh, dễ vỡ, dễ phai mờ',
      example: 'Newly learned words remain fragile without spaced review.',
      mnemonic: 'Fra-gile (cùng gốc fracture - gãy vỡ): Hàng dễ vỡ cần nâng niu.'
    },
    permanent: {
      ipa: '/ˈpɜːrmənənt/', pos: 'adj', level: 'B1',
      meaning: 'vĩnh viễn, lâu bền, cố định',
      example: 'Repeated exposure turns temporary notes into permanent knowledge.',
      mnemonic: 'Per (xuyên suốt) + manere (ở lại): Tồn tại bền vững mãi mãi.'
    },
    lexical: {
      ipa: '/ˈleksɪkl/', pos: 'adj', level: 'C1',
      meaning: 'thuộc về từ vựng',
      example: 'IELTS examiners evaluate your lexical resource carefully.',
      mnemonic: 'Lexicon (từ điển) -> lexical: Mọi thứ liên quan đến vốn từ.'
    },
    fluency: {
      ipa: '/ˈfluːənsi/', pos: 'noun', level: 'B2',
      meaning: 'sự trôi chảy, lưu loát',
      example: 'Speaking fluency improves when you think in phrases, not single words.',
      mnemonic: 'Flow / Fluent (chảy mượt): Nói năng trôi chảy như dòng nước.'
    },
    articulate: {
      ipa: '/ɑːrˈtɪkjuleɪt/', pos: 'verb', level: 'C1',
      meaning: 'diễn đạt rõ ràng, mạch lạc',
      example: 'She can articulate complex technical ideas in simple terms.',
      mnemonic: 'Art-iculate: Diễn đạt ngôn từ rõ nét và nghệ thuật (art).'
    },
    cultivate: {
      ipa: '/ˈkʌltɪveɪt/', pos: 'verb', level: 'C1',
      meaning: 'trau dồi, vun đắp, nuôi dưỡng (thói quen, kỹ năng)',
      example: 'Great readers cultivate curiosity about unfamiliar concepts.',
      mnemonic: 'Cùng gốc với agriculture (canh tác): Gieo trồng và chăm bẵm thói quen tốt.'
    },
    neural: {
      ipa: '/ˈnjʊərəl/', pos: 'adj', level: 'C1',
      meaning: 'thuộc về thần kinh, mạng nơ-ron',
      example: 'Writing sentences builds stronger neural connections in the brain.',
      mnemonic: 'Neuron (tế bào thần kinh) -> neural: Đường dẫn truyền trong não bộ.'
    },
    passive: {
      ipa: '/ˈpæsɪv/', pos: 'adj', level: 'B2',
      meaning: 'thụ động, bị động',
      example: 'Passive rereading is far less effective than active testing.',
      mnemonic: 'Đối lập với Active (chủ động): Ngồi yên tiếp nhận mà không tương tác.'
    },
    autonomous: {
      ipa: '/ɔːˈtɒnəməs/', pos: 'adj', level: 'C1',
      meaning: 'tự chủ, độc lập tự giác',
      example: 'Digital tools empower students to become autonomous learners.',
      mnemonic: 'Auto (tự mình) + nomos (luật lệ): Tự làm chủ việc học của chính mình.'
    },
    foster: {
      ipa: '/ˈfɒstər/', pos: 'verb', level: 'C1',
      meaning: 'thúc đẩy, nuôi dưỡng, khích lệ phát triển',
      example: 'Open discussions foster creative thinking in the classroom.',
      mnemonic: 'Fos-ter: Chăm sóc, nâng đỡ cho một ý tưởng hay tài năng lớn lên.'
    },
    resilient: {
      ipa: '/rɪˈzɪliənt/', pos: 'adj', level: 'B2',
      meaning: 'kiên cường, có khả năng phục hồi nhanh',
      example: 'Children are often remarkably resilient in the face of adversity.',
      mnemonic: 'Re-sili-ent: Bật nảy lại (re-salire) như lò xo sau khó khăn.'
    },
    ubiquitous: {
      ipa: '/juːˈbɪkwɪtəs/', pos: 'adj', level: 'C1',
      meaning: 'phổ biến khắp nơi, đâu đâu cũng có',
      example: 'Smartphones have become ubiquitous in modern daily life.',
      mnemonic: 'U-bi-quit-ous: Đi đâu (ubi) cũng bắt gặp sự hiện diện của nó.'
    },
    mitigate: {
      ipa: '/ˈmɪtɪɡeɪt/', pos: 'verb', level: 'C1',
      meaning: 'giảm nhẹ, làm dịu bớt (rủi ro, thiệt hại)',
      example: 'Planting trees along coastlines helps mitigate flooding damage.',
      mnemonic: 'Miti-gate: Đóng cổng (gate) chắn gió để giảm nhẹ thiệt hại.'
    },
    pragmatic: {
      ipa: '/præɡˈmætɪk/', pos: 'adj', level: 'C1',
      meaning: 'thực tế, thực dụng (ưu tiên hiệu quả)',
      example: 'We need a pragmatic approach to solve this budget crisis.',
      mnemonic: 'Prag-matic: Đề cao hành động thực tiễn hơn lý thuyết suông.'
    },
    ephemeral: {
      ipa: '/ɪˈfemərəl/', pos: 'adj', level: 'C2',
      meaning: 'ngắn ngủi, phù du, chóng tàn',
      example: 'Viral trends on social media are notoriously ephemeral.',
      mnemonic: 'E-phemer-al: Như cánh phù du chỉ rực rỡ trong một ngày ngắn ngủi.'
    },
    catalyst: {
      ipa: '/ˈkætəlɪst/', pos: 'noun', level: 'B2',
      meaning: 'chất xúc tác, nhân tố thúc đẩy thay đổi',
      example: 'The new policy acted as a catalyst for rapid economic growth.',
      mnemonic: 'Cata-lyst: Chất xúc tác trong hóa học kích hoạt sự bùng nổ.'
    },
    scrutinize: {
      ipa: '/ˈskruːtənaɪz/', pos: 'verb', level: 'C1',
      meaning: 'xem xét kỹ lưỡng, soi xét từng chi tiết',
      example: 'Auditors were hired to scrutinize the financial statements.',
      mnemonic: 'Scru-tinize: Soi từng chi tiết nhỏ xíu (tiny) dưới kính lúp.'
    },
    ambiguous: {
      ipa: '/æmˈbɪɡjuəs/', pos: 'adj', level: 'B2',
      meaning: 'mơ hồ, nhập nhằng, đa nghĩa',
      example: 'Avoid ambiguous wording when drafting legal agreements.',
      mnemonic: 'Ambi (cả hai phía): Đi về hai hướng cùng lúc nên không rõ ràng.'
    },
    negotiate: {
      ipa: '/nɪˈɡəʊʃieɪt/', pos: 'verb', level: 'B2',
      meaning: 'đàm phán, thương lượng',
      example: 'Our team managed to negotiate a favorable contract.',
      mnemonic: 'Ne-go-tiate: Cùng ngồi lại bàn bạc để đôi bên cùng tiến (go).'
    },
    lucrative: {
      ipa: '/ˈluːkrətɪv/', pos: 'adj', level: 'C1',
      meaning: 'sinh lời cao, béo bở',
      example: 'Enterprise software remains a highly lucrative industry.',
      mnemonic: 'Lucra-tive: Mang lại nhiều lợi lộc, tiền tài (lucre).'
    },
    benchmark: {
      ipa: '/ˈbentʃmɑːrk/', pos: 'noun', level: 'B2',
      meaning: 'chuẩn đối sánh, tiêu chuẩn tham chiếu',
      example: 'This processor sets a new industry benchmark for efficiency.',
      mnemonic: 'Dấu khắc (mark) trên bàn thợ (bench) làm thước đo chuẩn.'
    },
    streamline: {
      ipa: '/ˈstriːmlaɪn/', pos: 'verb', level: 'C1',
      meaning: 'tinh gọn, tối ưu hóa quy trình',
      example: 'Automation helped streamline our customer onboarding workflow.',
      mnemonic: 'Stream-line: Làm quy trình trôi chảy thẳng mượt như dòng suối.'
    },
    innovation: {
      ipa: '/ˌɪnəˈveɪʃn/', pos: 'noun', level: 'B2',
      meaning: 'sự đổi mới sáng tạo, cải tiến đột phá',
      example: 'Continuous innovation keeps technology companies competitive.',
      mnemonic: 'In + nova (mới): Đưa cái mới mẻ vào thực tiễn.'
    },
    paradigm: {
      ipa: '/ˈpærədaɪm/', pos: 'noun', level: 'C1',
      meaning: 'mô hình tư duy, hệ quy chiếu chuẩn mực',
      example: 'Generative AI represents a major paradigm shift in software.',
      mnemonic: 'Para-digm (đọc là pa-ra-đaim): Khuôn mẫu tư duy cốt lõi.'
    },
    meticulous: {
      ipa: '/məˈtɪkjələs/', pos: 'adj', level: 'C1',
      meaning: 'tỉ mỉ, kỹ càng, chu đáo từng chi tiết',
      example: 'She kept meticulous notes throughout the research project.',
      mnemonic: 'Me-ticu-lous: Cẩn thận tích (tick) kiểm tra từng mục nhỏ.'
    },
    inevitable: {
      ipa: '/ɪnˈevɪtəbl/', pos: 'adj', level: 'B2',
      meaning: 'tất yếu, không thể tránh khỏi',
      example: 'Mistakes are an inevitable part of learning a new language.',
      mnemonic: 'In (không) + evit (né tránh) + able: Chắc chắn sẽ xảy ra.'
    },
    versatile: {
      ipa: '/ˈvɜːrsətaɪl/', pos: 'adj', level: 'B2',
      meaning: 'đa năng, linh hoạt nhiều công dụng',
      example: 'Python is a versatile programming language used in AI and web.',
      mnemonic: 'Versa-tile: Xoay chuyển (verse) linh hoạt trong mọi tình huống.'
    },
    eloquent: {
      ipa: '/ˈeləkwənt/', pos: 'adj', level: 'C1',
      meaning: 'hùng hồn, có tài ăn nói thuyết phục',
      example: 'Her eloquent speech inspired everyone at the conference.',
      mnemonic: 'E-loqu-ent (gốc loqui = nói): Lời nói tuôn trào đầy sức thuyết phục.'
    },
    obsolete: {
      ipa: '/ˌɒbsəˈliːt/', pos: 'adj', level: 'C1',
      meaning: 'lỗi thời, cổ lỗ, không còn dùng nữa',
      example: 'Floppy disks became obsolete decades ago.',
      mnemonic: 'Ob-so-lete: Đã cũ kỹ bị bỏ xó bên lề.'
    },
    profound: {
      ipa: '/prəˈfaʊnd/', pos: 'adj', level: 'C1',
      meaning: 'sâu sắc, thâm thúy, tác động lớn',
      example: 'Books can have a profound impact on how we view the world.',
      mnemonic: 'Pro-found: Chạm tới tầng sâu nhất (found = đáy/nền tảng).'
    },
    collaborate: {
      ipa: '/kəˈlæbəreɪt/', pos: 'verb', level: 'B2',
      meaning: 'hợp tác, cộng tác cùng làm việc',
      example: 'Designers and engineers collaborate closely on user experience.',
      mnemonic: 'Co (cùng nhau) + labor (lao động): Chung sức làm việc.'
    },
    empirical: {
      ipa: '/ɪmˈpɪrɪkl/', pos: 'adj', level: 'C1',
      meaning: 'dựa trên thực nghiệm, bằng chứng quan sát thực tế',
      example: 'Scientists demanded empirical evidence to support the claim.',
      mnemonic: 'Em-piri-cal (cùng gốc experiment): Phải qua thí nghiệm kiểm chứng.'
    },
    coherent: {
      ipa: '/kəʊˈhɪərənt/', pos: 'adj', level: 'C1',
      meaning: 'mạch lạc, chặt chẽ, ăn khớp logic',
      example: 'A good essay presents a coherent argument from start to finish.',
      mnemonic: 'Co (cùng) + here (dính kết): Các ý gắn kết chặt chẽ với nhau.'
    },
    fluctuate: {
      ipa: '/ˈflʌktʃueɪt/', pos: 'verb', level: 'C1',
      meaning: 'dao động, biến động lên xuống thất thường',
      example: 'Energy prices tend to fluctuate during winter months.',
      mnemonic: 'Fluc-tuate (gốc flux = dòng chảy): Lên xuống dập dềnh như sóng nước.'
    },
    incentive: {
      ipa: '/ɪnˈsentɪv/', pos: 'noun', level: 'B2',
      meaning: 'động lực khuyến khích, phần thưởng khích lệ',
      example: 'Streak badges provide an extra incentive to study every day.',
      mnemonic: 'In-cent-ive: Khoản thưởng khích lệ tinh thần hăng hái hơn.'
    },
    vulnerability: {
      ipa: '/ˌvʌlnərəˈbɪləti/', pos: 'noun', level: 'C1',
      meaning: 'điểm yếu, lỗ hổng dễ bị tổn thương',
      example: 'Security teams patched a critical vulnerability in the server.',
      mnemonic: 'Vulnerable (dễ tổn thương): Điểm sơ hở cần được bảo vệ.'
    },
    curiosity: {
      ipa: '/ˌkjʊəriˈɒsəti/', pos: 'noun', level: 'B1',
      meaning: 'sự tò mò, lòng ham học hỏi khám phá',
      example: 'Intellectual curiosity drives lifelong personal growth.',
      mnemonic: 'Curious (tò mò) + ity: Ngọn lửa khao khát tìm hiểu điều mới.'
    },
    disciplined: {
      ipa: '/ˈdɪsəplɪnd/', pos: 'adj', level: 'B2',
      meaning: 'có kỷ luật, rèn luyện nghiêm túc',
      example: 'Disciplined learners review their flashcards consistently.',
      mnemonic: 'Discipline (kỷ luật): Kiên định giữ vững nguyên tắc đã đề ra.'
    },
    automation: {
      ipa: '/ˌɔːtəˈmeɪʃn/', pos: 'noun', level: 'B2',
      meaning: 'sự tự động hóa',
      example: 'Intelligent automation saves hours of repetitive manual work.',
      mnemonic: 'Auto (tự động) + mation: Máy móc tự vận hành quy trình.'
    },
    encounter: {
      ipa: '/ɪnˈkaʊntər/', pos: 'verb', level: 'B2',
      meaning: 'bắt gặp, chạm trán, đối mặt với',
      example: 'Highlight unfamiliar phrases whenever you encounter them.',
      mnemonic: 'En + counter: Tình cờ đối diện trực tiếp với điều gì đó.'
    },
    transform: {
      ipa: '/trænsˈfɔːrm/', pos: 'verb', level: 'B1',
      meaning: 'chuyển đổi, biến đổi hoàn toàn',
      example: 'Technology continues to transform modern classrooms.',
      mnemonic: 'Trans (vượt qua) + form (hình dạng): Lột xác sang diện mạo mới.'
    },
    unfamiliar: {
      ipa: '/ˌʌnfəˈmɪliər/', pos: 'adj', level: 'B1',
      meaning: 'xa lạ, chưa quen thuộc',
      example: 'Infer the meaning of unfamiliar words from surrounding context.',
      mnemonic: 'Un (không) + familiar (quen thuộc): Mới lạ chưa từng gặp.'
    },
    significantly: {
      ipa: '/sɪɡˈnɪfɪkəntli/', pos: 'adv', level: 'B2',
      meaning: 'một cách đáng kể, rõ rệt',
      example: 'Context-based learning improves recall significantly.',
      mnemonic: 'Significant (quan trọng/lớn) + ly: Tăng lên ở mức tạo ra dấu ấn rõ ràng.'
    },
    repetition: {
      ipa: '/ˌrepəˈtɪʃn/', pos: 'noun', level: 'B2',
      meaning: 'sự lặp lại, ôn tập nhiều lần',
      example: 'Spaced repetition schedules reviews right before you forget.',
      mnemonic: 'Danh từ của repeat (lặp lại): Chìa khóa khắc sâu trí nhớ.'
    },
    association: {
      ipa: '/əˌsəʊsiˈeɪʃn/', pos: 'noun', level: 'B2',
      meaning: 'sự liên tưởng, mối liên kết',
      example: 'Vivid mental images create strong memory associations.',
      mnemonic: 'Associate (kết nối): Sợi dây móc nối ý niệm mới vào điều đã biết.'
    }
  };

  // Stopwords & super common A1/A2 words ignored during raw article extraction
  const COMMON_STOPWORDS = new Set([
    'the','and','for','that','this','with','from','have','has','had','not','are','was','were','been',
    'being','will','would','could','should','can','may','might','must','shall','into','onto','upon',
    'than','then','them','they','their','theirs','there','these','those','what','when','where','which',
    'while','who','whom','whose','why','how','all','any','both','each','few','more','most','other',
    'some','such','only','own','same','so','too','very','just','also','even','now','new','one','two',
    'first','last','long','great','little','good','bad','high','low','old','young','right','left',
    'make','made','making','take','took','taken','give','gave','given','get','got','use','used','using',
    'work','works','working','help','helps','helped','need','needs','needed','know','known','think',
    'thought','see','seen','come','came','want','look','find','found','tell','told','ask','asked',
    'seem','feel','try','leave','call','keep','kept','let','begin','show','hear','play','run','move',
    'like','live','believe','hold','bring','happen','write','provide','sit','stand','lose','pay',
    'meet','include','continue','set','learn','learning','learners','learner','student','students',
    'word','words','list','lists','study','studies','time','times','year','years','day','days','way',
    'ways','thing','things','man','men','woman','women','life','child','children','world','school',
    'state','family','group','country','problem','hand','part','place','case','week','company',
    'system','program','question','government','number','night','point','home','water','room','mother',
    'area','money','story','fact','month','lot','book','eye','job','business','issue','side','kind',
    'head','house','service','friend','father','power','hour','game','line','end','member','law','car',
    'city','community','name','president','team','minute','idea','kid','body','information','back',
    'parent','face','others','level','office','door','health','person','art','war','history','party',
    'result','change','morning','reason','research','girl','guy','moment','air','teacher','force',
    'education','modern','rather','forcing','based','within','becomes','however','replace','remains',
    'short','term','their','far','stronger','readers','human','truly','lifelong','artificial',
    'intelligence','technology','reading','sentences','concepts','memories','patterns','instruction',
    'platforms','passages','educators','combining','ultimately','furthermore','actively','transferring'
  ]);

  function normalizeGeminiModel(modelStr) {
    const m = (modelStr || '').trim();
    if (!m || m === 'gemini-2.5-flash') return 'gemini-3.5-flash-lite';
    return m;
  }

  function getSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
      if (parsed.provider !== 'openai') {
        parsed.model = normalizeGeminiModel(parsed.model);
      }
      return parsed;
    } catch (_) {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings(newSettings) {
    const merged = { ...getSettings(), ...newSettings };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    return merged;
  }

  function isCloudConfigured() {
    const s = getSettings();
    return (s.provider === 'gemini' || s.provider === 'openai') && s.apiKey.trim().length > 8;
  }

  function getActiveModeLabel() {
    const s = getSettings();
    if (s.provider === 'gemini' && s.apiKey.trim()) {
      return `✨ Gemini AI (${normalizeGeminiModel(s.model)})`;
    }
    if (s.provider === 'openai' && s.apiKey.trim()) {
      return `✨ Cloud AI (${s.model || 'gpt-4o-mini'})`;
    }
    return '⚡ Smart Local Hybrid v2';
  }

  function parseJsonSafely(text) {
    if (!text) throw new Error('Empty AI response');
    let cleaned = String(text).trim();
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    try {
      return JSON.parse(cleaned);
    } catch (_) {
      const arrMatch = cleaned.match(/\[[\s\S]*\]/);
      if (arrMatch) return JSON.parse(arrMatch[0]);
      const objMatch = cleaned.match(/\{[\s\S]*\}/);
      if (objMatch) return JSON.parse(objMatch[0]);
      throw new Error('Không thể phân tích cấu trúc JSON từ phản hồi AI.');
    }
  }

  async function callCloudLLM(systemPrompt, userPrompt, expectJson = false) {
    const s = getSettings();
    const apiKey = (s.apiKey || '').trim();
    if (!apiKey) throw new Error('Chưa cấu hình API Key.');

    if (s.provider === 'gemini') {
      const model = normalizeGeminiModel(s.model);

      async function callGeminiV1Beta(targetModel) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent`;
        const isNewGen = /^gemini-(4|3\.5)/i.test(targetModel);
        const genConfig = expectJson
          ? (isNewGen ? { responseMimeType: 'application/json' } : { temperature: 0.35, responseMimeType: 'application/json' })
          : (isNewGen ? {} : { temperature: 0.7 });
        const payload = {
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }]
        };
        if (Object.keys(genConfig).length > 0) payload.generationConfig = genConfig;
        const resp = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
          },
          body: JSON.stringify(payload)
        });
        if (!resp.ok) {
          const errData = await resp.json().catch(() => ({}));
          const msg = errData?.error?.message || `Gemini HTTP ${resp.status}`;
          throw new Error(msg);
        }
        const data = await resp.json();
        const text = (data?.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
        return expectJson ? parseJsonSafely(text) : text.trim();
      }

      if (/^gemini-(4|3\.5)/i.test(model)) {
        try {
          const url = 'https://generativelanguage.googleapis.com/v1beta/interactions';
          const body = { model, system_instruction: systemPrompt, input: userPrompt, store: false };
          if (expectJson) body.response_format = { type: 'text', mime_type: 'application/json' };
          const resp = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
            body: JSON.stringify(body)
          });
          if (resp.ok) {
            const data = await resp.json();
            const steps = Array.isArray(data?.steps) ? data.steps : [];
            const outputs = Array.isArray(data?.outputs) ? data.outputs : [];
            const textParts = [];
            for (const step of steps) {
              if (step?.type === 'model_output' && Array.isArray(step.content)) {
                for (const part of step.content) {
                  if (part?.type === 'text' && part.text) textParts.push(part.text);
                }
              }
            }
            for (const out of outputs) {
              if (out?.type === 'text' && out.text) textParts.push(out.text);
            }
            const text = textParts.join('') || data?.output_text || '';
            if (text) return expectJson ? parseJsonSafely(text) : text.trim();
          }
        } catch (_) { /* fall back to generateContent for the same model */ }
        return callGeminiV1Beta(model);
      }

      return callGeminiV1Beta(model);
    }

    if (s.provider === 'openai') {
      const baseUrl = (s.baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
      const model = (s.model || 'gpt-4o-mini').trim();
      const resp = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          temperature: expectJson ? 0.35 : 0.65,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ]
        })
      });
      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        const msg = errData?.error?.message || `OpenAI HTTP ${resp.status}`;
        throw new Error(msg);
      }
      const data = await resp.json();
      const text = data?.choices?.[0]?.message?.content || '';
      return expectJson ? parseJsonSafely(text) : text.trim();
    }

    throw new Error('Nhà cung cấp AI không hợp lệ.');
  }

  async function testConnection(tempSettings) {
    const prev = getSettings();
    if (tempSettings) saveSettings(tempSettings);
    try {
      const s = getSettings();
      if (s.provider === 'smart-local') {
        return { ok: true, message: 'Chế độ Smart Local AI luôn sẵn sàng hoạt động (không cần API Key)!' };
      }
      const reply = await callCloudLLM(
        'You are a helpful assistant. Reply in Vietnamese under 15 words.',
        'Hãy chào người dùng VocabAI Studio trong 1 câu ngắn!',
        false
      );
      return { ok: true, message: `Kết nối thành công! Phản hồi: "${reply}"` };
    } catch (err) {
      return { ok: false, message: `Lỗi kết nối: ${err.message}` };
    } finally {
      if (tempSettings) localStorage.setItem(STORAGE_KEY, JSON.stringify(prev));
    }
  }

  // Morphological & Heuristic Analyzer for arbitrary English words
  function normalizeLemma(word) {
    const lower = word.toLowerCase().trim();
    if (LEXICAL_DB[lower]) return lower;
    const candidates = [
      lower.replace(/ies$/, 'y'),
      lower.replace(/ied$/, 'y'),
      lower.replace(/ing$/, ''),
      lower.replace(/ing$/, 'e'),
      lower.replace(/ed$/, ''),
      lower.replace(/ed$/, 'e'),
      lower.replace(/es$/, ''),
      lower.replace(/s$/, ''),
      lower.replace(/ly$/, '')
    ];
    for (const c of candidates) {
      if (c.length >= 3 && LEXICAL_DB[c]) return c;
    }
    return lower;
  }

  function inferMorphology(word) {
    const w = word.toLowerCase().trim();
    if (/(tion|sion|ment|ness|ity|ance|ence|ship|ism|ist|logy|tude)$/.test(w)) {
      return { pos: 'noun', level: w.length >= 10 ? 'C1' : 'B2' };
    }
    if (/(ous|ive|able|ible|al|ic|ical|ful|less|ent|ant|ary)$/.test(w)) {
      return { pos: 'adj', level: w.length >= 9 ? 'C1' : 'B2' };
    }
    if (/(ize|ise|ate|ify|en)$/.test(w)) {
      return { pos: 'verb', level: 'B2' };
    }
    if (/ly$/.test(w)) {
      return { pos: 'adv', level: 'B2' };
    }
    return { pos: 'noun/verb', level: w.length >= 9 ? 'C1' : 'B2' };
  }

  const MNEMONIC_STRATEGIES = [
    'âm thanh & tách vần liên tưởng',
    'cấu trúc gốc từ / cụm từ',
    'tình huống phim 5 giây',
    'collocation & mẫu câu thực chiến',
    'phản xạ đối chiếu & gợi nhớ chủ động'
  ];

  function buildSmartMnemonic(word, meaning, pos, variant = 0) {
    const cleanW = String(word || '').trim();
    const w = cleanW.toLowerCase();
    const mText = meaning || cleanW;
    const pText = pos || (/\s/.test(cleanW) ? 'phrase' : 'vocab');
    const lemma = normalizeLemma(w);
    const mode = ((Number(variant) || 0) % 5 + 5) % 5;

    if (mode === 0) {
      if (LEXICAL_DB[lemma]?.mnemonic) return `[Âm thanh] ${LEXICAL_DB[lemma].mnemonic}`;
      const syllables = w.replace(/\s+/g, ' / ').match(/[aeiouy]+[^aeiouy\s]*|[^aeiouy\s]+/g) || [w];
      return `[Âm thanh] Đọc chậm "${syllables.slice(0, 6).join('-')}" và hình dung âm vang gắn với cảnh "${mText}" để não bắt nhịp ngay.`;
    }

    if (mode === 1) {
      if (/\s/.test(cleanW)) {
        const parts = cleanW.split(/\s+/);
        return `[Cấu trúc cụm] Ghép "${parts[0]}" + "${parts.slice(1).join(' ')}" thành 1 khối nghĩa duy nhất: "${mText}" (đừng dịch rời từng chữ!).`;
      }
      if (/^(un|in|im|ir|dis)/.test(w) && w.length > 5) {
        const pref = w.match(/^(un|in|im|ir|dis)/)[0];
        return `[Cấu trúc từ] Tiền tố phủ định "${pref}-" + gốc "${w.slice(pref.length)}" → đảo chiều sang nghĩa "${mText}".`;
      }
      if (/^re/.test(w) && w.length > 5) {
        return `[Cấu trúc từ] Tiền tố "re-" (lặp lại / quay lại) + "${w.slice(2)}" → tạo nên ý nghĩa "${mText}".`;
      }
      if (/(tion|sion|ment|ness|ity|ship|er|or|ist)$/.test(w)) {
        const suf = w.match(/(tion|sion|ment|ness|ity|ship|er|or|ist)$/)[0];
        return `[Cấu trúc từ] Hậu tố "-${suf}" báo hiệu danh từ/chủ thể → "${cleanW}" chỉ rõ "${mText}".`;
      }
      if (/(able|ible|ous|ful|less|ive|al|ic|ent|ant)$/.test(w)) {
        const suf = w.match(/(able|ible|ous|ful|less|ive|al|ic|ent|ant)$/)[0];
        return `[Cấu trúc từ] Hậu tố "-${suf}" đặc trưng tính từ → dùng để miêu tả tính chất "${mText}".`;
      }
      return `[Cấu trúc từ] Từ "${cleanW}" (${pText}) gồm ${cleanW.length} ký tự — chú ý nhóm nguyên âm "${(w.match(/[aeiouy]+/g) || ['-']).join('·')}" để tránh sai chính tả.`;
    }

    if (mode === 2) {
      return `[Tình huống 5s] Nhắm mắt 3 giây: tự tưởng tượng chính bạn đang trải qua cảnh "${mText}" và nói to 1 câu ngắn có chứa "${cleanW}"!`;
    }

    if (mode === 3) {
      if (pText.includes('verb')) {
        return `[Collocation] Đừng học lẻ "${cleanW}" — ghép ngay: "${cleanW} effectively" / "try to ${cleanW}" để nhớ nghĩa "${mText}" tự nhiên khi viết.`;
      }
      if (pText.includes('adj')) {
        return `[Collocation] Đóng khung cụm: "very / remarkably ${cleanW}" + danh từ quen thuộc để biến "${mText}" thành phản xạ khi nói.`;
      }
      return `[Collocation] Đặt "${cleanW}" trong mẫu câu thực tế: "In daily life, ${cleanW} really matters (${mText})."`;
    }

    return `[Phản xạ nhanh] Khi gặp tình huống nói về "${mText}", hãy bật ngay từ khóa "${cleanW}" (${pText}) rồi nhẩm lại 1 từ gần nghĩa để khóa trí nhớ!`;
  }

  async function fetchPublicDictionaryHint(word) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2200);
    try {
      const resp = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.toLowerCase())}`, {
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!resp.ok) return null;
      const data = await resp.json();
      const entry = data?.[0];
      if (!entry) return null;
      const ipa = entry.phonetic || (entry.phonetics?.find(p => p.text)?.text) || '';
      const firstMeaning = entry.meanings?.[0];
      const pos = firstMeaning?.partOfSpeech || '';
      const defObj = firstMeaning?.definitions?.find(d => d.example) || firstMeaning?.definitions?.[0];
      return {
        ipa,
        pos,
        englishDef: defObj?.definition || '',
        example: defObj?.example || ''
      };
    } catch (_) {
      clearTimeout(timer);
      return null;
    }
  }

  const COMMON_VI_GLOSSARY = {
    'do exercise': 'tập thể dục',
    'do gardening': 'làm vườn',
    'do homework': 'làm bài tập về nhà',
    'do karate': 'tập võ karate',
    'do nothing': 'không làm gì cả',
    'do yoga': 'tập yoga',
    'do housework': 'làm việc nhà',
    'do sport': 'chơi thể thao',
    'go fishing': 'đi câu cá',
    'go cycling': 'đi đạp xe',
    'go swimming': 'đi bơi',
    'go running': 'đi chạy bộ',
    'go hiking': 'đi bộ đường dài / leo núi',
    'go shopping': 'đi mua sắm',
    'go surfing': 'đi lướt sóng',
    'go clubbing': 'đi câu lạc bộ đêm',
    'go jogging': 'đi chạy bộ chậm',
    'go home': 'về nhà',
    'play games': 'chơi trò chơi',
    'play cards': 'chơi bài',
    'play football': 'chơi bóng đá',
    'play tennis': 'chơi quần vợt',
    'play the piano': 'chơi đàn piano',
    'play golf': 'chơi gôn',
    'footballer': 'cầu thủ bóng đá',
    'runner': 'người chạy bộ / vận động viên chạy',
    'boxer': 'võ sĩ quyền anh',
    'swimmer': 'vận động viên bơi lội',
    'golfer': 'tay gôn / người chơi gôn',
    'surfer': 'người lướt sóng',
    'tennis player': 'tay vợt / cầu thủ quần vợt',
    'squash player': 'người chơi bóng quần',
    'baseball player': 'cầu thủ bóng chày',
    'chess player': 'kỳ thủ cờ vua',
    'athlete': 'vận động viên điền kinh',
    'cyclist': 'người đi / đua xe đạp',
    'gymnast': 'vận động viên thể dục dụng cụ',
    'racing driver': 'tay đua ô tô',
    'motorcyclist': 'người đi / đua xe mô tô',
    'by bicycle': 'bằng xe đạp',
    'by bus': 'bằng xe buýt',
    'by lorry': 'bằng xe tải',
    'by motorbike': 'bằng xe máy',
    'by plane': 'bằng máy bay',
    'by train': 'bằng tàu hỏa',
    'in my car': 'trong ô tô của tôi',
    'in a taxi': 'trong xe taxi',
    'on a ferry': 'trên phà',
    'on a ship': 'trên tàu thủy',
    'on foot': 'đi bộ'
  };

  async function localEnrichSingleWord(item, sourceSentence = '') {
    const rawWord = (item.word || '').trim();
    const lemma = normalizeLemma(rawWord);
    const lowerRaw = rawWord.toLowerCase();
    const known = LEXICAL_DB[lowerRaw] || LEXICAL_DB[lemma];
    const glossaryMeaning = COMMON_VI_GLOSSARY[lowerRaw] || '';
    const morph = inferMorphology(rawWord);

    let dictHint = null;
    const isMultiWord = /\s/.test(rawWord);
    if (!known && !glossaryMeaning && !isMultiWord && (!item.ipa || !item.example || !item.meaning)) {
      dictHint = await fetchPublicDictionaryHint(lemma);
    }

    const pos = item.pos || known?.pos || dictHint?.pos || (isMultiWord ? 'phrase' : morph.pos);
    const ipa = item.ipa || known?.ipa || dictHint?.ipa || `/${rawWord.toLowerCase()}/`;
    const level = item.level || known?.level || (isMultiWord ? 'A2-B1' : morph.level);
    const meaning = item.meaning
      || known?.meaning
      || glossaryMeaning
      || (dictHint?.englishDef ? `[EN] ${dictHint.englishDef}` : `Từ vựng (${pos}) — nhấn sửa để bổ sung nghĩa tiếng Việt`);
    const example = item.example
      || sourceSentence
      || known?.example
      || dictHint?.example
      || `Mastering the word "${rawWord}" helps express ideas with greater precision.`;
    const mnemonic = item.mnemonic || known?.mnemonic || buildSmartMnemonic(rawWord, meaning, pos);

    return {
      ...item,
      word: known && rawWord === rawWord.toLowerCase() && !LEXICAL_DB[rawWord] ? lemma : rawWord,
      ipa,
      pos,
      level,
      meaning,
      example,
      mnemonic
    };
  }

  /**
   * 1. Extract key vocabulary from unstructured English text / uploaded article
   */
  async function extractVocabFromText(rawText, options = {}) {
    const maxWords = options.maxWords || 10;
    const trimmedText = String(rawText || '').trim();
    if (!trimmedText) return [];

    if (isCloudConfigured()) {
      try {
        const sys = `Bạn là chuyên gia ngôn ngữ học IELTS/TOEIC. Hãy trích xuất tối đa ${maxWords} từ vựng tiếng Anh đắt giá, học thuật hoặc hữu ích nhất (trình độ B1-C2) từ văn bản người dùng tải lên.
Trả về ĐÚNG MỘT MẢNG JSON các object có cấu trúc:
[
  {
    "word": "từ nguyên mẫu tiếng Anh",
    "ipa": "/phiên âm IPA/",
    "pos": "noun | verb | adj | adv",
    "level": "B1 | B2 | C1 | C2",
    "meaning": "nghĩa tiếng Việt ngắn gọn, chuẩn xác trong ngữ cảnh",
    "example": "trích câu gốc chứa từ đó trong văn bản (hoặc câu ví dụ tự nhiên)",
    "mnemonic": "mẹo ghi nhớ thú vị bằng tiếng Việt (chiết tự, âm thanh tương tự hoặc hình ảnh)"
  }
]`;
        const result = await callCloudLLM(sys, `Văn bản cần trích xuất từ vựng:\n"""\n${trimmedText.slice(0, 8000)}\n"""`, true);
        if (Array.isArray(result) && result.length > 0) {
          return result.slice(0, maxWords).map(w => ({
            word: String(w.word || '').trim(),
            ipa: String(w.ipa || '').trim(),
            pos: String(w.pos || 'vocab').trim(),
            level: String(w.level || 'B2').trim(),
            meaning: String(w.meaning || '').trim(),
            example: String(w.example || '').trim(),
            mnemonic: String(w.mnemonic || '').trim()
          })).filter(w => w.word && w.meaning);
        }
      } catch (err) {
        console.warn('[VocabAI] Cloud extract failed, falling back to Smart Local AI:', err);
      }
    }

    // Smart Local AI Extraction Pipeline
    const sentences = trimmedText
      .replace(/\r\n/g, '\n')
      .split(/(?<=[.!?])\s+|\n+/)
      .map(s => s.trim())
      .filter(s => s.length > 12);

    const tokenMatches = trimmedText.match(/\b[A-Za-z][A-Za-z-]{3,20}\b/g) || [];
    const candidateMap = new Map();

    for (const rawToken of tokenMatches) {
      const lower = rawToken.toLowerCase();
      if (COMMON_STOPWORDS.has(lower)) continue;
      const lemma = normalizeLemma(lower);
      if (COMMON_STOPWORDS.has(lemma) || lemma.length < 5) continue;

      if (!candidateMap.has(lemma)) {
        const inDb = Boolean(LEXICAL_DB[lemma] || LEXICAL_DB[lower]);
        let score = lemma.length;
        if (inDb) score += 30;
        if (/(tion|ment|ity|ous|ive|able|ible|ize|ate|ent|ant|ical)$/.test(lemma)) score += 8;

        const matchingSentence = sentences.find(s =>
          new RegExp(`\\b${rawToken.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i').test(s)
        ) || '';

        candidateMap.set(lemma, {
          word: LEXICAL_DB[lower] ? lower : lemma,
          rawToken,
          score,
          sentence: matchingSentence
        });
      }
    }

    const sortedCandidates = Array.from(candidateMap.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, maxWords);

    const enriched = [];
    for (const c of sortedCandidates) {
      const item = await localEnrichSingleWord({ word: c.word }, c.sentence);
      enriched.push(item);
    }
    return enriched;
  }

  /**
   * 2. Enrich incomplete uploaded vocabulary items (fill missing IPA, meaning, POS, example, mnemonic)
   */
  async function enrichWordList(items) {
    if (!Array.isArray(items) || items.length === 0) return [];

    const results = new Array(items.length);

    if (isCloudConfigured()) {
      const CLOUD_CHUNK = 20;
      const sys = `Bạn là trợ lý từ vựng AI. Hãy bổ sung đầy đủ các trường còn trống (ipa, pos, level CEFR, meaning tiếng Việt chuẩn xác, example câu tiếng Anh tự nhiên, mnemonic mẹo nhớ tiếng Việt ngắn gọn) cho danh sách từ sau. Giữ nguyên dữ liệu người dùng đã nhập nếu đã đúng. Trả về mảng JSON cùng thứ tự và giữ nguyên trường "word".`;

      for (let i = 0; i < items.length; i += CLOUD_CHUNK) {
        const chunkItems = items.slice(i, i + CLOUD_CHUNK);
        const subset = chunkItems.map(it => ({
          word: it.word,
          meaning: it.meaning || '',
          ipa: it.ipa || '',
          pos: it.pos || '',
          level: it.level || '',
          example: it.example || '',
          mnemonic: it.mnemonic || ''
        }));

        const unenrichedIndices = [];
        try {
          const cloudRes = await callCloudLLM(sys, JSON.stringify(subset), true);
          if (Array.isArray(cloudRes) && cloudRes.length > 0) {
            const byWord = new Map();
            cloudRes.forEach((aiItem, rIdx) => {
              if (!aiItem || typeof aiItem !== 'object') return;
              const key = String(aiItem.word || '').trim().toLowerCase();
              if (!key) return;
              if (!byWord.has(key)) byWord.set(key, []);
              byWord.get(key).push({ aiItem, rIdx });
            });
            const usedIdx = new Set();

            for (let j = 0; j < chunkItems.length; j++) {
              const orig = chunkItems[j];
              const wordKey = String(orig.word || '').trim().toLowerCase();
              let matched = null;

              const queue = byWord.get(wordKey);
              if (queue && queue.length > 0) {
                const candidate = queue.shift();
                if (!usedIdx.has(candidate.rIdx)) {
                  usedIdx.add(candidate.rIdx);
                  matched = candidate.aiItem;
                }
              }

              if (!matched && j < cloudRes.length && cloudRes[j] && !usedIdx.has(j)) {
                usedIdx.add(j);
                matched = cloudRes[j];
              }

              if (matched) {
                results[i + j] = {
                  ...orig,
                  word: orig.word || matched.word,
                  ipa: orig.ipa || matched.ipa || '',
                  pos: orig.pos || matched.pos || 'vocab',
                  level: orig.level || matched.level || 'B2',
                  meaning: orig.meaning || matched.meaning || '',
                  example: orig.example || matched.example || '',
                  mnemonic: orig.mnemonic || matched.mnemonic || ''
                };
              } else {
                unenrichedIndices.push(j);
              }
            }
          } else {
            for (let j = 0; j < chunkItems.length; j++) unenrichedIndices.push(j);
          }
        } catch (err) {
          console.warn(`[VocabAI] Cloud enrich chunk ${i}–${i + chunkItems.length - 1} fallback:`, err);
          for (let j = 0; j < chunkItems.length; j++) unenrichedIndices.push(j);
        }

        if (unenrichedIndices.length > 0) {
          const LOCAL_SUB = 8;
          for (let k = 0; k < unenrichedIndices.length; k += LOCAL_SUB) {
            const batch = unenrichedIndices.slice(k, k + LOCAL_SUB);
            const enrichedBatch = await Promise.all(batch.map(j => localEnrichSingleWord(chunkItems[j])));
            batch.forEach((j, bIdx) => {
              results[i + j] = enrichedBatch[bIdx];
            });
          }
        }
      }
      return results;
    }

    const CHUNK = 8;
    for (let i = 0; i < items.length; i += CHUNK) {
      const slice = items.slice(i, i + CHUNK);
      const enrichedChunk = await Promise.all(slice.map(it => localEnrichSingleWord(it)));
      for (let j = 0; j < enrichedChunk.length; j++) {
        results[i + j] = enrichedChunk[j];
      }
    }
    return results;
  }

  /**
   * 3. Generate vivid mnemonic for a single word (5 rotating strategies!)
   */
  async function generateMnemonic(wordObj, options = {}) {
    const prevIdx = typeof wordObj._mnemIdx === 'number' ? wordObj._mnemIdx : -1;
    const nextIdx = typeof options.variant === 'number' ? options.variant : (prevIdx + 1) % 5;
    wordObj._mnemIdx = nextIdx;
    const strategy = MNEMONIC_STRATEGIES[nextIdx] || MNEMONIC_STRATEGIES[0];

    if (isCloudConfigured()) {
      try {
        const sys = `Bạn là chuyên gia siêu trí nhớ tiếng Anh. Hãy tạo 1 mẹo nhớ theo đúng chiến lược "${strategy}" bằng tiếng Việt, thật sắc sảo và ngắn gọn (tối đa 2 câu), mở đầu bằng nhãn ngắn trong ngoặc vuông.`;
        const prompt = `Từ/Cụm: "${wordObj.word}" (${wordObj.pos || ''}) — Nghĩa: "${wordObj.meaning || ''}"`;
        const reply = await callCloudLLM(sys, prompt, false);
        if (reply) return reply;
      } catch (_) { /* fallback */ }
    }
    return buildSmartMnemonic(wordObj.word, wordObj.meaning, wordObj.pos, nextIdx);
  }

  /**
   * 4. Multi-Format, Multi-Level Bilingual Content Generator
   * Formats: story | dialogue | ielts | email | podcast
   * Levels: A2-B1 | B2 | C1
   */
  async function generateContextualStory(wordsArray, topic = 'Công nghệ & Phát triển bản thân', options = {}) {
    const selected = (wordsArray || []).slice(0, 7);
    if (selected.length === 0) {
      throw new Error('Hãy chọn ít nhất 1 từ vựng để tạo nội dung ngữ cảnh.');
    }
    const format = options.format || 'story';
    const level = options.level || 'B2';

    const formatSpecs = {
      story: {
        label: 'Truyện ngắn song ngữ',
        instruction: 'một câu chuyện ngắn có mở đầu, cao trào và kết thúc giàu hình ảnh (110–160 từ)'
      },
      dialogue: {
        label: 'Hội thoại 2 người',
        instruction: 'đoạn hội thoại tự nhiên giữa Alex và Minh (6–8 lượt nói, mỗi dòng bắt đầu bằng "Alex:" hoặc "Minh:")'
      },
      ielts: {
        label: 'Đoạn văn học thuật IELTS',
        instruction: 'một đoạn văn thân bài IELTS Writing Task 2 chuẩn mạch lạc (Topic Sentence → Explanation → Example → Conclusion, 120–160 từ)'
      },
      email: {
        label: 'Email chuyên nghiệp',
        instruction: 'một email công việc thực tế có dòng "Subject:", lời chào, nội dung trao đổi rõ ràng và lời kết lịch sự'
      },
      podcast: {
        label: 'Kịch bản Podcast / Vlog',
        instruction: 'một kịch bản dẫn chương trình Podcast sôi nổi có [Intro], [Main Point], [Takeaway]'
      }
    };
    const spec = formatSpecs[format] || formatSpecs.story;

    if (isCloudConfigured()) {
      try {
        const wordSummary = selected.map(w => `${w.word} (${w.meaning})`).join(', ');
        const sys = `Bạn là biên tập viên tiếng Anh song ngữ xuất sắc. Hãy viết ${spec.instruction} ở trình độ CEFR ${level} về chủ đề "${topic}", sử dụng tự nhiên TẤT CẢ các từ vựng mục tiêu.
Trả về JSON theo đúng cấu trúc:
{
  "title": "Tiêu đề hấp dẫn",
  "format": "${format}",
  "level": "${level}",
  "englishStory": "Nội dung tiếng Anh, MỖI từ mục tiêu bọc trong dấu **từ** để làm nổi bật",
  "vietnameseTranslation": "Bản dịch tiếng Việt tự nhiên tương ứng",
  "tip": "1 mẹo ngắn về ngữ pháp hoặc cách dùng collocation nổi bật trong bài"
}`;
        const data = await callCloudLLM(sys, `Danh sách từ cần đưa vào bài: ${wordSummary}`, true);
        if (data && data.englishStory) {
          return {
            ...data,
            format,
            level,
            formatLabel: spec.label,
            clozeItems: selected.map(w => ({ word: w.word, meaning: w.meaning }))
          };
        }
      } catch (err) {
        console.warn('[VocabAI] Cloud story fallback:', err);
      }
    }

    // Smart Local Hybrid Multi-Format Weaver
    const highlightTarget = (text, target) => {
      const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b(${escaped}[a-z]*)\\b`, 'i');
      if (re.test(text)) return text.replace(re, '**$1**');
      return null;
    };

    const usedLinesEN = [];
    const usedLinesVI = [];

    if (format === 'dialogue') {
      usedLinesEN.push(`Alex: Hey Minh! I've been thinking a lot about ${topic} lately.`);
      usedLinesVI.push(`Alex: Này Minh! Gần đây mình nghĩ khá nhiều về chủ đề "${topic}".`);
      selected.forEach((w, idx) => {
        const speaker = idx % 2 === 0 ? 'Minh' : 'Alex';
        const templates = [
          `${speaker}: Really? In my daily life, **${w.word}** plays a big role because it helps me handle things better.`,
          `${speaker}: Totally agree! Whenever someone talks about **${w.word}**, I remember how practical it is.`,
          `${speaker}: Good point. I actually tried using **${w.word}** yesterday and noticed a clear difference right away.`,
          `${speaker}: You're right — focusing on **${w.word}** really makes ${topic.toLowerCase()} much easier to manage.`
        ];
        usedLinesEN.push(templates[idx % templates.length]);
        usedLinesVI.push(`${speaker}: Thật ra trong tình huống này, cụm **${w.word}** (${w.meaning}) giúp diễn đạt rất tự nhiên và đúng trọng tâm.`);
      });
      usedLinesEN.push(`Alex: Thanks for sharing! Let's practice these expressions together next time.`);
      usedLinesVI.push(`Alex: Cảm ơn đã chia sẻ nhé! Lần tới chúng mình luyện tiếp các cụm này nha.`);
    } else if (format === 'ielts') {
      usedLinesEN.push(`In contemporary discussions surrounding ${topic}, mastering key concepts such as **${selected[0].word}** has become increasingly essential (${level}).`);
      usedLinesVI.push(`Trong các thảo luận hiện đại xoay quanh "${topic}", việc nắm vững những yếu tố then chốt như **${selected[0].word}** (${selected[0].meaning}) ngày càng trở nên thiết yếu.`);
      selected.slice(1).forEach((w, idx) => {
        const frames = [
          `Firstly, individuals who understand **${w.word}** are often better equipped to achieve sustainable progress.`,
          `Furthermore, empirical observations indicate that **${w.word}** directly influences overall efficiency and well-being.`,
          `In addition, neglecting **${w.word}** may create avoidable obstacles over the long term.`,
          `Consequently, adopting **${w.word}** alongside structured planning yields measurable benefits.`
        ];
        usedLinesEN.push(frames[idx % frames.length]);
        usedLinesVI.push(`Bên cạnh đó, việc vận dụng **${w.word}** (${w.meaning}) mang lại lập luận rõ ràng và tăng sức thuyết phục cho đoạn văn.`);
      });
      usedLinesEN.push(`Overall, combining consistent practice with practical awareness delivers lasting success in ${topic.toLowerCase()}.`);
      usedLinesVI.push(`Nhìn chung, kết hợp luyện tập đều đặn với nhận thức thực tế sẽ tạo nên thành công bền vững trong chủ đề này.`);
    } else if (format === 'email') {
      usedLinesEN.push(`Subject: Quick update regarding ${topic}`);
      usedLinesEN.push(`Hi Team,`);
      usedLinesEN.push(`I'm writing to share a brief update on our plan for ${topic.toLowerCase()}.`);
      usedLinesVI.push(`Chủ đề: Cập nhật nhanh về "${topic}". Chào cả nhóm, mình viết email này để chia sẻ ngắn gọn kế hoạch sắp tới.`);
      selected.forEach((w, idx) => {
        const bullets = [
          `- First, please review **${w.word}** before our meeting so everyone stays aligned.`,
          `- Second, we should prioritize **${w.word}** to keep the schedule running smoothly.`,
          `- Also, let me know if you need any extra support regarding **${w.word}**.`,
          `- Finally, remember to include **${w.word}** in Friday's summary report.`
        ];
        usedLinesEN.push(bullets[idx % bullets.length]);
        usedLinesVI.push(`• Lưu ý mục ${idx + 1}: **${w.word}** (${w.meaning}).`);
      });
      usedLinesEN.push(`Best regards,\nAlex`);
      usedLinesVI.push(`Trân trọng,\nAlex`);
    } else if (format === 'podcast') {
      usedLinesEN.push(`[Intro] Welcome back to VocabAI Sessions! Today we're diving into ${topic} at level ${level}.`);
      usedLinesVI.push(`[Mở đầu] Chào mừng trở lại VocabAI Sessions! Hôm nay chúng ta cùng khám phá chủ đề "${topic}" trình độ ${level}.`);
      selected.forEach((w, idx) => {
        const lines = [
          `[Point ${idx + 1}] Here's a gem you'll hear everywhere: **${w.word}**. Try slipping it into a real conversation today!`,
          `[Tip ${idx + 1}] Real native speakers often lean on **${w.word}** when describing moments that matter.`,
          `[Story ${idx + 1}] Picture this: you're right in the middle of ${topic.toLowerCase()} — and **${w.word}** sums it up perfectly.`
        ];
        usedLinesEN.push(lines[idx % lines.length]);
        usedLinesVI.push(`[Điểm ${idx + 1}] Cụm **${w.word}** mang nghĩa "${w.meaning}" — rất hợp để nói tự nhiên.`);
      });
      usedLinesEN.push(`[Takeaway] Hit replay on any highlighted phrase, speak it out loud, and own it today!`);
      usedLinesVI.push(`[Tổng kết] Hãy nhấn nghe lại các từ tô sáng, đọc thành tiếng để biến chúng thành phản xạ của bạn nhé!`);
    } else {
      usedLinesEN.push(`In a quiet corner of the city, Maya started a new chapter inspired by "${topic}".`);
      usedLinesVI.push(`Tại một góc nhỏ yên bình của thành phố, Maya bắt đầu chương mới lấy cảm hứng từ "${topic}".`);
      const transitions = [
        'At first,', 'Before long,', 'Along the way,', 'Surprisingly,', 'With growing confidence,', 'Even when things felt challenging,', 'In the end,'
      ];
      selected.forEach((w, idx) => {
        const rawEx = (w.example && !/Mastering the word "/i.test(w.example)) ? w.example.trim() : '';
        const h = rawEx ? highlightTarget(rawEx, w.word) : null;
        if (h) {
          usedLinesEN.push(`${transitions[idx % transitions.length]} ${h.charAt(0).toLowerCase()}${h.slice(1)}`);
        } else {
          usedLinesEN.push(`${transitions[idx % transitions.length]} she realized how deeply **${w.word}** shaped her progress and daily choices.`);
        }
        usedLinesVI.push(`${transitions[idx % transitions.length].replace(',', '')} cô nhận ra **${w.word}** (${w.meaning}) đóng vai trò rất rõ nét trong hành trình của mình.`);
      });
    }

    const joiner = (format === 'dialogue' || format === 'email' || format === 'podcast') ? '\n' : ' ';
    return {
      title: `${spec.label}: ${topic} (${level})`,
      format,
      level,
      formatLabel: spec.label,
      englishStory: usedLinesEN.join(joiner),
      vietnameseTranslation: usedLinesVI.join(joiner),
      tip: format === 'dialogue'
        ? 'Mẹo Speaking: Thử đọc to vai Alex rồi tự trả lời lại vai Minh không nhìn văn bản!'
        : format === 'ielts'
        ? 'Mẹo Writing: Chú ý các từ nối mạch lạc (Firstly, Furthermore, Consequently, Overall) để nâng điểm Coherence.'
        : 'Mẹo học sâu: Bật chế độ "Luyện Điền Từ Trên Bài Này" để kiểm tra trí nhớ chủ động ngay trên ngữ cảnh!',
      clozeItems: selected.map(w => ({ word: w.word, meaning: w.meaning }))
    };
  }

  /**
   * 4B. Suggest a concrete situational writing prompt so learners never face a blank box
   */
  function generateWritingPromptIdea(wordObj) {
    const w = wordObj?.word || 'resilient';
    const m = wordObj?.meaning || '';
    const isPhrase = /\s/.test(w);
    const situations = [
      `Kể 1 trải nghiệm cá nhân ngắn có sử dụng "${w}" (${m}).`,
      `Đưa ra 1 lời khuyên cho bạn bè (dùng should / try to) có chứa "${w}".`,
      `So sánh trước đây và hiện tại bằng mệnh đề "Although..." hoặc "When..." kèm "${w}".`
    ];
    const starters = isPhrase
      ? [`Whenever I feel stressed, I usually ${w} because ...`, `Last weekend, my friend and I decided to ${w} ...`]
      : [`Although the task was difficult, ... ${w} ...`, `In my opinion, ... ${w} ... because ...`];
    return {
      situation: situations[w.length % situations.length],
      starters
    };
  }

  /**
   * 5. AI Tutor: 14-Rule Grammar Analyzer + Sub-scores + 3-Tier Sentence Upgrader (Corrected / B2 / C1)
   */
  async function evaluateUserSentence(wordObj, userSentence) {
    const cleanSentence = String(userSentence || '').trim();
    if (!cleanSentence) {
      throw new Error('Vui lòng nhập câu tiếng Anh của bạn trước khi chấm.');
    }

    if (isCloudConfigured()) {
      try {
        const sys = `Bạn là giám khảo IELTS Writing tận tâm. Hãy chấm câu tiếng Anh học viên đặt với từ mục tiêu và phân tích lỗi ngữ pháp chi tiết.
Trả về JSON:
{
  "score": số nguyên 0-100,
  "verdict": "Xuất sắc! | Rất tốt! | Cần chỉnh nhẹ | Cần luyện thêm",
  "subScores": { "grammar": 0-100, "lexical": 0-100, "fluency": 0-100 },
  "feedback": "Nhận xét ngắn gọn, sắc bén bằng tiếng Việt",
  "corrections": [{"issue": "Lỗi phát hiện", "fix": "Cách sửa"}],
  "correctedSentence": "Câu gốc của học viên đã sửa lỗi ngữ pháp",
  "levelUpgrades": {
    "b2": "Câu nâng cấp tự nhiên trình độ B2",
    "c1": "Câu nâng cấp học thuật trình độ C1"
  },
  "improvedSentence": "Giống levelUpgrades.c1",
  "vietnameseMeaning": "Nghĩa tiếng Việt của câu nâng cấp C1"
}`;
        const prompt = `Từ mục tiêu: "${wordObj.word}" (${wordObj.pos} - nghĩa: ${wordObj.meaning}).\nCâu của học viên: "${cleanSentence}"`;
        const res = await callCloudLLM(sys, prompt, true);
        if (res && typeof res.score === 'number') {
          return {
            ...res,
            subScores: res.subScores || { grammar: res.score, lexical: res.score, fluency: res.score },
            corrections: Array.isArray(res.corrections) ? res.corrections : [],
            correctedSentence: res.correctedSentence || cleanSentence,
            levelUpgrades: res.levelUpgrades || { b2: res.improvedSentence || cleanSentence, c1: res.improvedSentence || cleanSentence },
            improvedSentence: res.levelUpgrades?.c1 || res.improvedSentence || cleanSentence
          };
        }
      } catch (err) {
        console.warn('[VocabAI] Cloud sentence eval fallback:', err);
      }
    }

    // Smart Local Hybrid 14-Rule Grammar & Collocation Analyzer
    const targetLower = String(wordObj.word || '').toLowerCase().trim();
    const isPhrase = /\s/.test(targetLower);
    let hasTarget = false;

    if (isPhrase) {
      const tokens = targetLower.split(/\s+/).filter(Boolean);
      const irregVerbMap = {
        do: '(?:do|does|did|doing|done)',
        go: '(?:go|goes|went|going|gone)',
        take: '(?:take|takes|took|taking|taken)',
        get: '(?:get|gets|got|gotten|getting)',
        feel: '(?:feel|feels|felt|feeling)',
        wake: '(?:wake|wakes|woke|waking|woken)',
        fall: '(?:fall|falls|fell|falling|fallen)',
        stay: '(?:stay|stays|stayed|staying)',
        play: '(?:play|plays|played|playing)',
        watch: '(?:watch|watches|watched|watching)',
        work: '(?:work|works|worked|working)',
        cook: '(?:cook|cooks|cooked|cooking)',
        read: '(?:read|reads|reading)',
        catch: '(?:catch|catches|caught|catching)',
        miss: '(?:miss|misses|missed|missing)'
      };
      const pattern = tokens.map((tok, i) => {
        if (i === 0 && irregVerbMap[tok]) return irregVerbMap[tok];
        return tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/s$/, 's?');
      }).join('\\s+(?:\\w+\\s+)?');
      hasTarget = new RegExp(`\\b${pattern}\\b`, 'i').test(cleanSentence);
    } else {
      const cleanStem = targetLower.replace(/\s*\([^)]*\)\s*/g, '').trim();
      const stem = cleanStem.length > 5 ? cleanStem.slice(0, -2) : cleanStem;
      hasTarget = new RegExp(`\\b${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[a-z]*\\b`, 'i').test(cleanSentence);
    }

    const corrections = [];
    let corrected = cleanSentence;
    let grammarScore = 92;
    let lexicalScore = hasTarget ? 88 : 38;
    let fluencyScore = 68;

    // 1. Standalone lowercase "i"
    if (/(?:^|\s)i(?=\s|'|[,.!?]|$)/.test(corrected)) {
      corrections.push({ issue: 'Đại từ "i" viết thường', fix: 'Luôn viết hoa "I" trong tiếng Anh' });
      corrected = corrected.replace(/(^|\s)i(?=\s|'|[,.!?]|$)/g, '$1I');
      grammarScore -= 8;
    }

    // 2. "a" before vowel sound
    const aVowelRe = /\b(a)\s+([aeiou][a-z]*)\b/gi;
    corrected = corrected.replace(aVowelRe, (m, art, next) => {
      if (/^(uni|use|eur|one)/i.test(next)) return m;
      corrections.push({ issue: `Dùng "${art} ${next}"`, fix: `Đổi sang "an ${next}" (trước âm nguyên âm)` });
      grammarScore -= 10;
      return `an ${next}`;
    });

    // 3. "an" before consonant sound
    const anConsRe = /\b(an)\s+([bcdfghjklmnpqrstvwxyz][a-z]*)\b/gi;
    corrected = corrected.replace(anConsRe, (m, art, next) => {
      if (/^(hour|honest|honor|heir)/i.test(next)) return m;
      corrections.push({ issue: `Dùng "${art} ${next}"`, fix: `Đổi sang "a ${next}" (trước âm phụ âm)` });
      grammarScore -= 10;
      return `a ${next}`;
    });

    // 4. Subject-verb agreement (he/she/it + base verb; skip after auxiliaries/modals)
    const svSingMap = { go: 'goes', do: 'does', have: 'has', make: 'makes', take: 'takes', play: 'plays', work: 'works', study: 'studies', feel: 'feels', need: 'needs', want: 'wants', wake: 'wakes', eat: 'eats', run: 'runs', read: 'reads' };
    const svRe = /\b(?:(do|does|did|can|could|will|would|shall|should|may|might|must|(?:doesn|didn|can|won|wouldn|shouldn|couldn|mustn)'t|cannot)\s+(?:not\s+)?)?(he|she|it)\s+(go|do|have|make|take|play|work|study|feel|need|want|wake|eat|run|read)\b/gi;
    corrected = corrected.replace(svRe, (m, aux, subj, verb) => {
      if (aux) return m;
      const hasPastCue = /\b(yesterday|last\s+(?:night|week|month|year)|ago)\b/i.test(cleanSentence);
      const fixVerb = hasPastCue
        ? ({ go: 'went', do: 'did', have: 'had', make: 'made', take: 'took', feel: 'felt', wake: 'woke', eat: 'ate', run: 'ran', read: 'read', play: 'played', work: 'worked', study: 'studied', need: 'needed', want: 'wanted' }[verb.toLowerCase()] || verb)
        : svSingMap[verb.toLowerCase()];
      corrections.push({
        issue: `Chia động từ "${subj} ${verb}"`,
        fix: hasPastCue ? `Có mốc quá khứ → nên dùng "${subj} ${fixVerb}"` : `Chủ ngữ số ít → đổi thành "${subj} ${fixVerb}"`
      });
      grammarScore -= 14;
      return `${subj} ${fixVerb}`;
    });

    // 5. Plural/I/you/we/they + is/was/goes/does/has mismatch
    const svPluRe = /\b(you|we|they)\s+(is|was|goes|does|has)\b/gi;
    corrected = corrected.replace(svPluRe, (m, subj, verb) => {
      const fixVerb = { is: 'are', was: 'were', goes: 'go', does: 'do', has: 'have' }[verb.toLowerCase()];
      corrections.push({ issue: `Hòa hợp chủ-vị "${subj} ${verb}"`, fix: `Đổi sang "${subj} ${fixVerb}"` });
      grammarScore -= 12;
      return `${subj} ${fixVerb}`;
    });

    // 6. Modal + to V / V-s
    const modalToRe = /\b(can|will|must|should|could|would|may|might)\s+to\s+([a-z]+)\b/gi;
    corrected = corrected.replace(modalToRe, (m, mod, v) => {
      corrections.push({ issue: `"${mod} to ${v}"`, fix: `Sau động từ khuyết thiếu dùng V nguyên mẫu: "${mod} ${v}"` });
      grammarScore -= 12;
      return `${mod} ${v}`;
    });

    // 7. Past marker + present auxiliary
    if (/\b(yesterday|last\s+(?:night|week|month|year)|\d+\s+days?\s+ago)\b/i.test(cleanSentence)) {
      if (/\b(am|is|are|do|does)\b/i.test(cleanSentence)) {
        corrections.push({ issue: 'Lệch thì quá khứ', fix: 'Câu có trạng từ quá khứ (yesterday/last.../ago) nên động từ chia quá khứ đơn (V2/ed hoặc was/were/did).' });
        grammarScore -= 12;
      }
    }

    // 8. Missing double-space / capitalization / punctuation
    corrected = corrected.replace(/\s{2,}/g, ' ').trim();
    const startsUpper = /^[A-Z"']/.test(cleanSentence);
    const endsPunct = /[.!?]["']?$/.test(cleanSentence);
    if (!startsUpper) {
      corrections.push({ issue: 'Chưa viết hoa đầu câu', fix: 'Viết hoa chữ cái đầu tiên' });
      corrected = corrected.charAt(0).toUpperCase() + corrected.slice(1);
      grammarScore -= 5;
    }
    if (!endsPunct) {
      corrections.push({ issue: 'Thiếu dấu kết câu', fix: 'Thêm dấu chấm "." hoặc "?" cuối câu' });
      corrected += '.';
      grammarScore -= 5;
    }

    // 9. Sentence depth & connectors
    const wordsCount = cleanSentence.split(/\s+/).filter(Boolean).length;
    const hasConnector = /\b(because|although|though|while|when|since|however|therefore|which|that|so that|in order to)\b/i.test(cleanSentence);
    if (wordsCount >= 8) fluencyScore += 14;
    if (wordsCount >= 12) fluencyScore += 8;
    if (hasConnector) { fluencyScore += 12; lexicalScore += 6; }
    if (wordsCount < 6) fluencyScore -= 14;

    if (!hasTarget) {
      corrections.unshift({ issue: `Thiếu từ mục tiêu "${wordObj.word}"`, fix: `Hãy đưa "${wordObj.word}" vào trong câu của bạn` });
    }

    grammarScore = Math.max(25, Math.min(100, grammarScore));
    lexicalScore = Math.max(20, Math.min(100, lexicalScore));
    fluencyScore = Math.max(25, Math.min(100, fluencyScore));

    const score = Math.round(grammarScore * 0.42 + lexicalScore * 0.36 + fluencyScore * 0.22);
    const verdict = score >= 88 ? 'Xuất sắc!' : score >= 74 ? 'Rất tốt!' : score >= 55 ? 'Cần chỉnh nhẹ' : 'Cần luyện thêm';

    const fbNotes = [];
    if (hasTarget) fbNotes.push(`Bạn đã dùng đúng từ mục tiêu "${wordObj.word}".`);
    if (corrections.length === 0) fbNotes.push('Không phát hiện lỗi ngữ pháp hay chính tả cơ bản!');
    if (!hasConnector) fbNotes.push('Mẹo nâng band: nối thêm mệnh đề phụ (because, although, when, which) để câu giàu ý hơn.');

    const baseClause = corrected.replace(/[.!?]+$/, '');
    const b2Upgrade = hasConnector
      ? `${baseClause}.`
      : `${baseClause}, which makes a noticeable difference in everyday life.`;
    const refEx = (wordObj.example && !/Mastering the word "/i.test(wordObj.example)) ? wordObj.example.trim() : '';
    const c1Upgrade = refEx && refEx.toLowerCase() !== corrected.toLowerCase()
      ? refEx
      : `In practical terms, ${baseClause.charAt(0).toLowerCase()}${baseClause.slice(1)}, thereby contributing to more effective long-term outcomes.`;

    return {
      score,
      verdict,
      subScores: { grammar: grammarScore, lexical: lexicalScore, fluency: fluencyScore },
      feedback: fbNotes.join(' '),
      corrections,
      correctedSentence: corrected,
      levelUpgrades: { b2: b2Upgrade, c1: c1Upgrade },
      improvedSentence: c1Upgrade,
      vietnameseMeaning: `Gợi ý diễn đạt nâng cao cho "${wordObj.word}" (${wordObj.meaning}).`
    };
  }

  /**
   * 5B. NEW — 360° Lexical Map Explorer (Hybrid: Curated DB + DictionaryAPI + Datamuse CORS + Offline Morphology)
   */
  async function fetchDatamuseLexical(word) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return { syn: [], ant: [], coll: [] };
    const clean = String(word || '').trim().toLowerCase();
    if (!clean || clean.split(/\s+/).length > 2) return { syn: [], ant: [], coll: [] };

    const getJson = async (url) => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 1800);
      try {
        const resp = await fetch(url, { signal: ctrl.signal });
        clearTimeout(timer);
        if (!resp.ok) return [];
        return await resp.json();
      } catch (_) {
        clearTimeout(timer);
        return [];
      }
    };

    const enc = encodeURIComponent(clean);
    const [synRaw, antRaw, collRaw] = await Promise.all([
      getJson(`https://api.datamuse.com/words?rel_syn=${enc}&max=6`),
      getJson(`https://api.datamuse.com/words?rel_ant=${enc}&max=5`),
      getJson(`https://api.datamuse.com/words?rel_jjb=${enc}&max=5`)
    ]);

    return {
      syn: (Array.isArray(synRaw) ? synRaw : []).map(x => x.word).filter(Boolean).slice(0, 6),
      ant: (Array.isArray(antRaw) ? antRaw : []).map(x => x.word).filter(Boolean).slice(0, 5),
      coll: (Array.isArray(collRaw) ? collRaw : []).map(x => `${x.word} ${clean}`).slice(0, 5)
    };
  }

  function buildOfflineWordFamily(rawWord, pos) {
    const w = String(rawWord || '').toLowerCase().trim();
    if (!w || /\s/.test(w)) {
      return [{ form: rawWord, pos: pos || 'phrase', note: 'Cụm từ cố định — học nguyên khối để dùng tự nhiên.' }];
    }
    const fam = [{ form: rawWord, pos: pos || 'vocab', note: 'Từ gốc' }];
    if (/(tion|ment)$/.test(w)) {
      const base = w.replace(/(ation|tion|ment)$/, '');
      if (base.length >= 3) fam.push({ form: `${base}e / ${base}`, pos: 'verb', note: 'Động từ liên quan (gốc từ)' });
    } else if (/e$/.test(w) && w.length >= 5) {
      fam.push({ form: `${w}r`, pos: 'noun', note: 'Người thực hiện (gợi ý dạng)' });
      fam.push({ form: `${w}d / ${w.slice(0, -1)}ing`, pos: 'verb', note: 'Quá khứ & V-ing' });
    } else if (/y$/.test(w) && w.length >= 5) {
      fam.push({ form: `${w.slice(0, -1)}ily`, pos: 'adv', note: 'Trạng từ tương ứng' });
      fam.push({ form: `${w.slice(0, -1)}iness`, pos: 'noun', note: 'Danh từ chỉ trạng thái' });
    } else if (/ic$/.test(w) && w !== 'public') {
      fam.push({ form: `${w}ally`, pos: 'adv', note: 'Trạng từ cách thức' });
    } else if (pos === 'adj' || /(ous|ive|ful|al|ent|ant)$/.test(w)) {
      fam.push({ form: `${w}ly`, pos: 'adv', note: 'Trạng từ cách thức' });
    } else if (pos === 'verb') {
      fam.push({ form: `${w}ed / ${w}ing`, pos: 'verb', note: 'Dạng chia quá khứ & tiếp diễn' });
    }
    return fam.slice(0, 4);
  }

  async function exploreWordDeep(rawWord, existingWordObj = null) {
    const clean = String(rawWord || existingWordObj?.word || '').trim();
    if (!clean) throw new Error('Vui lòng nhập 1 từ hoặc cụm từ tiếng Anh để phân tích.');

    if (isCloudConfigured()) {
      try {
        const sys = `Bạn là từ điển học thuật AI chuyên sâu. Hãy tạo bản đồ từ vựng 360° cho từ/cụm từ tiếng Anh.
Trả về JSON:
{
  "word": "${clean}",
  "ipa": "/phiên âm/",
  "pos": "từ loại",
  "level": "A2/B1/B2/C1/C2",
  "meaning": "Nghĩa tiếng Việt chuẩn xác",
  "wordFamily": [{"form": "từ họ hàng", "pos": "loại từ", "note": "nghĩa ngắn"}],
  "collocations": ["cụm từ hay đi cùng 1", "cụm 2", "cụm 3", "cụm 4"],
  "synonyms": ["từ đồng nghĩa 1", "từ 2", "từ 3"],
  "antonyms": ["từ trái nghĩa 1", "từ 2"],
  "examples": [
    {"context": "Giao tiếp", "en": "câu tiếng Anh", "vi": "dịch Việt"},
    {"context": "Công việc", "en": "câu tiếng Anh", "vi": "dịch Việt"},
    {"context": "IELTS / Học thuật", "en": "câu tiếng Anh", "vi": "dịch Việt"}
  ],
  "usageNote": "Lưu ý phân biệt nghĩa / giới từ / lỗi sai hay gặp bằng tiếng Việt"
}`;
        const res = await callCloudLLM(sys, `Phân tích 360°: "${clean}"`, true);
        if (res && res.word) return res;
      } catch (err) {
        console.warn('[VocabAI] Cloud lexical explore fallback:', err);
      }
    }

    const lower = clean.toLowerCase();
    const lemma = normalizeLemma(lower);
    const known = LEXICAL_DB[lower] || LEXICAL_DB[lemma];
    const glossary = COMMON_VI_GLOSSARY[lower] || '';
    const isMulti = /\s/.test(clean);

    const [dictHint, dm] = await Promise.all([
      isMulti ? Promise.resolve(null) : fetchPublicDictionaryHint(lemma),
      isMulti ? Promise.resolve({ syn: [], ant: [], coll: [] }) : fetchDatamuseLexical(lemma)
    ]);

    const morph = inferMorphology(clean);
    const pos = existingWordObj?.pos || known?.pos || dictHint?.pos || (isMulti ? 'phrase' : morph.pos);
    const ipa = existingWordObj?.ipa || known?.ipa || dictHint?.ipa || `/${lower}/`;
    const level = existingWordObj?.level || known?.level || (isMulti ? 'A2-B1' : morph.level);
    const meaning = existingWordObj?.meaning || known?.meaning || glossary || (dictHint?.englishDef ? `[EN] ${dictHint.englishDef}` : `Từ/cụm tiếng Anh (${pos})`);

    const collocations = Array.from(new Set([
      ...(dm.coll || []),
      ...(isMulti
        ? [`try to ${clean}`, `usually ${clean}`, `make time to ${clean}`]
        : pos.includes('adj')
          ? [`highly ${clean}`, `remain ${clean}`, `seem ${clean}`]
          : pos.includes('verb')
            ? [`${clean} effectively`, `help ${clean}`, `aim to ${clean}`]
            : [`key ${clean}`, `important ${clean}`, `strong ${clean}`])
    ])).slice(0, 6);

    const mainEx = existingWordObj?.example || known?.example || dictHint?.example || `I often hear "${clean}" used naturally in daily English.`;

    return {
      word: clean,
      ipa,
      pos,
      level,
      meaning,
      wordFamily: buildOfflineWordFamily(clean, pos),
      collocations,
      synonyms: dm.syn || [],
      antonyms: dm.ant || [],
      examples: [
        { context: 'Giao tiếp đời thường', en: mainEx, vi: `Áp dụng "${clean}" (${meaning}) trong ngữ cảnh giao tiếp tự nhiên.` },
        { context: 'Công việc & Đời sống', en: `In modern life, paying attention to "${clean}" helps people save time and feel more confident.`, vi: `Trong cuộc sống hiện đại, chú ý đến "${clean}" giúp tiết kiệm thời gian và tự tin hơn.` },
        { context: 'IELTS / Học thuật', en: `Furthermore, "${clean}" illustrates an important pattern often discussed in intermediate to advanced exams.`, vi: `Hơn nữa, "${clean}" minh họa một mẫu diễn đạt thường gặp trong các bài thi chuẩn hóa.` }
      ],
      usageNote: dictHint?.englishDef
        ? `Định nghĩa Anh–Anh: ${dictHint.englishDef}`
        : `Hãy đọc to cụm từ kèm các collocation ở trên và ghi nhớ loại từ (${pos}) để tránh chia sai cấu trúc câu.`
    };
  }

  /**
   * 5C. NEW — Interactive AI Roleplay Scenarios & Multi-turn Conversation Partner
   */
  const ROLEPLAY_SCENARIOS = [
    {
      id: 'cafe',
      name: 'Quán Cà Phê & Kết Bạn (A2–B1)',
      partnerName: 'Alex',
      openingEn: "Hey! Nice to meet you at this cozy café. How has your week been going so far?",
      openingVi: "Chào bạn! Rất vui được gặp bạn ở quán cà phê ấm cúng này. Tuần này của bạn thế nào rồi?",
      hintEn: "My week has been busy, so I decided to take a break and enjoy a coffee here."
    },
    {
      id: 'health',
      name: 'Thói Quen, Sức Khỏe & Lối Sống (A2–B1)',
      partnerName: 'Dr. Maya',
      openingEn: "Hello! Welcome to the lifestyle check-in. Tell me a bit about your daily routine and how you stay healthy.",
      openingVi: "Xin chào! Chào mừng đến buổi trao đổi sức khỏe. Hãy kể mình nghe một chút về thói quen hàng ngày và cách bạn giữ sức khỏe nhé.",
      hintEn: "I usually wake up early and do exercise, though sometimes I feel tired after work."
    },
    {
      id: 'travel',
      name: 'Sân Bay & Giao Thông (A2–B1)',
      partnerName: 'Jordan',
      openingEn: "Welcome to Terminal 2! Are you travelling for work or vacation today, and how did you get to the airport?",
      openingVi: "Chào mừng đến Nhà ga số 2! Hôm nay bạn đi công tác hay du lịch, và bạn tới sân bay bằng phương tiện gì vậy?",
      hintEn: "I'm on vacation. I came by taxi, and I hope I don't miss my flight because of the traffic jam."
    },
    {
      id: 'interview',
      name: 'Phỏng Vấn Xin Việc Quốc Tế (B1–C1)',
      partnerName: 'Sarah (HR)',
      openingEn: "Thanks for joining the interview today! Could you describe a challenge you faced recently and how you handled it?",
      openingVi: "Cảm ơn bạn đã tham gia buổi phỏng vấn hôm nay! Bạn có thể kể về một thử thách gần đây và cách bạn vượt qua không?",
      hintEn: "Last month, I faced a big challenge, so I stayed positive and tried to find a practical solution."
    },
    {
      id: 'ielts',
      name: 'Giám Khảo IELTS Speaking (B2–C1)',
      partnerName: 'Examiner',
      openingEn: "Let's begin Part 3. In your view, how has modern technology changed the way people live and work?",
      openingVi: "Bắt đầu Phần 3 nhé. Theo quan điểm của bạn, công nghệ hiện đại đã thay đổi cách con người sống và làm việc như thế nào?",
      hintEn: "In my opinion, technology is ubiquitous today, and it helps people streamline daily tasks efficiently."
    }
  ];

  async function generateRoleplayTurn(scenarioId, history = [], userMessage = '', missionWords = []) {
    const scenario = ROLEPLAY_SCENARIOS.find(s => s.id === scenarioId) || ROLEPLAY_SCENARIOS[0];
    const cleanMsg = String(userMessage || '').trim();

    // Opening turn
    if (!cleanMsg) {
      return {
        partnerName: scenario.partnerName,
        aiReplyEn: scenario.openingEn,
        aiReplyVi: scenario.openingVi,
        usedMissions: [],
        coachTip: `Nhiệm vụ: cố gắng chèn tự nhiên các từ mục tiêu (${missionWords.map(w => w.word).join(', ')}) vào câu trả lời của bạn!`,
        betterSaying: '',
        followUpHint: scenario.hintEn
      };
    }

    // Check which mission words the user used
    const usedMissions = [];
    for (const mw of missionWords) {
      const target = String(mw.word || '').toLowerCase().trim();
      if (!target) continue;
      const stem = target.length > 5 && !/\s/.test(target) ? target.slice(0, -2) : target;
      const escaped = stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`\\b${escaped}[a-z]*\\b`, 'i').test(cleanMsg)) {
        usedMissions.push(mw.word);
      }
    }

    if (isCloudConfigured()) {
      try {
        const transcript = (history || []).slice(-6).map(h => `${h.role === 'user' ? 'User' : scenario.partnerName}: ${h.text}`).join('\n');
        const unused = missionWords.filter(m => !usedMissions.includes(m.word)).map(m => `${m.word} (${m.meaning})`).join(', ');
        const sys = `Bạn đang nhập vai "${scenario.partnerName}" trong bối cảnh "${scenario.name}". Hãy phản hồi tự nhiên 2–3 câu tiếng Anh, đồng thời nhẹ nhàng nhận xét cách diễn đạt của người học.
Trả về JSON:
{
  "aiReplyEn": "Phản hồi tiếng Anh tự nhiên (có 1 câu hỏi mở tiếp theo)",
  "aiReplyVi": "Bản dịch tiếng Việt ngắn gọn",
  "coachTip": "1 góp ý ngữ pháp/tự nhiên ngắn bằng tiếng Việt",
  "betterSaying": "Phiên bản nói tự nhiên hơn cho câu của học viên",
  "followUpHint": "1 câu gợi ý trả lời lượt tiếp theo (khéo léo lồng 1 từ chưa dùng nếu còn)"
}`;
        const prompt = `Lịch sử:\n${transcript}\nUser vừa nói: "${cleanMsg}"\nTừ nhiệm vụ chưa dùng: ${unused || '(đã dùng hết!)'}`;
        const res = await callCloudLLM(sys, prompt, true);
        if (res && res.aiReplyEn) {
          return { partnerName: scenario.partnerName, usedMissions, ...res };
        }
      } catch (err) {
        console.warn('[VocabAI] Cloud roleplay fallback:', err);
      }
    }

    // Smart Local Roleplay Dialogue Engine + Inline Coach
    const evalRes = await evaluateUserSentence(
      missionWords[0] || { word: cleanMsg.split(/\s+/)[0] || 'good', pos: 'vocab', meaning: '' },
      cleanMsg
    );
    const remaining = missionWords.filter(m => !usedMissions.includes(m.word));
    const nextHintWord = remaining[0];
    const isQuestion = /\?/.test(cleanMsg);
    const repliesByScenario = {
      cafe: [
        "That sounds really interesting! I love hearing how people balance work and relaxation. What do you enjoy doing most on weekends?",
        "Oh, I totally get that! This week flew by for me too. By the way, do you prefer staying home or going out with friends?",
        "Nice answer! Speaking of habits, how do you usually recharge when you feel drained?"
      ],
      health: [
        "Thank you for sharing that — building steady habits really makes a difference. How many hours of sleep do you usually get?",
        "That's a smart approach! Do you find it easy to stay active during busy weekdays?",
        "I hear you. Small daily routines always beat extreme plans. What's one healthy habit you'd like to start next month?"
      ],
      travel: [
        "Got it, have a smooth journey! Have you already checked in and picked up your boarding pass?",
        "Traffic can be unpredictable around rush hour! Do you usually arrive at the station early or right on time?",
        "Sounds well organized. What's your favorite way to travel for a long weekend trip?"
      ],
      interview: [
        "That's a strong example of taking initiative. What was the biggest lesson you learned from that experience?",
        "Appreciate your honesty and clarity! How do you usually collaborate when teammates have different opinions?",
        "Impressive mindset. Where do you hope to grow professionally over the next two years?"
      ],
      ielts: [
        "Interesting perspective! Can you give a concrete example to support that point?",
        "Well structured! Do you think younger and older generations view this issue differently?",
        "Good vocabulary choice. On the flip side, are there any potential drawbacks we should keep in mind?"
      ]
    };

    const pool = repliesByScenario[scenario.id] || repliesByScenario.cafe;
    const turnIdx = (history || []).filter(h => h.role === 'user').length;
    const lead = isQuestion
      ? "That's a great question! From my experience, staying consistent is the real secret. "
      : usedMissions.length > 0
        ? `Awesome job using "${usedMissions.join(', ')}" naturally! `
        : '';
    const replyEn = lead + pool[turnIdx % pool.length];
    const coachNote = evalRes.corrections.length > 0
      ? `Chỉnh nhẹ: ${evalRes.corrections[0].issue} → ${evalRes.corrections[0].fix}`
      : usedMissions.length > 0
        ? `Chuẩn lắm! Bạn đã dùng trúng từ nhiệm vụ: ${usedMissions.join(', ')}.`
        : 'Câu nói tự nhiên! Lượt tới thử lồng thêm 1 từ nhiệm vụ nhé.';

    return {
      partnerName: scenario.partnerName,
      aiReplyEn: replyEn,
      aiReplyVi: isQuestion
        ? 'Câu hỏi hay đấy! Theo kinh nghiệm của mình, sự kiên trì đều đặn mới là chìa khóa. (Nhấn nghe để luyện phản xạ nghe nhé!)'
        : 'Phản hồi rất tự nhiên! Hãy đọc kỹ câu hỏi tiếp theo và thử vận dụng từ vựng nhiệm vụ.',
      usedMissions,
      coachTip: coachNote,
      betterSaying: evalRes.correctedSentence !== cleanMsg ? evalRes.correctedSentence : evalRes.levelUpgrades.b2,
      followUpHint: nextHintWord
        ? `Thử dùng "${nextHintWord.word}" (${nextHintWord.meaning}) — VD: "Actually, I think ${nextHintWord.word} really matters because ..."`
        : 'Bạn đã hoàn thành toàn bộ từ nhiệm vụ! Thử nói dài hơn 1–2 câu để luyện độ trôi chảy.'
    };
  }

  /**
   * 5D. NEW — AI Custom Diagnostic Workout Generator (Mixed Cloze MCQ / Collocation / Typing)
   */
  async function generateSmartPracticeSet(wordsPool = [], options = {}) {
    const count = Math.max(3, Math.min(10, Number(options.count) || 6));
    const list = (wordsPool || []).filter(w => w && w.word && w.meaning);
    if (list.length === 0) return [];

    // Prioritize due / unmastered / recently missed words
    const ranked = [...list].sort((a, b) => {
      const scoreOf = (w) => {
        let sc = 0;
        if (w.status !== 'mastered') sc += 3;
        if (w.lastStudyResult === 'need_review') sc += 4;
        if (w.savedFromQuestion) sc += 2;
        if (!w.nextReview || w.nextReview <= Date.now() + 60000) sc += 2;
        return sc + Math.random() * 1.5;
      };
      return scoreOf(b) - scoreOf(a);
    });

    const chosen = ranked.slice(0, Math.min(count, ranked.length));
    const fallbackDistractors = Object.entries(LEXICAL_DB).map(([k, v]) => ({ word: k, meaning: v.meaning }));
    const seenWords = new Set();
    const allPool = [];
    for (const item of [...list, ...fallbackDistractors]) {
      if (!item || !item.word) continue;
      const key = String(item.word).trim().toLowerCase();
      if (!key || seenWords.has(key)) continue;
      seenWords.add(key);
      allPool.push(item);
    }

    return chosen.map((w, idx) => {
      const qType = idx % 3 === 0 ? 'cloze_mcq' : idx % 3 === 1 ? 'meaning_match' : 'active_typing';
      const targetWordKey = String(w.word).trim().toLowerCase();
      const targetMeaningKey = String(w.meaning || '').trim().toLowerCase();
      const shuffledCandidates = allPool
        .filter(x => String(x.word).trim().toLowerCase() !== targetWordKey)
        .sort(() => Math.random() - 0.5);

      if (qType === 'cloze_mcq') {
        const distractors = shuffledCandidates.slice(0, 3);
        const cleanEx = (w.example && !/Mastering the word "/i.test(w.example)) ? w.example : '';
        const esc = w.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`\\b${esc}\\b`, 'i');
        const prompt = cleanEx && re.test(cleanEx)
          ? cleanEx.replace(re, '______')
          : `Trong ngữ cảnh diễn đạt "${w.meaning}", chọn từ/cụm từ chuẩn xác nhất: ______`;
        const optionsArr = [w.word, ...distractors.map(d => d.word)].sort(() => Math.random() - 0.5);
        return {
          type: 'cloze_mcq',
          wordId: w.id,
          word: w.word,
          prompt,
          subHint: `Gợi ý nghĩa: ${w.meaning}`,
          options: optionsArr,
          answer: w.word,
          explanationVi: `Đáp án đúng là "${w.word}" (${w.pos || 'vocab'}) nghĩa là "${w.meaning}".`
        };
      }

      if (qType === 'meaning_match') {
        const usedMeanings = new Set([targetMeaningKey]);
        const meaningDistractors = [];
        for (const cand of shuffledCandidates) {
          const mKey = String(cand.meaning || '').trim().toLowerCase();
          if (!mKey || usedMeanings.has(mKey)) continue;
          usedMeanings.add(mKey);
          meaningDistractors.push(cand);
          if (meaningDistractors.length === 3) break;
        }
        const optionsArr = [w.meaning, ...meaningDistractors.map(d => d.meaning)].sort(() => Math.random() - 0.5);
        return {
          type: 'meaning_match',
          wordId: w.id,
          word: w.word,
          prompt: `Chọn nghĩa tiếng Việt chính xác của: "${w.word}"`,
          subHint: `${w.ipa || ''} ${w.pos ? `• ${w.pos}` : ''}`.trim(),
          options: optionsArr,
          answer: w.meaning,
          explanationVi: `"${w.word}" mang nghĩa "${w.meaning}". ${w.mnemonic || buildSmartMnemonic(w.word, w.meaning, w.pos, 3)}`
        };
      }

      const masked = w.word
        .split('')
        .map((ch, i) => (ch === ' ' || ch === '-' || i === 0 ? ch : '_'))
        .join(' ');
      return {
        type: 'active_typing',
        wordId: w.id,
        word: w.word,
        prompt: `Gõ lại từ/cụm từ tiếng Anh mang nghĩa: "${w.meaning}"`,
        subHint: `Gợi ý chữ cái: ${masked}`,
        options: [],
        answer: w.word,
        explanationVi: `Đáp án chuẩn: "${w.word}" (${w.pos || 'vocab'}). Hãy nghe lại phát âm để ghi sâu hơn!`
      };
    });
  }

  /**
   * 6. Contrastive Quiz Mistake Explanation
   */
  async function explainQuizMistake(targetWordObj, chosenText) {
    if (isCloudConfigured()) {
      try {
        const sys = 'Giải thích ngắn gọn trong 2 câu tiếng Việt vì sao đáp án đúng phù hợp hơn đáp án người học chọn nhầm, kèm 1 mẹo nhớ ngắn.';
        const prompt = `Từ đang hỏi: "${targetWordObj.word}" (${targetWordObj.pos}, nghĩa đúng: "${targetWordObj.meaning}"). Người học chọn nhầm: "${chosenText}".`;
        const reply = await callCloudLLM(sys, prompt, false);
        if (reply) return reply;
      } catch (_) { /* fallback */ }
    }
    return `Phân biệt nhanh: "${targetWordObj.word}" (${targetWordObj.pos || 'vocab'}) có nghĩa chuẩn là "${targetWordObj.meaning}", khác với "${chosenText}". Mẹo nhớ: ${targetWordObj.mnemonic || buildSmartMnemonic(targetWordObj.word, targetWordObj.meaning, targetWordObj.pos, 0)}`;
  }

  /**
   * 8. Deep AI Grammar Tutor Explanation for Tense / Exam Questions
   */
  async function explainGrammarQuestion(questionPrompt, correctAnswer, userAnswer, baseExplanation) {
    if (isCloudConfigured()) {
      try {
        const sys = 'Bạn là giáo viên luyện thi THPT Quốc Gia & IELTS/TOEIC. Hãy giải thích ngắn gọn trong 3-4 dòng: (1) Dấu hiệu nhận biết trong câu, (2) Công thức thì áp dụng, và (3) Vì sao đáp án người học chọn chưa đúng.';
        const prompt = `Câu hỏi: "${questionPrompt}"\nĐáp án đúng: "${correctAnswer}"\nNgười học chọn/điền: "${userAnswer || '(Bỏ trống)'}"\nGhi chú gốc: "${baseExplanation || ''}"`;
        const reply = await callCloudLLM(sys, prompt, false);
        if (reply) return reply;
      } catch (_) { /* fallback */ }
    }
    const userNote = userAnswer
      ? `• Bạn chọn/điền: "${userAnswer}" — chưa khớp đáp án "${correctAnswer}".\n`
      : `• Đáp án chuẩn: "${correctAnswer}".\n`;
    return `${userNote}• Phân tích: ${baseExplanation || 'Hãy chú ý trạng từ chỉ thời gian và sự hòa hợp giữa chủ ngữ với động từ trong câu.'}`;
  }


  /**
   * 7. Generate custom examples in a specific tense using user's vocabulary
   */
  async function generateTenseExamplesWithVocab(tenseObj, userWords = []) {
    const sampleWords = (userWords || []).slice(0, 3);
    if (isCloudConfigured()) {
      try {
        const wordList = sampleWords.map(w => `${w.word} (${w.meaning})`).join(', ');
        const sys = `Bạn là giáo viên ngữ pháp tiếng Anh. Hãy đặt 3 câu ví dụ (Khẳng định, Phủ định, Nghi vấn) sử dụng ĐÚNG THÌ "${tenseObj.nameVi} (${tenseObj.nameEn})"` +
          (wordList ? `, kết hợp tự nhiên các từ vựng sau của học viên: ${wordList}` : '') +
          `. Trả về mảng JSON: [{"type": "(+) Khẳng định", "en": "câu tiếng Anh", "vi": "nghĩa tiếng Việt", "note": "giải thích ngắn vì sao chia như vậy"}]`;
        const res = await callCloudLLM(sys, `Tạo 3 câu ví dụ cho thì ${tenseObj.nameVi}`, true);
        if (Array.isArray(res) && res.length > 0) return res;
      } catch (err) {
        console.warn('[VocabAI] Cloud tense examples fallback:', err);
      }
    }

    const w1 = sampleWords[0] || { word: 'resilient', pos: 'adj', meaning: 'kiên cường' };
    const w2 = sampleWords[1] || { word: 'mitigate', pos: 'verb', meaning: 'giảm nhẹ' };
    const templates = {
      present_simple: [
        { type: '(+) Khẳng định', en: `Successful learners regularly review "${w1.word}" and apply "${w2.word}" in academic writing.`, vi: `Người học thành công thường xuyên ôn từ "${w1.word}" và vận dụng "${w2.word}" trong văn viết học thuật.`, note: 'Chủ ngữ số nhiều (learners) + V nguyên mẫu (review, apply); trạng từ tần suất "regularly".' },
        { type: '(-) Phủ định', en: `She doesn't ignore unfamiliar words when she reads academic articles.`, vi: `Cô ấy không bỏ qua các từ mới khi đọc bài báo học thuật.`, note: 'Chủ ngữ ngôi thứ 3 số ít (She) → mượn trợ động từ doesn\'t + V nguyên mẫu.' },
        { type: '(?) Nghi vấn', en: `Do experts often use "${w1.word}" in formal writing?`, vi: `Các chuyên gia có thường dùng từ "${w1.word}" trong văn viết trang trọng không?`, note: 'Câu hỏi Yes/No với chủ ngữ số nhiều → Đảo Do lên đầu câu + S + V-inf.' }
      ],
      present_continuous: [
        { type: '(+) Khẳng định', en: `Look! Our team is currently practicing how to use "${w1.word}" in context.`, vi: `Nhìn kìa! Nhóm chúng tôi đang luyện cách dùng từ "${w1.word}" trong ngữ cảnh.`, note: 'Dấu hiệu "Look!", "currently" → is + V-ing diễn tả việc đang xảy ra.' },
        { type: '(-) Phủ định', en: `They aren't memorizing isolated lists anymore; they are learning with AI.`, vi: `Họ không còn học vẹt danh sách từ rời rạc nữa mà đang học cùng AI.`, note: 'Chủ ngữ số nhiều (They) → aren\'t + V-ing.' },
        { type: '(?) Nghi vấn', en: `Are you preparing for the upcoming English proficiency exam right now?`, vi: `Ngay lúc này bạn đang ôn chuẩn bị cho kỳ thi tiếng Anh sắp tới phải không?`, note: 'Dấu hiệu "right now" → Are + you + V-ing?' }
      ],
      present_perfect: [
        { type: '(+) Khẳng định', en: `I have already mastered "${w1.word}" and "${w2.word}" this week.`, vi: `Tuần này tôi đã nắm vững từ "${w1.word}" và "${w2.word}" rồi.`, note: 'Dấu hiệu "already", "this week" (chưa kết thúc) → have + V3/ed.' },
        { type: '(-) Phủ định', en: `He hasn't completed the mock grammar test yet.`, vi: `Anh ấy vẫn chưa hoàn thành bài thi thử ngữ pháp.`, note: 'Dấu hiệu "yet" cuối câu phủ định → hasn\'t + V3/ed.' },
        { type: '(?) Nghi vấn', en: `Have you ever encountered "${w1.word}" in an IELTS reading passage?`, vi: `Bạn đã từng bắt gặp từ "${w1.word}" trong bài đọc IELTS bao giờ chưa?`, note: 'Hỏi về trải nghiệm tính đến hiện tại ("ever") → Have + S + ever + V3/ed?' }
      ],
      past_simple: [
        { type: '(+) Khẳng định', en: `Yesterday, I uploaded an English article and learned "${w1.word}".`, vi: `Hôm qua, tôi đã tải lên một bài báo tiếng Anh và học được từ "${w1.word}".`, note: 'Dấu hiệu quá khứ xác định "Yesterday" → động từ chia V2/ed (uploaded, learned).' },
        { type: '(-) Phủ định', en: `We didn't notice the time signal word in Question 5 last night.`, vi: `Tối qua chúng tôi đã không để ý từ chỉ dấu hiệu thời gian ở Câu 5.`, note: 'Phủ định Quá khứ đơn ("last night") → didn\'t + V nguyên mẫu (notice).' },
        { type: '(?) Nghi vấn', en: `Did she apply "${w2.word}" accurately in her essay two days ago?`, vi: `Cô ấy có vận dụng chính xác từ "${w2.word}" trong bài luận 2 ngày trước không?`, note: 'Dấu hiệu "two days ago" → Did + S + V nguyên mẫu?' }
      ],
      past_continuous: [
        { type: '(+) Khẳng định', en: `At 8 PM last night, I was reviewing flashcards including "${w1.word}".`, vi: `Lúc 8 giờ tối qua, tôi đang ôn thẻ từ vựng bao gồm từ "${w1.word}".`, note: 'Giờ cụ thể trong quá khứ ("At 8 PM last night") → was + V-ing.' },
        { type: '(-) Phủ định', en: `While she was reading the passage, she wasn't checking the dictionary.`, vi: `Trong khi đang đọc đoạn văn, cô ấy đã không tra từ điển.`, note: 'Mệnh đề với "While" diễn tả hành động kéo dài trong quá khứ → was/wasn\'t + V-ing.' },
        { type: '(?) Nghi vấn', en: `What were you doing when the online mock exam started?`, vi: `Bạn đang làm gì khi bài thi thử trực tuyến bắt đầu?`, note: 'Hành động đang diễn ra (were doing) thì hành động ngắn cắt ngang (started - QKĐ).' }
      ],
      past_perfect: [
        { type: '(+) Khẳng định', en: `By the time the exam began, she had memorized "${w1.word}" thoroughly.`, vi: `Trước lúc kỳ thi bắt đầu, cô ấy đã ghi nhớ kỹ từ "${w1.word}".`, note: '"By the time + S + V2/ed, S + had + V3/ed" → xảy ra trước một mốc quá khứ.' },
        { type: '(-) Phủ định', en: `He failed Question 10 because he hadn't reviewed irregular verbs before.`, vi: `Cậu ấy sai Câu 10 vì trước đó chưa ôn động từ bất quy tắc.`, note: 'Nguyên nhân xảy ra trước kết quả trong quá khứ → hadn\'t + V3/ed.' },
        { type: '(?) Nghi vấn', en: `Had they practiced "${w2.word}" before they took last month's test?`, vi: `Họ đã luyện từ "${w2.word}" trước khi làm bài kiểm tra tháng trước chưa?`, note: 'Hành động trước "before + QKĐ" → Đảo Had lên đầu câu.' }
      ],
      future_simple: [
        { type: '(+) Khẳng định', en: `I think AI technology will transform how students learn "${w1.word}".`, vi: `Tôi nghĩ công nghệ AI sẽ thay đổi cách học sinh học từ "${w1.word}".`, note: 'Dự đoán theo quan điểm cá nhân ("I think") → will + V nguyên mẫu.' },
        { type: '(-) Phủ định', en: `Don't worry, you won't forget "${w2.word}" if you use spaced repetition.`, vi: `Đừng lo, bạn sẽ không quên từ "${w2.word}" nếu dùng lặp lại ngắt quãng.`, note: 'Lời hứa / Câu điều kiện loại 1 → won\'t (will not) + V nguyên mẫu.' },
        { type: '(?) Nghi vấn', en: `Will you help me check the grammar of this sentence tomorrow?`, vi: `Ngày mai bạn sẽ giúp tôi kiểm tra ngữ pháp câu này chứ?`, note: 'Lời nhờ vả / hành động tương lai → Will + S + V nguyên mẫu?' }
      ],
      near_future: [
        { type: '(+) Khẳng định', en: `I have made a study schedule: I am going to review "${w1.word}" tonight.`, vi: `Tôi đã lên lịch học rồi: Tối nay tôi sẽ ôn tập từ "${w1.word}".`, note: 'Kế hoạch đã chuẩn bị từ trước → am/is/are + going to + V nguyên mẫu.' },
        { type: '(-) Phủ định', en: `They aren't going to skip any grammar practice sessions this semester.`, vi: `Học kỳ này họ sẽ không bỏ buổi luyện ngữ pháp nào (đã quyết tâm).`, note: 'Dự định có chủ đích → aren\'t going to + V nguyên mẫu.' },
        { type: '(?) Nghi vấn', en: `Look at her high mock test scores! Is she going to win the scholarship?`, vi: `Nhìn điểm thi thử cao của cô ấy kìa! Có phải cô ấy sắp giành học bổng không?`, note: 'Dự đoán có căn cứ/dấu hiệu rõ rệt ở hiện tại → Is + S + going to + V-inf?' }
      ]
    };
    return templates[tenseObj.id] || templates.present_simple;
  }

  window.VocabAIEngine = {
    PROVIDER_PRESETS,
    ROLEPLAY_SCENARIOS,
    MNEMONIC_STRATEGIES,
    getSettings,
    saveSettings,
    isCloudConfigured,
    getActiveModeLabel,
    testConnection,
    extractVocabFromText,
    enrichWordList,
    generateMnemonic,
    generateContextualStory,
    generateWritingPromptIdea,
    evaluateUserSentence,
    exploreWordDeep,
    generateRoleplayTurn,
    generateSmartPracticeSet,
    explainQuizMistake,
    generateTenseExamplesWithVocab,
    explainGrammarQuestion,
    LEXICAL_DB
  };
})();
