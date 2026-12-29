// Vietnamese: every word of the site, its addresses and how it writes dates. This is the site's own
// language: other languages must have the same keys. The policy is src/policy/vi.html.
const NAME = 'Nhớ Ngày Giỗ';

export default {
  code: 'vi',
  /** The language's name in itself, for the language menu. */
  name: 'Tiếng Việt',
  ogLocale: 'vi_VN',
  path: '',
  pages: { home: '', privacy: 'chinh-sach-rieng-tu', support: 'ho-tro' },
  /** Old addresses that must keep the full page: Google Play and app 1.0.0 point to them. */
  legacy: { privacy: 'chinh-sach-rieng-tu.html', support: 'ho-tro.html' },

  // Self-contained: build.mjs copies this function into the page's script as written.
  calendar: () => {
    const MONTHS = ['Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười Một', 'Chạp'];
    const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    const two = (n) => String(n).padStart(2, '0');
    const weekday = (date) => WEEKDAYS[date.getUTCDay()];
    const shortDate = (date) => `${two(date.getUTCDate())}/${two(date.getUTCMonth() + 1)}`;
    return {
      weekday,
      shortWeekday: weekday,
      shortDate,
      fullDate: (date) => `${weekday(date)}, ${shortDate(date)}/${date.getUTCFullYear()}`,
      solarMonth: (date) => `Tháng ${date.getUTCMonth() + 1}`,
      monthName: (month) => MONTHS[month - 1],
      lunarDate: (day, month) => `${day} tháng ${MONTHS[month - 1]}`,
      yearName: (name) => `năm ${name}`,
      seeDay: (day, month) => `Xem ngày ${day} tháng ${MONTHS[month - 1]}`,
      /** What is worth knowing about this year's date. */
      note: (m, previous) => {
        const name = `tháng ${MONTHS[m.month - 1]}`;
        if (m.lunarDay !== m.askedDay) return `Năm ${m.yearName}, ${name} chỉ có ${m.lunarDay} ngày, nên giỗ vào ngày ${m.lunarDay}.`;
        if (m.twoMonths) return `Năm ${m.yearName} có hai ${name}. Ứng dụng tính theo tháng thường, nhà có lệ khác thì đổi được.`;
        if (!previous) return 'Bấm từng năm để xem ngày dương đổi ra sao.';
        const p = previous.date;
        const years = m.date.getUTCFullYear() - p.getUTCFullYear();
        if (years === 0) return `Năm dương ${m.date.getUTCFullYear()} có hai lần giỗ này, vì năm âm ngắn hơn năm dương.`;
        if (years === 2) return `Năm dương ${p.getUTCFullYear() + 1} không có lần giỗ này: lần trước rơi vào cuối năm ${p.getUTCFullYear()}, lần sau vào đầu năm ${m.date.getUTCFullYear()}.`;
        const days = Math.round((m.date.getTime() - Date.UTC(p.getUTCFullYear() + 1, p.getUTCMonth(), p.getUTCDate())) / 86400000);
        if (days === 0) return 'Trùng ngày dương với năm trước.';
        return `${days < 0 ? 'Sớm' : 'Muộn'} hơn năm trước ${Math.abs(days)} ngày.`;
      },
    };
  },

  /** Writes the "dd/mm/yyyy" of site.config.json as the app's policy in this language does. */
  policyDate: (value) => value,
  titles: {
    home: `${NAME}: nhắc ngày giỗ theo âm lịch`,
    privacy: `Chính sách riêng tư - ${NAME}`,
    support: `Hỗ trợ - ${NAME}`,
  },
  descriptions: {
    home: 'Ghi ngày giỗ theo âm lịch một lần, được nhắc trước mỗi năm, gửi lịch giỗ và thiệp mời cho gia đình, nhắc lễ trong năm, xem lịch tháng âm dương và bài khấn. Cho Android và iPhone, không cần tài khoản.',
    privacy: `Ứng dụng ${NAME} lưu những gì, ở đâu, và cách xóa.`,
    support: `Cách xử lý khi không thấy lời nhắc, đổi máy, khôi phục và xóa dữ liệu trong ${NAME}.`,
  },

  frame: {
    skip: 'Tới nội dung chính',
    pages: 'Các trang',
    language: 'Ngôn ngữ / Language',
    support: 'Hỗ trợ',
    privacy: 'Chính sách riêng tư',
    privacyShort: 'Riêng tư',
    about: 'Ứng dụng nhắc ngày giỗ theo âm lịch cho điện thoại Android và iPhone.',
    developer: 'Nhà phát triển',
    contact: 'Liên hệ',
    legal: 'Trang này không đặt cookie, không đếm người xem. Trang đặt trên GitHub Pages; GitHub có thể ghi lại địa chỉ IP của người xem để giữ an toàn. Google Play là nhãn hiệu của Google LLC. App Store và iPhone là nhãn hiệu của Apple Inc.',
    showEmail: 'Bấm để xem email',
    needsScript: '(cần bật JavaScript)',
    emailLater: 'Email liên hệ sẽ được ghi ở đây trước khi ứng dụng phát hành.',
  },

  store: {
    install: (name) => `Cài từ ${name}`,
    soon: (names) => `Sắp có trên ${names.join(' và ')}`,
    // Shown while comingVersion is set in site.config.json.
    coming: (version) => `Tiếng Anh có từ phiên bản ${version}, sắp lên Google Play.`,
  },

  /** Under pictures that have no version in the page's language yet (static/img/<code>/). */
  pictureNote: 'Ảnh chụp từ ứng dụng bản tiếng Việt.',
  videoNote: 'Đoạn phim quay ứng dụng bằng tiếng Việt.',

  hero: {
    title: ['Cùng một ngày giỗ,', 'mỗi năm rơi vào', 'một ngày khác'],
    lead: `Ghi ngày âm một lần. ${NAME} tính ngày dương cho từng năm, nhắc trước khi đến giỗ, làm sẵn lịch giỗ để gửi cả nhà và gửi được danh sách để người thân cùng được nhắc. Nhắc được cả lễ trong năm và làm được thiệp mời giỗ. Dành cho Android và iPhone.`,
    tryIt: 'Thử với ngày giỗ nhà mình, theo âm lịch',
    day: 'Ngày',
    month: 'tháng',
    years: 'Ngày dương các năm tới',
    firstNote: (day, month) => `Năm lần giỗ tới của ngày ${day} tháng ${month} âm lịch.`,
  },

  yearPicture: {
    title: 'Lịch giỗ cả năm, gửi vào nhóm gia đình',
    text: ['Ứng dụng làm danh sách của bạn thành ảnh: ngày dương, thứ, tên người và ngày âm, chữ to để người lớn tuổi đọc được.', 'Người nhận chỉ cần mở ảnh trong nhóm chat. Không phải cài gì thêm.'],
    fiction: 'Tên người trong ảnh là hư cấu.',
    firstAlt: 'Ảnh lịch giỗ Đinh Mùi 2027: từng ngày dương, thứ, tên người và ngày âm',
    secondAlt: 'Ảnh lịch giỗ thứ hai: các ngày giỗ từ tháng Mười đến tháng Chạp',
  },

  reminders: {
    title: 'Trước bảy ngày để lo liệu, trước một ngày để khỏi quên',
    text: ['Và một lời nhắc vào sáng ngày giỗ. Mặc định nhắc lúc 7 giờ sáng; bạn đổi được giờ, bật tắt từng lần nhắc.', 'Có thể bật thêm nhắc ngày rằm và mùng một. Nhà mới có tang được nhắc lễ 49 ngày và 100 ngày khi đã nhập ngày dương lúc mất.', 'Lễ trong năm của nhà, như ông Công ông Táo, tất niên hay Vu Lan, cũng được nhắc khi bạn bật.'],
    example: 'Ví dụ các lời nhắc trong tháng 2 năm 2027',
    // The words of the three reminders are the app's own.
    weekBefore: 'Còn 7 ngày nữa là giỗ Ông nội',
    dayBefore: 'Ngày mai là giỗ Ông nội',
    onTheDay: 'Hôm nay là giỗ Ông nội',
    detail: 'Trần Văn Nhẫn. Thứ Tư, 17/02/2027, ngày 12 tháng Giêng âm lịch.',
  },

  family: {
    title: 'Cả nhà cùng được nhắc, ngày giỗ được chu đáo',
    items: [
      { title: 'Gửi danh sách cho người thân', text: 'Một người nhập rồi gửi file. Ai đã cài ứng dụng thì chọn file đó trong ứng dụng, xem lại rồi thêm vào danh sách của mình. Người đã có sẵn không bị thêm lần nữa.' },
      { title: 'Lịch tháng âm dương', text: 'Xem ngày giỗ, rằm, mùng một trong tháng, đổi ngày âm sang dương và ngược lại. Can chi, tiết khí, giờ hoàng đạo ghi theo lịch cổ truyền, để tham khảo.' },
      { title: 'Bài khấn ngày giỗ', text: 'Bài khấn điền sẵn tên và ngày, chữ to để đọc, sửa được theo lệ nhà mình.' },
      { title: 'Chuẩn bị giỗ', text: 'Ghi đồ cúng, việc cần làm, ai lo việc gì, rồi gửi vào nhóm gia đình. Năm sau dùng lại.' },
      { title: 'Lễ 49 ngày và 100 ngày', text: 'Dành cho nhà mới có tang, khi đã nhập ngày dương lúc mất. Tắt được trong Cài đặt.' },
      { title: 'Lễ trong năm của nhà', text: 'Chọn để được nhắc ông Công ông Táo, tất niên, giao thừa, Rằm tháng Giêng, Vu Lan và các lễ khác, hoặc thêm lễ riêng. Một số lễ đổi được ngày theo lệ nhà mình.' },
      { title: 'Giờ đẹp và tìm ngày', text: 'Ngày giỗ, ngày lễ có ghi giờ hoàng đạo. Tìm ngày theo điều kiện bạn chọn, như ngày hoàng đạo hay cuối tuần. Theo lịch cổ truyền, để tham khảo.' },
      { title: 'Thiệp mời giỗ', text: 'Ghi giờ, địa điểm, lời mời rồi gửi tấm thiệp chữ to vào nhóm gia đình.' },
    ],
  },

  cases: {
    title: 'Lịch âm có năm khác thường, ứng dụng ghi rõ lý do',
    shortMonth: { title: 'Mất ngày 30, năm nay tháng ấy chỉ có 29 ngày', text: 'Giỗ tính vào ngày 29, kèm lời giải thích để cả nhà cùng biết.', button: 'Xem ngày 30 tháng Sáu' },
    leapMonth: { title: 'Năm nhuận có hai tháng giống nhau', text: 'Mặc định giỗ theo tháng thường. Nhà nào giỗ theo tháng nhuận thì đổi cho từng người.', button: 'Xem ngày 10 tháng nhuận' },
    solarOnly: { title: 'Chỉ nhớ ngày dương lúc mất', text: 'Nhập ngày dương, từ năm 1900 trở lại đây. Ứng dụng đổi sang ngày âm rồi tính giỗ từ đó.' },
  },

  film: {
    title: 'Xem ứng dụng chạy thật',
    text: 'Video chưa đến 30 giây, không có tiếng: thêm một ngày giỗ, tạo ảnh lịch cả năm và nhận lời nhắc. Quay trên máy Android.',
    videoLabel: `Video giới thiệu ${NAME}, có phụ đề trên hình`,
    addAlt: 'Màn thêm ngày giỗ: chọn ngày 15 tháng 7 âm lịch, bên dưới hiện lần giỗ tới là thứ Hai, 16/08/2027',
    addCaption: 'Nhập ngày âm, thấy ngay lần giỗ tới',
    detailAlt: 'Màn chi tiết: lần giỗ tới và khung giải thích vì sao giỗ ngày 29',
    detailCaption: 'Mỗi người một trang, có lời giải thích',
  },

  privacyTeaser: {
    title: 'Danh sách của gia đình ở lại trên điện thoại của bạn',
    points: ['Không cần tài khoản, không quảng cáo, không theo dõi.', 'Ứng dụng không tự gửi danh sách đi đâu. Ảnh lịch, file sao lưu, file gửi người thân, tin nhắn chuẩn bị giỗ và thiệp mời chỉ được gửi khi chính bạn chia sẻ.', 'Ngày giỗ được tính và nhắc ngay trên máy, không cần mạng.'],
    before: 'Nên biết trước khi dùng',
    warnings: [
      'Chúng tôi không giữ bản nào của danh sách, nên xin sao lưu ra file để phòng khi mất máy. File này và file gửi người thân không được mã hóa, xin cất ở nơi tin cậy và chỉ gửi cho người trong nhà.',
      'Trên iPhone, nếu bạn bật Sao lưu iCloud thì danh sách nằm trong bản sao lưu đó.',
      'Điện thoại Android tiết kiệm pin có thể báo trễ, có khi khoảng một giờ. Trên máy nào cũng nên thỉnh thoảng mở ứng dụng để lịch nhắc được nạp tiếp.',
    ],
    read: 'Đọc chính sách riêng tư',
  },

  closing: {
    title: 'Ghi một lần, nhớ nhiều năm',
    help: (href) => `Cần giúp hoặc muốn góp ý, xin xem <a href="${href}">trang hỗ trợ</a>.`,
  },

  policy: { contents: 'Mục lục', inThisPage: 'Trong trang này' },

  support: {
    title: 'Hỗ trợ',
    contents: 'Mục lục',
    ask: 'Bạn đang gặp chuyện gì?',
    lead: 'Phần lớn chuyện trục trặc nằm ở cài đặt thông báo của điện thoại.',
    leadMail: (mail) => `Chưa thấy cách xử lý ở đây, xin viết cho chúng tôi: ${mail}.`,
    // `id` is the anchor in the address.
    questions: {
      noReminder: {
        id: 'khong-nhac', q: 'Không thấy lời nhắc',
        a: `<ol>
    <li>Mở ứng dụng, vào <b>Cài đặt</b>, bấm <b>Gửi thử thông báo</b>.</li>
    <li>Nếu không thấy gì, mở phần thông báo trong cài đặt của điện thoại và cho phép ${NAME}.</li>
    <li>Trên Android, nếu màn chính có khung “Điện thoại có thể ngừng nhắc”, bấm <b>Xem cách làm</b> rồi làm theo.</li>
    <li>Nếu thấy lời nhắc mà máy không kêu và màn chính có khung “Lời nhắc đang im lặng”, làm theo hướng dẫn trong khung đó.</li>
    <li>Kiểm tra máy có đang bật Không làm phiền, Tập trung hoặc tiết kiệm pin không.</li></ol>
    <p>Thỉnh thoảng nên mở ứng dụng. Để lâu không mở, một số máy Android xóa lịch nhắc; trên iPhone, ứng dụng chỉ đặt trước được một số lời nhắc và nạp thêm mỗi lần mở.</p>`,
      },
      late: {
        id: 'nhac-tre', q: 'Lời nhắc đến trễ',
        a: `<p>Để tiết kiệm pin, điện thoại Android có thể báo trễ hơn giờ đã chọn, có khi khoảng một giờ. Máy tắt suốt cả ngày thì lỡ lời nhắc của ngày đó. Muốn chắc hơn, xin chọn giờ nhắc sớm hơn trong <b>Cài đặt</b>, mục <b>Giờ nhắc</b>.</p>`,
      },
      earlyRites: {
        id: 'le-49-100', q: 'Không thấy lễ 49 ngày, 100 ngày',
        a: `<p>Hai lễ này chỉ tính được khi đã nhập ngày dương lúc mất: mở người đó, bấm <b>Sửa</b> rồi nhập ngày dương. Trong <b>Cài đặt</b>, mục <b>Nhắc lễ 49 ngày và 100 ngày</b> phải đang bật. Lễ đã qua thì không hiện nữa.</p>`,
      },
      observances: {
        id: 'le-trong-nam', q: 'Bật, tắt hoặc đổi ngày lễ trong năm',
        a: `<p>Vào <b>Cài đặt</b>, bấm <b>Chọn lễ để nhắc</b>. Lễ chỉ được nhắc khi đang bật. Lễ nào đổi được ngày thì khi bật có nút <b>Đổi ngày</b>. Các lễ có sẵn không xóa được, chỉ tắt; lễ tự thêm thì bấm <b>Sửa lễ</b> rồi <b>Xóa lễ này</b>.</p>`,
      },
      otherDate: {
        id: 'sai-ngay', q: 'Ngày giỗ khác với lệ của nhà',
        a: `<p>Xem lại ngày âm đã nhập trước. Tháng không có ngày 30 thì ứng dụng tính ngày 29. Năm có hai tháng giống nhau, ứng dụng tính theo tháng thường; bạn mở người đó, bấm <b>Sửa</b> để đổi.</p><p>Vẫn thấy sai, xin gửi cho chúng tôi ngày âm hoặc ngày dương lúc mất, và ngày ứng dụng đang hiện.</p>`,
      },
      newPhone: {
        id: 'doi-may', q: 'Chuyển danh sách sang máy mới',
        a: `<ol>
    <li>Trên máy cũ, vào <b>Cài đặt</b>, bấm <b>Sao lưu ra file</b>, rồi gửi file cho chính mình.</li>
    <li>Trên máy mới, tải file về, mở ứng dụng, vào <b>Cài đặt</b>, bấm <b>Khôi phục từ file</b>.</li></ol>
    <p>Cách này dùng được giữa Android và iPhone. Khôi phục sẽ thay toàn bộ danh sách đang có. File không được mã hóa: xin đừng gửi vào nhóm đông người.</p>
    <p>Khi đã bật, đổi ngày hoặc thêm lễ trong năm, file sao lưu mới cần ứng dụng từ bản 1.6 để mở. Khôi phục file đó thì lễ trên máy cũng được thay theo file.</p>`,
      },
      receiveList: {
        id: 'nhan-danh-sach', q: 'Gửi và nhận danh sách của người thân',
        a: `<ol>
    <li>Trên máy người gửi, vào <b>Cài đặt</b>, bấm <b>Gửi danh sách cho người thân</b>, chọn người rồi gửi file.</li>
    <li>Trên máy người nhận, cài hoặc cập nhật ứng dụng rồi tải file về.</li>
    <li>Mở ứng dụng, vào <b>Cài đặt</b>, bấm <b>Nhận danh sách người thân gửi</b>, chọn file, xem lại rồi thêm.</li></ol>
    <p>Người đã có sẵn không bị thêm lần nữa; thông tin khác nhau thì ứng dụng hỏi trước. File không được mã hóa: ai có file đều đọc được.</p>`,
      },
      wrongRestore: {
        id: 'lay-lai', q: 'Khôi phục hoặc thêm nhầm danh sách',
        a: `<p>Vào <b>Cài đặt</b>, bấm <b>Lấy lại danh sách trước đây</b>. Ứng dụng giữ lại danh sách cũ trước khi khôi phục hoặc trước khi thêm danh sách người thân gửi, tối đa 5 bản gần nhất. Từ bản 1.6, bản giữ lại có cả lễ trong năm của nhà.</p>`,
      },
      lostPhone: {
        id: 'mat-may', q: 'Mất máy hoặc đã gỡ ứng dụng',
        a: `<p>Còn file sao lưu thì cài lại ứng dụng rồi bấm <b>Khôi phục từ file</b>. Nếu iPhone cũ có bật Sao lưu iCloud, danh sách nằm trong bản sao lưu đó và trở lại khi bạn khôi phục máy từ iCloud.</p><p>Không có cả hai thì chúng tôi không lấy lại giúp được, vì không giữ bản nào của danh sách.</p>`,
      },
      prayer: {
        id: 'bai-khan', q: 'Sửa bài khấn theo lệ nhà',
        a: `<p>Mở một người, bấm <b>Bài khấn</b>, rồi bấm <b>Sửa bài khấn</b> ở cuối trang; sửa xong bấm <b>Lưu bài</b>. Bài của gia đình dùng chung cho cả nhà và không tự đổi lời theo giỗ đầu hay bậc trên. Muốn bỏ, bấm <b>Trở về bài có sẵn</b>.</p>`,
      },
      deleteData: {
        id: 'xoa-du-lieu', q: 'Xóa dữ liệu',
        a: `<p>Xóa một người: mở người đó, bấm <b>Xóa ngày giỗ này</b>. Phần chuẩn bị giỗ của người đó cũng bị xóa.</p>
    <p>Xóa lễ tự thêm: mở lễ đó, bấm <b>Xóa lễ này</b>. Địa điểm và người mời đã ghi nhớ cho thiệp mời: tắt mục ghi nhớ thì bị xóa.</p>
    <p>Xóa toàn bộ trên Android: vào cài đặt của điện thoại, chọn Ứng dụng, ${NAME}, Bộ nhớ, rồi Xóa dữ liệu; hoặc gỡ ứng dụng. Tên mục có thể hơi khác tùy máy.</p>
    <p>Xóa toàn bộ trên iPhone: xóa hẳn ứng dụng ${NAME} khỏi máy. Bản đã có trong sao lưu iCloud hoặc trên máy tính xin xóa ở nơi đó.</p>
    <p>Chúng tôi không giữ dữ liệu của bạn nên không có gì để xóa ở phía chúng tôi. Ảnh, file và tin nhắn bạn đã gửi đi, xin xóa tại nơi đã gửi.</p>`,
      },
    },
    write: {
      id: 'lien-he', title: 'Viết cho chúng tôi',
      email: (mail) => `Email: ${mail}.`,
      text: 'Khi viết, xin ghi tên máy, phiên bản Android hoặc iOS và việc bạn đang làm lúc gặp lỗi. Xin đừng gửi kèm file sao lưu nếu không thật cần, vì trong đó có tên và ngày giỗ của gia đình.',
    },
  },

  notFound: {
    title: 'Không có trang này',
    text: 'Đường dẫn có thể đã gõ nhầm hoặc trang đã đổi chỗ.',
    links: (home, support) => `<a href="${home}">Về trang chính</a>, hoặc xem <a href="${support}">trang hỗ trợ</a>.`,
  },
};
