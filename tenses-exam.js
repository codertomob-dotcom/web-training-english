/**
 * VocabAI Studio — Core English Tenses, Per-Tense Separate Drill & Realistic 5-Part Mock Exam Engine
 * Covers:
 *  1. 8 Most Frequent Core Tenses (Formulas, Usages, Exam Traps, Signal Words, Bilingual Examples)
 *  2. Separate Per-Tense Practice Bank (64 curated questions, EACH with full Vietnamese translation & must-learn vocabulary)
 *  3. Authentic 5-Part Timed Mock Exam Generator (25-question Standard / 15-question Quick, EACH with Vietnamese translation & must-learn vocabulary)
 */
(function () {
  'use strict';

  const CORE_TENSES = [
    {
      id: 'present_simple',
      group: 'present',
      groupLabel: 'Hiện tại',
      frequency: '🔥 Tần suất thi: Rất cao',
      nameVi: 'Hiện tại đơn',
      nameEn: 'Present Simple',
      summary: 'Diễn tả thói quen lặp lại, sự thật hiển nhiên/khoa học và lịch trình tàu xe cố định.',
      formulas: {
        aff: 'S + V(s/es)   |   (To be): S + am / is / are + N/Adj',
        neg: 'S + do / does + not + V-inf   |   S + am/is/are + not + ...',
        ques: '(Wh-) + Do / Does + S + V-inf?   |   Am / Is / Are + S + ...?'
      },
      usages: [
        'Thói quen, hành động lặp đi lặp lại ở hiện tại (I review vocabulary every morning).',
        'Chân lý, sự thật hiển nhiên, quy luật tự nhiên (Water boils at 100°C).',
        'Lịch trình tàu bay, thời khóa biểu, giờ mở cửa cố định dù mang ý tương lai (The train leaves at 7:30 tomorrow).',
        'Dùng trong mệnh đề thời gian / điều kiện loại 1 sau when, as soon as, before, after, until, if.'
      ],
      examTrap: '⚠️ Bẫy đề thi: Chủ ngữ ngôi thứ 3 số ít (He/She/It/Danh từ số ít/Danh từ không đếm được) PHẢI thêm -s/-es ở khẳng định, nhưng khi đã mượn "does / doesn\'t" thì động từ chính trả về NGUYÊN MẪU!',
      signals: ['every day/week/year', 'always / usually / often', 'sometimes / seldom / rarely / never', 'once / twice a week', 'generally / normally'],
      examples: [
        { en: 'She practices English pronunciation for twenty minutes every evening.', vi: 'Cô ấy luyện phát âm tiếng Anh 20 phút mỗi tối.' },
        { en: 'The international conference starts at 8:00 AM next Monday.', vi: 'Hội nghị quốc tế bắt đầu lúc 8 giờ sáng thứ Hai tới (lịch trình cố định).' }
      ]
    },
    {
      id: 'present_continuous',
      group: 'present',
      groupLabel: 'Hiện tại',
      frequency: '🔥 Tần suất thi: Rất cao',
      nameVi: 'Hiện tại tiếp diễn',
      nameEn: 'Present Continuous',
      summary: 'Diễn tả hành động đang xảy ra ngay lúc nói, xung quanh thời điểm nói hoặc kế hoạch cá nhân đã chốt sẵn.',
      formulas: {
        aff: 'S + am / is / are + V-ing',
        neg: 'S + am / is / are + not + V-ing',
        ques: '(Wh-) + Am / Is / Are + S + V-ing?'
      },
      usages: [
        'Hành động đang diễn ra ngay tại thời điểm nói (Look! It is snowing outside).',
        'Sự việc mang tính tạm thời hoặc xu hướng đang thay đổi (More students are using AI tools nowadays).',
        'Kế hoạch cá nhân chắc chắn trong tương lai gần, đã có lịch hẹn cụ thể (We are meeting the client at 3 PM tomorrow).',
        'Phàn nàn về thói quen gây khó chịu khi đi với "always / constantly" (He is always losing his keys!).'
      ],
      examTrap: '⚠️ Bẫy đề thi: Các động từ chỉ tri giác, nhận thức, sở hữu (know, understand, believe, want, need, belong, seem, prefer, own) KHÔNG chia V-ing dù trong câu có "now" hay "at the moment"!',
      signals: ['now / right now', 'at the moment / at present', 'Look! / Listen! / Be quiet! / Watch out!', 'currently / nowadays / these days'],
      examples: [
        { en: 'Be quiet! The candidates are taking the listening test in Room 204.', vi: 'Trật tự nào! Các thí sinh đang làm bài thi nghe ở Phòng 204.' },
        { en: 'More universities are integrating artificial intelligence into their courses.', vi: 'Ngày càng nhiều trường đại học đang tích hợp trí tuệ nhân tạo vào khóa học.' }
      ]
    },
    {
      id: 'present_perfect',
      group: 'present',
      groupLabel: 'Hiện tại',
      frequency: '🏆 Thì "vua" trong mọi đề thi',
      nameVi: 'Hiện tại hoàn thành',
      nameEn: 'Present Perfect',
      summary: 'Kết nối quá khứ với hiện tại: hành động bắt đầu trong quá khứ kéo dài đến nay, trải nghiệm hoặc vừa mới xảy ra còn kết quả.',
      formulas: {
        aff: 'S + have / has + V3/ed',
        neg: 'S + have / has + not + V3/ed',
        ques: '(Wh-) + Have / Has + S + V3/ed?'
      },
      usages: [
        'Hành động bắt đầu trong quá khứ và còn tiếp tục tới hiện tại (đi với since + mốc thời gian, for + khoảng thời gian).',
        'Hành động đã xảy ra nhưng không nêu rõ thời điểm, kết quả còn lưu lại ở hiện tại (Someone has broken the window).',
        'Trải nghiệm tính đến thời điểm hiện tại: This is the first/second time..., hoặc so sánh nhất (It is the best book I have ever read).',
        'Hành động lặp lại nhiều lần tính đến nay (several times, three times so far).'
      ],
      examTrap: '⚠️ Bẫy đề thi kinh điển: Cấu trúc "S + have/has + V3/ed + SINCE + S + V2/ed (Quá khứ đơn)" — trước SINCE dùng Hiện tại hoàn thành, mệnh đề SAU SINCE chia Quá khứ đơn!',
      signals: ['since + mốc thời gian', 'for + khoảng thời gian', 'just / recently / lately', 'already / yet / ever / never', 'so far / up to now / until now', 'This is the first time...'],
      examples: [
        { en: 'Our company has streamlined its workflow since we adopted cloud software.', vi: 'Công ty chúng tôi đã tinh gọn quy trình từ khi áp dụng phần mềm đám mây.' },
        { en: 'This is the most comprehensive grammar test I have ever taken.', vi: 'Đây là bài kiểm tra ngữ pháp toàn diện nhất tôi từng làm.' }
      ]
    },
    {
      id: 'past_simple',
      group: 'past',
      groupLabel: 'Quá khứ',
      frequency: '🔥 Tần suất thi: Rất cao',
      nameVi: 'Quá khứ đơn',
      nameEn: 'Past Simple',
      summary: 'Diễn tả hành động đã xảy ra và chấm dứt hoàn toàn tại một thời điểm xác định trong quá khứ.',
      formulas: {
        aff: 'S + V2/ed   |   (To be): S + was / were + N/Adj',
        neg: 'S + did + not (didn\'t) + V-inf   |   S + wasn\'t / weren\'t + ...',
        ques: '(Wh-) + Did + S + V-inf?   |   Was / Were + S + ...?'
      },
      usages: [
        'Hành động đã kết thúc tại mốc thời gian quá khứ xác định (yesterday, in 2022, two weeks ago).',
        'Một chuỗi hành động xảy ra liên tiếp nhau trong quá khứ (He opened the file, read the text, and extracted ten words).',
        'Hành động ngắn bất ngờ cắt ngang một hành động khác đang diễn ra trong quá khứ (when + S + V2/ed).'
      ],
      examTrap: '⚠️ Bẫy đề thi: Khi thấy mốc năm quá khứ cụ thể (in 1995, last month, ... ago, when I was a child) → TUYỆT ĐỐI chọn Quá khứ đơn, KHÔNG chọn Hiện tại hoàn thành!',
      signals: ['yesterday', 'last night / week / month / year', '... ago (two days ago)', 'in + năm quá khứ (in 2019)', 'in the past / formerly', 'when S + was/were...'],
      examples: [
        { en: 'Researchers discovered a critical vulnerability in the system last Tuesday.', vi: 'Các nhà nghiên cứu đã phát hiện một lỗ hổng nghiêm trọng trong hệ thống vào thứ Ba tuần trước.' },
        { en: 'Did the committee negotiate a new contract three months ago?', vi: 'Ủy ban đã đàm phán hợp đồng mới cách đây 3 tháng phải không?' }
      ]
    },
    {
      id: 'past_continuous',
      group: 'past',
      groupLabel: 'Quá khứ',
      frequency: '⭐ Hay gặp trong câu phối thì',
      nameVi: 'Quá khứ tiếp diễn',
      nameEn: 'Past Continuous',
      summary: 'Diễn tả hành động đang diễn ra tại một thời điểm cụ thể trong quá khứ, hoặc đang xảy ra thì hành động khác xen vào.',
      formulas: {
        aff: 'S + was / were + V-ing',
        neg: 'S + was / were + not + V-ing',
        ques: '(Wh-) + Was / Were + S + V-ing?'
      },
      usages: [
        'Đang diễn ra tại một giờ chính xác trong quá khứ (At 9 PM yesterday, I was studying).',
        'Đang diễn ra (was/were V-ing) thì hành động ngắn cắt ngang (V2/ed): I was walking home when it started to rain.',
        'Hai hành động kéo dài song song cùng lúc trong quá khứ nối bằng "while" (While I was reading, my brother was cooking).'
      ],
      examTrap: '⚠️ Bẫy đề thi: Phân biệt hành động NỀN kéo dài (chia was/were + V-ing, thường sau While) và hành động CẮT NGANG bất ngờ (chia V2/ed, thường sau When)!',
      signals: ['at + giờ + thời gian quá khứ (at 8 PM last night)', 'at this time yesterday / last week', 'while / as', 'when + S + V2/ed (cắt ngang)'],
      examples: [
        { en: 'While the auditor was scrutinizing the report, the power suddenly went out.', vi: 'Trong khi kiểm toán viên đang xem xét kỹ báo cáo thì điện đột ngột tắt.' },
        { en: 'At this time last year, we were preparing for the national graduation exam.', vi: 'Vào giờ này năm ngoái, chúng tôi đang ôn thi tốt nghiệp quốc gia.' }
      ]
    },
    {
      id: 'past_perfect',
      group: 'past',
      groupLabel: 'Quá khứ',
      frequency: '⭐ Trọng tâm câu By the time / Before / After',
      nameVi: 'Quá khứ hoàn thành',
      nameEn: 'Past Perfect',
      summary: 'Diễn tả hành động xảy ra và hoàn tất TRƯỚC một thời điểm hoặc một hành động khác trong quá khứ.',
      formulas: {
        aff: 'S + had + V3/ed',
        neg: 'S + had + not (hadn\'t) + V3/ed',
        ques: '(Wh-) + Had + S + V3/ed?'
      },
      usages: [
        'Hành động xảy ra trước một hành động quá khứ khác: Hành động xảy ra TRƯỚC chia had + V3/ed, hành động xảy ra SAU chia V2/ed.',
        'Đi với "By the time + S + V2/ed, S + had + V3/ed" hoặc "By + mốc quá khứ (By 2020)".',
        'Công thức vàng: AFTER + S + had V3/ed, S + V2/ed  |  BEFORE + S + V2/ed, S + had V3/ed.'
      ],
      examTrap: '⚠️ Bẫy đề thi: Đừng nhầm với Tương lai hoàn thành! Nếu mệnh đề sau "By the time" là Quá khứ đơn (arrived, started) → vế kia dùng HAD + V3/ed.',
      signals: ['by the time + S + V2/ed', 'before + S + V2/ed', 'after + S + had V3/ed', 'by + mốc quá khứ (by 2018)', 'already / just / never... (trong ngữ cảnh quá khứ)'],
      examples: [
        { en: 'By the time we arrived at the hall, the keynote speaker had already finished.', vi: 'Vào lúc chúng tôi tới hội trường, diễn giả chính đã phát biểu xong rồi.' },
        { en: 'She passed the exam easily because she had practiced consistently for months.', vi: 'Cô ấy đỗ kỳ thi dễ dàng vì trước đó đã luyện tập đều đặn hàng tháng trời.' }
      ]
    },
    {
      id: 'future_simple',
      group: 'future',
      groupLabel: 'Tương lai',
      frequency: '🔥 Tần suất thi: Cao',
      nameVi: 'Tương lai đơn',
      nameEn: 'Future Simple (will)',
      summary: 'Diễn tả quyết định nảy sinh ngay lúc nói, dự đoán chủ quan không căn cứ, lời hứa, lời đề nghị và câu điều kiện loại 1.',
      formulas: {
        aff: 'S + will + V-inf',
        neg: 'S + will + not (won\'t) + V-inf',
        ques: '(Wh-) + Will + S + V-inf?'
      },
      usages: [
        'Quyết định tức thời ngay tại thời điểm nói (The phone is ringing — I\'ll answer it!).',
        'Dự đoán dựa trên suy nghĩ/quan điểm cá nhân sau: think, believe, hope, expect, probably, perhaps.',
        'Lời hứa (promise), lời đe dọa, đề nghị giúp đỡ, hoặc vế chính của Câu điều kiện loại 1 (If it rains, we will stay inside).'
      ],
      examTrap: '⚠️ Bẫy đề thi: KHÔNG BAO GIỜ dùng "will" bên trong mệnh đề trạng ngữ chỉ thời gian (when, as soon as, until, before, after, by the time)! Mệnh đề thời gian phải lùi về Hiện tại đơn / Hiện tại hoàn thành!',
      signals: ['tomorrow / tonight', 'next week / month / year', 'in + khoảng thời gian (in ten minutes)', 'I think / I hope / I promise / probably / perhaps', 'someday / in the future'],
      examples: [
        { en: 'I promise I will send you the vocabulary summary as soon as I get home.', vi: 'Tôi hứa sẽ gửi bản tóm tắt từ vựng cho bạn ngay khi tôi về đến nhà (chú ý: get, không dùng will get sau as soon as!).' },
        { en: 'Experts believe renewable energy will become far more affordable in the next decade.', vi: 'Các chuyên gia tin rằng năng lượng tái tạo sẽ trở nên rẻ hơn nhiều trong thập kỷ tới.' }
      ]
    },
    {
      id: 'near_future',
      group: 'future',
      groupLabel: 'Tương lai',
      frequency: '⭐ Hay thi phân biệt với Will',
      nameVi: 'Tương lai gần (be going to)',
      nameEn: 'Near Future (be going to)',
      summary: 'Diễn tả kế hoạch/dự định đã được tính trước lúc nói, hoặc dự đoán tương lai có dấu hiệu/bằng chứng rõ rệt ở hiện tại.',
      formulas: {
        aff: 'S + am / is / are + going to + V-inf',
        neg: 'S + am / is / are + not + going to + V-inf',
        ques: '(Wh-) + Am / Is / Are + S + going to + V-inf?'
      },
      usages: [
        'Dự định, kế hoạch đã chuẩn bị từ trước khi nói (I bought two tickets; we are going to watch the play tonight).',
        'Dự đoán có căn cứ, nhìn thấy dấu hiệu rõ ràng ngay trước mắt (Look at those black clouds! It is going to rain).'
      ],
      examTrap: '⚠️ Bẫy đề thi phân biệt Will vs Be going to: Thấy dấu hiệu trực quan trước mắt ("Look at...", "Watch out!") hoặc đã chuẩn bị sẵn ("I\'ve bought...", "We\'ve decided...") → Chọn BE GOING TO. Quyết định bộc phát ngay lúc nói ("Oh, I forgot! I\'ll call her now") → Chọn WILL.',
      signals: ['Look at those dark clouds! / Watch out!', 'have decided / have planned / bought tickets', 'tonight / tomorrow / next weekend (có kế hoạch trước)'],
      examples: [
        { en: 'Look at the traffic jam ahead! We are going to be late for the seminar.', vi: 'Nhìn cảnh tắc đường phía trước kìa! Chúng ta sắp muộn buổi hội thảo mất rồi (dấu hiệu trước mắt).' },
        { en: 'She has saved enough money. She is going to enroll in an IELTS intensive course next month.', vi: 'Cô ấy đã tiết kiệm đủ tiền. Cô ấy dự định đăng ký khóa IELTS chuyên sâu tháng tới.' }
      ]
    }
  ];

  // ============================================================================
  // PER-TENSE SEPARATE DRILL BANK (64 Questions with Translation & Must-Learn Vocab)
  // ============================================================================
  const TENSE_DRILL_BANK = {
    present_simple: [
      {
        id: 'ps1', type: 'mcq',
        prompt: 'Our library _______ at 7:30 AM and closes at 9:00 PM every weekday.',
        options: ['open', 'opens', 'is opening', 'opened'],
        answer: 'opens',
        signal: 'every weekday + lịch mở cửa cố định',
        explanation: 'Chủ ngữ "Our library" là ngôi thứ 3 số ít + thói quen/lịch cố định "every weekday" → động từ thêm -s ("opens").',
        translationVi: 'Thư viện của chúng tôi mở cửa lúc 7 giờ 30 sáng và đóng cửa lúc 9 giờ tối vào mỗi ngày làm việc trong tuần.',
        keyVocab: [
          { word: 'weekday', ipa: '/ˈwiːkdeɪ/', pos: 'noun', meaning: 'ngày làm việc trong tuần (thứ Hai đến thứ Sáu)' },
          { word: 'library', ipa: '/ˈlaɪbrəri/', pos: 'noun', meaning: 'thư viện' }
        ]
      },
      {
        id: 'ps2', type: 'mcq',
        prompt: '_______ your manager usually scrutinize financial reports before Friday?',
        options: ['Do', 'Does', 'Is', 'Has'],
        answer: 'Does',
        signal: 'usually',
        explanation: 'Câu hỏi Hiện tại đơn với chủ ngữ số ít "your manager" và động từ thường "scrutinize" → Mượn trợ động từ "Does".',
        translationVi: 'Quản lý của bạn có thường xem xét kỹ lưỡng các báo cáo tài chính trước thứ Sáu không?',
        keyVocab: [
          { word: 'scrutinize', ipa: '/ˈskruːtənaɪz/', pos: 'verb', meaning: 'xem xét kỹ lưỡng, soi xét chi tiết' },
          { word: 'financial report', ipa: '/faɪˈnænʃl rɪˈpɔːrt/', pos: 'noun', meaning: 'báo cáo tài chính' }
        ]
      },
      {
        id: 'ps3', type: 'mcq',
        prompt: 'Water _______ at 0 degrees Celsius under normal atmospheric pressure.',
        options: ['freeze', 'freezes', 'is freezing', 'froze'],
        answer: 'freezes',
        signal: 'Sự thật khoa học hiển nhiên',
        explanation: '"Water" là danh từ không đếm được (chia như số ít) + sự thật khoa học hiển nhiên → "freezes".',
        translationVi: 'Nước đóng băng ở 0 độ C dưới áp suất khí quyển bình thường.',
        keyVocab: [
          { word: 'freeze', ipa: '/friːz/', pos: 'verb', meaning: 'đóng băng, đông đặc' },
          { word: 'atmospheric pressure', ipa: '/ˌætməsˈferɪk ˈpreʃər/', pos: 'noun', meaning: 'áp suất khí quyển' }
        ]
      },
      {
        id: 'ps4', type: 'mcq',
        prompt: 'According to the official schedule, the express flight to Tokyo _______ at 6:15 tomorrow morning.',
        options: ['depart', 'departs', 'will departing', 'departed'],
        answer: 'departs',
        signal: 'official schedule (lịch trình tàu bay cố định)',
        explanation: 'Lịch trình tàu xe, máy bay cố định dùng Hiện tại đơn dù nói về sáng mai → "departs".',
        translationVi: 'Theo lịch trình chính thức, chuyến bay thẳng tới Tokyo khởi hành lúc 6 giờ 15 sáng mai.',
        keyVocab: [
          { word: 'depart', ipa: '/dɪˈpɑːrt/', pos: 'verb', meaning: 'khởi hành, xuất phát' },
          { word: 'official schedule', ipa: '/əˈfɪʃl ˈskedʒuːl/', pos: 'noun', meaning: 'lịch trình chính thức' }
        ]
      },
      {
        id: 'ps5', type: 'mcq',
        prompt: 'Pragmatic leaders rarely _______ decisions without checking empirical data.',
        options: ['makes', 'make', 'are making', 'made'],
        answer: 'make',
        signal: 'rarely (trạng từ tần suất)',
        explanation: 'Chủ ngữ số nhiều "Pragmatic leaders" + trạng từ tần suất "rarely" → động từ giữ nguyên mẫu "make".',
        translationVi: 'Những nhà lãnh đạo thực tế hiếm khi đưa ra quyết định mà không kiểm tra dữ liệu thực nghiệm.',
        keyVocab: [
          { word: 'pragmatic', ipa: '/præɡˈmætɪk/', pos: 'adj', meaning: 'thực tế, thực dụng (ưu tiên hiệu quả)' },
          { word: 'empirical', ipa: '/ɪmˈpɪrɪkl/', pos: 'adj', meaning: 'dựa trên thực nghiệm, số liệu thực tế' }
        ]
      },
      {
        id: 'ps6', type: 'mcq',
        prompt: 'We will notify the team as soon as the director _______ the final benchmark.',
        options: ['approve', 'approves', 'will approve', 'approved'],
        answer: 'approves',
        signal: 'as soon as (mệnh đề thời gian chỉ tương lai)',
        explanation: 'Sau liên từ thời gian "as soon as", KHÔNG dùng will mà dùng Hiện tại đơn; "the director" số ít → "approves".',
        translationVi: 'Chúng tôi sẽ thông báo cho cả nhóm ngay khi giám đốc phê duyệt tiêu chuẩn tham chiếu cuối cùng.',
        keyVocab: [
          { word: 'notify', ipa: '/ˈnəʊtɪfaɪ/', pos: 'verb', meaning: 'thông báo chính thức' },
          { word: 'approve', ipa: '/əˈpruːv/', pos: 'verb', meaning: 'phê duyệt, chấp thuận' },
          { word: 'benchmark', ipa: '/ˈbentʃmɑːrk/', pos: 'noun', meaning: 'chuẩn đối sánh, tiêu chuẩn tham chiếu' }
        ]
      },
      {
        id: 'ps7', type: 'fill',
        prompt: 'She _______ (not / skip) her daily vocabulary review even on busy weekends.',
        verbHint: 'not / skip',
        answer: "doesn't skip",
        accepted: ["doesn't skip", "does not skip"],
        signal: 'daily ... on busy weekends',
        explanation: 'Phủ định Hiện tại đơn với chủ ngữ "She" → doesn\'t (does not) + V nguyên mẫu (skip).',
        translationVi: 'Cô ấy không bỏ qua buổi ôn từ vựng hằng ngày ngay cả vào những dịp cuối tuần bận rộn.',
        keyVocab: [
          { word: 'skip', ipa: '/skɪp/', pos: 'verb', meaning: 'bỏ qua, trốn, bỏ lỡ' },
          { word: 'daily review', ipa: '/ˈdeɪli rɪˈvjuː/', pos: 'noun', meaning: 'việc ôn tập hằng ngày' }
        ]
      },
      {
        id: 'ps8', type: 'fill',
        prompt: 'How often _______ (he / collaborate) with international engineers?',
        verbHint: 'he / collaborate',
        answer: 'does he collaborate',
        accepted: ['does he collaborate'],
        signal: 'How often',
        explanation: 'Câu hỏi tần suất Hiện tại đơn với "he" → How often + does + he + collaborate?',
        translationVi: 'Anh ấy có thường xuyên hợp tác với các kỹ sư quốc tế không?',
        keyVocab: [
          { word: 'collaborate', ipa: '/kəˈlæbəreɪt/', pos: 'verb', meaning: 'hợp tác, cộng tác cùng làm việc' },
          { word: 'international', ipa: '/ˌɪntərˈnæʃnəl/', pos: 'adj', meaning: 'quốc tế, đa quốc gia' }
        ]
      }
    ],

    present_continuous: [
      {
        id: 'pc1', type: 'mcq',
        prompt: 'Listen! The keynote speaker _______ how adaptive algorithms personalize learning.',
        options: ['explains', 'is explaining', 'explained', 'has explained'],
        answer: 'is explaining',
        signal: 'Listen!',
        explanation: 'Động từ mệnh lệnh gây chú ý "Listen!" báo hiệu hành động đang diễn ra ngay lúc nói → "is explaining".',
        translationVi: 'Nghe kìa! Diễn giả chính đang giải thích cách các thuật toán thích ứng cá nhân hóa việc học.',
        keyVocab: [
          { word: 'keynote speaker', ipa: '/ˈkiːnəʊt ˈspiːkər/', pos: 'noun', meaning: 'diễn giả chính tại hội nghị' },
          { word: 'adaptive', ipa: '/əˈdæptɪv/', pos: 'adj', meaning: 'có khả năng thích ứng linh hoạt' },
          { word: 'personalize', ipa: '/ˈpɜːrsənəlaɪz/', pos: 'verb', meaning: 'cá nhân hóa' }
        ]
      },
      {
        id: 'pc2', type: 'mcq',
        prompt: 'At present, our engineers _______ a critical security vulnerability on the server.',
        options: ['patch', 'are patching', 'patched', 'was patching'],
        answer: 'are patching',
        signal: 'At present',
        explanation: '"At present" (hiện tại) + chủ ngữ số nhiều "our engineers" → "are patching".',
        translationVi: 'Hiện tại, các kỹ sư của chúng tôi đang vá một lỗ hổng bảo mật nghiêm trọng trên máy chủ.',
        keyVocab: [
          { word: 'patch', ipa: '/pætʃ/', pos: 'verb', meaning: 'vá lỗi (phần mềm, bảo mật)' },
          { word: 'vulnerability', ipa: '/ˌvʌlnərəˈbɪləti/', pos: 'noun', meaning: 'lỗ hổng, điểm yếu dễ bị tấn công' }
        ]
      },
      {
        id: 'pc3', type: 'mcq',
        prompt: 'Even though she is reading the contract right now, she still _______ this ambiguous clause.',
        options: ["isn't understanding", "doesn't understand", 'not understands', "aren't understanding"],
        answer: "doesn't understand",
        signal: 'right now + stative verb "understand"',
        explanation: 'Bẫy đề thi! "understand" là động từ chỉ nhận thức (stative verb), KHÔNG chia tiếp diễn dù có "right now" → dùng Hiện tại đơn "doesn\'t understand".',
        translationVi: 'Mặc dù ngay lúc này cô ấy đang đọc hợp đồng, cô ấy vẫn không hiểu điều khoản mơ hồ này.',
        keyVocab: [
          { word: 'ambiguous', ipa: '/æmˈbɪɡjuəs/', pos: 'adj', meaning: 'mơ hồ, nhập nhằng đa nghĩa' },
          { word: 'clause', ipa: '/klɔːz/', pos: 'noun', meaning: 'điều khoản (hợp đồng) / mệnh đề (ngữ pháp)' }
        ]
      },
      {
        id: 'pc4', type: 'mcq',
        prompt: 'He _______ his car keys! It really annoys everyone in the office.',
        options: ['always loses', 'is always losing', 'always lost', 'has always lose'],
        answer: 'is always losing',
        signal: 'always + sự phàn nàn khó chịu',
        explanation: 'Cấu trúc "be + always + V-ing" dùng để phàn nàn về một thói quen gây bực mình ("It really annoys everyone").',
        translationVi: 'Anh ta cứ làm mất chìa khóa xe suốt thôi! Điều đó thực sự làm mọi người trong văn phòng bực mình.',
        keyVocab: [
          { word: 'annoy', ipa: '/əˈnɔɪ/', pos: 'verb', meaning: 'làm phiền, gây bực mình' }
        ]
      },
      {
        id: 'pc5', type: 'mcq',
        prompt: 'Nowadays, electric vehicles _______ increasingly ubiquitous in major Asian cities.',
        options: ['become', 'are becoming', 'became', 'becomes'],
        answer: 'are becoming',
        signal: 'Nowadays + xu hướng đang biến đổi',
        explanation: 'Diễn tả xu hướng đang thay đổi dần ở hiện tại ("Nowadays ... increasingly") → "are becoming".',
        translationVi: 'Ngày nay, xe điện đang trở nên ngày càng phổ biến khắp nơi tại các thành phố lớn ở châu Á.',
        keyVocab: [
          { word: 'ubiquitous', ipa: '/juːˈbɪkwɪtəs/', pos: 'adj', meaning: 'phổ biến khắp nơi, đâu đâu cũng có' },
          { word: 'electric vehicle', ipa: '/ɪˈlektrɪk ˈviːəkl/', pos: 'noun', meaning: 'phương tiện/xe chạy điện' }
        ]
      },
      {
        id: 'pc6', type: 'mcq',
        prompt: "I can't join the call at 2 PM tomorrow because I _______ the new supplier then.",
        options: ['meet', 'am meeting', 'met', 'have met'],
        answer: 'am meeting',
        signal: 'Kế hoạch cá nhân đã chốt giờ cụ thể',
        explanation: 'Lịch hẹn cá nhân chắc chắn đã sắp xếp trước ("at 2 PM tomorrow") → Hiện tại tiếp diễn "am meeting".',
        translationVi: 'Tôi không thể tham gia cuộc gọi lúc 2 giờ chiều mai vì lúc đó tôi có hẹn gặp nhà cung cấp mới rồi.',
        keyVocab: [
          { word: 'supplier', ipa: '/səˈplaɪər/', pos: 'noun', meaning: 'nhà cung cấp' }
        ]
      },
      {
        id: 'pc7', type: 'fill',
        prompt: "Please don't make noise! The students _______ (take) a timed mock exam right now.",
        verbHint: 'take',
        answer: 'are taking',
        accepted: ['are taking'],
        signal: "Please don't make noise! + right now",
        explanation: 'Chủ ngữ số nhiều "The students" + hành động đang diễn ra ngay lúc nói → "are taking" (bỏ e thêm -ing).',
        translationVi: 'Xin đừng làm ồn! Các học sinh đang làm bài thi thử có tính giờ ngay lúc này.',
        keyVocab: [
          { word: 'mock exam', ipa: '/mɒk ɪɡˈzæm/', pos: 'noun', meaning: 'bài thi thử, kỳ thi mô phỏng' }
        ]
      },
      {
        id: 'pc8', type: 'fill',
        prompt: 'Why _______ (you / look) at me like that? Did I say something wrong?',
        verbHint: 'you / look',
        answer: 'are you looking',
        accepted: ['are you looking'],
        signal: 'Ngữ cảnh trực tiếp ngay lúc nói',
        explanation: 'Câu hỏi Wh- ở Hiện tại tiếp diễn với chủ ngữ "you" → Why + are + you + looking?',
        translationVi: 'Sao bạn lại đang nhìn tôi như vậy? Tôi đã nói gì sai à?',
        keyVocab: [
          { word: 'wrong', ipa: '/rɒŋ/', pos: 'adj', meaning: 'sai, không đúng' }
        ]
      }
    ],

    present_perfect: [
      {
        id: 'pp1', type: 'mcq',
        prompt: 'Digital tools _______ language education significantly over the past decade.',
        options: ['transformed', 'have transformed', 'are transforming', 'transforms'],
        answer: 'have transformed',
        signal: 'over the past decade',
        explanation: '"over the past decade" (trong suốt thập kỷ qua tính đến nay) là dấu hiệu kinh điển của Hiện tại hoàn thành → "have transformed".',
        translationVi: 'Các công cụ kỹ thuật số đã thay đổi đáng kể nền giáo dục ngôn ngữ trong suốt thập kỷ qua.',
        keyVocab: [
          { word: 'transform', ipa: '/trænsˈfɔːrm/', pos: 'verb', meaning: 'chuyển đổi, thay đổi hoàn toàn' },
          { word: 'significantly', ipa: '/sɪɡˈnɪfɪkəntli/', pos: 'adv', meaning: 'một cách đáng kể, rõ rệt' },
          { word: 'decade', ipa: '/ˈdekeɪd/', pos: 'noun', meaning: 'thập kỷ (10 năm)' }
        ]
      },
      {
        id: 'pp2', type: 'mcq',
        prompt: "We haven't encountered any major system outage since we _______ our cloud architecture.",
        options: ['upgrade', 'upgraded', 'have upgraded', 'had upgraded'],
        answer: 'upgraded',
        signal: 'HTHT + since + QKĐ',
        explanation: 'Quy tắc vàng: Mệnh đề chính chia Hiện tại hoàn thành, mệnh đề theo SAU "since" chia Quá khứ đơn → "upgraded".',
        translationVi: 'Chúng tôi chưa gặp bất kỳ sự cố sập hệ thống lớn nào kể từ khi nâng cấp kiến trúc đám mây.',
        keyVocab: [
          { word: 'encounter', ipa: '/ɪnˈkaʊntər/', pos: 'verb', meaning: 'bắt gặp, đối mặt với (khó khăn, sự cố)' },
          { word: 'outage', ipa: '/ˈaʊtɪdʒ/', pos: 'noun', meaning: 'sự ngừng hoạt động, mất điện/sập mạng' },
          { word: 'architecture', ipa: '/ˈɑːrkɪtektʃər/', pos: 'noun', meaning: 'kiến trúc (hệ thống / xây dựng)' }
        ]
      },
      {
        id: 'pp3', type: 'mcq',
        prompt: 'This is the first time Minh _______ such an eloquent presentation in English.',
        options: ['delivers', 'delivered', 'has delivered', 'is delivering'],
        answer: 'has delivered',
        signal: 'This is the first time...',
        explanation: 'Sau cấu trúc "This is the first/second/only time + S + ..." luôn dùng Hiện tại hoàn thành → "has delivered".',
        translationVi: 'Đây là lần đầu tiên Minh thực hiện một bài thuyết trình hùng hồn bằng tiếng Anh như vậy.',
        keyVocab: [
          { word: 'eloquent', ipa: '/ˈeləkwənt/', pos: 'adj', meaning: 'hùng hồn, có sức thuyết phục cao' },
          { word: 'deliver a presentation', ipa: '/dɪˈlɪvər/', pos: 'phrase', meaning: 'thực hiện/trình bày bài thuyết trình' }
        ]
      },
      {
        id: 'pp4', type: 'mcq',
        prompt: 'The research team _______ three empirical studies on memory retention so far.',
        options: ['published', 'has published', 'publishes', 'was publishing'],
        answer: 'has published',
        signal: 'so far',
        explanation: '"so far" (cho đến nay) + danh từ tập hợp số ít "The research team" → "has published".',
        translationVi: 'Nhóm nghiên cứu đã công bố ba nghiên cứu thực nghiệm về khả năng lưu giữ trí nhớ cho đến nay.',
        keyVocab: [
          { word: 'publish', ipa: '/ˈpʌblɪʃ/', pos: 'verb', meaning: 'xuất bản, công bố' },
          { word: 'retention', ipa: '/rɪˈtenʃn/', pos: 'noun', meaning: 'khả năng ghi nhớ, lưu giữ thông tin' }
        ]
      },
      {
        id: 'pp5', type: 'mcq',
        prompt: '_______ you _______ submitting your scholarship application yet?',
        options: ['Did / finish', 'Have / finished', 'Do / finish', 'Are / finishing'],
        answer: 'Have / finished',
        signal: 'yet (cuối câu hỏi)',
        explanation: '"yet" đứng cuối câu nghi vấn hoặc phủ định là dấu hiệu của Hiện tại hoàn thành → "Have ... finished".',
        translationVi: 'Bạn đã hoàn tất việc nộp hồ sơ xin học bổng chưa?',
        keyVocab: [
          { word: 'scholarship', ipa: '/ˈskɒlərʃɪp/', pos: 'noun', meaning: 'học bổng' },
          { word: 'application', ipa: '/ˌæplɪˈkeɪʃn/', pos: 'noun', meaning: 'đơn đăng ký, hồ sơ ứng tuyển' }
        ]
      },
      {
        id: 'pp6', type: 'mcq',
        prompt: 'Oil prices _______ sharply several times during the last six months.',
        options: ['fluctuated', 'have fluctuated', 'fluctuate', 'had fluctuated'],
        answer: 'have fluctuated',
        signal: 'several times + during the last six months',
        explanation: 'Hành động lặp lại nhiều lần trong khoảng thời gian kéo dài tới hiện tại → "have fluctuated".',
        translationVi: 'Giá dầu đã biến động mạnh nhiều lần trong suốt sáu tháng vừa qua.',
        keyVocab: [
          { word: 'fluctuate', ipa: '/ˈflʌktʃueɪt/', pos: 'verb', meaning: 'dao động, biến động thất thường' },
          { word: 'sharply', ipa: '/ˈʃɑːrpli/', pos: 'adv', meaning: 'một cách mạnh mẽ, đột ngột (tăng/giảm)' }
        ]
      },
      {
        id: 'pp7', type: 'fill',
        prompt: 'She _______ (be) an autonomous learner since she entered high school.',
        verbHint: 'be',
        answer: 'has been',
        accepted: ['has been', "'s been"],
        signal: 'since + S + V2',
        explanation: 'Trước "since" chia Hiện tại hoàn thành; chủ ngữ "She" + V3 của "be" là "been" → "has been".',
        translationVi: 'Cô ấy đã là một người học tự giác độc lập kể từ khi bước vào trường cấp ba.',
        keyVocab: [
          { word: 'autonomous', ipa: '/ɔːˈtɒnəməs/', pos: 'adj', meaning: 'tự chủ, độc lập tự giác' }
        ]
      },
      {
        id: 'pp8', type: 'fill',
        prompt: 'I _______ (not / receive) any feedback from the reviewer yet.',
        verbHint: 'not / receive',
        answer: "haven't received",
        accepted: ["haven't received", 'have not received'],
        signal: 'yet',
        explanation: 'Câu phủ định với "yet" và chủ ngữ "I" → "haven\'t received" (hoặc "have not received").',
        translationVi: 'Tôi vẫn chưa nhận được bất kỳ phản hồi nào từ người đánh giá.',
        keyVocab: [
          { word: 'receive', ipa: '/rɪˈsiːv/', pos: 'verb', meaning: 'nhận được, tiếp nhận' },
          { word: 'reviewer', ipa: '/rɪˈvjuːər/', pos: 'noun', meaning: 'người phản biện, người đánh giá' }
        ]
      }
    ],

    past_simple: [
      {
        id: 'pa1', type: 'mcq',
        prompt: 'In 2021, the startup _______ a lucrative partnership with a global automaker.',
        options: ['secures', 'secured', 'has secured', 'had secured'],
        answer: 'secured',
        signal: 'In 2021 (năm quá khứ xác định)',
        explanation: '"In 2021" là mốc thời gian quá khứ đã khép lại → dùng Quá khứ đơn "secured" (không dùng HTHT).',
        translationVi: 'Vào năm 2021, công ty khởi nghiệp này đã giành được một thỏa thuận hợp tác béo bở với một hãng xe toàn cầu.',
        keyVocab: [
          { word: 'secure', ipa: '/sɪˈkjʊər/', pos: 'verb', meaning: 'đạt được, giành được (hợp đồng, vị trí)' },
          { word: 'lucrative', ipa: '/ˈluːkrətɪv/', pos: 'adj', meaning: 'sinh lời cao, béo bở' },
          { word: 'partnership', ipa: '/ˈpɑːrtnərʃɪp/', pos: 'noun', meaning: 'quan hệ đối tác, sự hợp tác' }
        ]
      },
      {
        id: 'pa2', type: 'mcq',
        prompt: 'Why _______ you attend the vocabulary workshop two days ago?',
        options: ["weren't", "didn't", "haven't", "don't"],
        answer: "didn't",
        signal: 'two days ago',
        explanation: '"two days ago" + động từ nguyên mẫu "attend" → dùng trợ động từ Quá khứ đơn "didn\'t".',
        translationVi: 'Tại sao bạn đã không tham dự buổi hội thảo thực hành từ vựng cách đây hai ngày?',
        keyVocab: [
          { word: 'attend', ipa: '/əˈtend/', pos: 'verb', meaning: 'tham dự, có mặt' },
          { word: 'workshop', ipa: '/ˈwɜːrkʃɒp/', pos: 'noun', meaning: 'buổi hội thảo thực hành chuyên đề' }
        ]
      },
      {
        id: 'pa3', type: 'mcq',
        prompt: 'Mozart _______ more than 600 musical works before his death at age 35.',
        options: ['has composed', 'composed', 'composes', 'was composing'],
        answer: 'composed',
        signal: 'Nhân vật lịch sử đã qua đời (chấm dứt hoàn toàn)',
        explanation: 'Sự nghiệp của Mozart đã khép lại hoàn toàn trong quá khứ → dùng Quá khứ đơn "composed".',
        translationVi: 'Mozart đã sáng tác hơn 600 tác phẩm âm nhạc trước khi qua đời ở tuổi 35.',
        keyVocab: [
          { word: 'compose', ipa: '/kəmˈpəʊz/', pos: 'verb', meaning: 'sáng tác (nhạc), biên soạn' }
        ]
      },
      {
        id: 'pa4', type: 'mcq',
        prompt: 'She opened the document, highlighted unfamiliar terms, and _______ them up immediately.',
        options: ['looks', 'looked', 'was looking', 'has looked'],
        answer: 'looked',
        signal: 'Chuỗi hành động liên tiếp trong quá khứ (opened, highlighted, and...)',
        explanation: 'Chuỗi hành động kể chuyện nối tiếp nhau trong quá khứ đều chia ở Quá khứ đơn → "looked".',
        translationVi: 'Cô ấy đã mở tài liệu, tô sáng các thuật ngữ chưa quen thuộc và tra cứu chúng ngay lập tức.',
        keyVocab: [
          { word: 'unfamiliar', ipa: '/ˌʌnfəˈmɪliər/', pos: 'adj', meaning: 'xa lạ, chưa quen thuộc' },
          { word: 'look up', ipa: '/lʊk ʌp/', pos: 'phrase', meaning: 'tra cứu (từ điển, thông tin)' }
        ]
      },
      {
        id: 'pa5', type: 'mcq',
        prompt: 'Did the software update _______ the latency problem yesterday?',
        options: ['mitigated', 'mitigate', 'mitigates', 'mitigating'],
        answer: 'mitigate',
        signal: 'Did ... yesterday',
        explanation: 'Trong câu hỏi đã mượn trợ động từ "Did", động từ chính BẮT BUỘC giữ nguyên mẫu → "mitigate".',
        translationVi: 'Bản cập nhật phần mềm hôm qua có làm giảm nhẹ vấn đề độ trễ không?',
        keyVocab: [
          { word: 'mitigate', ipa: '/ˈmɪtɪɡeɪt/', pos: 'verb', meaning: 'giảm nhẹ, làm dịu bớt' },
          { word: 'latency', ipa: '/ˈleɪtnsi/', pos: 'noun', meaning: 'độ trễ (mạng/hệ thống)' }
        ]
      },
      {
        id: 'pa6', type: 'mcq',
        prompt: 'When I was a freshman, typewriter manuals _______ already completely obsolete.',
        options: ['was', 'were', 'have been', 'are'],
        answer: 'were',
        signal: 'When I was a freshman',
        explanation: 'Chủ ngữ số nhiều "typewriter manuals" trong mệnh đề quá khứ → to be chia "were".',
        translationVi: 'Khi tôi còn là sinh viên năm nhất, sách hướng dẫn dùng máy chữ đã hoàn toàn lỗi thời rồi.',
        keyVocab: [
          { word: 'freshman', ipa: '/ˈfreʃmən/', pos: 'noun', meaning: 'sinh viên năm nhất' },
          { word: 'obsolete', ipa: '/ˌɒbsəˈliːt/', pos: 'adj', meaning: 'lỗi thời, không còn sử dụng nữa' }
        ]
      },
      {
        id: 'pa7', type: 'fill',
        prompt: 'Last Friday, our team _______ (buy) new microphones for pronunciation practice.',
        verbHint: 'buy',
        answer: 'bought',
        accepted: ['bought'],
        signal: 'Last Friday',
        explanation: '"Last Friday" → Quá khứ đơn; "buy" là động từ bất quy tắc có V2 là "bought".',
        translationVi: 'Thứ Sáu tuần trước, nhóm chúng tôi đã mua micro mới để luyện phát âm.',
        keyVocab: [
          { word: 'pronunciation', ipa: '/prəˌnʌnsiˈeɪʃn/', pos: 'noun', meaning: 'cách phát âm (chú ý không có chữ o giữa n-u-n!)' }
        ]
      },
      {
        id: 'pa8', type: 'fill',
        prompt: 'They _______ (not / know) about the exam schedule change yesterday.',
        verbHint: 'not / know',
        answer: "didn't know",
        accepted: ["didn't know", 'did not know'],
        signal: 'yesterday',
        explanation: 'Phủ định Quá khứ đơn → didn\'t (did not) + động từ nguyên mẫu "know".',
        translationVi: 'Hôm qua họ đã không biết về sự thay đổi lịch thi.',
        keyVocab: [
          { word: 'schedule change', ipa: '/ˈskedʒuːl tʃeɪndʒ/', pos: 'noun', meaning: 'sự thay đổi lịch trình' }
        ]
      }
    ],

    past_continuous: [
      {
        id: 'pco1', type: 'mcq',
        prompt: 'At 8:30 last night, Nam _______ an English essay for his AI tutor to grade.',
        options: ['wrote', 'was writing', 'has written', 'had written'],
        answer: 'was writing',
        signal: 'At 8:30 last night (giờ cụ thể trong quá khứ)',
        explanation: 'Giờ xác định cụ thể trong quá khứ ("At 8:30 last night") → Quá khứ tiếp diễn "was writing".',
        translationVi: 'Vào lúc 8 giờ 30 tối qua, Nam đang viết một bài luận tiếng Anh để gia sư AI chấm điểm.',
        keyVocab: [
          { word: 'essay', ipa: '/ˈeseɪ/', pos: 'noun', meaning: 'bài tiểu luận' },
          { word: 'grade', ipa: '/ɡreɪd/', pos: 'verb', meaning: 'chấm điểm, xếp loại' }
        ]
      },
      {
        id: 'pco2', type: 'mcq',
        prompt: 'While the presenter _______ the benchmark charts, several attendees were taking notes.',
        options: ['explained', 'was explaining', 'had explained', 'explains'],
        answer: 'was explaining',
        signal: 'While ... were taking notes (2 hành động song song)',
        explanation: 'Hai hành động kéo dài song song cùng lúc trong quá khứ nối bằng "While" đều chia Quá khứ tiếp diễn → "was explaining".',
        translationVi: 'Trong khi người thuyết trình đang giải thích các biểu đồ đối sánh, một số người tham dự đang ghi chép.',
        keyVocab: [
          { word: 'attendee', ipa: '/əˌtenˈdiː/', pos: 'noun', meaning: 'người tham dự (cuộc họp, sự kiện)' },
          { word: 'take notes', ipa: '/teɪk nəʊts/', pos: 'phrase', meaning: 'ghi chép bài, tốc ký ý chính' }
        ]
      },
      {
        id: 'pco3', type: 'mcq',
        prompt: 'We _______ through the park when a sudden thunderstorm broke out.',
        options: ['strolled', 'were strolling', 'have strolled', 'are strolling'],
        answer: 'were strolling',
        signal: 'Hành động đang diễn ra + when + V2 cắt ngang',
        explanation: 'Chúng tôi đang đi dạo (hành động nền: "were strolling") thì cơn giông bất ngờ ập tới ("broke out" - QKĐ).',
        translationVi: 'Chúng tôi đang tản bộ xuyên qua công viên thì một cơn giông bất ngờ bùng phát.',
        keyVocab: [
          { word: 'stroll', ipa: '/strəʊl/', pos: 'verb', meaning: 'đi dạo thong thả, tản bộ' },
          { word: 'break out', ipa: '/breɪk aʊt/', pos: 'phrase', meaning: 'bùng phát bất ngờ (bão, chiến tranh, dịch bệnh)' }
        ]
      },
      {
        id: 'pco4', type: 'mcq',
        prompt: 'What _______ you _______ at this exact time yesterday afternoon?',
        options: ['did / do', 'were / doing', 'have / done', 'had / done'],
        answer: 'were / doing',
        signal: 'at this exact time yesterday afternoon',
        explanation: '"at this time yesterday" là dấu hiệu chuẩn của Quá khứ tiếp diễn → "were ... doing".',
        translationVi: 'Bạn đang làm gì vào đúng thời điểm này chiều hôm qua?',
        keyVocab: [
          { word: 'exact', ipa: '/ɪɡˈzækt/', pos: 'adj', meaning: 'chính xác, đúng chuẩn' }
        ]
      },
      {
        id: 'pco5', type: 'mcq',
        prompt: "She didn't hear the doorbell because she _______ headphones and practicing dictation.",
        options: ['wore', 'was wearing', 'has worn', 'wears'],
        answer: 'was wearing',
        signal: 'Hành động đang diễn ra tại thời điểm chuông reo',
        explanation: 'Lúc chuông kêu cô ấy đang đeo tai nghe → Quá khứ tiếp diễn "was wearing".',
        translationVi: 'Cô ấy không nghe thấy tiếng chuông cửa vì lúc đó đang đeo tai nghe và luyện nghe chép chính tả.',
        keyVocab: [
          { word: 'dictation', ipa: '/dɪkˈteɪʃn/', pos: 'noun', meaning: 'bài nghe chép chính tả' }
        ]
      },
      {
        id: 'pco6', type: 'mcq',
        prompt: 'When I walked into the lab, the technicians _______ the faulty circuit board.',
        options: ['inspected', 'were inspecting', 'have inspected', 'inspect'],
        answer: 'were inspecting',
        signal: 'When I walked into (hành động ngắn bắt gặp hành động đang diễn ra)',
        explanation: 'Khi tôi bước vào (walked - QKĐ), các kỹ thuật viên đang kiểm tra dở bo mạch ("were inspecting").',
        translationVi: 'Khi tôi bước vào phòng thí nghiệm, các kỹ thuật viên đang kiểm tra bảng mạch bị lỗi.',
        keyVocab: [
          { word: 'inspect', ipa: '/ɪnˈspekt/', pos: 'verb', meaning: 'kiểm tra, thanh tra kỹ' },
          { word: 'faulty', ipa: '/ˈfɔːlti/', pos: 'adj', meaning: 'bị lỗi, hỏng hóc (thiết bị, mạch điện)' }
        ]
      },
      {
        id: 'pco7', type: 'fill',
        prompt: 'While I _______ (upload) the DOCX file, my internet connection suddenly dropped.',
        verbHint: 'upload',
        answer: 'was uploading',
        accepted: ['was uploading'],
        signal: 'While ... suddenly dropped',
        explanation: 'Sau "While" diễn tả hành động đang diễn ra với chủ ngữ "I" → "was uploading".',
        translationVi: 'Trong lúc tôi đang tải tệp DOCX lên thì kết nối mạng đột ngột bị rớt.',
        keyVocab: [
          { word: 'suddenly', ipa: '/ˈsʌdənli/', pos: 'adv', meaning: 'một cách đột ngột, bất thình lình' }
        ]
      },
      {
        id: 'pco8', type: 'fill',
        prompt: 'They _______ (not / pay) attention when the invigilator announced the time limit.',
        verbHint: 'not / pay',
        answer: "weren't paying",
        accepted: ["weren't paying", 'were not paying'],
        signal: 'when + S + V2',
        explanation: 'Chủ ngữ "They" ở phủ định Quá khứ tiếp diễn → "weren\'t paying" (hoặc "were not paying").',
        translationVi: 'Họ đang không chú ý nghe khi giám thị thông báo giới hạn thời gian làm bài.',
        keyVocab: [
          { word: 'pay attention', ipa: '/peɪ əˈtenʃn/', pos: 'phrase', meaning: 'chú ý, tập trung lắng nghe' },
          { word: 'invigilator', ipa: '/ɪnˈvɪdʒɪleɪtər/', pos: 'noun', meaning: 'giám thị coi thi' }
        ]
      }
    ],

    past_perfect: [
      {
        id: 'ppd1', type: 'mcq',
        prompt: 'By the time the rescue crew reached the village, local residents _______ to higher ground.',
        options: ['evacuated', 'had evacuated', 'have evacuated', 'were evacuating'],
        answer: 'had evacuated',
        signal: 'By the time + S + V2 (reached)',
        explanation: 'Trước lúc đội cứu hộ tới (reached - QKĐ), người dân đã sơ tán xong rồi → Quá khứ hoàn thành "had evacuated".',
        translationVi: 'Vào lúc đội cứu hộ tiếp cận được ngôi làng, người dân địa phương đã sơ tán lên vùng đất cao hơn rồi.',
        keyVocab: [
          { word: 'evacuate', ipa: '/ɪˈvækjueɪt/', pos: 'verb', meaning: 'sơ tán, di tản khỏi vùng nguy hiểm' },
          { word: 'resident', ipa: '/ˈrezɪdənt/', pos: 'noun', meaning: 'cư dân, người dân sinh sống' }
        ]
      },
      {
        id: 'ppd2', type: 'mcq',
        prompt: 'After she _______ all the ambiguous terms carefully, she signed the agreement.',
        options: ['checked', 'had checked', 'has checked', 'was checking'],
        answer: 'had checked',
        signal: 'After + hành động xảy ra trước, S + V2',
        explanation: 'Công thức: After + S + had V3/ed (xảy ra trước), S + V2/ed (xảy ra sau) → "had checked".',
        translationVi: 'Sau khi đã kiểm tra cẩn thận mọi điều khoản mơ hồ, cô ấy mới ký vào bản thỏa thuận.',
        keyVocab: [
          { word: 'agreement', ipa: '/əˈɡriːmənt/', pos: 'noun', meaning: 'hợp đồng, bản thỏa thuận' }
        ]
      },
      {
        id: 'ppd3', type: 'mcq',
        prompt: 'Lan felt confident during the interview because she _______ thoroughly beforehand.',
        options: ['prepared', 'had prepared', 'has prepared', 'prepares'],
        answer: 'had prepared',
        signal: 'felt (QKĐ) + because ... beforehand (xảy ra trước đó)',
        explanation: 'Việc chuẩn bị kỹ xảy ra TRƯỚC buổi phỏng vấn trong quá khứ ("felt") → "had prepared".',
        translationVi: 'Lan cảm thấy tự tin trong suốt buổi phỏng vấn vì cô ấy đã chuẩn bị kỹ lưỡng từ trước đó.',
        keyVocab: [
          { word: 'thoroughly', ipa: '/ˈθʌrəli/', pos: 'adv', meaning: 'một cách kỹ lưỡng, triệt để' },
          { word: 'beforehand', ipa: '/bɪˈfɔːrhænd/', pos: 'adv', meaning: 'từ trước, sẵn trước đó' }
        ]
      },
      {
        id: 'ppd4', type: 'mcq',
        prompt: 'By 2018, the professor _______ more than forty academic papers on cognitive science.',
        options: ['published', 'had published', 'has published', 'was publishing'],
        answer: 'had published',
        signal: 'By + mốc năm quá khứ (By 2018)',
        explanation: '"By + mốc quá khứ" (tính đến trước năm 2018) luôn dùng Quá khứ hoàn thành → "had published".',
        translationVi: 'Tính đến năm 2018, vị giáo sư đã công bố hơn bốn mươi bài báo học thuật về khoa học nhận thức.',
        keyVocab: [
          { word: 'academic paper', ipa: '/ˌækəˈdemɪk ˈpeɪpər/', pos: 'noun', meaning: 'bài báo/công trình nghiên cứu học thuật' },
          { word: 'cognitive', ipa: '/ˈkɒɡnətɪv/', pos: 'adj', meaning: 'thuộc về nhận thức, tư duy' }
        ]
      },
      {
        id: 'ppd5', type: 'mcq',
        prompt: 'When we got to the cinema, the movie _______ ten minutes earlier.',
        options: ['started', 'had started', 'has started', 'was starting'],
        answer: 'had started',
        signal: 'When we got ... ten minutes earlier',
        explanation: 'Phim bắt đầu trước khi chúng tôi tới 10 phút → Quá khứ hoàn thành "had started".',
        translationVi: 'Khi chúng tôi tới rạp chiếu phim, bộ phim đã bắt đầu trước đó mười phút rồi.',
        keyVocab: [
          { word: 'earlier', ipa: '/ˈɜːrliər/', pos: 'adv', meaning: 'sớm hơn, trước đó' }
        ]
      },
      {
        id: 'ppd6', type: 'mcq',
        prompt: 'He told me that he _______ such a versatile software platform before.',
        options: ['never saw', 'had never seen', 'has never seen', 'never sees'],
        answer: 'had never seen',
        signal: 'Câu tường thuật lùi thì (He told me ... before)',
        explanation: 'Trong câu tường thuật với động từ giới thiệu ở quá khứ ("told") + "before" → lùi về Quá khứ hoàn thành "had never seen".',
        translationVi: 'Anh ấy kể với tôi rằng trước đó anh chưa từng thấy nền tảng phần mềm nào đa năng đến vậy.',
        keyVocab: [
          { word: 'versatile', ipa: '/ˈvɜːrsətaɪl/', pos: 'adj', meaning: 'đa năng, linh hoạt nhiều công dụng' },
          { word: 'platform', ipa: '/ˈplætfɔːrm/', pos: 'noun', meaning: 'nền tảng (công nghệ/phần mềm)' }
        ]
      },
      {
        id: 'ppd7', type: 'fill',
        prompt: 'Before the company launched the app, engineers _______ (test) every module rigorously.',
        verbHint: 'test',
        answer: 'had tested',
        accepted: ['had tested'],
        signal: 'Before + S + V2 (launched)',
        explanation: 'Trước "Before + QKĐ", hành động kiểm thử xảy ra trước chia Quá khứ hoàn thành → "had tested".',
        translationVi: 'Trước khi công ty ra mắt ứng dụng, các kỹ sư đã kiểm thử nghiêm ngặt từng mô-đun.',
        keyVocab: [
          { word: 'launch', ipa: '/lɔːntʃ/', pos: 'verb', meaning: 'ra mắt, tung ra (sản phẩm, dự án)' },
          { word: 'rigorously', ipa: '/ˈrɪɡərəsli/', pos: 'adv', meaning: 'một cách nghiêm ngặt, khắt khe' }
        ]
      },
      {
        id: 'ppd8', type: 'fill',
        prompt: 'The candidate realized he _______ (leave) his ID card on the desk at home.',
        verbHint: 'leave',
        answer: 'had left',
        accepted: ['had left'],
        signal: 'realized (QKĐ) + việc bỏ quên xảy ra trước đó',
        explanation: 'Việc để quên thẻ xảy ra trước lúc nhận ra ("realized"); V3 của "leave" là "left" → "had left".',
        translationVi: 'Thí sinh chợt nhận ra mình đã để quên thẻ căn cước trên bàn ở nhà.',
        keyVocab: [
          { word: 'candidate', ipa: '/ˈkændɪdət/', pos: 'noun', meaning: 'thí sinh dự thi / ứng viên xin việc' },
          { word: 'realize', ipa: '/ˈriːəlaɪz/', pos: 'verb', meaning: 'chợt nhận ra, hiểu rõ' }
        ]
      }
    ],

    future_simple: [
      {
        id: 'fs1', type: 'mcq',
        prompt: '"The classroom is quite stuffy." — "Oh, really? I _______ the window right away."',
        options: ['open', 'am opening', 'will open', 'am going to open'],
        answer: 'will open',
        signal: 'Quyết định tức thời ngay lúc nói ("Oh, really?")',
        explanation: 'Phản ứng / quyết định nảy sinh ngay tại thời điểm nghe thông tin mới → dùng "will open" (không dùng be going to).',
        translationVi: '"Phòng học hơi ngột ngạt đấy." — "Ồ thật sao? Tôi sẽ mở cửa sổ ngay bây giờ."',
        keyVocab: [
          { word: 'stuffy', ipa: '/ˈstʌfi/', pos: 'adj', meaning: 'ngột ngạt, bí hơi (phòng kín)' },
          { word: 'right away', ipa: '/raɪt əˈweɪ/', pos: 'phrase', meaning: 'ngay lập tức, tức thì' }
        ]
      },
      {
        id: 'fs2', type: 'mcq',
        prompt: 'Analysts expect that AI automation _______ productivity across small businesses.',
        options: ['boosts', 'will boost', 'is boosting', 'boosted'],
        answer: 'will boost',
        signal: 'expect that (dự đoán theo nhận định)',
        explanation: 'Sau các động từ chỉ quan điểm/kỳ vọng (think, believe, expect, hope) về tương lai → dùng "will boost".',
        translationVi: 'Các nhà phân tích kỳ vọng rằng tự động hóa bằng AI sẽ thúc đẩy năng suất của các doanh nghiệp nhỏ.',
        keyVocab: [
          { word: 'boost', ipa: '/buːst/', pos: 'verb', meaning: 'thúc đẩy mạnh, gia tăng nhanh' },
          { word: 'productivity', ipa: '/ˌprɒdʌkˈtɪvəti/', pos: 'noun', meaning: 'năng suất làm việc' }
        ]
      },
      {
        id: 'fs3', type: 'mcq',
        prompt: 'If you practice deliberate recall every day, your lexical fluency _______ rapidly.',
        options: ['improves', 'will improve', 'improved', 'would improve'],
        answer: 'will improve',
        signal: 'Câu điều kiện loại 1 (If + HTĐ, S + will + V-inf)',
        explanation: 'Mệnh đề If chia Hiện tại đơn ("practice") → mệnh đề chính Câu điều kiện loại 1 dùng "will improve".',
        translationVi: 'Nếu bạn luyện chủ động gợi nhớ từ mỗi ngày, sự trôi chảy về từ vựng của bạn sẽ tiến bộ nhanh chóng.',
        keyVocab: [
          { word: 'deliberate', ipa: '/dɪˈlɪbərət/', pos: 'adj', meaning: 'có chủ đích, có rèn luyện kỹ' },
          { word: 'lexical fluency', ipa: '/ˈleksɪkl ˈfluːənsi/', pos: 'noun', meaning: 'sự trôi chảy, linh hoạt trong sử dụng từ vựng' }
        ]
      },
      {
        id: 'fs4', type: 'mcq',
        prompt: 'I promise I _______ your confidential research data with anyone.',
        options: ["don't share", "aren't going to share", "won't share", "didn't share"],
        answer: "won't share",
        signal: 'I promise (lời hứa)',
        explanation: 'Lời hứa ("I promise") luôn đi với Tương lai đơn → "won\'t share" (will not share).',
        translationVi: 'Tôi hứa sẽ không chia sẻ dữ liệu nghiên cứu bảo mật của bạn cho bất kỳ ai.',
        keyVocab: [
          { word: 'confidential', ipa: '/ˌkɒnfɪˈdenʃl/', pos: 'adj', meaning: 'tuyệt mật, bảo mật nội bộ' }
        ]
      },
      {
        id: 'fs5', type: 'mcq',
        prompt: 'When the exam timer _______ zero, the system will submit your answers automatically.',
        options: ['will reach', 'reaches', 'reached', 'is reaching'],
        answer: 'reaches',
        signal: 'Bẫy mệnh đề thời gian "When" đi kèm mệnh đề chính "will submit"',
        explanation: 'Bẫy kinh điển! Vế chính đã có "will submit", mệnh đề trạng ngữ thời gian bắt đầu bằng "When" phải chia Hiện tại đơn → "reaches" (TUYỆT ĐỐI không chọn will reach).',
        translationVi: 'Khi đồng hồ đếm giờ thi về 0, hệ thống sẽ tự động nộp bài làm của bạn.',
        keyVocab: [
          { word: 'submit', ipa: '/səbˈmɪt/', pos: 'verb', meaning: 'nộp (bài thi, báo cáo, đơn từ)' },
          { word: 'automatically', ipa: '/ˌɔːtəˈmætɪkli/', pos: 'adv', meaning: 'một cách tự động' }
        ]
      },
      {
        id: 'fs6', type: 'mcq',
        prompt: "Perhaps traditional paper dictionaries _______ purely collectors' items someday.",
        options: ['become', 'will become', 'are becoming', 'have become'],
        answer: 'will become',
        signal: 'Perhaps ... someday',
        explanation: '"Perhaps" (có lẽ) + "someday" diễn tả dự đoán không chắc chắn trong tương lai → "will become".',
        translationVi: 'Có lẽ một ngày nào đó những cuốn từ điển giấy truyền thống sẽ chỉ còn là món đồ sưu tầm thuần túy.',
        keyVocab: [
          { word: 'purely', ipa: '/ˈpjʊərli/', pos: 'adv', meaning: 'thuần túy, chỉ đơn thuần là' }
        ]
      },
      {
        id: 'fs7', type: 'fill',
        prompt: "Don't worry about the heavy suitcase; I _______ (carry) it upstairs for you.",
        verbHint: 'carry',
        answer: 'will carry',
        accepted: ['will carry', "'ll carry"],
        signal: 'Lời đề nghị giúp đỡ tức thời',
        explanation: 'Tự nguyện đề nghị giúp đỡ ngay lúc nói → "will carry".',
        translationVi: 'Đừng lo về chiếc vali nặng đó; tôi sẽ xách nó lên lầu giúp bạn.',
        keyVocab: [
          { word: 'suitcase', ipa: '/ˈsuːtkeɪs/', pos: 'noun', meaning: 'chiếc vali hành lý' }
        ]
      },
      {
        id: 'fs8', type: 'fill',
        prompt: 'I think the committee _______ (not / accept) an ambiguous proposal like this.',
        verbHint: 'not / accept',
        answer: "won't accept",
        accepted: ["won't accept", 'will not accept'],
        signal: 'I think',
        explanation: 'Dự đoán phủ định sau "I think" → "won\'t accept" (hoặc "will not accept").',
        translationVi: 'Tôi nghĩ hội đồng sẽ không chấp nhận một bản đề xuất mơ hồ như thế này đâu.',
        keyVocab: [
          { word: 'committee', ipa: '/kəˈmɪti/', pos: 'noun', meaning: 'ủy ban, hội đồng xét duyệt' },
          { word: 'proposal', ipa: '/prəˈpəʊzl/', pos: 'noun', meaning: 'bản đề xuất, kế hoạch đệ trình' }
        ]
      }
    ],

    near_future: [
      {
        id: 'nf1', type: 'mcq',
        prompt: 'Watch out! That stack of heavy boxes is tilting — it _______!',
        options: ['will fall', 'falls', 'is going to fall', 'fell'],
        answer: 'is going to fall',
        signal: 'Watch out! ... is tilting (dấu hiệu rõ rệt ngay trước mắt)',
        explanation: 'Có bằng chứng trực quan ngay trước mắt ("chồng hộp đang nghiêng") → dự đoán chắc chắn dùng "is going to fall".',
        translationVi: 'Coi chừng kìa! Chồng thùng nặng kia đang nghiêng rồi — nó sắp đổ đấy!',
        keyVocab: [
          { word: 'watch out', ipa: '/wɒtʃ aʊt/', pos: 'phrase', meaning: 'coi chừng! cẩn thận!' },
          { word: 'tilt', ipa: '/tɪlt/', pos: 'verb', meaning: 'nghiêng đi, chao đảo' }
        ]
      },
      {
        id: 'nf2', type: 'mcq',
        prompt: "I've already registered and paid the fee. I _______ the TOEIC exam next Saturday.",
        options: ['will take', 'am going to take', 'take', 'took'],
        answer: 'am going to take',
        signal: "I've already registered and paid (kế hoạch chuẩn bị trước)",
        explanation: 'Đã đăng ký và đóng lệ phí từ trước → dự định có kế hoạch rõ ràng dùng "am going to take".',
        translationVi: 'Tôi đã đăng ký và đóng lệ phí xong rồi. Tôi dự định sẽ thi TOEIC vào thứ Bảy tuần sau.',
        keyVocab: [
          { word: 'register', ipa: '/ˈredʒɪstər/', pos: 'verb', meaning: 'đăng ký, ghi danh' },
          { word: 'fee', ipa: '/fiː/', pos: 'noun', meaning: 'lệ phí, khoản phí' }
        ]
      },
      {
        id: 'nf3', type: 'mcq',
        prompt: 'Look at those dark storm clouds gathering over the bay! It _______ heavily.',
        options: ['rains', 'will rain', 'is going to rain', 'has rained'],
        answer: 'is going to rain',
        signal: 'Look at those dark storm clouds!',
        explanation: 'Nhìn thấy mây đen kéo đến (dấu hiệu hiện tại) → dự đoán có căn cứ dùng "is going to rain".',
        translationVi: 'Nhìn những đám mây giông đen kịt đang tụ lại phía trên vịnh kìa! Trời sắp mưa to rồi.',
        keyVocab: [
          { word: 'gather', ipa: '/ˈɡæðər/', pos: 'verb', meaning: 'tụ họp lại, kéo về tích tụ' }
        ]
      },
      {
        id: 'nf4', type: 'mcq',
        prompt: 'Our department has finalized the budget. We _______ three AI researchers next quarter.',
        options: ['recruit', 'are going to recruit', 'recruited', 'have recruited'],
        answer: 'are going to recruit',
        signal: 'has finalized the budget (đã lên kế hoạch & ngân sách)',
        explanation: 'Kế hoạch đã chốt ngân sách từ trước với chủ ngữ "We" → "are going to recruit".',
        translationVi: 'Phòng ban của chúng tôi đã chốt xong ngân sách. Chúng tôi sẽ tuyển dụng ba nhà nghiên cứu AI vào quý tới.',
        keyVocab: [
          { word: 'finalize', ipa: '/ˈfaɪnəlaɪz/', pos: 'verb', meaning: 'chốt lại, hoàn tất bước cuối' },
          { word: 'recruit', ipa: '/rɪˈkruːt/', pos: 'verb', meaning: 'tuyển dụng nhân sự' }
        ]
      },
      {
        id: 'nf5', type: 'mcq',
        prompt: 'Why are you holding a screwdriver? — I _______ the loose hinge on the cabinet.',
        options: ['will fix', 'am going to fix', 'fix', 'fixed'],
        answer: 'am going to fix',
        signal: 'Đang cầm sẵn tua-vít (có chủ đích từ trước khi được hỏi)',
        explanation: 'Người nói đã cầm sẵn dụng cụ tức là đã có ý định làm trước khi nói → "am going to fix".',
        translationVi: 'Sao bạn lại đang cầm tua-vít thế? — Tôi định sửa cái bản lề bị lỏng ở tủ đựng đồ.',
        keyVocab: [
          { word: 'screwdriver', ipa: '/ˈskruːdraɪvər/', pos: 'noun', meaning: 'cái tua-vít' },
          { word: 'hinge', ipa: '/hɪndʒ/', pos: 'noun', meaning: 'bản lề (cửa, tủ)' }
        ]
      },
      {
        id: 'nf6', type: 'mcq',
        prompt: 'Look at the scoreboard: 4–0 with only two minutes left! Our school team _______ the championship!',
        options: ['wins', 'will win', 'is going to win', 'won'],
        answer: 'is going to win',
        signal: 'Tỉ số 4-0 khi chỉ còn 2 phút (bằng chứng rõ rệt)',
        explanation: 'Dự đoán dựa trên bằng chứng áp đảo ngay trước mắt → "is going to win".',
        translationVi: 'Nhìn bảng tỉ số kìa: 4–0 khi chỉ còn hai phút nữa! Đội tuyển trường mình chắc chắn sắp vô địch rồi!',
        keyVocab: [
          { word: 'scoreboard', ipa: '/ˈskɔːrbɔːrd/', pos: 'noun', meaning: 'bảng điểm, bảng tỉ số' },
          { word: 'championship', ipa: '/ˈtʃæmpiənʃɪp/', pos: 'noun', meaning: 'chức vô địch, giải vô địch' }
        ]
      },
      {
        id: 'nf7', type: 'fill',
        prompt: 'We have booked the studio. We _______ (record) a bilingual podcast tonight.',
        verbHint: 'record',
        answer: 'are going to record',
        accepted: ['are going to record', "'re going to record"],
        signal: 'have booked the studio (đã đặt phòng thu trước)',
        explanation: 'Kế hoạch đã chuẩn bị trước với chủ ngữ "We" → "are going to record".',
        translationVi: 'Chúng tôi đã đặt phòng thu rồi. Tối nay chúng tôi sẽ thu âm một tập podcast song ngữ.',
        keyVocab: [
          { word: 'bilingual', ipa: '/ˌbaɪˈlɪŋɡwəl/', pos: 'adj', meaning: 'song ngữ (hai thứ tiếng)' }
        ]
      },
      {
        id: 'nf8', type: 'fill',
        prompt: 'She has decided to focus on her thesis, so she _______ (not / apply) for part-time jobs this term.',
        verbHint: 'not / apply',
        answer: "isn't going to apply",
        accepted: ["isn't going to apply", 'is not going to apply', "'s not going to apply"],
        signal: 'has decided (đã quyết định từ trước)',
        explanation: 'Dự định phủ định với chủ ngữ "She" → "isn\'t going to apply" (hoặc "is not going to apply").',
        translationVi: 'Cô ấy đã quyết định tập trung vào khóa luận tốt nghiệp, nên học kỳ này cô sẽ không nộp đơn xin việc làm thêm.',
        keyVocab: [
          { word: 'thesis', ipa: '/ˈθiːsɪs/', pos: 'noun', meaning: 'luận văn, khóa luận tốt nghiệp' },
          { word: 'apply for', ipa: '/əˈplaɪ fɔːr/', pos: 'phrase', meaning: 'ứng tuyển, nộp đơn xin (việc, học bổng)' }
        ]
      }
    ]
  };

  // ============================================================================
  // REALISTIC 5-PART MOCK EXAM QUESTION POOLS (with Translation & Must-Learn Vocab)
  // ============================================================================

  const EXAM_PART1_POOL = [
    {
      id: 'ex_p1_1', tenseId: 'present_perfect',
      prompt: 'Since the university _______ its AI learning portal last autumn, student engagement has risen by 40%.',
      options: ['A. launches', 'B. launched', 'C. has launched', 'D. had launched'],
      answer: 'B. launched',
      explanation: 'Cấu trúc kinh điển: Mệnh đề chính chia Hiện tại hoàn thành (has risen), mệnh đề đi ngay sau "Since" chỉ mốc bắt đầu phải chia Quá khứ đơn → launched.',
      translationVi: 'Kể từ khi trường đại học ra mắt cổng học tập AI vào mùa thu năm ngoái, mức độ tương tác của sinh viên đã tăng 40%.',
      keyVocab: [
        { word: 'portal', ipa: '/ˈpɔːrtl/', pos: 'noun', meaning: 'cổng thông tin trực tuyến' },
        { word: 'engagement', ipa: '/ɪnˈɡeɪdʒmənt/', pos: 'noun', meaning: 'sự gắn kết, mức độ tham gia tương tác' }
      ]
    },
    {
      id: 'ex_p1_2', tenseId: 'past_perfect',
      prompt: 'By the time the fire brigade arrived at the warehouse, the staff _______ most of the equipment safely.',
      options: ['A. removed', 'B. have removed', 'C. had removed', 'D. were removing'],
      answer: 'C. had removed',
      explanation: '"By the time + S + V2/ed (arrived)" → hành động hoàn tất trước mốc quá khứ đó chia Quá khứ hoàn thành (had removed).',
      translationVi: 'Vào lúc đội cứu hỏa tới nhà kho, các nhân viên đã di dời hầu hết thiết bị ra ngoài an toàn rồi.',
      keyVocab: [
        { word: 'fire brigade', ipa: '/ˈfaɪər brɪɡeɪd/', pos: 'noun', meaning: 'đội cứu hỏa' },
        { word: 'warehouse', ipa: '/ˈweərhaʊs/', pos: 'noun', meaning: 'nhà kho chứa hàng' },
        { word: 'equipment', ipa: '/ɪˈkwɪpmənt/', pos: 'noun', meaning: 'trang thiết bị (danh từ không đếm được!)' }
      ]
    },
    {
      id: 'ex_p1_3', tenseId: 'present_continuous',
      prompt: "Excuse me, I'm looking for Dr. Linh. Do you know which laboratory she _______ in right now?",
      options: ['A. works', 'B. worked', 'C. is working', 'D. has worked'],
      answer: 'C. is working',
      explanation: 'Dấu hiệu "right now" + ngữ cảnh đang đi tìm ngay lúc nói → Hiện tại tiếp diễn (is working).',
      translationVi: 'Xin lỗi, tôi đang tìm Tiến sĩ Linh. Bạn có biết ngay lúc này cô ấy đang làm việc ở phòng thí nghiệm nào không?',
      keyVocab: [
        { word: 'laboratory', ipa: '/ləˈbɒrətri/', pos: 'noun', meaning: 'phòng thí nghiệm (viết tắt: lab)' }
      ]
    },
    {
      id: 'ex_p1_4', tenseId: 'past_continuous',
      prompt: 'While Minh _______ the technical documentation, he accidentally discovered an obsolete API endpoint.',
      options: ['A. reviewed', 'B. was reviewing', 'C. has reviewed', 'D. had reviewed'],
      answer: 'B. was reviewing',
      explanation: 'Hành động kéo dài làm nền sau "While" (was reviewing) thì hành động ngắn bất ngờ xảy ra (discovered - QKĐ).',
      translationVi: 'Trong khi Minh đang rà soát tài liệu kỹ thuật, anh vô tình phát hiện ra một điểm cuối API đã lỗi thời.',
      keyVocab: [
        { word: 'accidentally', ipa: '/ˌæksɪˈdentəli/', pos: 'adv', meaning: 'tình cờ, vô tình' },
        { word: 'obsolete', ipa: '/ˌɒbsəˈliːt/', pos: 'adj', meaning: 'lỗi thời, cổ lỗ không còn dùng' }
      ]
    },
    {
      id: 'ex_p1_5', tenseId: 'future_simple',
      prompt: 'The project manager will send out the official agenda as soon as everyone _______ their availability.',
      options: ['A. confirms', 'B. will confirm', 'C. confirmed', 'D. is confirming'],
      answer: 'A. confirms',
      explanation: 'Trong mệnh đề trạng ngữ chỉ thời gian bắt đầu bằng "as soon as", không dùng "will" mà dùng Hiện tại đơn; đại từ bất định "everyone" luôn chia số ít → confirms.',
      translationVi: 'Quản lý dự án sẽ gửi chương trình họp chính thức ngay khi mọi người xác nhận lịch rảnh của mình.',
      keyVocab: [
        { word: 'agenda', ipa: '/əˈdʒendə/', pos: 'noun', meaning: 'chương trình nghị sự, nội dung cuộc họp' },
        { word: 'availability', ipa: '/əˌveɪləˈbɪləti/', pos: 'noun', meaning: 'thời gian rảnh / tình trạng sẵn sàng' }
      ]
    },
    {
      id: 'ex_p1_6', tenseId: 'near_future',
      prompt: 'Look at that cyclist riding way too fast on the wet pavement! He _______ on the sharp corner.',
      options: ['A. slips', 'B. will slip', 'C. is going to slip', 'D. has slipped'],
      answer: 'C. is going to slip',
      explanation: 'Có bằng chứng trực quan ngay trước mắt ("Look at ... riding way too fast on the wet pavement!") → dự đoán có căn cứ dùng "is going to slip".',
      translationVi: 'Nhìn người đi xe đạp kia phóng quá nhanh trên mặt đường ướt kìa! Anh ta sắp bị trượt ngã ở khúc cua gấp đấy.',
      keyVocab: [
        { word: 'pavement', ipa: '/ˈpeɪvmənt/', pos: 'noun', meaning: 'vỉa hè, mặt đường lát' },
        { word: 'slip', ipa: '/slɪp/', pos: 'verb', meaning: 'trượt chân, trượt ngã' }
      ]
    },
    {
      id: 'ex_p1_7', tenseId: 'present_simple',
      prompt: 'According to the airport departure board, Flight VN214 to Da Nang _______ off at 14:20.',
      options: ['A. takes', 'B. is taking', 'C. will take', 'D. has taken'],
      answer: 'A. takes',
      explanation: 'Lịch trình chuyến bay, tàu xe cố định trên bảng thông báo dùng Hiện tại đơn → takes.',
      translationVi: 'Theo bảng thông báo khởi hành tại sân bay, chuyến bay VN214 đi Đà Nẵng cất cánh lúc 14 giờ 20.',
      keyVocab: [
        { word: 'departure board', ipa: '/dɪˈpɑːrtʃər bɔːrd/', pos: 'noun', meaning: 'bảng thông báo giờ khởi hành' },
        { word: 'take off', ipa: '/teɪk ɒf/', pos: 'phrase', meaning: 'cất cánh (máy bay) / cởi bỏ (trang phục)' }
      ]
    },
    {
      id: 'ex_p1_8', tenseId: 'past_simple',
      prompt: 'In the late 1990s, very few households in rural areas _______ access to broadband internet.',
      options: ['A. have', 'B. have had', 'C. had', 'D. were having'],
      answer: 'C. had',
      explanation: '"In the late 1990s" là khoảng thời gian đã khép lại hoàn toàn trong quá khứ → Quá khứ đơn của động từ thường "have" là "had".',
      translationVi: 'Vào cuối những năm 1990, rất ít hộ gia đình ở vùng nông thôn được tiếp cận với mạng internet băng thông rộng.',
      keyVocab: [
        { word: 'household', ipa: '/ˈhaʊshəʊld/', pos: 'noun', meaning: 'hộ gia đình' },
        { word: 'broadband', ipa: '/ˈbrɔːdbænd/', pos: 'noun', meaning: 'băng thông rộng (kết nối tốc độ cao)' }
      ]
    },
    {
      id: 'ex_p1_9', tenseId: 'present_perfect',
      prompt: 'This is the second time our engineering team _______ a national innovation award.',
      options: ['A. wins', 'B. won', 'C. has won', 'D. had won'],
      answer: 'C. has won',
      explanation: 'Sau cấu trúc "This is the first / second / third time + S + ..." luôn dùng Hiện tại hoàn thành → has won.',
      translationVi: 'Đây là lần thứ hai đội ngũ kỹ thuật của chúng tôi giành được giải thưởng đổi mới sáng tạo cấp quốc gia.',
      keyVocab: [
        { word: 'innovation', ipa: '/ˌɪnəˈveɪʃn/', pos: 'noun', meaning: 'sự đổi mới sáng tạo, cải tiến đột phá' },
        { word: 'award', ipa: '/əˈwɔːrd/', pos: 'noun', meaning: 'giải thưởng danh dự' }
      ]
    },
    {
      id: 'ex_p1_10', tenseId: 'present_continuous',
      prompt: "Although Nam is listening attentively right now, he still _______ the professor's hypothesis.",
      options: ["A. isn't believing", "B. doesn't believe", "C. didn't believe", "D. won't believing"],
      answer: "B. doesn't believe",
      explanation: '"believe" là động từ trạng thái nhận thức (stative verb), không chia V-ing dù có "right now" → dùng Hiện tại đơn "doesn\'t believe".',
      translationVi: 'Mặc dù ngay lúc này Nam đang chăm chú lắng nghe, cậu ấy vẫn không tin vào giả thuyết của vị giáo sư.',
      keyVocab: [
        { word: 'attentively', ipa: '/əˈtentɪvli/', pos: 'adv', meaning: 'một cách chăm chú, tập trung cao độ' },
        { word: 'hypothesis', ipa: '/haɪˈpɒθəsɪs/', pos: 'noun', meaning: 'giả thuyết khoa học' }
      ]
    }
  ];

  const EXAM_PART2_POOL = [
    {
      id: 'ex_p2_1', tenseId: 'past_simple',
      prompt: 'Last summer, our volunteer group [A] has planted over [B] five hundred mangrove trees [C] to mitigate coastal erosion [D] in Nam Dinh.',
      options: ['A. has planted', 'B. five hundred', 'C. to mitigate', 'D. in Nam Dinh'],
      answer: 'A. has planted',
      explanation: 'Trạng ngữ "Last summer" là mốc thời gian quá khứ xác định → Không được dùng Hiện tại hoàn thành. Sửa [A] "has planted" thành "planted".',
      translationVi: 'Mùa hè năm ngoái, nhóm tình nguyện của chúng tôi đã trồng hơn năm trăm cây ngập mặn để giảm nhẹ xói mòn bờ biển ở Nam Định.',
      keyVocab: [
        { word: 'mangrove', ipa: '/ˈmæŋɡrəʊv/', pos: 'noun', meaning: 'cây đước, rừng ngập mặn ven biển' },
        { word: 'coastal erosion', ipa: '/ˈkəʊstl ɪˈrəʊʒn/', pos: 'noun', meaning: 'sự xói mòn bờ biển' }
      ]
    },
    {
      id: 'ex_p2_2', tenseId: 'future_simple',
      prompt: 'Please [A] double-check all figures carefully before you [B] will submit the financial report [C] to the board [D] tomorrow morning.',
      options: ['A. double-check', 'B. will submit', 'C. to the board', 'D. tomorrow morning'],
      answer: 'B. will submit',
      explanation: 'Mệnh đề trạng ngữ chỉ thời gian bắt đầu bằng "before" không được dùng "will". Sửa [B] "will submit" thành "submit".',
      translationVi: 'Vui lòng kiểm tra kỹ lại toàn bộ số liệu trước khi bạn nộp báo cáo tài chính lên ban giám đốc vào sáng mai.',
      keyVocab: [
        { word: 'double-check', ipa: '/ˌdʌbl ˈtʃek/', pos: 'verb', meaning: 'kiểm tra kỹ lại lần hai' },
        { word: 'figure', ipa: '/ˈfɪɡər/', pos: 'noun', meaning: 'con số, số liệu thống kê' }
      ]
    },
    {
      id: 'ex_p2_3', tenseId: 'past_perfect',
      prompt: 'By the time the technician [A] arrived to fix the projector, the lecturer [B] already started [C] explaining the diagram [D] on the whiteboard.',
      options: ['A. arrived', 'B. already started', 'C. explaining', 'D. on the whiteboard'],
      answer: 'B. already started',
      explanation: 'Cấu trúc "By the time + S + V2/ed (arrived)", hành động đã xảy ra trước đó phải chia Quá khứ hoàn thành. Sửa [B] "already started" thành "had already started".',
      translationVi: 'Vào lúc kỹ thuật viên tới sửa máy chiếu thì giảng viên đã bắt đầu giải thích sơ đồ trên bảng trắng rồi.',
      keyVocab: [
        { word: 'projector', ipa: '/prəˈdʒektər/', pos: 'noun', meaning: 'máy chiếu' },
        { word: 'lecturer', ipa: '/ˈlektʃərər/', pos: 'noun', meaning: 'giảng viên đại học' }
      ]
    },
    {
      id: 'ex_p2_4', tenseId: 'present_simple',
      prompt: 'Every student in the advanced classes [A] receive personalized feedback [B] whenever they [C] complete an online [D] practice module.',
      options: ['A. receive', 'B. whenever', 'C. complete', 'D. practice module'],
      answer: 'A. receive',
      explanation: 'Chủ ngữ bắt đầu bằng "Every + danh từ số ít" (Every student) luôn chia động từ số ít ở Hiện tại đơn. Sửa [A] "receive" thành "receives".',
      translationVi: 'Mỗi học viên trong các lớp nâng cao đều nhận được phản hồi cá nhân hóa bất cứ khi nào hoàn thành một học phần luyện tập trực tuyến.',
      keyVocab: [
        { word: 'personalized feedback', ipa: '/ˈpɜːrsənəlaɪzd ˈfiːdbæk/', pos: 'noun', meaning: 'nhận xét/phản hồi được cá nhân hóa' }
      ]
    },
    {
      id: 'ex_p2_5', tenseId: 'past_continuous',
      prompt: 'While she [A] walked home [B] from the library at 9 PM yesterday, she [C] encountered an old classmate [D] near the station.',
      options: ['A. walked', 'B. from the library', 'C. encountered', 'D. near the station'],
      answer: 'A. walked',
      explanation: 'Có "While" + giờ cụ thể trong quá khứ ("at 9 PM yesterday") diễn tả hành động nền đang diễn ra thì gặp bạn cũ ("encountered"). Sửa [A] "walked" thành "was walking".',
      translationVi: 'Trong lúc cô ấy đang đi bộ từ thư viện về nhà lúc 9 giờ tối qua, cô ấy tình cờ bắt gặp một người bạn học cũ gần nhà ga.',
      keyVocab: [
        { word: 'encounter', ipa: '/ɪnˈkaʊntər/', pos: 'verb', meaning: 'tình cờ bắt gặp, chạm trán' }
      ]
    }
  ];

  const EXAM_PART3_POOL = [
    {
      id: 'ex_p3_1', tenseId: 'present_perfect',
      prompt: 'So far this month, our quality assurance team _______ (identify) twelve minor software bugs.',
      verbHint: 'identify',
      answer: 'has identified',
      accepted: ['has identified', 'have identified'],
      explanation: 'Dấu hiệu "So far this month" (tính đến nay trong tháng này) → Hiện tại hoàn thành: has identified (y đổi thành i + ed).',
      translationVi: 'Tính đến thời điểm này trong tháng, đội đảm bảo chất lượng của chúng tôi đã xác định được mười hai lỗi phần mềm nhỏ.',
      keyVocab: [
        { word: 'quality assurance', ipa: '/ˈkwɒləti əˈʃʊərəns/', pos: 'noun', meaning: 'đảm bảo chất lượng (QA)' },
        { word: 'identify', ipa: '/aɪˈdentɪfaɪ/', pos: 'verb', meaning: 'xác định, nhận diện' }
      ]
    },
    {
      id: 'ex_p3_2', tenseId: 'past_continuous',
      prompt: 'The researchers _______ (analyze) the survey results when the fire alarm suddenly rang.',
      verbHint: 'analyze',
      answer: 'were analyzing',
      accepted: ['were analyzing', 'were analysing'],
      explanation: 'Hành động đang diễn ra trong quá khứ (chủ ngữ số nhiều "The researchers") thì chuông báo cháy cắt ngang (rang - QKĐ) → were analyzing.',
      translationVi: 'Các nhà nghiên cứu đang phân tích kết quả khảo sát thì chuông báo cháy đột ngột vang lên.',
      keyVocab: [
        { word: 'analyze', ipa: '/ˈænəlaɪz/', pos: 'verb', meaning: 'phân tích chuyên sâu' },
        { word: 'survey', ipa: '/ˈsɜːrveɪ/', pos: 'noun', meaning: 'cuộc khảo sát' }
      ]
    },
    {
      id: 'ex_p3_3', tenseId: 'past_perfect',
      prompt: "Minh couldn't board the plane because he _______ (forget) his passport at the hotel.",
      verbHint: 'forget',
      answer: 'had forgotten',
      accepted: ['had forgotten', 'had forgot'],
      explanation: 'Việc quên hộ chiếu xảy ra TRƯỚC việc không thể lên máy bay ("couldn\'t board" - quá khứ) → Quá khứ hoàn thành: had forgotten.',
      translationVi: 'Minh đã không thể lên máy bay vì cậu ấy đã để quên hộ chiếu ở khách sạn trước đó.',
      keyVocab: [
        { word: 'board', ipa: '/bɔːrd/', pos: 'verb', meaning: 'lên (máy bay, tàu thủy, xe buýt)' }
      ]
    },
    {
      id: 'ex_p3_4', tenseId: 'future_simple',
      prompt: "I'm sure regular spaced repetition _______ (help) you remember academic vocabulary effortlessly.",
      verbHint: 'help',
      answer: 'will help',
      accepted: ['will help', "'ll help"],
      explanation: 'Dự đoán/khẳng định tin tưởng với "I\'m sure" → Tương lai đơn: will help.',
      translationVi: 'Tôi chắc chắn rằng phương pháp lặp lại ngắt quãng đều đặn sẽ giúp bạn ghi nhớ từ vựng học thuật một cách nhẹ nhàng.',
      keyVocab: [
        { word: 'spaced repetition', ipa: '/speɪst ˌrepəˈtɪʃn/', pos: 'noun', meaning: 'phương pháp ôn tập lặp lại ngắt quãng' },
        { word: 'effortlessly', ipa: '/ˈefərtləsli/', pos: 'adv', meaning: 'một cách dễ dàng, không tốn nhiều sức' }
      ]
    },
    {
      id: 'ex_p3_5', tenseId: 'past_simple',
      prompt: 'Three years ago, the city council _______ (build) a pedestrian bridge across this busy avenue.',
      verbHint: 'build',
      answer: 'built',
      accepted: ['built'],
      explanation: 'Dấu hiệu quá khứ xác định "Three years ago" → Quá khứ đơn; V2 bất quy tắc của "build" là "built".',
      translationVi: 'Cách đây ba năm, hội đồng thành phố đã xây dựng một cây cầu đi bộ bắc qua đại lộ đông đúc này.',
      keyVocab: [
        { word: 'pedestrian bridge', ipa: '/pəˈdestriən brɪdʒ/', pos: 'noun', meaning: 'cầu vượt dành cho người đi bộ' },
        { word: 'avenue', ipa: '/ˈævənjuː/', pos: 'noun', meaning: 'đại lộ' }
      ]
    }
  ];

  const EXAM_CLOZE_PASSAGE = {
    title: 'Đoạn văn Đọc Điền Khuyết (Questions in Part 4)',
    passage: `Over the last few years, self-directed online learning **(1) _______** an indispensable habit for university students worldwide. In the past, learners often relied solely on thick printed textbooks; for example, twenty years ago, students **(2) _______** hours flipping through paper dictionaries whenever they encountered unfamiliar terminology. Today, intelligent platforms **(3) _______** real-time pronunciation feedback and contextual stories tailored to each individual's level. Educational psychologists predict that combining disciplined practice with adaptive AI tools **(4) _______** even stronger long-term retention for future generations.`,
    passageTranslationVi: 'Trong vài năm trở lại đây, việc tự học trực tuyến (1) đã trở thành một thói quen không thể thiếu đối với sinh viên đại học trên toàn thế giới. Trước kia, người học thường chỉ dựa vào những cuốn giáo trình in dày cộp; ví dụ như hai mươi năm trước, sinh viên (2) đã tốn hàng giờ lật giở từ điển giấy mỗi khi bắt gặp thuật ngữ xa lạ. Ngày nay, các nền tảng thông minh (3) cung cấp phản hồi phát âm theo thời gian thực và các câu chuyện ngữ cảnh được thiết kế riêng theo trình độ từng cá nhân. Các nhà tâm lý học giáo dục dự đoán rằng việc kết hợp luyện tập có kỷ luật với công cụ AI thích ứng (4) sẽ nuôi dưỡng khả năng ghi nhớ dài hạn bền vững hơn nữa cho các thế hệ tương lai.',
    questions25: [
      {
        id: 'ex_p4_1', blankNum: 1, tenseId: 'present_perfect',
        prompt: 'Chọn dạng động từ đúng cho chỗ trống (1): "Over the last few years, self-directed online learning (1) _______ an indispensable habit..."',
        options: ['A. becomes', 'B. became', 'C. has become', 'D. had become'],
        answer: 'C. has become',
        explanation: 'Đầu câu có cụm "Over the last few years" (trong vài năm trở lại đây tính đến hiện tại) → Hiện tại hoàn thành "has become".',
        translationVi: 'Trong vài năm trở lại đây, việc tự học trực tuyến đã trở thành một thói quen không thể thiếu đối với sinh viên đại học trên toàn thế giới.',
        keyVocab: [
          { word: 'self-directed', ipa: '/ˌself dəˈrektɪd/', pos: 'adj', meaning: 'tự định hướng, tự giác học tập' },
          { word: 'indispensable', ipa: '/ˌɪndɪˈspensəbl/', pos: 'adj', meaning: 'không thể thiếu, tối quan trọng' }
        ]
      },
      {
        id: 'ex_p4_2', blankNum: 2, tenseId: 'past_simple',
        prompt: 'Chọn dạng động từ đúng cho chỗ trống (2): "...twenty years ago, students (2) _______ hours flipping through paper dictionaries..."',
        options: ['A. spend', 'B. spent', 'C. have spent', 'D. are spending'],
        answer: 'B. spent',
        explanation: 'Có dấu hiệu thời gian quá khứ rõ ràng "twenty years ago" → Quá khứ đơn của spend là "spent".',
        translationVi: 'Ví dụ, hai mươi năm trước, sinh viên đã dành hàng giờ lật giở từ điển giấy mỗi khi bắt gặp thuật ngữ xa lạ.',
        keyVocab: [
          { word: 'rely solely on', ipa: '/rɪˈlaɪ ˈsəʊlli ɒn/', pos: 'phrase', meaning: 'chỉ phụ thuộc/dựa duy nhất vào' },
          { word: 'terminology', ipa: '/ˌtɜːrməˈnɒlədʒi/', pos: 'noun', meaning: 'thuật ngữ chuyên ngành' }
        ]
      },
      {
        id: 'ex_p4_3', blankNum: 3, tenseId: 'present_simple',
        prompt: 'Chọn dạng động từ đúng cho chỗ trống (3): "Today, intelligent platforms (3) _______ real-time pronunciation feedback..."',
        options: ['A. provide', 'B. provides', 'C. provided', 'D. had provided'],
        answer: 'A. provide',
        explanation: '"Today" diễn tả thực tế hiện tại; chủ ngữ "intelligent platforms" là số nhiều → Hiện tại đơn nguyên mẫu "provide".',
        translationVi: 'Ngày nay, các nền tảng thông minh cung cấp phản hồi phát âm theo thời gian thực và câu chuyện ngữ cảnh được thiết kế riêng cho từng trình độ.',
        keyVocab: [
          { word: 'tailored to', ipa: '/ˈteɪlərd tuː/', pos: 'phrase', meaning: 'được thiết kế/đo ni đóng giày phù hợp với' }
        ]
      },
      {
        id: 'ex_p4_4', blankNum: 4, tenseId: 'future_simple',
        prompt: 'Chọn dạng động từ đúng cho chỗ trống (4): "Educational psychologists predict that combining disciplined practice with adaptive AI tools (4) _______ even stronger long-term retention..."',
        options: ['A. fostered', 'B. fosters', 'C. will foster', 'D. has fostered'],
        answer: 'C. will foster',
        explanation: 'Sau động từ dự đoán "predict that ..." và cụm "for future generations" → Tương lai đơn "will foster".',
        translationVi: 'Các nhà tâm lý học giáo dục dự đoán rằng việc kết hợp luyện tập kỷ luật với AI thích ứng sẽ thúc đẩy khả năng ghi nhớ dài hạn vững chắc hơn nữa cho thế hệ tương lai.',
        keyVocab: [
          { word: 'foster', ipa: '/ˈfɒstər/', pos: 'verb', meaning: 'thúc đẩy, nuôi dưỡng phát triển' },
          { word: 'disciplined', ipa: '/ˈdɪsəplɪnd/', pos: 'adj', meaning: 'có kỷ luật, rèn luyện nghiêm túc' }
        ]
      }
    ]
  };

  const EXAM_PART5_FALLBACK = [
    {
      id: 'ex_p5_fb1', tenseId: 'vocab',
      prompt: 'Planting mangrove forests along the coast is a pragmatic way to _______ the destructive impact of typhoons.',
      options: ['A. mitigate', 'B. fluctuate', 'C. scrutinize', 'D. exaggerate'],
      answer: 'A. mitigate',
      explanation: '"mitigate" (verb) = giảm nhẹ, làm dịu bớt thiệt hại/tác động tiêu cực — khớp hoàn toàn với "the destructive impact of typhoons".',
      translationVi: 'Trồng rừng ngập mặn dọc bờ biển là một cách thiết thực để giảm nhẹ tác động tàn phá của các cơn bão.',
      keyVocab: [
        { word: 'mitigate', ipa: '/ˈmɪtɪɡeɪt/', pos: 'verb', meaning: 'giảm nhẹ, làm dịu bớt (rủi ro, thiệt hại)' },
        { word: 'destructive', ipa: '/dɪˈstrʌktɪv/', pos: 'adj', meaning: 'mang tính tàn phá, hủy hoại' }
      ]
    },
    {
      id: 'ex_p5_fb2', tenseId: 'vocab',
      prompt: 'CLOSEST IN MEANING: Smartphones have become **ubiquitous** in modern urban life; you see people using them everywhere.',
      options: ['A. obsolete and rare', 'B. present everywhere', 'C. fragile and costly', 'D. ambiguous'],
      answer: 'B. present everywhere',
      explanation: '"ubiquitous" = phổ biến khắp nơi, đâu đâu cũng có ≈ "present everywhere".',
      translationVi: 'TỪ ĐỒNG NGHĨA: Điện thoại thông minh đã trở nên phổ biến khắp nơi trong đời sống đô thị hiện đại; bạn thấy mọi người dùng chúng ở bất cứ đâu.',
      keyVocab: [
        { word: 'ubiquitous', ipa: '/juːˈbɪkwɪtəs/', pos: 'adj', meaning: 'phổ biến khắp nơi, có mặt ở mọi nơi' },
        { word: 'urban', ipa: '/ˈɜːrbən/', pos: 'adj', meaning: 'thuộc về đô thị, thành thị' }
      ]
    },
    {
      id: 'ex_p5_fb3', tenseId: 'vocab',
      prompt: 'Because the legal clause was dangerously _______, both companies interpreted the deadline differently.',
      options: ['A. meticulous', 'B. resilient', 'C. ambiguous', 'D. lucrative'],
      answer: 'C. ambiguous',
      explanation: '"ambiguous" (adj) = mơ hồ, nhập nhằng đa nghĩa khiến hai bên hiểu theo hai cách khác nhau.',
      translationVi: 'Bởi vì điều khoản pháp lý quá mơ hồ một cách nguy hiểm, cả hai công ty đã hiểu thời hạn chót theo hai cách khác nhau.',
      keyVocab: [
        { word: 'ambiguous', ipa: '/æmˈbɪɡjuəs/', pos: 'adj', meaning: 'mơ hồ, nhập nhằng, đa nghĩa' },
        { word: 'interpret', ipa: '/ɪnˈtɜːrprət/', pos: 'verb', meaning: 'diễn giải, hiểu theo một cách nào đó' }
      ]
    },
    {
      id: 'ex_p5_fb4', tenseId: 'vocab',
      prompt: 'Consistent daily practice is _______ for transferring fragile short-term notes into permanent fluency.',
      options: ['A. ephemeral', 'B. indispensable', 'C. passive', 'D. obsolete'],
      answer: 'B. indispensable',
      explanation: '"indispensable" (adj) = không thể thiếu, tối quan trọng.',
      translationVi: 'Việc luyện tập đều đặn hằng ngày là điều không thể thiếu để chuyển hóa những ghi chép ngắn hạn mong manh thành sự lưu loát bền vững.',
      keyVocab: [
        { word: 'indispensable', ipa: '/ˌɪndɪˈspensəbl/', pos: 'adj', meaning: 'không thể thiếu, tối quan trọng' },
        { word: 'fragile', ipa: '/ˈfrædʒaɪl/', pos: 'adj', meaning: 'mong manh, dễ vỡ, dễ phai mờ' }
      ]
    },
    {
      id: 'ex_p5_fb5', tenseId: 'vocab',
      prompt: 'Automating repetitive data entry helped our operations department _______ the entire onboarding process.',
      options: ['A. streamline', 'B. fluctuate', 'C. encounter', 'D. hesitate'],
      answer: 'A. streamline',
      explanation: '"streamline" (verb) = tinh gọn, tối ưu hóa quy trình.',
      translationVi: 'Tự động hóa việc nhập liệu lặp đi lặp lại đã giúp bộ phận vận hành của chúng tôi tinh gọn toàn bộ quy trình tiếp nhận khách hàng/nhân sự mới.',
      keyVocab: [
        { word: 'streamline', ipa: '/ˈstriːmlaɪn/', pos: 'verb', meaning: 'tinh gọn, hợp lý hóa quy trình' },
        { word: 'repetitive', ipa: '/rɪˈpetətɪv/', pos: 'adj', meaning: 'lặp đi lặp lại một cách nhàm chán' }
      ]
    }
  ];

  // ============================================================================
  // ANSWER NORMALIZATION & MOCK EXAM BUILDER
  // ============================================================================
  function normalizeVerbString(str) {
    return String(str || '')
      .toLowerCase()
      .trim()
      .replace(/[.?!,]+$/g, '')
      .replace(/[’‘`]/g, "'")
      .replace(/\bdoesn't\b/g, 'does not')
      .replace(/\bdon't\b/g, 'do not')
      .replace(/\bdidn't\b/g, 'did not')
      .replace(/\bisn't\b/g, 'is not')
      .replace(/\baren't\b/g, 'are not')
      .replace(/\bwasn't\b/g, 'was not')
      .replace(/\bweren't\b/g, 'were not')
      .replace(/\bhaven't\b/g, 'have not')
      .replace(/\bhasn't\b/g, 'has not')
      .replace(/\bhadn't\b/g, 'had not')
      .replace(/\bwon't\b/g, 'will not')
      .replace(/\bi'm\b/g, 'i am')
      .replace(/\byou're\b/g, 'you are')
      .replace(/\bwe're\b/g, 'we are')
      .replace(/\bthey're\b/g, 'they are')
      .replace(/\bhe's\b/g, 'he is')
      .replace(/\bshe's\b/g, 'she is')
      .replace(/\bit's\b/g, 'it is')
      .replace(/n't\b/g, ' not')
      .replace(/'ll\b/g, ' will')
      .replace(/'ve\b/g, ' have')
      .replace(/'re\b/g, ' are')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function checkVerbFillAnswer(userTyped, acceptedList, primaryAnswer) {
    const normUser = normalizeVerbString(userTyped);
    if (!normUser) return false;
    const candidates = Array.isArray(acceptedList) && acceptedList.length > 0
      ? acceptedList
      : [primaryAnswer];
    return candidates.some(ans => normalizeVerbString(ans) === normUser);
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function extractBonusKeyVocabFromSentence(sentence, primaryWordObj) {
    const list = [];
    if (primaryWordObj && primaryWordObj.word) {
      list.push({
        word: primaryWordObj.word,
        ipa: primaryWordObj.ipa || '',
        pos: primaryWordObj.pos || 'vocab',
        meaning: primaryWordObj.meaning || ''
      });
    }
    const db = window.VocabAIEngine?.LEXICAL_DB || {};
    const tokens = String(sentence || '').match(/\b[A-Za-z]{5,18}\b/g) || [];
    const seen = new Set(list.map(x => x.word.toLowerCase()));

    for (const tok of tokens) {
      const low = tok.toLowerCase();
      if (seen.has(low)) continue;
      if (db[low]) {
        seen.add(low);
        list.push({
          word: low,
          ipa: db[low].ipa || '',
          pos: db[low].pos || 'vocab',
          meaning: db[low].meaning
        });
      }
      if (list.length >= 3) break;
    }
    return list;
  }

  /**
   * Build Part 5 Vocabulary Questions dynamically from user's uploaded/saved words + fallback pool
   */
  function buildDynamicVocabExamQuestions(userWords, neededCount) {
    const escapeRegExp = (str) => String(str ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const getEscapedStem = (word) => {
      const cleanBase = String(word || '').replace(/\s*\([^)]*\)\s*/g, ' ').trim() || String(word || '');
      const rawStem = cleanBase.slice(0, Math.max(3, cleanBase.length - 2));
      return escapeRegExp(rawStem);
    };

    const validWords = (userWords || []).filter(w =>
      w.word && w.meaning && w.example &&
      new RegExp(`\\b${getEscapedStem(w.word)}[a-z]*\\b`, 'i').test(w.example)
    );

    const generated = [];
    const shuffledUser = shuffle(validWords);
    const letters = ['A', 'B', 'C', 'D'];

    for (const target of shuffledUser) {
      if (generated.length >= Math.min(3, neededCount)) break;
      const otherWords = shuffle(
        (userWords || []).filter(x => x.word.toLowerCase() !== target.word.toLowerCase())
      ).map(x => x.word);
      const fallbackWords = ['fluctuate', 'obsolete', 'fragile', 'passive', 'eloquent', 'empirical']
        .filter(fw => fw !== target.word.toLowerCase() && !otherWords.includes(fw));
      const distractors = [...otherWords, ...fallbackWords].slice(0, 3);
      if (distractors.length < 3) continue;

      const rawChoices = shuffle([target.word, ...distractors]);
      const labeledOptions = rawChoices.map((choice, i) => `${letters[i]}. ${choice}`);
      const correctLabeled = labeledOptions.find(opt => opt.slice(3).toLowerCase() === target.word.toLowerCase());

      const stemRegex = new RegExp(`\\b${getEscapedStem(target.word)}[a-z]*\\b`, 'ig');
      const maskedSentence = target.example.replace(stemRegex, '_______');

      generated.push({
        id: 'ex_p5_usr_' + target.id,
        tenseId: 'vocab',
        prompt: `Chọn từ vựng phù hợp nhất điền vào ngữ cảnh: "${maskedSentence}"`,
        options: labeledOptions,
        answer: correctLabeled,
        explanation: `"${target.word}" (${target.pos || 'vocab'} — nghĩa: ${target.meaning}) là từ khớp chính xác với ngữ cảnh câu gốc.`,
        translationVi: `Câu hoàn chỉnh: "${target.example}" — Trọng tâm nghĩa của từ "${target.word}": ${target.meaning}.`,
        keyVocab: extractBonusKeyVocabFromSentence(target.example, target)
      });
    }

    const remaining = neededCount - generated.length;
    if (remaining > 0) {
      const usedWords = new Set(generated.map(g => g.answer.slice(3).toLowerCase()));
      const extras = shuffle(EXAM_PART5_FALLBACK).filter(fb => {
        const ansWord = fb.answer.slice(3).toLowerCase();
        return !usedWords.has(ansWord);
      }).slice(0, remaining);
      generated.push(...extras);
    }

    return generated.slice(0, neededCount);
  }

  function generateMockExam(mode = 'standard', userWords = []) {
    const isStandard = mode !== 'quick';
    const counts = isStandard
      ? { p1: 8, p2: 4, p3: 4, p4: 4, p5: 5, durationSec: 20 * 60 }
      : { p1: 5, p2: 3, p3: 2, p4: 2, p5: 3, durationSec: 12 * 60 };

    const p1 = shuffle(EXAM_PART1_POOL).slice(0, counts.p1).map(q => ({
      ...q,
      type: 'mcq',
      part: 1,
      partTitle: 'PHẦN 1: Ngữ Pháp Các Thì & Sự Phối Thì (Trắc nghiệm A, B, C, D)'
    }));

    const p2 = shuffle(EXAM_PART2_POOL).slice(0, counts.p2).map(q => ({
      ...q,
      type: 'error_id',
      part: 2,
      partTitle: 'PHẦN 2: Tìm Lỗi Sai Trong Câu (Error Identification A, B, C, D)'
    }));

    const p3 = shuffle(EXAM_PART3_POOL).slice(0, counts.p3).map(q => ({
      ...q,
      type: 'fill',
      part: 3,
      partTitle: 'PHẦN 3: Tự Luận Chia Động Từ Trong Ngoặc (Verb Conjugation)'
    }));

    const p4 = EXAM_CLOZE_PASSAGE.questions25.slice(0, counts.p4).map(q => ({
      ...q,
      type: 'cloze_passage',
      passageTitle: EXAM_CLOZE_PASSAGE.title,
      passageText: EXAM_CLOZE_PASSAGE.passage,
      passageTranslationVi: EXAM_CLOZE_PASSAGE.passageTranslationVi,
      part: 4,
      partTitle: 'PHẦN 4: Đọc Điền Khuyết Đoạn Văn (Reading Cloze Passage)'
    }));

    const p5 = buildDynamicVocabExamQuestions(userWords, counts.p5).map(q => ({
      ...q,
      type: 'mcq',
      part: 5,
      partTitle: 'PHẦN 5: Từ Vựng Trong Ngữ Cảnh & Đồng Nghĩa (Vocabulary in Context)'
    }));

    const allQuestions = [...p1, ...p2, ...p3, ...p4, ...p5].map((q, idx) => ({
      ...q,
      number: idx + 1
    }));

    return {
      mode,
      title: isStandard ? 'Đề Thi Chuẩn Cấu Trúc Thật (25 Câu • 20 Phút)' : 'Đề Kiểm Tra Rút Gọn (15 Câu • 12 Phút)',
      durationSec: counts.durationSec,
      passageTranslationVi: EXAM_CLOZE_PASSAGE.passageTranslationVi,
      questions: allQuestions
    };
  }

  function getTenseById(id) {
    return CORE_TENSES.find(t => t.id === id) || CORE_TENSES[0];
  }

  window.VocabTensesExam = {
    CORE_TENSES,
    TENSE_DRILL_BANK,
    getTenseById,
    checkVerbFillAnswer,
    normalizeVerbString,
    extractBonusKeyVocabFromSentence,
    generateMockExam
  };
})();
