// Study IELTS With Long — 6-Module Calibration Demo Reports (Band 6.0 · 7.0 · 7.5 · 8.0)
// Zero hallucinations: every quote, fix, pronunciation card, upgrade, and drill word
// appears verbatim inside the matching demo transcript.
// Criteria follow integer [3..8] scoring per "Bộ luật chấm AI Speaking (band 3.0–7.5)".
// Band 8.0 is a Cambridge descriptor reference sample (auto rubric caps live estimates at 7.5).

(function () {
  function attachQuestionReports(report) {
    var pa = report.part_analyses || {};
    var m5 = report.module5_vocab_grammar || {};
    var m4 = report.module4_pronunciation || {};
    var m6 = report.module6_samples || {};
    var allFixes = Array.isArray(m5.fixes) ? m5.fixes : [];
    var allProns = Array.isArray(m4.words) ? m4.words : [];
    var allUps = Array.isArray(m5.upgrades) ? m5.upgrades : [];
    var qReports = [];
    var idx = 0;

    ['part_1', 'part_2', 'part_3'].forEach(function (pk) {
      var bucket = pa[pk];
      var items = (bucket && Array.isArray(bucket.questions_and_responses)) ? bucket.questions_and_responses : [];
      items.forEach(function (qr) {
        var txt = String(qr.verbatim_transcript || '');
        var low = txt.toLowerCase();
        var qFixes = allFixes
          .filter(function (f) { return f.wrong && low.indexOf(String(f.wrong).toLowerCase()) !== -1; })
          .map(function (f, fi) {
            return {
              id: fi + 1,
              wrong: f.wrong,
              right: f.right,
              tag: f.tag,
              reason: f.reason,
              why_wrong_and_band_impact: f.why_wrong_and_band_impact || f.reason || '',
              natural_fix_band_7: f.natural_fix_band_7 || f.right,
              elite_upgrade_band_8_5: f.elite_upgrade_band_8_5 || ''
            };
          });
        var qProns = allProns
          .filter(function (w) { return w.word && low.indexOf(String(w.word).toLowerCase()) !== -1; });
        var qUps = allUps
          .filter(function (u) { return u.from && low.indexOf(String(u.from).toLowerCase()) !== -1; });
        qReports.push({
          index: idx,
          partKey: pk,
          question: qr.question || '',
          durationSec: Number(qr.durationSec) || 0,
          verbatim_transcript: txt,
          scores: {
            FC: report.scores.FC,
            LR: report.scores.LR,
            GRA: report.scores.GRA,
            P: report.scores.P
          },
          strength: qr.strength || report.summary.strength,
          advice: qr.advice || report.summary.advice,
          fixes: qFixes,
          pronunciation_words: qProns,
          upgrades: qUps,
          band_next_model: qr.band_next_model || qr.band_7_model || (m6.band6 && m6.band6.text) || '',
          band_8_model: qr.band_8_model || ((m6.band8 && m6.band8[0] && m6.band8[0].text) || '')
        });
        idx += 1;
      });
    });

    report.question_reports = qReports;
    return report;
  }

  window.DEMO_REPORTS = {
    '6.0': attachQuestionReports({
      id: 'demo-band-60',
      isDemo: true,
      isTextOnlyFallback: false,
      mode: 'full',
      partLabel: 'Full 3-Part Mock Test',
      model: 'gemini-2.5-flash (Demo Band 6.0)',
      topicTitle: 'Travel & Photography Habits',
      timestamp: '2026-12-30T07:30:00.000Z',
      overall_band: 6.0,
      cefr_level: 'B2',
      scores: { FC: 6, LR: 6, GRA: 6, P: 6 },
      rubric_meta: { raw: 6.0, bonusApplied: false, penaltyApplied: false, label: 'Band ước lượng (3.0–7.5)' },
      penalties_applied: [],
      excellence_signs: ['S1', 'S3'],
      summary: {
        strength: 'Bạn giao tiếp rõ ý xuyên suốt cả 3 Part, biết kể lại kỷ niệm đi Đà Lạt rất sinh động và duy trì được tốc độ nói ổn định.',
        advice: 'Ưu tiên giảm lặp từ đệm "actually", sửa lỗi thì quá khứ đơn / chia động từ số ít và bật rõ phụ âm cuối "-s", "-ed" trong "friends", "photos", "developed".',
        quick_drill_words: ['friends', 'photos', 'developed']
      },
      examiner_executive_summary:
        'Bài nói phản ánh đúng mốc Band 6.0 thực tế: truyền đạt được ý chính, có ví dụ thật nhưng còn lặp "actually", sót lỗi thì quá khứ đơn và rớt nhẹ âm cuối. Chỉ cần siết độ chính xác ngữ pháp cơ bản là chạm vững 6.5.',
      criteria_breakdown: [
        {
          name: 'Fluency & Coherence',
          code: 'FC',
          band_score: 6,
          summary_vi: 'Đủ độ dài ở cả 3 Part nhưng còn 2 khoảng ngừng dài (1.8s–2.1s) và lặp từ "actually" đầu câu.',
          reason_for_band: 'Chịu nói dài và giữ được mạch chuyện rõ, nhưng còn vấp khi tìm từ trừu tượng ở Part 3.',
          to_reach_plus_half: 'Thay "actually" lặp bằng "to be honest / personally" và luyện nối ý bằng "consequently, in contrast" để giảm ngừng giữa cụm.',
          band_justification: 'Willing to speak at length with occasional hesitation and repetitive markers.'
        },
        {
          name: 'Lexical Resource',
          code: 'LR',
          band_score: 6,
          summary_vi: 'Đủ từ vựng để bàn về du lịch và chụp ảnh, song còn dựa vào từ đơn giản như "good memory", "very happy".',
          reason_for_band: 'Từ vựng diễn đạt rõ ý chủ đề quen thuộc nhưng thiếu collocations tự nhiên ở Part 2–3.',
          to_reach_plus_half: 'Đổi "good memory" → "vivid memories", "take photo" → "capture candid shots" và hạn chế phó từ "very".',
          band_justification: 'Adequate vocabulary to discuss familiar topics; limited natural collocation.'
        },
        {
          name: 'Grammatical Range & Accuracy',
          code: 'GRA',
          band_score: 6,
          summary_vi: 'Có trộn câu đơn và mệnh đề phụ, song còn sót lỗi thì quá khứ đơn ("I travel last year"), chia động từ ("it make me") và thiếu mạo từ ("take photo").',
          reason_for_band: 'Dùng được câu phức nhưng lỗi ngữ pháp cơ bản vẫn xuất hiện đều đặn, giữ điểm ở mức nguyên Band 6.',
          to_reach_plus_half: 'Chốt chắc thì quá khứ đơn cho câu chuyện Part 2 và nâng tỷ lệ câu không lỗi lên trên 65% để hướng lên 6.5–7.0.',
          band_justification: 'Mixes simple and complex sentences with recurring tense/agreement slips that rarely block meaning.'
        },
        {
          name: 'Pronunciation',
          code: 'P',
          band_score: 6,
          summary_vi: 'Nghe hiểu được rõ ràng; đôi lúc nuốt phụ âm cuối /z/ và /t/ ở cuối từ số nhiều và quá khứ.',
          reason_for_band: 'Phát âm không gây cản trở hiểu nghĩa nhưng chưa kiểm soát đều cụm phụ âm cuối.',
          to_reach_plus_half: 'Luyện bật nhẹ /dz/ trong "friends", /z/ trong "photos" và /t/ cuối "developed" mỗi khi kết thúc cụm.',
          band_justification: 'Generally intelligible with uneven control of final consonant clusters.'
        }
      ],
      module1_question_check: {
        passed_count: 2,
        total_count: 3,
        question_type: 'Mô tả Cue Card & Phỏng vấn',
        framework_name: 'Khung 3 bước: Trả lời trực tiếp → Kể chi tiết → Mở rộng góc nhìn',
        framework_desc: 'Đủ thông tin cá nhân ở Part 1–2; cần thêm một ví dụ xã hội cụ thể hơn ở Part 3 để cân bằng độ sâu.',
        checklist: [
          { label: 'Nêu rõ thói quen chụp ảnh khi đi du lịch', status: 'pass', quote: 'I like take photo when I travel last year with my friends' },
          { label: 'Kể cảm xúc & lý do ở chuyến đi Đà Lạt', status: 'pass', quote: 'we woke up early to watch the sunrise over the pine hills' },
          { label: 'Phân tích tác động hai chiều ở Part 3', status: 'partial', quote: 'too many photos can make people forget the real moment' }
        ],
        self_reflection: [
          'Nếu giám khảo hỏi "Điều gì khác biệt giữa chụp bằng điện thoại và máy ảnh?", bạn sẽ đưa dẫn chứng gì?',
          'Hãy thử kể lại chuyến đi Đà Lạt chỉ dùng thì quá khứ đơn mà không ngắt giữa câu.'
        ]
      },
      module2_fluency: {
        tags: ['NGỪNG DÀI', 'LẶP TỪ'],
        duration_sec: 108,
        recommended_range: '90–150s',
        wpm: 104,
        filler_per_min: 3.1,
        long_pauses_count: 2,
        max_pause_sec: 2.1,
        repeat_count: 3,
        timeline: [
          { type: 'speech', duration: 15.0 },
          { type: 'filler', duration: 0.9 },
          { type: 'speech', duration: 19.5 },
          { type: 'pause', duration: 1.8 },
          { type: 'speech', duration: 28.0 },
          { type: 'pause', duration: 2.1 },
          { type: 'speech', duration: 24.7 },
          { type: 'filler', duration: 0.8 },
          { type: 'speech', duration: 17.2 }
        ],
        issue_details: [
          { tag: 'NGỪNG DÀI', text: 'Có 2 khoảng ngừng (1.8s và 2.1s) trước khi chuyển ý Part 2 và Part 3 — tập mở câu bằng cụm đệm tự nhiên "What stood out was...".' },
          { tag: 'LẶP TỪ', text: 'Từ "actually" xuất hiện 3 lần ở đầu các lượt nói.' }
        ],
        note: 'Tốc độ 104 từ/phút dễ nghe; tăng nhẹ lên 115–125 từ/phút và bớt "actually" sẽ tự nhiên hơn nhiều.'
      },
      module3_coherence: {
        flow: [
          { role: 'Trả lời', color: 'dark', snippet: 'actually I like take photo when I travel...' },
          { role: 'Chi tiết', color: 'blue', snippet: 'my trip to Da Lat last autumn...' },
          { role: 'Ví dụ', color: 'blue', snippet: 'watch the sunrise over the pine hills' },
          { role: 'Kết luận', color: 'dark', snippet: 'forget the real moment' }
        ],
        linking_issue: 'Dùng nhiều "actually" và "because"; cần thêm liên từ tương phản như "however", "whereas".',
        structure_tip: 'Kết mỗi câu trả lời Part 3 bằng 1 câu chốt gọn hệ quả ("As a result, travelers enjoy the trip less").',
        idea_tip: 'Khi nói về lợi ích của ảnh, phân tách giữa "lưu giữ kỷ niệm" và "kết nối với gia đình ở xa".'
      },
      module4_pronunciation: {
        error_groups: [
          { title: 'MẤT ÂM CUỐI – FRIENDS, PHOTOS, DEVELOPED', desc: 'Các cụm phụ âm cuối /dz/, /z/, /pt/ bị đọc lướt khi nói nhanh.' }
        ],
        overview: 'Giọng rõ, dễ nghe; ưu tiên sửa âm cuối số nhiều và đuôi -ed.',
        intonation_fixes: [
          { sentence: 'we woke up early to watch the sunrise over the pine hills', tip: 'Nhấn mạnh "EAR-ly", "SUN-rise" và "PINE hills" để giọng có cao độ kể chuyện.' }
        ],
        words: [
          { word: 'friends', category: 'MẤT ÂM CUỐI', severity: 'heavy', ipa_standard: '/frendz/', ipa_user: '/fren/', tip: 'Khép nhẹ lưỡi chạm răng trên rồi xì âm /z/ rung cuối từ.' },
          { word: 'photos', category: 'MẤT ÂM CUỐI', severity: 'light', ipa_standard: '/ˈfəʊ.təʊz/', ipa_user: '/ˈfəʊ.təʊ/', tip: 'Giữ âm /z/ số nhiều rõ nhẹ cuối từ và nhấn âm đầu "PHO-".' },
          { word: 'developed', category: 'MẤT ÂM CUỐI', severity: 'heavy', ipa_standard: '/dɪˈvel.əpt/', ipa_user: '/dɪˈvel.əp/', tip: 'Bật hơi nhẹ /t/ sau âm /p/ ở cuối từ quá khứ.' }
        ]
      },
      module5_vocab_grammar: {
        raw_transcript:
          'Um, actually I like take photo when I travel last year with my friends. Actually it make me feel very happy because, uh, I can remember good memory. I want to talk about my trip to Da Lat last autumn. We woke up early to watch the sunrise over the pine hills, and I really love the quiet atmosphere there. It was a very nice experience that I developed a habit of keeping a photo journal. Actually, social media changes how people travel. Too many photos can make people forget the real moment instead of enjoy the view.',
        annotated_segments: [
          { type: 'text', text: 'Um, actually ' },
          { type: 'fix', id: 1, wrong: 'I like take photo when I travel last year', right: 'I liked taking photos when I travelled last year' },
          { type: 'text', text: ' with my ' },
          { type: 'pron', text: 'friends' },
          { type: 'text', text: '. Actually ' },
          { type: 'fix', id: 2, wrong: 'it make me feel very happy', right: 'it made me feel really happy' },
          { type: 'text', text: ' because, uh, I can remember ' },
          { type: 'fix', id: 3, wrong: 'good memory', right: 'vivid memories' },
          { type: 'text', text: '. ' },
          { type: 'pause', sec: 1.8 },
          { type: 'text', text: ' I want to talk about my trip to Da Lat last autumn. We woke up early to watch the sunrise over the pine hills, and I really love the ' },
          { type: 'good', text: 'quiet atmosphere' },
          { type: 'text', text: ' there. It was a very nice experience that I ' },
          { type: 'pron', text: 'developed' },
          { type: 'text', text: ' a habit of keeping a photo journal. ' },
          { type: 'pause', sec: 2.1 },
          { type: 'text', text: ' Actually, social media changes how people travel. Too many photos can make people forget the real moment ' },
          { type: 'fix', id: 4, wrong: 'instead of enjoy the view', right: 'instead of enjoying the view' },
          { type: 'text', text: '.' }
        ],
        fixes: [
          {
            id: 1,
            wrong: 'I like take photo when I travel last year',
            right: 'I liked taking photos when I travelled last year',
            tag: 'THÌ',
            reason: 'Sau "like" dùng V-ing ("taking photos") và mốc "last year" bắt buộc chia quá khứ đơn ("travelled").',
            why_wrong_and_band_impact: 'Lỗi sai song song cả dạng động từ sau "like" lẫn thì quá khứ đơn ở câu mở đầu — đây là lỗi hệ thống kéo GRA xuống Band 5.',
            natural_fix_band_7: 'I enjoyed taking photos when I travelled with my friends last year.',
            elite_upgrade_band_8_5: 'I was really into capturing candid photos during my trip with close friends last year.'
          },
          {
            id: 2,
            wrong: 'it make me feel very happy',
            right: 'it made me feel really happy',
            tag: 'CHIA ĐỘNG TỪ',
            reason: 'Chủ ngữ số ít "it" trong ngữ cảnh quá khứ phải chia "made" (hoặc hiện tại "makes").',
            why_wrong_and_band_impact: 'Thiếu "-s" hoặc sai thì với chủ ngữ ngôi 3 số ít là lỗi cơ bản dễ bị giám khảo trừ điểm trực tiếp.',
            natural_fix_band_7: 'It always puts me in a great mood and makes me appreciate the moment.',
            elite_upgrade_band_8_5: 'It lifted my spirits tremendously and gave me a genuine sense of nostalgia.'
          },
          {
            id: 3,
            wrong: 'good memory',
            right: 'vivid memories',
            tag: 'COLOCATION',
            reason: 'Khi nói về kỷ niệm nói chung cần dùng số nhiều "memories" và tính từ cụ thể hơn "good".',
            why_wrong_and_band_impact: 'Dùng danh từ đếm được số ít thiếu mạo từ kết hợp tính từ cơ bản khiến LR dừng ở mức 5.5–6.0.',
            natural_fix_band_7: 'I can look back on wonderful memories from that trip.',
            elite_upgrade_band_8_5: 'I can preserve vivid, lasting memories long after returning home.'
          },
          {
            id: 4,
            wrong: 'instead of enjoy the view',
            right: 'instead of enjoying the view',
            tag: 'GIỚI TỪ',
            reason: 'Sau giới từ "of", động từ bắt buộc chia dạng V-ing ("enjoying").',
            why_wrong_and_band_impact: 'Lỗi cấu trúc V-ing sau giới từ làm giảm độ chính xác của mệnh đề phức ở Part 3.',
            natural_fix_band_7: 'Too many photos can distract people from truly enjoying the scenery.',
            elite_upgrade_band_8_5: 'Obsessing over the perfect shot often stops travellers from soaking up the scenery.'
          }
        ],
        upgrades: [
          { from: 'good memory', to: 'vivid lasting memories', example: 'Photos help me hold onto vivid lasting memories from my university years.' },
          { from: 'very nice experience', to: 'genuinely memorable getaway', example: 'Da Lat turned out to be a genuinely memorable getaway.' },
          { from: 'forget the real moment', to: 'miss out on the present moment', example: 'Checking social media constantly makes us miss out on the present moment.' }
        ]
      },
      module6_samples: {
        band6: {
          label: 'BÀI MẪU BAND 7.0',
          text: 'I genuinely enjoy **capturing candid photos** whenever I travel with close friends, because it lets me hold onto **vivid memories**. For instance, during my autumn trip to Da Lat, we woke up early to watch the sunrise over the pine hills—a peaceful moment that inspired me to keep a photo journal. Having said that, social media has reshaped how we travel; obsessing over too many shots can easily distract people from **truly enjoying the scenery**.',
          differences: [
            'Sửa dứt điểm 4 lỗi: "liked taking photos", "made me feel", "vivid memories", "instead of enjoying".',
            'Bỏ 3 lần lặp từ "actually" và thay bằng "For instance", "Having said that".',
            'Giữ trọn câu chuyện gốc về chuyến đi Đà Lạt và bình minh đồi thông.'
          ],
          vocab: [
            { phrase: 'capturing candid photos', meaning: 'chụp những khoảnh khắc tự nhiên' },
            { phrase: 'vivid memories', meaning: 'ký ức sống động' },
            { phrase: 'truly enjoying the scenery', meaning: 'thực sự tận hưởng cảnh đẹp' }
          ]
        },
        band8: [
          {
            title: 'BÀI MẪU 1 · PHÁT TRIỂN TỪ Ý CỦA BẠN',
            text: 'Photography has always been my favourite way to **anchor fleeting travel moments**, particularly when exploring with close friends. My trip to Da Lat last autumn stands out vividly: watching dawn break across the misty pine hills felt so restorative that I started compiling a personal photo journal. Ironically, though, the rise of social media can work against that joy—when travellers chase flawless posts, they risk **soaking up the screen instead of the scenery**.',
            vocab: [
              { phrase: 'anchor fleeting travel moments', meaning: 'lưu giữ những khoảnh khắc du lịch thoáng qua' },
              { phrase: 'restorative', meaning: 'giúp phục hồi tinh thần' }
            ]
          },
          {
            title: 'BÀI MẪU 2 · MỘT HƯỚNG KHÁC',
            text: 'Admittedly, digital cameras make preserving family milestones effortlessly accessible. Yet thoughtful photography requires restraint: choosing a handful of meaningful frames allows you to **stay fully immersed in the experience** while still curating a visual story worth revisiting years later.',
            vocab: [
              { phrase: 'stay fully immersed', meaning: 'đắm chìm trọn vẹn vào trải nghiệm' },
              { phrase: 'curating a visual story', meaning: 'chọn lọc câu chuyện bằng hình ảnh' }
            ]
          }
        ]
      },
      part_analyses: {
        part_1: {
          questions_and_responses: [
            {
              question: 'Do you like taking photos when you travel?',
              durationSec: 22,
              verbatim_transcript: 'Um, actually I like take photo when I travel last year with my friends. Actually it make me feel very happy because, uh, I can remember good memory.',
              strength: 'Trả lời thẳng và gắn ngay với cảm xúc tích cực cùng bạn bè.',
              advice: 'Tập chia quá khứ đơn khi kể "last year" và dùng "memories" số nhiều.',
              band_next_model: 'I enjoy **capturing candid photos** when I travel with friends because they bring back **vivid memories**.'
            }
          ],
          band_7_model: 'I enjoy capturing candid photos whenever I travel with friends.'
        },
        part_2: {
          questions_and_responses: [
            {
              question: 'Describe a memorable trip you took with your friends.',
              durationSec: 54,
              verbatim_transcript: 'I want to talk about my trip to Da Lat last autumn. We woke up early to watch the sunrise over the pine hills, and I really love the quiet atmosphere there. It was a very nice experience that I developed a habit of keeping a photo journal.',
              strength: 'Hình ảnh bình minh trên đồi thông ở Đà Lạt rất gợi tả và tự nhiên.',
              advice: 'Giữ nhất quán thì quá khứ đơn ("loved") và bật rõ đuôi /t/ trong "developed".',
              band_next_model: 'Last autumn I visited Da Lat, where watching sunrise over the misty pine hills inspired me to **keep a photo journal**.'
            }
          ],
          band_7_model: 'Last autumn I visited Da Lat, which inspired me to keep a photo journal.'
        },
        part_3: {
          questions_and_responses: [
            {
              question: 'Has social media changed how people experience travel?',
              durationSec: 32,
              verbatim_transcript: 'Actually, social media changes how people travel. Too many photos can make people forget the real moment instead of enjoy the view.',
              strength: 'Nêu trúng ý phản biện về việc chụp ảnh quá nhiều làm mất khoảnh khắc thật.',
              advice: 'Thêm ví dụ cụ thể và sửa "instead of enjoy" thành "instead of enjoying".',
              band_next_model: 'Social media has reshaped travel by pushing people to chase likes rather than **soaking up the scenery**.'
            }
          ],
          band_7_model: 'Social media has reshaped travel by shifting focus away from genuine presence.'
        }
      },
      lexical_upgrades: [
        { basic: 'good memory', better: 'vivid lasting memories', vi: 'ký ức sống động bền lâu' },
        { basic: 'very nice experience', better: 'memorable getaway', vi: 'chuyến đi đáng nhớ' },
        { basic: 'forget the real moment', better: 'miss out on the present moment', vi: 'bỏ lỡ khoảnh khắc hiện tại' }
      ]
    }),

    '7.0': attachQuestionReports({
      id: 'demo-band-70',
      isDemo: true,
      isTextOnlyFallback: false,
      mode: 'full',
      partLabel: 'Full 3-Part Mock Test',
      model: 'gemini-2.5-flash (Demo Band 7.0)',
      topicTitle: 'Everyday AI & Digital Habits',
      timestamp: '2026-12-29T08:00:00.000Z',
      overall_band: 7.0,
      cefr_level: 'C1',
      scores: { FC: 7, LR: 7, GRA: 6, P: 7 },
      rubric_meta: { raw: 6.75, bonusApplied: true, penaltyApplied: false, label: 'Band ước lượng (3.0–7.5)' },
      penalties_applied: [],
      excellence_signs: ['S1', 'S2', 'S3'],
      summary: {
        strength: 'Thí sinh trả lời mạch lạc xuyên suốt cả 3 Part, triển khai ý có ví dụ thực tế (Notion, bus commute) và vốn từ công nghệ khá tốt.',
        advice: 'Ưu tiên sửa lỗi chia động từ số ít, thì quá khứ đơn và collocation "make a mistake"; đồng thời bật rõ cụm âm cuối /z/, /zd/, /nts/.',
        quick_drill_words: ['schedules', 'organised', 'complicated']
      },
      examiner_executive_summary:
        'Thí sinh trả lời mạch lạc xuyên suốt cả 3 Part, triển khai ý có ví dụ thực tế (Notion, bus commute) và vốn từ công nghệ khá tốt. Siết thêm chia động từ và phụ âm cuối là vững vàng hướng tới Band 7.5.',
      criteria_breakdown: [
        {
          name: 'Fluency & Coherence',
          code: 'FC',
          band_score: 7,
          summary_vi: 'Nói liền mạch, ít ngập ngừng giữa câu; mạch ý từ Part 1 đến Part 3 rõ ràng.',
          reason_for_band: 'Duy trì lời nói tự nhiên suốt bài, chỉ ngập ngừng nhẹ khi chuyển ý chính.',
          to_reach_plus_half: 'Loại bỏ hoàn toàn từ đệm "Actually" lặp ở đầu câu và chuyển mạch bằng "In particular / Consequently".',
          band_justification: 'Satisfies Band 7 features with occasional self-correction rather than breakdown.'
        },
        {
          name: 'Lexical Resource',
          code: 'LR',
          band_score: 7,
          summary_vi: 'Vốn từ theo chủ đề công nghệ tốt ("shortcuts", "workplace"), còn nhầm nhẹ "doing silly mistakes".',
          reason_for_band: 'Dùng linh hoạt từ vựng chuyên đề nhưng vẫn sót một lỗi collocation phổ biến.',
          to_reach_plus_half: 'Chuẩn hóa collocations học thuật ("make careless oversights", "impose a blanket ban").',
          band_justification: 'Uses some less common vocabulary flexibly, with minor collocation slips.'
        },
        {
          name: 'Grammatical Range & Accuracy',
          code: 'GRA',
          band_score: 6,
          summary_vi: 'Kết hợp tốt mệnh đề quan hệ và trạng ngữ, song sót lỗi chia động từ ("It really help") và thì quá khứ ("I start").',
          reason_for_band: 'Đa dạng cấu trúc câu nhưng mật độ câu không lỗi chưa đủ ngưỡng nguyên Band 7.',
          to_reach_plus_half: 'Tập rà nhanh đuôi "-s/-es" và "-ed" ở mệnh đề phụ để nâng tỷ lệ câu không lỗi lên trên 70%.',
          band_justification: 'Attempts complex structures well, though recurring minor slips hold GRA at integer Band 6.'
        },
        {
          name: 'Pronunciation',
          code: 'P',
          band_score: 7,
          summary_vi: 'Dễ nghe, ngữ điệu tự nhiên; cần bật rõ phụ âm cuối /z/, /zd/, /nts/.',
          reason_for_band: 'Ngữ điệu và trọng âm câu hiệu quả xuyên suốt bài nói.',
          to_reach_plus_half: 'Giữ rõ âm tiết đầu "COM-pli-ca-ted" và bật nhẹ âm /z/ cuối từ số nhiều.',
          band_justification: 'Generally clear with effective stress; slight final-consonant weakening.'
        }
      ],
      module1_question_check: {
        passed_count: 3,
        total_count: 3,
        question_type: 'Mô tả Cue Card',
        framework_name: 'Khung 3 phần: Trả lời → Lý do / Chi tiết → Lợi ích & Phản biện',
        framework_desc: 'Nêu rõ thói quen dùng công nghệ (Part 1), kể trải nghiệm thật với ứng dụng cụ thể (Part 2) và đưa lập luận có hệ quả (Part 3).',
        checklist: [
          { label: 'Trả lời trực tiếp tần suất và ứng dụng cụ thể', status: 'pass', quote: 'I use my smartphone almost every day' },
          { label: 'Mô tả trải nghiệm và sự thay đổi theo thời gian', status: 'pass', quote: 'at first the interface felt a bit complicated, but after learning a few shortcuts' },
          { label: 'Đưa lập luận hai chiều và hệ quả thực tế ở Part 3', status: 'pass', quote: 'banning it completely might leave graduates unprepared for the real workplace' }
        ],
        self_reflection: [
          'Bạn có thể thêm một con số cụ thể (ví dụ tiết kiệm 30 phút mỗi ngày) để ví dụ thêm thuyết phục không?',
          'Ở Part 3, nếu giám khảo hỏi ngược về rủi ro gian lận do AI, bạn sẽ phản hồi thế nào?'
        ]
      },
      module2_fluency: {
        tags: ['NGỪNG DÀI', 'LẶP TỪ'],
        duration_sec: 93,
        recommended_range: '90–120s',
        wpm: 121,
        filler_per_min: 1.3,
        long_pauses_count: 1,
        max_pause_sec: 1.8,
        repeat_count: 0,
        timeline: [
          { type: 'speech', duration: 14.2 },
          { type: 'filler', duration: 0.6 },
          { type: 'speech', duration: 24.5 },
          { type: 'pause', duration: 1.8 },
          { type: 'speech', duration: 29.1 },
          { type: 'filler', duration: 0.5 },
          { type: 'speech', duration: 22.3 }
        ],
        issue_details: [
          { tag: 'NGỪNG DÀI', text: 'Có 1 khoảng ngừng 1.8s trước khi chuyển sang phần kể lợi ích của Notion.' },
          { tag: 'LẶP TỪ', text: 'Từ "Actually" xuất hiện 2 lần ở đầu câu; thay bằng "To be honest" hoặc vào thẳng ý chính.' }
        ],
        note: 'Tốc độ 121 từ/phút rất phù hợp để người nghe theo kịp và giữ nhịp tự nhiên như nói chuyện thật.'
      },
      module3_coherence: {
        flow: [
          { role: 'Trả lời', color: 'dark', snippet: 'I use my smartphone almost every day...' },
          { role: 'Chi tiết', color: 'blue', snippet: 'I would like to talk about Notion...' },
          { role: 'Ví dụ', color: 'blue', snippet: 'forgetting assignments...' },
          { role: 'Kết luận', color: 'dark', snippet: 'leave graduates unprepared for the real workplace' }
        ],
        linking_issue: 'Lặp nhẹ từ "Actually" ở đầu Part 1 và Part 2.',
        structure_tip: 'Ở Part 2, hãy thêm 1 câu tổng kết cảm xúc ngắn ("Overall, it has become indispensable").',
        idea_tip: 'Mở rộng Part 3 bằng cách so sánh cách dùng AI thụ động và chủ động.'
      },
      module4_pronunciation: {
        error_groups: [
          { title: 'MẤT ÂM CUỐI – SCHEDULES, ORGANISED, ASSIGNMENTS', desc: 'Phụ âm số nhiều /z/ và cụm /zd/, /nts/ giảm lực khi nói nhanh.' },
          { title: 'TRỌNG ÂM TỪ – COMPLICATED, RESPONSIBLY', desc: 'Giữ trọng âm đầu "COM-pli-ca-ted" và giảm âm đầu "re-SPON-si-bly".' }
        ],
        overview: 'Phát âm tổng thể rõ ràng, dễ hiểu.',
        intonation_fixes: [
          { sentence: 'at first the interface felt a bit complicated', tip: 'Nâng nhẹ giọng ở "at FIRST" rồi hạ dần sau "complicated".' },
          { sentence: 'teach students how to use AI responsibly', tip: 'Nhấn mạnh "TEACH" và "re-SPON-si-bly".' }
        ],
        words: [
          { word: 'schedules', category: 'MẤT ÂM CUỐI', severity: 'light', ipa_standard: '/ˈʃed.juːlz/', ipa_user: '/ˈsked.juːl/', tip: 'Khép nhẹ răng để xì âm /z/ số nhiều rõ ở cuối từ.' },
          { word: 'organised', category: 'MẤT ÂM CUỐI', severity: 'heavy', ipa_standard: '/ˈɔː.ɡə.naɪzd/', ipa_user: '/ˈɔː.ɡə.naɪ/', tip: 'Bật dứt khoát cụm /zd/ cuối từ.' },
          { word: 'complicated', category: 'TRỌNG ÂM TỪ', severity: 'heavy', ipa_standard: '/ˈkɒm.plɪ.keɪ.tɪd/', ipa_user: '/kɒm.plɪˈkeɪ.tɪ/', tip: 'Nhấn cao giọng ngay âm tiết đầu "COM-".' },
          { word: 'assignments', category: 'MẤT ÂM CUỐI', severity: 'light', ipa_standard: '/əˈsaɪn.mənts/', ipa_user: '/əˈsaɪn.mən/', tip: 'Giữ nhịp nhẹ cụm âm /nts/ cuối từ.' },
          { word: 'responsibly', category: 'NGUYÊN ÂM', severity: 'light', ipa_standard: '/rɪˈspɒn.sə.bli/', ipa_user: '/re.spɒn.sɪ.bli/', tip: 'Thả lỏng âm đầu /rɪ/ thay vì /re/.' }
        ]
      },
      module5_vocab_grammar: {
        raw_transcript:
          'Actually I use my smartphone almost every day to check study schedules and review vocabulary flashcards. It really help me stay organised whenever I travel on the bus. I would like to talk about Notion, which I start using about two years ago when a classmate recommended it before final exams. Actually at first the interface felt a bit complicated, but after learning a few shortcuts I use it to manage all my reading notes, deadlines, and daily habits in one single place. It prevents me from doing silly mistakes like forgetting assignments. I believe schools should teach students how to use AI responsibly instead of just ban it. Because technology is already part of every career, banning it completely might leave graduates unprepared for the real workplace.',
        annotated_segments: [
          { type: 'text', text: 'Actually I use my smartphone almost every day to check study ' },
          { type: 'pron', text: 'schedules' },
          { type: 'text', text: ' and review ' },
          { type: 'good', text: 'vocabulary flashcards' },
          { type: 'text', text: '. ' },
          { type: 'fix', id: 1, wrong: 'It really help me stay organised', right: 'It really helps me stay organised' },
          { type: 'text', text: ' whenever I travel on the bus. I would like to talk about Notion, ' },
          { type: 'fix', id: 2, wrong: 'which I start using about two years ago', right: 'which I started using about two years ago' },
          { type: 'text', text: ' when a classmate recommended it before final exams. ' },
          { type: 'pause', sec: 1.8 },
          { type: 'text', text: ' Actually at first the interface felt a bit ' },
          { type: 'pron', text: 'complicated' },
          { type: 'text', text: ', but after learning a few shortcuts I use it to manage all my reading notes, deadlines, and daily habits in one single place. It prevents me from ' },
          { type: 'fix', id: 3, wrong: 'doing silly mistakes', right: 'making careless mistakes' },
          { type: 'text', text: ' like forgetting ' },
          { type: 'pron', text: 'assignments' },
          { type: 'text', text: '. I believe schools should teach students how to use AI ' },
          { type: 'pron', text: 'responsibly' },
          { type: 'text', text: ' ' },
          { type: 'fix', id: 4, wrong: 'instead of just ban it', right: 'instead of just banning it' },
          { type: 'text', text: '. Because technology is already part of every career, banning it completely might ' },
          { type: 'good', text: 'leave graduates unprepared for the real workplace' },
          { type: 'text', text: '.' }
        ],
        fixes: [
          {
            id: 1, wrong: 'It really help me stay organised', right: 'It really helps me stay organised', tag: 'CHIA ĐỘNG TỪ',
            reason: 'Chủ ngữ số ít "It" ở thì hiện tại đơn bắt buộc chia "helps".',
            why_wrong_and_band_impact: 'Sót đuôi "-s" ở câu đơn quen thuộc khiến tỷ lệ câu không lỗi giảm nhẹ.',
            natural_fix_band_7: 'It really helps me stay organised whenever I travel on the bus.',
            elite_upgrade_band_8_5: 'It keeps me remarkably well-organised during my daily bus commute.'
          },
          {
            id: 2, wrong: 'which I start using about two years ago', right: 'which I started using about two years ago', tag: 'THÌ',
            reason: 'Có mốc quá khứ rõ ràng "two years ago" nên phải chia quá khứ đơn "started".',
            why_wrong_and_band_impact: 'Không chia quá khứ trong mệnh đề quan hệ là lỗi nhỏ lặp lại thường giữ GRA ở Band 6.',
            natural_fix_band_7: 'which I started using about two years ago',
            elite_upgrade_band_8_5: 'which I first adopted roughly two years ago ahead of finals'
          },
          {
            id: 3, wrong: 'doing silly mistakes', right: 'making careless mistakes', tag: 'COLOCATION',
            reason: 'Trong tiếng Anh tự nhiên luôn dùng "make a mistake", không dùng "do a mistake".',
            why_wrong_and_band_impact: 'Sai collocation kinh điển làm giảm độ tự nhiên của LR ở mức Band 7.',
            natural_fix_band_7: 'making careless mistakes',
            elite_upgrade_band_8_5: 'committing careless oversights'
          },
          {
            id: 4, wrong: 'instead of just ban it', right: 'instead of just banning it', tag: 'GIỚI TỪ',
            reason: 'Sau giới từ "of", động từ bắt buộc chia dạng V-ing: "banning".',
            why_wrong_and_band_impact: 'Lỗi cấu trúc V-ing sau giới từ dễ mất điểm chính xác khi lập luận Part 3.',
            natural_fix_band_7: 'instead of simply banning it',
            elite_upgrade_band_8_5: 'rather than imposing a blanket ban on it'
          }
        ],
        upgrades: [
          { from: 'doing silly mistakes', to: 'making careless oversights', example: 'Using a planner prevents me from making careless oversights during exam week.' },
          { from: 'just ban it', to: 'impose a blanket ban', example: 'Rather than imposing a blanket ban, schools should teach ethical AI use.' },
          { from: 'in one single place', to: 'in a centralised workspace', example: 'I store all my notes and deadlines in a centralised workspace.' }
        ]
      },
      module6_samples: {
        band6: {
          label: 'BÀI MẪU BAND 7.5',
          text: 'I rely on my smartphone almost daily to keep track of study schedules and review vocabulary flashcards, which genuinely **helps me stay organised** on the bus. In particular, I started using Notion roughly two years ago before final exams. Initially, the interface seemed slightly intimidating, yet once I mastered a few shortcuts, it became my **centralised workspace** for notes and deadlines—saving me from **making careless mistakes**. As for AI in education, schools should teach students to use it responsibly rather than **imposing a blanket ban**, because graduates need those skills in modern workplaces.',
          differences: [
            'Sửa dứt điểm 4 lỗi: "helps", "started", "making careless mistakes", "imposing a blanket ban".',
            'Bỏ từ đệm "Actually" lặp ở đầu câu và nối ý mượt hơn bằng "In particular", "Initially".',
            'Giữ nguyên 100% ý của bạn (Notion, xe buýt, AI ở trường).'
          ],
          vocab: [
            { phrase: 'centralised workspace', meaning: 'không gian làm việc tập trung' },
            { phrase: 'impose a blanket ban', meaning: 'ban hành lệnh cấm toàn diện' },
            { phrase: 'keep track of', meaning: 'theo dõi sát sao' }
          ]
        },
        band8: [
          {
            title: 'BÀI MẪU 1 · PHÁT TRIỂN TỪ Ý CỦA BẠN',
            text: 'My smartphone has become an indispensable study companion, allowing me to stay on top of deadlines and revise flashcards during otherwise wasted commute time. A standout example is Notion, which I first **got the hang of** two years ago ahead of finals. While its layout initially felt overwhelming, a handful of shortcuts transformed it into a **streamlined digital hub** that minimises careless oversights.',
            vocab: [
              { phrase: 'got the hang of', meaning: 'nắm vững cách sử dụng' },
              { phrase: 'streamlined digital hub', meaning: 'trung tâm số hóa gọn nhẹ' }
            ]
          },
          {
            title: 'BÀI MẪU 2 · MỘT HƯỚNG KHÁC',
            text: 'Although I value digital tools for boosting productivity, I try to **strike a healthy balance** so technology supports my thinking rather than replacing it. Educators should therefore **demystify emerging tools** and teach students to verify AI outputs critically.',
            vocab: [
              { phrase: 'strike a healthy balance', meaning: 'giữ sự cân bằng lành mạnh' },
              { phrase: 'demystify emerging tools', meaning: 'làm rõ bản chất các công cụ mới' }
            ]
          }
        ]
      },
      part_analyses: {
        part_1: {
          questions_and_responses: [
            {
              question: 'How often do you use your smartphone for studying or working?',
              durationSec: 17,
              verbatim_transcript: 'Actually I use my smartphone almost every day to check study schedules and review vocabulary flashcards. It really help me stay organised whenever I travel on the bus.',
              strength: 'Có ví dụ cụ thể về lịch học và flashcards trên xe buýt.',
              advice: 'Sửa "It really help" → "helps" và bật rõ /z/ cuối "schedules".',
              band_next_model: 'I rely on my smartphone daily to track schedules and revise flashcards, which genuinely **helps me stay organised** on the bus.'
            }
          ],
          band_7_model: 'I rely on my smartphone almost every day to keep track of study deadlines.'
        },
        part_2: {
          questions_and_responses: [
            {
              question: 'Describe a useful piece of technology or app that you rely on regularly.',
              durationSec: 52,
              verbatim_transcript: 'I would like to talk about Notion, which I start using about two years ago when a classmate recommended it before final exams. Actually at first the interface felt a bit complicated, but after learning a few shortcuts I use it to manage all my reading notes, deadlines, and daily habits in one single place. It prevents me from doing silly mistakes like forgetting assignments.',
              strength: 'Mô tả tiến trình từ bỡ ngỡ đến thành thạo rất thuyết phục.',
              advice: 'Sửa thì "started" và collocation "making careless mistakes".',
              band_next_model: 'One app I rely on is Notion, which I **started using** two years ago; it now serves as my **centralised workspace**.'
            }
          ],
          band_7_model: 'One app I genuinely rely on is Notion, which I started using roughly two years ago.'
        },
        part_3: {
          questions_and_responses: [
            {
              question: 'Should schools restrict or actively teach students how to use artificial intelligence?',
              durationSec: 24,
              verbatim_transcript: 'I believe schools should teach students how to use AI responsibly instead of just ban it. Because technology is already part of every career, banning it completely might leave graduates unprepared for the real workplace.',
              strength: 'Lập luận ngắn gọn nhưng đi thẳng vào hệ quả nghề nghiệp thực tế.',
              advice: 'Sửa "instead of just ban it" → "instead of simply banning it".',
              band_next_model: 'Schools ought to cultivate **responsible AI literacy** instead of **imposing a blanket ban**.'
            }
          ],
          band_7_model: 'I believe schools should guide students on how to use AI responsibly.'
        }
      },
      lexical_upgrades: [
        { basic: 'doing silly mistakes', better: 'making careless oversights', vi: 'mắc những sơ suất bất cẩn' },
        { basic: 'just ban it', better: 'impose a blanket ban', vi: 'cấm đoán hoàn toàn' },
        { basic: 'in one single place', better: 'in a centralised workspace', vi: 'trong một không gian tập trung' }
      ]
    }),

    '7.5': attachQuestionReports({
      id: 'demo-band-75',
      isDemo: true,
      isTextOnlyFallback: false,
      mode: 'full',
      partLabel: 'Full 3-Part Mock Test',
      model: 'gemini-2.5-pro (Demo Band 7.5)',
      topicTitle: 'Lifelong Learning & Modern Classrooms',
      timestamp: '2026-12-29T09:15:00.000Z',
      overall_band: 7.5,
      cefr_level: 'C1',
      scores: { FC: 8, LR: 8, GRA: 7, P: 7 },
      rubric_meta: { raw: 7.5, bonusApplied: false, penaltyApplied: false, label: 'Band ước lượng (3.0–7.5)' },
      penalties_applied: [],
      excellence_signs: ['S1', 'S2', 'S3', 'S4'],
      summary: {
        strength: 'Bài nói thể hiện bản lĩnh Band 7.5 vững: lập luận sắc sảo, cấu trúc câu đa dạng và dùng tự nhiên các cụm từ học thuật ("self-directed learners", "practical portfolios").',
        advice: 'Tinh chỉnh thêm sắc thái collocation ("remarkably flexible", "short-term test strategies") và nhấn rõ trọng âm "-BIL-" của "adaptability" để tiến sát Band 8.0.',
        quick_drill_words: ['seminars', 'assumptions', 'adaptability']
      },
      examiner_executive_summary:
        'Bài nói đạt mức Band 7.5 vững chắc với mật độ câu không lỗi cao, từ vựng sắc sảo và mạch nói tự nhiên như thảo luận học thuật thực thụ.',
      criteria_breakdown: [
        {
          name: 'Fluency & Coherence',
          code: 'FC',
          band_score: 8,
          summary_vi: 'Diễn đạt tự nhiên, hầu như không ngập ngừng tìm từ.',
          reason_for_band: 'Chuyển ý mượt mà nhờ "having said that", "Unlike", "While" và tốc độ đều 132 từ/phút.',
          to_reach_plus_half: 'Duy trì sự trôi chảy tự phát tương tự khi gặp câu hỏi phản biện hoàn toàn mới ở Part 3.',
          band_justification: 'Speaks at length effortlessly with cohesive progression.'
        },
        {
          name: 'Lexical Resource',
          code: 'LR',
          band_score: 8,
          summary_vi: 'Dùng từ chính xác và collocation tự nhiên; còn vài chỗ có thể nâng cấp tinh tế hơn.',
          reason_for_band: 'Vốn từ học thuật linh hoạt, tự nhiên ("baseline signal of discipline", "self-directed learners").',
          to_reach_plus_half: 'Thay vài cụm hơi đời thường ("really convenient", "exam tricks") bằng cách diễn đạt chính xác hơn.',
          band_justification: 'Flexible use of less common lexical items with strong style awareness.'
        },
        {
          name: 'Grammatical Range & Accuracy',
          code: 'GRA',
          band_score: 7,
          summary_vi: 'Đa số câu không lỗi, dùng mượt mệnh đề quan hệ sở hữu ("whose teaching style").',
          reason_for_band: 'Cấu trúc phức đa dạng và kiểm soát tốt, hầu như không gây gián đoạn nghĩa.',
          to_reach_plus_half: 'Tăng thêm câu đảo ngữ hoặc điều kiện hỗn hợp tự nhiên ở Part 3 để hướng lên Band 8.',
          band_justification: 'Frequent error-free sentences across complex structures.'
        },
        {
          name: 'Pronunciation',
          code: 'P',
          band_score: 7,
          summary_vi: 'Phát âm rõ ràng, dễ hiểu tuyệt đối; chỉ cần bật sắc hơn âm /ʃ/ ở "-tions".',
          reason_for_band: 'Nhịp điệu và trọng âm câu tự nhiên suốt cả bài.',
          to_reach_plus_half: 'Chú ý độ nét âm /ʃ/ trong "assumptions" và trọng âm chính "-BIL-" trong "adaptability".',
          band_justification: 'Sustains clear intonation and stress; minor flat endings on longer clauses.'
        }
      ],
      module1_question_check: {
        passed_count: 3,
        total_count: 3,
        question_type: 'Nguyên nhân – giải pháp',
        framework_name: 'Khung 3 lớp: Quan điểm có điều kiện → Dẫn chứng → Đánh giá xã hội',
        framework_desc: 'Thể hiện góc nhìn đa chiều ngay câu đầu, củng cố bằng trải nghiệm thầy giáo cụ thể.',
        checklist: [
          { label: 'Cân bằng hai mặt trực tuyến vs trực tiếp ngay ở Part 1', status: 'pass', quote: 'having said that, face-to-face seminars still offer richer interaction' },
          { label: 'Mô tả sâu tác động của người thầy bằng ví dụ phương pháp dạy', status: 'pass', quote: 'he encouraged us to question assumptions and debate real-world topics' },
          { label: 'Lập luận sắc bén về giá trị bằng cấp ở Part 3', status: 'pass', quote: 'employers increasingly prioritise practical portfolios, adaptability' }
        ],
        self_reflection: [
          'Bạn có thể thêm 1 ví dụ về ngành nghề cụ thể (thiết kế, công nghệ, y khoa) để làm sâu hơn lập luận Part 3 không?'
        ]
      },
      module2_fluency: {
        tags: ['NHỊP NÓI ỔN ĐỊNH'],
        duration_sec: 96,
        recommended_range: '90–120s',
        wpm: 132,
        filler_per_min: 0.6,
        long_pauses_count: 0,
        max_pause_sec: 0.9,
        repeat_count: 0,
        timeline: [
          { type: 'speech', duration: 22.0 },
          { type: 'speech', duration: 36.4 },
          { type: 'filler', duration: 0.4 },
          { type: 'speech', duration: 37.2 }
        ],
        issue_details: [
          { tag: 'NHỊP NÓI ỔN ĐỊNH', text: 'Không có khoảng ngừng dài bất thường (>=1.5s) và mật độ từ đệm cực thấp (0.6 lần/phút).' }
        ],
        note: 'Nhịp nói 132 từ/phút cân đối, rõ chữ và tạo cảm giác tự tin chuẩn Band 7.5–8.0.'
      },
      module3_coherence: {
        flow: [
          { role: 'Trả lời', color: 'dark', snippet: 'They are really convenient for self-directed learners...' },
          { role: 'Chi tiết', color: 'blue', snippet: 'Mr. Minh, whose teaching style completely transformed...' },
          { role: 'Ví dụ', color: 'blue', snippet: 'question assumptions and debate real-world topics...' },
          { role: 'Kết luận', color: 'dark', snippet: 'employers increasingly prioritise practical portfolios' }
        ],
        linking_issue: 'Mạch liên kết rất mượt nhờ "though having said that", "Unlike", "While".',
        structure_tip: 'Thêm 1 câu nhượng bộ trước khi chốt Part 3 ("Admittedly, degrees remain mandatory in regulated fields...").',
        idea_tip: 'Kết nối trải nghiệm học với thầy Minh sang giá trị kỹ năng mềm trong tuyển dụng.'
      },
      module4_pronunciation: {
        error_groups: [
          { title: 'MẤT ÂM CUỐI – SEMINARS, ASSUMPTIONS', desc: 'Cần giữ âm xát /z/ cuối từ số nhiều rõ hơn và phân biệt /ʃ/ với /s/.' }
        ],
        overview: 'Phát âm rõ ràng, nhịp điệu tự nhiên.',
        intonation_fixes: [
          { sentence: 'having said that, face-to-face seminars still offer richer interaction', tip: 'Ngắt nhẹ sau "having said that" và nâng giọng ở "STILL".' }
        ],
        words: [
          { word: 'seminars', category: 'MẤT ÂM CUỐI', severity: 'light', ipa_standard: '/ˈsem.ɪ.nɑːz/', ipa_user: '/ˈsem.ɪ.nɑː/', tip: 'Giữ âm /z/ rung nhẹ cuối từ số nhiều.' },
          { word: 'assumptions', category: 'MẤT ÂM CUỐI', severity: 'heavy', ipa_standard: '/əˈsʌmp.ʃənz/', ipa_user: '/əˈsʌm.sənz/', tip: 'Tròn môi nhẹ đẩy hơi thành âm /ʃ/ trong "-tions".' },
          { word: 'adaptability', category: 'TRỌNG ÂM TỪ', severity: 'light', ipa_standard: '/əˌdæp.təˈbɪl.ə.ti/', ipa_user: '/ə.dæp.tə.bɪ.lɪ.ti/', tip: 'Đặt trọng âm chính cao nhất ở "-BIL-".' }
        ]
      },
      module5_vocab_grammar: {
        raw_transcript:
          'They are really convenient for self-directed learners, though having said that, face-to-face seminars still offer richer interaction and instant feedback from instructors. I would love to describe my university English lecturer, Mr. Minh, whose teaching style completely transformed my approach to critical thinking. Unlike teachers who only focus on exam tricks, he encouraged us to question assumptions and debate real-world topics, which made every single seminar feel genuinely meaningful. Not automatically anymore. While a degree still acts as a baseline signal of discipline, employers increasingly prioritise practical portfolios, adaptability, and strong communication skills.',
        annotated_segments: [
          { type: 'text', text: 'They are ' },
          { type: 'fix', id: 1, wrong: 'really convenient', right: 'remarkably convenient' },
          { type: 'text', text: ' for ' },
          { type: 'good', text: 'self-directed learners' },
          { type: 'text', text: ', though having said that, face-to-face ' },
          { type: 'pron', text: 'seminars' },
          { type: 'text', text: ' still offer richer interaction and instant feedback from instructors. I would love to describe my university English lecturer, Mr. Minh, whose teaching style ' },
          { type: 'fix', id: 2, wrong: 'completely transformed my approach', right: 'fundamentally reshaped my approach' },
          { type: 'text', text: ' to critical thinking. Unlike teachers who only focus on ' },
          { type: 'fix', id: 3, wrong: 'exam tricks', right: 'short-term test strategies' },
          { type: 'text', text: ', he encouraged us to question ' },
          { type: 'pron', text: 'assumptions' },
          { type: 'text', text: ' and debate real-world topics, which made every single seminar feel genuinely meaningful. Not automatically anymore. While a degree still acts as a ' },
          { type: 'good', text: 'baseline signal of discipline' },
          { type: 'text', text: ', employers increasingly prioritise ' },
          { type: 'good', text: 'practical portfolios' },
          { type: 'text', text: ', ' },
          { type: 'pron', text: 'adaptability' },
          { type: 'text', text: ', and strong communication skills.' }
        ],
        fixes: [
          {
            id: 1, wrong: 'really convenient', right: 'remarkably convenient', tag: 'COLOCATION',
            reason: 'Đổi "really" sang "remarkably" nâng độ chính xác và trang trọng lên mức Band 8.0.',
            why_wrong_and_band_impact: 'Không sai ngữ pháp nhưng từ "really" khá phổ thông ở trình độ 7.5+.',
            natural_fix_band_7: 'remarkably convenient',
            elite_upgrade_band_8_5: 'offer unmatched flexibility'
          },
          {
            id: 2, wrong: 'completely transformed my approach', right: 'fundamentally reshaped my approach', tag: 'COLOCATION',
            reason: 'Cụm "fundamentally reshaped" tự nhiên và học thuật hơn.',
            why_wrong_and_band_impact: 'Tinh chỉnh sắc thái từ vựng giúp đẩy điểm LR lên mức 8.5.',
            natural_fix_band_7: 'fundamentally reshaped my approach',
            elite_upgrade_band_8_5: 'radically reframed my perspective on learning'
          },
          {
            id: 3, wrong: 'exam tricks', right: 'short-term test strategies', tag: 'DÙNG TỪ SAI NGHĨA',
            reason: 'Trong ngữ cảnh học thuật nên tránh từ đời thường "tricks".',
            why_wrong_and_band_impact: 'Độ phù hợp văn phong (register) là yếu tố phân biệt Band 7.5 và 8.0.',
            natural_fix_band_7: 'short-term test strategies',
            elite_upgrade_band_8_5: 'formulaic exam tactics'
          }
        ],
        upgrades: [
          { from: 'really convenient', to: 'remarkably flexible', example: 'Asynchronous modules are remarkably flexible for working professionals.' },
          { from: 'exam tricks', to: 'short-term test strategies', example: 'Relying solely on short-term test strategies limits genuine fluency.' },
          { from: 'baseline signal', to: 'foundational credential', example: 'A university degree serves as a foundational credential rather than a guarantee.' }
        ]
      },
      module6_samples: {
        band6: {
          label: 'BÀI MẪU BAND 8.0',
          text: 'Online courses are **remarkably flexible** for self-directed learners, although having said that, in-person seminars still foster richer dialogue and immediate feedback. A mentor who exemplifies this is my lecturer, Mr. Minh, whose teaching style **fundamentally reshaped** my approach to critical thinking. Rather than obsessing over **short-term test strategies**, he pushed us to challenge assumptions and debate real-world issues. As for university degrees today, they remain a useful baseline, yet employers increasingly value **practical portfolios** and genuine adaptability just as highly.',
          differences: [
            'Nâng 3 cụm đời thường sang collocation học thuật chuẩn Band 8.0.',
            'Kết nối nhịp nhàng giữa Part 1, 2 và 3.',
            'Giữ trọn ý gốc về thầy Minh và giá trị bằng cấp.'
          ],
          vocab: [
            { phrase: 'remarkably flexible', meaning: 'linh hoạt đáng kể' },
            { phrase: 'fundamentally reshaped', meaning: 'định hình lại từ gốc rễ' },
            { phrase: 'short-term test strategies', meaning: 'chiến lược thi ngắn hạn' }
          ]
        },
        band8: [
          {
            title: 'BÀI MẪU 1 · PHÁT TRIỂN TỪ Ý CỦA BẠN',
            text: 'While self-paced digital courses offer **unmatched autonomy**, face-to-face seminars remain irreplaceable for spontaneous debate and nuanced feedback. My former lecturer, Mr. Minh, embodied that standard: instead of drilling **formulaic exam tactics**, he cultivated intellectual curiosity.',
            vocab: [
              { phrase: 'unmatched autonomy', meaning: 'tính tự chủ vượt trội' },
              { phrase: 'formulaic exam tactics', meaning: 'mẹo thi rập khuôn' }
            ]
          },
          {
            title: 'BÀI MẪU 2 · MỘT HƯỚNG KHÁC',
            text: 'Admittedly, degrees still act as a necessary gateway in **heavily regulated professions** such as medicine or engineering. In faster-moving industries, however, modern education is shifting towards **continuous upskilling**.',
            vocab: [
              { phrase: 'heavily regulated professions', meaning: 'các ngành nghề kiểm soát chặt chẽ' },
              { phrase: 'continuous upskilling', meaning: 'nâng cao kỹ năng liên tục' }
            ]
          }
        ]
      },
      part_analyses: {
        part_1: {
          questions_and_responses: [
            {
              question: 'Do you think online courses are as effective as face-to-face classes?',
              durationSec: 19,
              verbatim_transcript: 'They are really convenient for self-directed learners, though having said that, face-to-face seminars still offer richer interaction and instant feedback from instructors.',
              strength: 'Cân bằng tốt hai góc nhìn chỉ trong 1 câu ngắn gọn.',
              advice: 'Thử nâng "really convenient" thành "remarkably flexible".',
              band_next_model: 'Online courses offer **unmatched flexibility** for self-directed learners, though seminars provide richer dialogue.'
            }
          ],
          band_7_model: 'Online courses are certainly convenient if you are disciplined.'
        },
        part_2: {
          questions_and_responses: [
            {
              question: 'Describe a teacher or mentor who had a positive influence on your learning.',
              durationSec: 54,
              verbatim_transcript: 'I would love to describe my university English lecturer, Mr. Minh, whose teaching style completely transformed my approach to critical thinking. Unlike teachers who only focus on exam tricks, he encouraged us to question assumptions and debate real-world topics, which made every single seminar feel genuinely meaningful.',
              strength: 'Sử dụng tự nhiên mệnh đề quan hệ sở hữu "whose teaching style".',
              advice: 'Đổi "exam tricks" → "formulaic test strategies" cho văn phong học thuật hơn.',
              band_next_model: 'My former lecturer, Mr. Minh, **fundamentally reshaped** how I approach critical thinking.'
            }
          ],
          band_7_model: 'I would like to talk about my university lecturer, Mr. Minh.'
        },
        part_3: {
          questions_and_responses: [
            {
              question: 'Do university degrees still guarantee good career prospects nowadays?',
              durationSec: 23,
              verbatim_transcript: 'Not automatically anymore. While a degree still acts as a baseline signal of discipline, employers increasingly prioritise practical portfolios, adaptability, and strong communication skills.',
              strength: 'Mở đầu dứt khoát và dùng cụm học thuật rất đắt "baseline signal of discipline".',
              advice: 'Thêm 1 ví dụ ngành nghề cụ thể để hoàn thiện độ sâu.',
              band_next_model: 'Degrees remain a **foundational credential**, yet recruiters increasingly value **practical portfolios**.'
            }
          ],
          band_7_model: 'Not on their own anymore. Employers care about practical experience too.'
        }
      },
      lexical_upgrades: [
        { basic: 'really convenient', better: 'remarkably flexible', vi: 'linh hoạt đáng kể' },
        { basic: 'exam tricks', better: 'short-term test strategies', vi: 'mẹo thi ngắn hạn' },
        { basic: 'baseline signal', better: 'foundational credential', vi: 'chứng chỉ nền tảng' }
      ]
    }),

    '8.0': attachQuestionReports({
      id: 'demo-band-80',
      isDemo: true,
      isTextOnlyFallback: false,
      mode: 'full',
      partLabel: 'Full 3-Part Calibration Reference',
      model: 'Cambridge Descriptor Reference (Band 8.0)',
      topicTitle: 'Urban Sustainability & Public Spaces',
      timestamp: '2026-12-30T08:00:00.000Z',
      overall_band: 8.0,
      cefr_level: 'C1+',
      scores: { FC: 8, LR: 8, GRA: 8, P: 8 },
      rubric_meta: { raw: 8.0, bonusApplied: false, penaltyApplied: false, label: 'Mẫu chuẩn đối chứng Cambridge 8.0 (chấm tự động giới hạn ước lượng 7.5)' },
      penalties_applied: [],
      excellence_signs: ['S1', 'S2', 'S3', 'S4'],
      summary: {
        strength: 'Mẫu tham chiếu chuẩn Band 8.0: lập luận sâu sắc đa chiều, từ vựng học thuật tinh tế ("pedestrian-first corridors", "social fabric"), nhịp điệu tự nhiên như giao tiếp bản ngữ.',
        advice: 'Để chạm Band 8.5–9.0, tiếp tục trau chuốt độ chính xác của thành ngữ, ngắt nghỉ nhấn mạnh ý tương phản và dẫn chứng số liệu/địa phương ngắn gọn.',
        quick_drill_words: ['infrastructure', 'revitalisation', 'neighbourhoods']
      },
      examiner_executive_summary:
        'Bài mẫu đối chứng Band 8.0 giúp bạn hình dung rõ khoảng cách giữa 6.0 / 7.0 / 7.5 và 8.0: ý tưởng sắc nét, collocations hoàn toàn tự nhiên và hầu như không còn lỗi ngữ pháp hay ngập ngừng tìm từ.',
      criteria_breakdown: [
        {
          name: 'Fluency & Coherence',
          code: 'FC',
          band_score: 8,
          summary_vi: 'Trôi chảy tự nhiên, ngập ngừng hiếm hoi và chỉ để chọn ý sâu hơn chứ không phải tìm từ cơ bản.',
          reason_for_band: 'Chuyển mạch giữa quan sát cá nhân và góc nhìn quy hoạch đô thị hoàn toàn liền mạch.',
          to_reach_plus_half: 'Đạt ngưỡng 8.5–9.0 bằng khả năng phản biện sắc sảo trước câu hỏi hóc búa hoàn toàn không chuẩn bị.',
          band_justification: 'Speaks fluently with only occasional repetition or hesitation for content.'
        },
        {
          name: 'Lexical Resource',
          code: 'LR',
          band_score: 8,
          summary_vi: 'Sử dụng từ ít gặp và collocations chuẩn xác theo ngữ cảnh ("pedestrian-first", "tangible sense of community").',
          reason_for_band: 'Kiểm soát văn phong tự nhiên, hầu như không có lựa chọn từ gượng ép.',
          to_reach_plus_half: 'Bổ sung thêm sắc thái tinh tế qua paraphrasing tức thì mà không làm mất tính tự nhiên.',
          band_justification: 'Uses a wide vocabulary resource readily and flexibly with skilful use of less common items.'
        },
        {
          name: 'Grammatical Range & Accuracy',
          code: 'GRA',
          band_score: 8,
          summary_vi: 'Phần lớn câu không lỗi, phối hợp tự nhiên mệnh đề phân từ, nhượng bộ và câu điều kiện.',
          reason_for_band: 'Cấu trúc câu đa dạng phục vụ trực tiếp cho sắc thái lập luận.',
          to_reach_plus_half: 'Giữ độ chính xác gần như tuyệt đối ngay cả trong các chuỗi câu dài nhiều tầng mệnh đề.',
          band_justification: 'Majority of sentences are error-free with wide range of structures flexibly used.'
        },
        {
          name: 'Pronunciation',
          code: 'P',
          band_score: 8,
          summary_vi: 'Dễ hiểu suốt cả bài, nối âm mượt và ngữ điệu nhấn mạnh đúng trọng tâm thông điệp.',
          reason_for_band: 'Trọng âm câu tạo sự thuyết phục rõ rệt khi đối lập hai quan điểm ở Part 3.',
          to_reach_plus_half: 'Đa dạng hóa biên độ nhấn giọng tinh tế hơn để diễn đạt sắc thái hoài nghi hay nhượng bộ.',
          band_justification: 'Easy to understand throughout; sustains flexible phonological features naturally.'
        }
      ],
      module1_question_check: {
        passed_count: 3,
        total_count: 3,
        question_type: 'Mô tả & Thảo luận học thuật',
        framework_name: 'Khung 3 tầng: Thực tế → Phân tích cơ chế → Phản biện & Giải pháp',
        framework_desc: 'Mẫu chuẩn cho thấy cách phát triển câu trả lời gọn, sâu và thuyết phục không cần học thuộc.',
        checklist: [
          { label: 'Mở đầu tự nhiên kèm nhận xét có chiều sâu ở Part 1', status: 'pass', quote: 'the small pocket park down the road serves as a genuine social anchor' },
          { label: 'Minh họa cụ thể tác động của không gian xanh ở Part 2', status: 'pass', quote: 'pedestrian-first corridors have genuinely revived local cafés and foot traffic' },
          { label: 'Lập luận cân bằng chi phí và lợi ích dài hạn ở Part 3', status: 'pass', quote: 'framing green infrastructure as a luxury overlooks its measurable public-health dividends' }
        ],
        self_reflection: [
          'Bạn có thể áp dụng cấu trúc nhượng bộ "Admittedly... Yet..." vào chủ đề quen thuộc của mình không?'
        ]
      },
      module2_fluency: {
        tags: ['NHỊP NÓI ỔN ĐỊNH'],
        duration_sec: 102,
        recommended_range: '90–150s',
        wpm: 141,
        filler_per_min: 0.2,
        long_pauses_count: 0,
        max_pause_sec: 0.6,
        repeat_count: 0,
        timeline: [
          { type: 'speech', duration: 28.0 },
          { type: 'speech', duration: 42.0 },
          { type: 'speech', duration: 32.0 }
        ],
        issue_details: [
          { tag: 'NHỊP NÓI ỔN ĐỊNH', text: 'Nhịp nói 141 từ/phút giàu năng lượng, kiểm soát hơi thở và điểm nhấn rất tự nhiên.' }
        ],
        note: 'Mốc tham chiếu chuẩn Band 8.0 giúp bạn cảm nhận nhịp nói thuyết phục mà không vội vàng.'
      },
      module3_coherence: {
        flow: [
          { role: 'Trả lời', color: 'dark', snippet: 'the small pocket park down the road...' },
          { role: 'Chi tiết', color: 'blue', snippet: 'pedestrian-first corridors have genuinely revived...' },
          { role: 'Kết luận', color: 'dark', snippet: 'measurable public-health dividends' }
        ],
        linking_issue: 'Không lạm dụng từ nối cứng; mạch ý tự chảy qua đại từ chỉ định ("that shift", "framing...").',
        structure_tip: 'Hãy chú ý cách câu sau luôn bám một từ khóa của câu trước để tạo liên kết ngầm.',
        idea_tip: 'Nhắc tới khía cạnh kinh tế (khách cho quán cà phê) lẫn sức khỏe cộng đồng giúp lập luận rất toàn diện.'
      },
      module4_pronunciation: {
        error_groups: [
          { title: 'ĐIỂM CẦN GIỮ VỮNG – INFRASTRUCTURE, REVITALISATION', desc: 'Các từ đa âm tiết dễ mất trọng âm phụ khi nói nhanh.' }
        ],
        overview: 'Chất giọng tham chiếu rất rõ, nối âm tự nhiên và biết ngắt nhịp theo cụm nghĩa.',
        intonation_fixes: [
          { sentence: 'framing green infrastructure as a luxury overlooks its measurable public-health dividends', tip: 'Ngắt nhẹ sau "LUX-ury" và hạ giọng dứt khoát ở "DIV-i-dends".' }
        ],
        words: [
          { word: 'infrastructure', category: 'TRỌNG ÂM TỪ', severity: 'light', ipa_standard: '/ˈɪn.frə.strʌk.tʃər/', ipa_user: '/ˌɪn.frəˈstrʌk.tʃər/', tip: 'Giữ trọng âm chính rõ ngay âm đầu "IN-".' },
          { word: 'revitalisation', category: 'TRỌNG ÂM TỪ', severity: 'light', ipa_standard: '/ˌriː.vaɪ.tə.laɪˈzeɪ.ʃən/', ipa_user: '/ri.vaɪ.təˈleɪ.ʃən/', tip: 'Trọng âm chính rơi vào "-ZA-" trước "-tion".' },
          { word: 'neighbourhoods', category: 'MẤT ÂM CUỐI', severity: 'light', ipa_standard: '/ˈneɪ.bə.hʊdz/', ipa_user: '/ˈneɪ.bə.hʊd/', tip: 'Giữ âm /z/ cuối từ số nhiều rõ nhưng mềm.' }
        ]
      },
      module5_vocab_grammar: {
        raw_transcript:
          'Whenever I get a free afternoon, the small pocket park down the road serves as a genuine social anchor, bringing neighbours of every generation together. Last year my city converted a congested side street into a walking plaza, and those pedestrian-first corridors have genuinely revived local cafés and foot traffic across adjacent neighbourhoods. Admittedly, municipal budgets are always stretched, yet framing green infrastructure as a luxury overlooks its measurable public-health dividends and long-term urban revitalisation.',
        annotated_segments: [
          { type: 'text', text: 'Whenever I get a free afternoon, the small pocket park down the road serves as a ' },
          { type: 'good', text: 'genuine social anchor' },
          { type: 'text', text: ', bringing neighbours of every generation together. Last year my city converted a congested side street into a walking plaza, and those ' },
          { type: 'good', text: 'pedestrian-first corridors' },
          { type: 'text', text: ' have genuinely revived local cafés and foot traffic across adjacent ' },
          { type: 'pron', text: 'neighbourhoods' },
          { type: 'text', text: '. Admittedly, municipal budgets are always stretched, yet ' },
          { type: 'fix', id: 1, wrong: 'framing green infrastructure as a luxury', right: 'dismissing green infrastructure as an optional luxury' },
          { type: 'text', text: ' overlooks its measurable public-health dividends and long-term urban ' },
          { type: 'pron', text: 'revitalisation' },
          { type: 'text', text: '.' }
        ],
        fixes: [
          {
            id: 1,
            wrong: 'framing green infrastructure as a luxury',
            right: 'dismissing green infrastructure as an optional luxury',
            tag: 'COLOCATION',
            reason: 'Động từ "dismissing" thể hiện sắc thái phản biện sắc bén hơn "framing".',
            why_wrong_and_band_impact: 'Không hề sai — đây là gợi ý tinh chỉnh sắc thái lập luận từ mức 8.0 lên 8.5–9.0.',
            natural_fix_band_7: 'viewing green infrastructure as a luxury',
            elite_upgrade_band_8_5: 'dismissing green infrastructure as an optional luxury'
          }
        ],
        upgrades: [
          { from: 'free afternoon', to: 'rare quiet afternoon', example: 'On a rare quiet afternoon, nothing beats sitting under the trees.' },
          { from: 'framing green infrastructure as a luxury', to: 'dismissing green infrastructure as an optional luxury', example: 'Policy makers risk short-sighted planning by dismissing green infrastructure as an optional luxury.' }
        ]
      },
      module6_samples: {
        band6: {
          label: 'BÀI MẪU BAND 8.0 (ĐỐI CHỨNG)',
          text: 'Whenever I have a **rare quiet afternoon**, the small pocket park down the road serves as a **genuine social anchor**. Converting congested streets into **pedestrian-first corridors** revitalises local businesses while strengthening community ties. Admittedly, city budgets are tight, yet **dismissing green infrastructure as an optional luxury** overlooks its lasting public-health dividends.',
          differences: [
            'Tham khảo cách kết hợp ví dụ địa phương ngắn gọn với từ vựng quy hoạch chuẩn xác.',
            'Học nhịp chuyển ý bằng "Admittedly... yet..." để trả lời mọi câu hỏi phản biện Part 3.'
          ],
          vocab: [
            { phrase: 'genuine social anchor', meaning: 'điểm kết nối cộng đồng thực thụ' },
            { phrase: 'pedestrian-first corridors', meaning: 'tuyến phố ưu tiên người đi bộ' },
            { phrase: 'public-health dividends', meaning: 'lợi ích sức khỏe cộng đồng dài hạn' }
          ]
        },
        band8: [
          {
            title: 'GÓC NHÌN 8.5–9.0 · TẬP TRUNG PHẢN BIỆN',
            text: 'While critics understandably highlight the upfront cost of **reclaiming car-dominated streets**, cities that invest decisively tend to reap **compounding social and economic returns**—from cleaner air to stronger small-business resilience.',
            vocab: [
              { phrase: 'reclaiming car-dominated streets', meaning: 'lấy lại không gian từ các tuyến phố quá tải xe hơi' },
              { phrase: 'compounding returns', meaning: 'lợi ích cộng dồn dài hạn' }
            ]
          }
        ]
      },
      part_analyses: {
        part_1: {
          questions_and_responses: [
            {
              question: 'Are there many parks or green spaces where you live?',
              durationSec: 20,
              verbatim_transcript: 'Whenever I get a free afternoon, the small pocket park down the road serves as a genuine social anchor, bringing neighbours of every generation together.',
              strength: 'Chỉ một câu nhưng giàu hình ảnh và dùng collocation rất tự nhiên ("pocket park", "social anchor").',
              advice: 'Giữ nhịp nhấn tự nhiên ở "GEN-uine social AN-chor".',
              band_next_model: 'On a **rare quiet afternoon**, the local pocket park serves as a **genuine social anchor**.'
            }
          ],
          band_7_model: 'Yes, the small pocket park near my home brings neighbours of all ages together.'
        },
        part_2: {
          questions_and_responses: [
            {
              question: 'Describe a public space in your city that was recently improved.',
              durationSec: 50,
              verbatim_transcript: 'Last year my city converted a congested side street into a walking plaza, and those pedestrian-first corridors have genuinely revived local cafés and foot traffic across adjacent neighbourhoods.',
              strength: 'Kết nối chặt chẽ giữa thiết kế đô thị và hiệu quả kinh tế địa phương.',
              advice: 'Giữ rõ âm /z/ cuối từ "neighbourhoods".',
              band_next_model: 'Converting a congested lane into a **pedestrian-first corridor** dramatically revived local foot traffic.'
            }
          ],
          band_7_model: 'My city turned a busy street into a walking plaza, which helped local cafés.'
        },
        part_3: {
          questions_and_responses: [
            {
              question: 'Should governments spend heavily on parks when budgets are limited?',
              durationSec: 32,
              verbatim_transcript: 'Admittedly, municipal budgets are always stretched, yet framing green infrastructure as a luxury overlooks its measurable public-health dividends and long-term urban revitalisation.',
              strength: 'Cấu trúc nhượng bộ sắc bén cùng từ vựng học thuật chính xác.',
              advice: 'Có thể thử đổi "framing" thành "dismissing" để sắc thái mạnh hơn.',
              band_next_model: 'Admittedly budgets are tight, yet **dismissing green infrastructure as an optional luxury** is short-sighted.'
            }
          ],
          band_7_model: 'Even with limited budgets, green spaces bring measurable health benefits.'
        }
      },
      lexical_upgrades: [
        { basic: 'small park', better: 'pocket park', vi: 'công viên nhỏ trong khu dân cư' },
        { basic: 'walking street', better: 'pedestrian-first corridor', vi: 'tuyến phố ưu tiên người đi bộ' }
      ]
    })
  };

  window.QA_CASE_60 = {
    topicTitle: 'Travel & Photography Habits',
    overall_expected: 6.0,
    criteria: [
      { name: 'Fluency & Coherence', score: 6 },
      { name: 'Lexical Resource', score: 6 },
      { name: 'Grammatical Range & Accuracy', score: 5 },
      { name: 'Pronunciation', score: 6 }
    ],
    sample_transcript:
      'Um, actually I like take photo when I travel last year with my friends. Actually it make me feel very happy because, uh, I can remember good memory.'
  };
})();
