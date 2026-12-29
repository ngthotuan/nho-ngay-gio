// English (US), written for Vietnamese families living abroad and their children. Same keys as
// vi.mjs. Terms, button names and reminder wording are the app's. The policy is src/policy/en.html.
const NAME = 'Nhớ Ngày Giỗ';
const APP = `<span lang="vi">${NAME}</span>`;

export default {
  code: 'en',
  name: 'English',
  ogLocale: 'en_US',
  path: 'en',
  pages: { home: '', privacy: 'privacy', support: 'support' },

  calendar: () => {
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    // The animal of each year, by the second word of its Vietnamese name.
    const ANIMALS = { 'Tý': 'Rat', 'Sửu': 'Buffalo', 'Dần': 'Tiger', 'Mão': 'Cat', 'Thìn': 'Dragon', 'Tỵ': 'Snake', 'Ngọ': 'Horse', 'Mùi': 'Goat', 'Thân': 'Monkey', 'Dậu': 'Rooster', 'Tuất': 'Dog', 'Hợi': 'Pig' };
    const shortWeekday = (date) => WEEKDAYS[date.getUTCDay()].slice(0, 3);
    // Day, month name, year: all numbers would read the wrong way round in the US.
    const shortDate = (date) => `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()].slice(0, 3)}`;
    const yearName = (name) => `${name} (Year of the ${ANIMALS[name.split(' ')[1]]})`;
    const days = (n) => `${n} ${n === 1 ? 'day' : 'days'}`;
    return {
      weekday: (date) => WEEKDAYS[date.getUTCDay()],
      shortWeekday,
      shortDate,
      fullDate: (date) => `${shortWeekday(date)}, ${shortDate(date)} ${date.getUTCFullYear()}`,
      solarMonth: (date) => MONTHS[date.getUTCMonth()],
      monthName: (month) => String(month),
      lunarDate: (day, month) => `Day ${day}, month ${month}`,
      yearName,
      seeDay: (day, month) => `See day ${day}, month ${month}`,
      note: (m, previous) => {
        if (m.lunarDay !== m.askedDay) return `In ${yearName(m.yearName)}, month ${m.month} has only ${days(m.lunarDay)}, so the anniversary is on day ${m.lunarDay}.`;
        if (m.twoMonths) return `${yearName(m.yearName)} has month ${m.month} twice, the second being a leap month. The app uses the regular month; you can change that if your family does otherwise.`;
        if (!previous) return 'Choose a year to see how the solar date moves.';
        const p = previous.date;
        const years = m.date.getUTCFullYear() - p.getUTCFullYear();
        if (years === 0) return `It falls twice in ${m.date.getUTCFullYear()}, because a lunar year is shorter than a solar year.`;
        if (years === 2) return `It does not fall in ${p.getUTCFullYear() + 1}: the one before is late in ${p.getUTCFullYear()}, the next one early in ${m.date.getUTCFullYear()}.`;
        const gap = Math.round((m.date.getTime() - Date.UTC(p.getUTCFullYear() + 1, p.getUTCMonth(), p.getUTCDate())) / 86400000);
        if (gap === 0) return 'The same solar date as the year before.';
        return `${days(Math.abs(gap))} ${gap < 0 ? 'earlier' : 'later'} than the year before.`;
      },
    };
  },

  policyDate: (value) => {
    const [day, month, year] = value.split('/').map(Number);
    return year ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(Date.UTC(year, month - 1, day)) : value;
  },
  titles: {
    home: `${NAME}: lunar calendar reminders for death anniversaries (giỗ)`,
    privacy: `Privacy policy - ${NAME}`,
    support: `Support - ${NAME}`,
  },
  descriptions: {
    home: 'Enter a death anniversary (giỗ) once, by the lunar date. Get a reminder every year, share a giỗ calendar and invitations, get reminders of family observances, and see the lunar month and a prayer. For Android and iPhone, no account.',
    privacy: `What the ${NAME} app stores, where it stores it, and how to delete it.`,
    support: `What to do when a reminder does not appear, and how to move, restore or delete your list in ${NAME}.`,
  },

  frame: {
    skip: 'Skip to the main content',
    pages: 'Pages',
    language: 'Language',
    support: 'Support',
    privacy: 'Privacy policy',
    privacyShort: 'Privacy',
    about: 'A lunar calendar reminder for death anniversaries (giỗ), for Android phones and iPhone.',
    developer: 'Developer',
    contact: 'Contact',
    legal: 'This site sets no cookies and does not count visitors. It is hosted on GitHub Pages; GitHub may record visitors’ IP addresses for security. Google Play is a trademark of Google LLC. App Store and iPhone are trademarks of Apple Inc.',
    showEmail: 'Show the email address',
    needsScript: '(needs JavaScript)',
    emailLater: 'The contact email will be listed here before the app is released.',
  },

  store: {
    install: (name) => `Install from ${name}`,
    soon: (names) => `Coming soon to ${names.map((n) => (n === 'App Store' ? 'the App Store' : n)).join(' and ')}`,
    coming: (version) => `On Google Play in Vietnam today. English and more countries come soon, with version ${version}.`,
  },

  pictureNote: 'The screens shown are from the Vietnamese version of the app.',
  videoNote: 'The video shows the app in Vietnamese.',

  hero: {
    title: ['One death anniversary,', 'a different date', 'every year'],
    lead: `${APP} is Vietnamese for “remember the day of the giỗ”. Enter the lunar date once. The app finds the solar date for every year, reminds you ahead of time, makes a calendar picture for the whole family and lets relatives get the same reminders. It can also remind you of other family days and make an invitation to the memorial meal. In English or Vietnamese, for Android and iPhone.`,
    tryIt: 'Try your family’s death anniversary (giỗ), by the lunar date',
    day: 'Day',
    month: 'month',
    years: 'Solar dates in the coming years',
    firstNote: (day, month) => `The next five anniversaries of day ${day}, month ${month} of the lunar calendar.`,
  },

  yearPicture: {
    title: 'The giỗ calendar for the year, sent to the family chat',
    text: ['The app turns your list into a picture: solar date, weekday, name and lunar date, in print large enough for grandparents.', 'Relatives at home or abroad only need to open the picture. There is nothing for them to install.'],
    fiction: 'The names in the pictures are made up.',
    firstAlt: 'Giỗ calendar picture for 2027 (Đinh Mùi): each solar date with its weekday, name and lunar date',
    secondAlt: 'Second calendar picture: the anniversaries from lunar month 4 to month 9',
  },

  reminders: {
    title: 'Seven days ahead to prepare, one day ahead so no one forgets',
    text: ['And one more on the morning of the day. Reminders come at 7 a.m. by your phone’s clock, wherever you live; you can change the time and turn each one on or off.', 'You can also turn on reminders for the new moon (1st) and the full moon (15th). Families in recent mourning are reminded of the 49th and 100th days, once the solar date of passing is entered.', 'Family observances, such as Kitchen Gods’ Day, the year-end offering or Vu Lan, are reminded too once you turn them on.'],
    example: 'Example reminders in February 2027',
    weekBefore: 'In 7 days: giỗ of Paternal grandfather',
    dayBefore: 'Tomorrow: giỗ of Paternal grandfather',
    onTheDay: 'Today: giỗ of Paternal grandfather',
    detail: 'Trần Văn Nhẫn. Death anniversary: Wed, 17 Feb 2027, lunar day 12, month 1.',
  },

  family: {
    title: 'Reminders for the whole family, and ready for the day',
    items: [
      { title: 'Send the list to family', text: 'One person enters the dates and sends a file. Relatives who have the app choose the file in the app, check it and add it to their own list. People already on their phone are not added twice.' },
      { title: 'Month calendar, lunar and solar', text: 'See anniversaries and the 1st and 15th lunar days, and convert dates both ways. Can chi, solar terms and hoàng đạo hours follow the traditional calendar, for reference only.' },
      { title: 'A prayer for the anniversary', text: 'A prayer in Vietnamese with the name and date filled in, in large text. You can edit it to follow your family’s custom.' },
      { title: 'Preparations', text: 'List the offerings, the things to do and who will do them, then send it to the family group. Use it again next year.' },
      { title: 'The 49th and 100th days', text: 'For families in recent mourning, once the solar date of passing is entered. You can turn these off in Settings.' },
      { title: 'Family observances', text: 'Turn on reminders for Kitchen Gods’ Day, the year-end offering, Lunar New Year’s Eve, Vu Lan and other yearly days, or add your own. Some of them can be moved to the day your family keeps.' },
      { title: 'Good hours and a day finder', text: 'Anniversaries and observance days show the hoàng đạo hours. Find a day by the conditions you choose, such as hoàng đạo days or weekends. From the traditional calendar, for reference only.' },
      { title: 'Invitations', text: 'Fill in the time, the place and your message, then send a large-text invitation card to the family group.' },
    ],
  },

  cases: {
    title: 'Some lunar years are unusual. The app tells you why',
    shortMonth: { title: 'The death was on day 30, and this year that month has only 29 days', text: 'The anniversary is kept on day 29, with a short explanation the family can read.', button: 'See day 30, month 6' },
    leapMonth: { title: 'A leap year has one month twice', text: 'The anniversary follows the regular month. If your family keeps it in the leap month, you can change it for that person.', button: 'See day 10 of a leap month' },
    solarOnly: { title: 'You only know the solar date of the death', text: 'Enter the solar date, from 1900 onward. The app turns it into the lunar date and counts the anniversaries from there.' },
  },

  film: {
    title: 'See the app at work',
    text: 'Under 30 seconds, no sound: adding an anniversary, making the year’s calendar picture and receiving a reminder. Recorded on an Android phone.',
    videoLabel: `Video introducing ${NAME}, with captions in the picture`,
    addAlt: 'The screen for adding an anniversary: day 15, month 7 is chosen and the next one shows as Monday, 16 August 2027',
    addCaption: 'Enter the lunar date and see the next anniversary at once',
    detailAlt: 'The detail screen: the next anniversary and a box explaining why it falls on day 29',
    detailCaption: 'A page for each person, with explanations',
  },

  privacyTeaser: {
    title: 'Your family’s list stays on your phone',
    points: ['No account, no ads, no tracking.', 'The app never sends your list anywhere by itself. A calendar picture, a backup file, a list for family, a preparations message or an invitation leaves the phone only when you share it.', 'Dates are worked out and reminders are set on the phone, with no network needed.'],
    before: 'Good to know before you start',
    warnings: [
      'We keep no copy of your list, so please back it up to a file in case the phone is lost. That file and a list sent to family are not encrypted; keep them somewhere you trust and send them only to family.',
      'On iPhone, if iCloud Backup is on, your list is part of that backup.',
      'Android phones that save battery may deliver a reminder late, sometimes by about an hour. On any phone, open the app now and then so the coming reminders are refreshed.',
    ],
    read: 'Read the privacy policy',
  },

  closing: {
    title: 'Enter it once, remember it for years',
    help: (href) => `For help or suggestions, see the <a href="${href}">support page</a>.`,
  },

  policy: { contents: 'Contents', inThisPage: 'On this page' },

  support: {
    title: 'Support',
    contents: 'Contents',
    ask: 'What is the trouble?',
    lead: 'Most trouble comes from the phone’s notification settings.',
    leadMail: (mail) => `If you do not find the answer here, write to us: ${mail}.`,
    questions: {
      noReminder: {
        id: 'no-reminder', q: 'No reminder appears',
        a: `<ol>
    <li>Open the app, go to <b>Settings</b> and tap <b>Send a test notification</b>.</li>
    <li>If nothing shows up, open the notification settings of your phone and allow ${APP}.</li>
    <li>On Android, if the main screen shows the box “Your phone may stop the reminders”, tap <b>See what to do</b> and follow the steps.</li>
    <li>If the reminder shows but the phone stays quiet and the main screen shows the box “Reminders are silent”, follow the instructions in that box.</li>
    <li>Check whether Do Not Disturb, a Focus or battery saving is on.</li></ol>
    <p>Open the app now and then. If it stays closed for a long time, some Android phones drop the scheduled reminders; on iPhone, the app can only set a limited number ahead and adds more each time you open it.</p>`,
      },
      late: {
        id: 'late-reminder', q: 'A reminder comes late',
        a: `<p>To save battery, an Android phone may deliver a reminder later than the chosen time, sometimes by about an hour. If the phone is off the whole day, that day’s reminder is missed. To be safer, choose an earlier time in <b>Settings</b>, under <b>Reminder time</b>.</p>`,
      },
      earlyRites: {
        id: 'early-rites', q: 'The 49th and 100th days do not appear',
        a: `<p>These two days need the solar date of death: open that person, tap <b>Edit</b> and enter the solar date. In <b>Settings</b>, <b>Remind me of the 49th and 100th days</b> must be on. A day that has passed is no longer shown.</p>`,
      },
      observances: {
        id: 'observances', q: 'Turning observances on or off, or changing their day',
        a: `<p>Go to <b>Settings</b> and tap <b>Choose what to be reminded of</b>. You are reminded only of those that are on. Where the day can be changed, <b>Change the day</b> appears once it is on. The built-in ones cannot be deleted, only turned off; for one you added, tap <b>Edit the observance</b>, then <b>Delete this observance</b>.</p>`,
      },
      otherDate: {
        id: 'different-date', q: 'The date differs from your family’s custom',
        a: `<p>First check the lunar date you entered. When a month has no day 30, the app uses day 29. When a year has one month twice, the app uses the regular month; open that person and tap <b>Edit</b> to change it.</p><p>The app follows the Vietnamese lunar calendar, worked out for Vietnam, wherever you live. In a few years it differs from the Chinese calendar.</p><p>If it still looks wrong, send us the lunar date or the solar date of the death, and the date the app shows.</p>`,
      },
      newPhone: {
        id: 'new-phone', q: 'Moving your list to a new phone',
        a: `<ol>
    <li>On the old phone, go to <b>Settings</b>, tap <b>Back up to a file</b> and send the file to yourself.</li>
    <li>On the new phone, download the file, open the app, go to <b>Settings</b> and tap <b>Restore from a file</b>.</li></ol>
    <p>This works between Android and iPhone. Restoring replaces the whole list on the phone. The file is not encrypted: please do not send it to a large group.</p>
    <p>Once you have turned on, moved or added an observance, new backup files need version 1.6 or later to open. Restoring such a file also replaces the observances on the phone.</p>`,
      },
      receiveList: {
        id: 'family-list', q: 'Sending and receiving a family list',
        a: `<ol>
    <li>On the sender’s phone, go to <b>Settings</b>, tap <b>Send the list to family</b>, choose the people and send the file.</li>
    <li>On the other phone, install or update the app and download the file.</li>
    <li>Open the app, go to <b>Settings</b>, tap <b>Receive a list from family</b>, choose the file, check it and add it.</li></ol>
    <p>People already there are not added twice; when details differ, the app asks first. The file is not encrypted: anyone who has it can read it.</p>`,
      },
      wrongRestore: {
        id: 'wrong-restore', q: 'You restored or added the wrong list',
        a: `<p>Go to <b>Settings</b> and tap <b>Get back an earlier list</b>. The app keeps the old list before a restore and before adding a list from family, up to the 5 most recent. From version 1.6, a kept list also holds your family observances.</p>`,
      },
      lostPhone: {
        id: 'lost-phone', q: 'You lost the phone or removed the app',
        a: `<p>If you have a backup file, install the app again and tap <b>Restore from a file</b>. If iCloud Backup was on for your old iPhone, your list is in that backup and returns when you restore the phone from iCloud.</p><p>Without either one we cannot get the list back, because we keep no copy of it.</p>`,
      },
      prayer: {
        id: 'prayer', q: 'Editing the prayer for your family',
        a: `<p>Open a person, tap <b>Prayer</b>, then <b>Edit the prayer</b> at the bottom; when done, tap <b>Save</b>. Your family’s text is used for everyone and does not change its wording for a first anniversary or for an elder. To drop it, tap <b>Go back to the built-in prayer</b>.</p>`,
      },
      deleteData: {
        id: 'delete-data', q: 'Deleting your data',
        a: `<p>To delete one person: open that person and tap <b>Delete this anniversary</b>. The preparations for that person are deleted too.</p>
    <p>To delete an observance you added: open it and tap <b>Delete this observance</b>. The place and sender remembered for invitations are deleted when you turn remembering off.</p>
    <p>To delete everything on Android: in the phone’s settings choose Apps, ${APP}, Storage, then Clear data; or remove the app. The names may differ a little from phone to phone.</p>
    <p>To delete everything on iPhone: delete the ${APP} app from the phone. If there is a copy in an iCloud or computer backup, please delete it there.</p>
    <p>We hold none of your data, so there is nothing for us to delete. Please delete pictures, files and messages you have sent where you sent them.</p>`,
      },
    },
    write: {
      id: 'contact', title: 'Write to us',
      email: (mail) => `Email: ${mail}.`,
      text: 'When you write, please tell us the phone model, the Android or iOS version and what you were doing when the trouble happened. You may write in English or Vietnamese. Please do not attach a backup file unless it is really needed, because it holds your family’s names and anniversaries.',
    },
  },

  notFound: {
    title: 'Page not found',
    text: 'The address may be mistyped, or the page has moved.',
    links: (home, support) => `<a href="${home}">Go to the home page</a>, or see the <a href="${support}">support page</a>.`,
  },
};
