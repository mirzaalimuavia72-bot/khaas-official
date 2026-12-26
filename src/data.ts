export type Lang = "en" | "ur" | "ar";
export type Platform = "tiktok" | "youtube" | "reels" | "vlog";

export interface VideoComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface VideoItem {
  id: string;
  title: string;
  platform: Platform;
  url: string;
  thumbnail: string;
  caption: string;
  category: string;
  city: string;
  duration: string;
  date: string;
  likes: number;
  liked: boolean;
  saved: boolean;
  comments: VideoComment[];
}

export interface OnlineLink {
  id: string;
  label: string;
  platform: string;
  url: string;
  note: string;
}

export interface CommunityPost {
  id: string;
  author: string;
  handle: string;
  text: string;
  date: string;
  likes: number;
  liked: boolean;
  tag: string;
}

export interface ProfileSettings {
  brandName: string;
  handle: string;
  location: string;
  email: string;
  bioEn: string;
  bioUr: string;
  bioAr: string;
}

export interface AppState {
  lang: Lang;
  profile: ProfileSettings;
  videos: VideoItem[];
  links: OnlineLink[];
  posts: CommunityPost[];
}

export const IMAGES = {
  heroCreator: "./src/assets/images/khaas_hero_creator_1798293002375.jpg",
  nightCity: "./src/assets/images/khaas_tiktok_night_city_1798293001513.jpg",
  lahoreChai: "./src/assets/images/khaas_tiktok_lahore_chai_1798293003152.jpg",
  studioSetup: "./src/assets/images/khaas_tiktok_studio_setup_1798293002447.jpg",
  desertDrive: "./src/assets/images/khaas_tiktok_desert_drive_1798293003865.jpg",
  community: "./src/assets/images/khaas_about_community_1798293004272.jpg",
} as const;

export const COVER_PRESETS: Array<{ label: string; url: string }> = [
  { label: "Night City Boulevard", url: IMAGES.nightCity },
  { label: "Rooftop Chai Dusk", url: IMAGES.lahoreChai },
  { label: "Studio Mic Desk", url: IMAGES.studioSetup },
  { label: "Desert Highway", url: IMAGES.desertDrive },
  { label: "Creator Portrait", url: IMAGES.heroCreator },
  { label: "Cafe Gathering", url: IMAGES.community },
];

export const STORAGE_KEY = "khaas_official_state_v1";

export const DEFAULT_STATE: AppState = {
  lang: "en",
  profile: {
    brandName: "KHAAS Official",
    handle: "@khaasofficial",
    location: "Riyadh · Lahore · Online",
    email: "hello@khaasofficial.com",
    bioEn:
      "A modern space connecting communities across Saudi Arabia and Pakistan — built for TikTok clips, short videos, real conversations, and curated online links.",
    bioUr:
      "سعودی عرب اور پاکستان کی کمیونٹی کو جوڑنے والا جدید ڈیجیٹل پلیٹ فارم — آپ کے ٹک ٹاک، مختصر ویڈیوز، اصل گفتگو اور آن لائن لنکس ایک ہی جگہ۔",
    bioAr:
      "مساحة رقمية عصرية تجمع المجتمعات بين السعودية وباكستان — لمقاطع تيك توك والفيديوهات القصيرة والحوارات الحقيقية وجميع روابطك في مكان واحد.",
  },
  videos: [
    {
      id: "vid-riyadh-evening",
      title: "Twilight walk down the boulevard",
      platform: "tiktok",
      url: "https://www.tiktok.com/@khaasofficial",
      thumbnail: IMAGES.nightCity,
      caption:
        "Golden hour fading into city lights. Shot on phone with natural street audio — drop your favourite evening spot below.",
      category: "Street & Vibe",
      city: "Riyadh",
      duration: "0:48",
      date: "Dec 2026",
      likes: 1240,
      liked: false,
      saved: false,
      comments: [
        {
          id: "c-1",
          author: "Tariq",
          text: "The lighting on this clip is unmatched.",
          createdAt: "Dec 2026",
        },
      ],
    },
    {
      id: "vid-rooftop-chai",
      title: "Late evening chai and honest talks",
      platform: "tiktok",
      url: "https://www.tiktok.com/@khaasofficial",
      thumbnail: IMAGES.lahoreChai,
      caption:
        "No filters, no script — just steaming cups, warm lights, and a three-minute conversation about building things online.",
      category: "Conversations",
      city: "Lahore",
      duration: "1:12",
      date: "Dec 2026",
      likes: 985,
      liked: false,
      saved: true,
      comments: [
        {
          id: "c-2",
          author: "Amina",
          text: "Please post part two of this series soon!",
          createdAt: "Dec 2026",
        },
      ],
    },
    {
      id: "vid-desk-tour",
      title: "My simple TikTok filming & mic setup",
      platform: "youtube",
      url: "https://www.youtube.com/@khaasofficial",
      thumbnail: IMAGES.studioSetup,
      caption:
        "Everything I use to record crisp voiceovers and clean vertical clips from a compact desk — camera, mic arm, and warm key light.",
      category: "Behind the Scenes",
      city: "Studio",
      duration: "4:18",
      date: "Dec 2026",
      likes: 642,
      liked: false,
      saved: false,
      comments: [],
    },
    {
      id: "vid-desert-road",
      title: "Sunset highway drive through the dunes",
      platform: "reels",
      url: "https://www.instagram.com/khaasofficial",
      thumbnail: IMAGES.desertDrive,
      caption:
        "Windows down, amber horizon, and a quiet soundtrack for the weekend drive. Saved as a full vertical reel.",
      category: "Travel",
      city: "AlUla",
      duration: "0:36",
      date: "Nov 2026",
      likes: 1510,
      liked: false,
      saved: false,
      comments: [],
    },
    {
      id: "vid-creator-note",
      title: "Why we built one home for every video",
      platform: "vlog",
      url: "https://www.youtube.com/@khaasofficial",
      thumbnail: IMAGES.heroCreator,
      caption:
        "Algorithms move fast. Here is a permanent corner where every TikTok, YouTube upload, link, and community thread stays easy to find.",
      category: "Updates",
      city: "Online",
      duration: "2:05",
      date: "Nov 2026",
      likes: 438,
      liked: false,
      saved: false,
      comments: [],
    },
    {
      id: "vid-community-coffee",
      title: "Weekend meetup highlights — real energy",
      platform: "tiktok",
      url: "https://www.tiktok.com/@khaasofficial",
      thumbnail: IMAGES.community,
      caption:
        "English, Urdu, and Arabic all around one table. Thanks to everyone who showed up and shared their stories.",
      category: "Community",
      city: "Jeddah",
      duration: "0:54",
      date: "Nov 2026",
      likes: 819,
      liked: false,
      saved: false,
      comments: [],
    },
  ],
  links: [
    {
      id: "lnk-tiktok",
      label: "Follow on TikTok",
      platform: "TikTok",
      url: "https://www.tiktok.com/@khaasofficial",
      note: "Daily short videos, street moments, and live sessions.",
    },
    {
      id: "lnk-youtube",
      label: "Watch on YouTube",
      platform: "YouTube",
      url: "https://www.youtube.com/@khaasofficial",
      note: "Full-length vlogs, setups, and weekly conversations.",
    },
    {
      id: "lnk-instagram",
      label: "Instagram Reels & Stories",
      platform: "Instagram",
      url: "https://www.instagram.com/khaasofficial",
      note: "Behind-the-scenes clips and photo journals.",
    },
    {
      id: "lnk-whatsapp",
      label: "Join WhatsApp Channel",
      platform: "WhatsApp",
      url: "https://whatsapp.com/channel",
      note: "Instant alerts when a new video or live drops.",
    },
    {
      id: "lnk-snapchat",
      label: "Add on Snapchat",
      platform: "Snapchat",
      url: "https://www.snapchat.com",
      note: "Unfiltered daily updates from Riyadh and Lahore.",
    },
    {
      id: "lnk-collab",
      label: "Business & Collaborations",
      platform: "Email",
      url: "mailto:hello@khaasofficial.com",
      note: "Reach out for brand partnerships, podcasts, or events.",
    },
  ],
  posts: [
    {
      id: "post-1",
      author: "KHAAS Official",
      handle: "@khaasofficial",
      text: "Welcome to our new online home! Paste any TikTok or YouTube link using Post Video in the top bar to keep your feed always up to date.",
      date: "Dec 2026",
      likes: 94,
      liked: false,
      tag: "Announcement",
    },
    {
      id: "post-2",
      author: "KHAAS Official",
      handle: "@khaasofficial",
      text: "Next video poll: Should we film a late-night street food & coffee tour in Riyadh or a behind-the-scenes editing breakdown first?",
      date: "Dec 2026",
      likes: 61,
      liked: false,
      tag: "Question",
    },
    {
      id: "post-3",
      author: "KHAAS Official",
      handle: "@khaasofficial",
      text: "Shoutout to everyone connecting across English, Urdu, and Arabic. Switch languages right in the hero section anytime.",
      date: "Nov 2026",
      likes: 47,
      liked: false,
      tag: "Community",
    },
  ],
};

export interface CopyBundle {
  dir: "ltr" | "rtl";
  htmlLang: string;
  nav: {
    home: string;
    videos: string;
    links: string;
    community: string;
    about: string;
    postVideo: string;
    menu: string;
    close: string;
  };
  hero: {
    headline: string;
    ctaPrimary: string;
    ctaSecondary: string;
    statsVideos: string;
    statsLikes: string;
    statsLinks: string;
    statsLangs: string;
  };
  sections: {
    featuredTitle: string;
    featuredSub: string;
    viewAllVideos: string;
    linksTitle: string;
    linksSub: string;
    manageLinks: string;
    communityTitle: string;
    communitySub: string;
    openCommunity: string;
  };
  filters: {
    all: string;
    tiktok: string;
    youtube: string;
    reels: string;
    vlog: string;
    saved: string;
    searchPlaceholder: string;
    newest: string;
    mostLiked: string;
  };
  actions: {
    watch: string;
    save: string;
    saved: string;
    copyLink: string;
    copied: string;
    openOriginal: string;
    edit: string;
    delete: string;
    confirmDelete: string;
    cancel: string;
    addLink: string;
    publish: string;
    submitComment: string;
    saveProfile: string;
    exportJson: string;
    importJson: string;
    resetDemo: string;
    postUpdate: string;
  };
  modals: {
    addVideoTitle: string;
    editVideoTitle: string;
    videoUrlLabel: string;
    videoTitleLabel: string;
    platformLabel: string;
    categoryLabel: string;
    cityLabel: string;
    durationLabel: string;
    coverLabel: string;
    captionLabel: string;
    embedReady: string;
    embedFallback: string;
    commentsTitle: string;
    commentName: string;
    commentBody: string;
    emptyVideos: string;
    emptyComments: string;
    noSaved: string;
    addLinkTitle: string;
  };
  pages: {
    videosTitle: string;
    videosSub: string;
    linksTitle: string;
    linksSub: string;
    communityTitle: string;
    communitySub: string;
    aboutTitle: string;
    aboutSub: string;
    studioTitle: string;
    studioSub: string;
    backupTitle: string;
    backupSub: string;
  };
  footer: {
    note: string;
    copyEmail: string;
    emailCopied: string;
  };
}

export const COPY: Record<Lang, CopyBundle> = {
  en: {
    dir: "ltr",
    htmlLang: "en",
    nav: {
      home: "Home",
      videos: "Videos",
      links: "Links",
      community: "Community",
      about: "About",
      postVideo: "Post Video",
      menu: "Menu",
      close: "Close",
    },
    hero: {
      headline: "TikToks, videos, and online links — all in one place.",
      ctaPrimary: "Post a Video",
      ctaSecondary: "Browse Videos",
      statsVideos: "Videos shared",
      statsLikes: "Total likes",
      statsLinks: "Online links",
      statsLangs: "Languages",
    },
    sections: {
      featuredTitle: "Latest videos",
      featuredSub: "Watch TikTok clips, reels, and vlogs — or paste your own link to add a new one.",
      viewAllVideos: "All videos",
      linksTitle: "Online links",
      linksSub: "Every profile, channel, and contact link organized cleanly for your audience.",
      manageLinks: "Manage links",
      communityTitle: "Real conversations",
      communitySub: "Updates, polls, and notes for English, Urdu, and Arabic speakers.",
      openCommunity: "Open community",
    },
    filters: {
      all: "All",
      tiktok: "TikTok",
      youtube: "YouTube",
      reels: "Reels",
      vlog: "Vlogs",
      saved: "Saved",
      searchPlaceholder: "Search videos...",
      newest: "Newest",
      mostLiked: "Most liked",
    },
    actions: {
      watch: "Watch",
      save: "Save",
      saved: "Saved",
      copyLink: "Copy link",
      copied: "Copied",
      openOriginal: "Open original",
      edit: "Edit",
      delete: "Delete",
      confirmDelete: "Confirm",
      cancel: "Cancel",
      addLink: "Add link",
      publish: "Save video",
      submitComment: "Post comment",
      saveProfile: "Save profile",
      exportJson: "Export backup",
      importJson: "Import backup",
      resetDemo: "Reset defaults",
      postUpdate: "Publish update",
    },
    modals: {
      addVideoTitle: "Post a TikTok or video",
      editVideoTitle: "Edit video details",
      videoUrlLabel: "Video URL (TikTok, YouTube, Reels, or MP4)",
      videoTitleLabel: "Title",
      platformLabel: "Platform",
      categoryLabel: "Category",
      cityLabel: "City / Tag",
      durationLabel: "Duration",
      coverLabel: "Cover image URL (optional)",
      captionLabel: "Caption or note",
      embedReady: "Live player preview detected.",
      embedFallback: "External link saved — opens directly or with poster view.",
      commentsTitle: "Comments",
      commentName: "Your name",
      commentBody: "Write a comment...",
      emptyVideos: "No videos match your filter right now.",
      emptyComments: "No comments yet. Start the conversation.",
      noSaved: "You have not saved any videos yet.",
      addLinkTitle: "Add a new online link",
    },
    pages: {
      videosTitle: "Video library",
      videosSub: "All your TikToks, YouTube uploads, reels, and vlogs — searchable and easy to manage.",
      linksTitle: "Online links & profiles",
      linksSub: "Share this page as your single link-in-bio. Add, edit, reorder, or copy any link anytime.",
      communityTitle: "Community board",
      communitySub: "Post updates, ask your followers what to film next, and keep conversations going.",
      aboutTitle: "About KHAAS Official",
      aboutSub: "Built for authentic energy, style, and meaningful connections across Saudi Arabia and Pakistan.",
      studioTitle: "Customize your site profile",
      studioSub: "Update your brand name, handle, location, email, or bio directly — changes save automatically in your browser.",
      backupTitle: "Backup & restore",
      backupSub: "Download a JSON copy of all your videos, comments, posts, and links anytime.",
    },
    footer: {
      note: "TikTok, short videos, online links, and real conversations across Saudi Arabia & Pakistan.",
      copyEmail: "Copy email",
      emailCopied: "Email copied",
    },
  },
  ur: {
    dir: "rtl",
    htmlLang: "ur",
    nav: {
      home: "ہوم",
      videos: "ویڈیوز",
      links: "لنکس",
      community: "کمیونٹی",
      about: "تعارف",
      postVideo: "ویڈیو ڈالیں",
      menu: "مینو",
      close: "بند کریں",
    },
    hero: {
      headline: "آپ کے ٹک ٹاک، ویڈیوز اور آن لائن لنکس — ایک ہی جگہ۔",
      ctaPrimary: "ویڈیو شامل کریں",
      ctaSecondary: "ویڈیوز دیکھیں",
      statsVideos: "کل ویڈیوز",
      statsLikes: "کل لائکس",
      statsLinks: "آن لائن لنکس",
      statsLangs: "زبانیں",
    },
    sections: {
      featuredTitle: "تازہ ویڈیوز",
      featuredSub: "ٹک ٹاک کلپس، ریلز اور وی لاگز دیکھیں — یا نیا لنک پیسٹ کر کے فوری شیئر کریں۔",
      viewAllVideos: "تمام ویڈیوز",
      linksTitle: "آن لائن لنکس",
      linksSub: "آپ کے تمام اکاؤنٹس، چینلز اور رابطے کے لنکس ایک صاف فہرست میں۔",
      manageLinks: "لنکس مینج کریں",
      communityTitle: "اصل گفتگو اور اپڈیٹس",
      communitySub: "انگلش، اردو اور عربی بولنے والوں کے لیے نئی اپڈیٹس اور گفتگو۔",
      openCommunity: "کمیونٹی کھولیں",
    },
    filters: {
      all: "سب",
      tiktok: "TikTok",
      youtube: "YouTube",
      reels: "Reels",
      vlog: "Vlogs",
      saved: "محفوظ",
      searchPlaceholder: "ویڈیو تلاش کریں...",
      newest: "تازہ ترین",
      mostLiked: "زیادہ پسندیدہ",
    },
    actions: {
      watch: "دیکھیں",
      save: "محفوظ کریں",
      saved: "محفوظ شدہ",
      copyLink: "لنک کاپی",
      copied: "کاپی ہو گیا",
      openOriginal: "اصل لنک کھولیں",
      edit: "ترمیم",
      delete: "حذف کریں",
      confirmDelete: "پکا حذف",
      cancel: "منسوخ",
      addLink: "لنک شامل کریں",
      publish: "ویڈیو محفوظ کریں",
      submitComment: "کمنٹ بھیجیں",
      saveProfile: "پروفائل محفوظ کریں",
      exportJson: "بیک اپ ڈاؤنلوڈ",
      importJson: "بیک اپ لوڈ",
      resetDemo: "ڈیفالٹ بحال کریں",
      postUpdate: "اپڈیٹ شیئر کریں",
    },
    modals: {
      addVideoTitle: "نئی ٹک ٹاک یا ویڈیو شامل کریں",
      editVideoTitle: "ویڈیو کی تفصیل بدلیں",
      videoUrlLabel: "ویڈیو کا لنک (TikTok, YouTube, Reels یا MP4)",
      videoTitleLabel: "عنوان",
      platformLabel: "پلیٹ فارم",
      categoryLabel: "کیٹیگری",
      cityLabel: "شہر / ٹیگ",
      durationLabel: "دورانیہ",
      coverLabel: "تھمب نیل امیج لنک (اختیاری)",
      captionLabel: "کیپشن یا نوٹ",
      embedReady: "لائیو ویڈیو پلیئر تیار ہے۔",
      embedFallback: "لنک محفوظ ہو جائے گا اور براہ راست کھلے گا۔",
      commentsTitle: "کمنٹس",
      commentName: "آپ کا نام",
      commentBody: "کمنٹ لکھیں...",
      emptyVideos: "اس فلٹر میں کوئی ویڈیو نہیں ملی۔",
      emptyComments: "ابھی کوئی کمنٹ نہیں۔ پہلا کمنٹ کریں۔",
      noSaved: "آپ نے ابھی کوئی ویڈیو محفوظ نہیں کی۔",
      addLinkTitle: "نیا آن لائن لنک شامل کریں",
    },
    pages: {
      videosTitle: "ویڈیو لائبریری",
      videosSub: "آپ کے تمام ٹک ٹاک، یوٹیوب ویڈیوز، ریلز اور وی لاگز ایک جگہ۔",
      linksTitle: "آن لائن لنکس اور پروفائلز",
      linksSub: "اس صفحے کو اپنے بائیو لنک کے طور پر استعمال کریں۔ لنکس شامل کریں، بدلیں یا کاپی کریں۔",
      communityTitle: "کمیونٹی بورڈ",
      communitySub: "اپڈیٹس پوسٹ کریں، فالوورز سے اگلی ویڈیو کی رائے لیں۔",
      aboutTitle: "KHAAS Official کا تعارف",
      aboutSub: "سعودی عرب اور پاکستان کے درمیان حقیقی دوستی، انداز اور بہترین مواد کا مرکز۔",
      studioTitle: "اپنی ویب سائٹ کی پروفائل بدلیں",
      studioSub: "نام، ہینڈل، شہر، ای میل اور بائیو یہیں سے بدلیں — سب کچھ خود محفوظ ہوگا۔",
      backupTitle: "بیک اپ اور ریسٹور",
      backupSub: "اپنی تمام ویڈیوز، لنکس اور پوسٹس کا JSON بیک اپ محفوظ کریں۔",
    },
    footer: {
      note: "سعودی عرب اور پاکستان بھر میں ٹک ٹاک، مختصر ویڈیوز، آن لائن لنکس اور اصل گفتگو۔",
      copyEmail: "ای میل کاپی",
      emailCopied: "ای میل کاپی ہو گیا",
    },
  },
  ar: {
    dir: "rtl",
    htmlLang: "ar",
    nav: {
      home: "الرئيسية",
      videos: "الفيديوهات",
      links: "الروابط",
      community: "المجتمع",
      about: "عن المنصة",
      postVideo: "نشر فيديو",
      menu: "القائمة",
      close: "إغلاق",
    },
    hero: {
      headline: "مقاطع تيك توك والفيديوهات والروابط في مكان واحد.",
      ctaPrimary: "إضافة فيديو",
      ctaSecondary: "تصفح الفيديوهات",
      statsVideos: "فيديو منشور",
      statsLikes: "إجمالي الإعجابات",
      statsLinks: "روابط نشطة",
      statsLangs: "لغات",
    },
    sections: {
      featuredTitle: "أحدث الفيديوهات",
      featuredSub: "شاهد مقاطع تيك توك وريلز ويوتيوب أو الصق رابطك لإضافة فيديو جديد فوراً.",
      viewAllVideos: "كل الفيديوهات",
      linksTitle: "الروابط الرقمية",
      linksSub: "جميع حساباتك وقنواتك وروابط التواصل مرتبة في صفحة واحدة.",
      manageLinks: "إدارة الروابط",
      communityTitle: "حوارات وتحديثات",
      communitySub: "مساحة للتواصل بالعربية والأردية والإنجليزية.",
      openCommunity: "فتح المجتمع",
    },
    filters: {
      all: "الكل",
      tiktok: "TikTok",
      youtube: "YouTube",
      reels: "Reels",
      vlog: "Vlogs",
      saved: "المحفوظة",
      searchPlaceholder: "ابحث عن فيديو...",
      newest: "الأحدث",
      mostLiked: "الأكثر إعجاباً",
    },
    actions: {
      watch: "مشاهدة",
      save: "حفظ",
      saved: "محفوظ",
      copyLink: "نسخ الرابط",
      copied: "تم النسخ",
      openOriginal: "فتح الرابط الأصلي",
      edit: "تعديل",
      delete: "حذف",
      confirmDelete: "تأكيد",
      cancel: "إلغاء",
      addLink: "إضافة رابط",
      publish: "حفظ الفيديو",
      submitComment: "إرسال التعليق",
      saveProfile: "حفظ الملف",
      exportJson: "تصدير نسخة",
      importJson: "استيراد نسخة",
      resetDemo: "استعادة الافتراضي",
      postUpdate: "نشر تحديث",
    },
    modals: {
      addVideoTitle: "إضافة مقطع تيك توك أو فيديو",
      editVideoTitle: "تعديل تفاصيل الفيديو",
      videoUrlLabel: "رابط الفيديو (TikTok أو YouTube أو Reels أو MP4)",
      videoTitleLabel: "العنوان",
      platformLabel: "المنصة",
      categoryLabel: "التصنيف",
      cityLabel: "المدينة / الوسم",
      durationLabel: "المدة",
      coverLabel: "رابط صورة الغلاف (اختياري)",
      captionLabel: "الوصف أو الملاحظة",
      embedReady: "تم التعرف على المشغل المباشر.",
      embedFallback: "تم حفظ الرابط الخارجي للفتح المباشر.",
      commentsTitle: "التعليقات",
      commentName: "اسمك",
      commentBody: "اكتب تعليقاً...",
      emptyVideos: "لا توجد فيديوهات مطابقة حالياً.",
      emptyComments: "لا توجد تعليقات بعد.",
      noSaved: "لم تقم بحفظ أي فيديو بعد.",
      addLinkTitle: "إضافة رابط جديد",
    },
    pages: {
      videosTitle: "مكتبة الفيديوهات",
      videosSub: "جميع مقاطع تيك توك ويوتيوب وريلز في مكان واحد سهل البحث والإدارة.",
      linksTitle: "الروابط والحسابات",
      linksSub: "شارك هذه الصفحة كرابطك الموحد في البايو وأدر جميع روابطك بسهولة.",
      communityTitle: "لوحة المجتمع",
      communitySub: "شارك التحديثات والأسئلة وتفاعل مع جمهورك مباشرة.",
      aboutTitle: "عن KHAAS Official",
      aboutSub: "منصة حديثة تجمع الإبداع والتواصل الحقيقي بين السعودية وباكستان.",
      studioTitle: "تخصيص ملف المنصة",
      studioSub: "عدّل الاسم والمعرّف والمدينة والبريد الإلكتروني والنبذة مباشرة.",
      backupTitle: "النسخ الاحتياطي",
      backupSub: "قم بتنزيل أو استيراد نسخة JSON من جميع الفيديوهات والروابط.",
    },
    footer: {
      note: "مقاطع تيك توك وفيديوهات قصيرة وروابط وحوارات حقيقية بين السعودية وباكستان.",
      copyEmail: "نسخ البريد",
      emailCopied: "تم النسخ",
    },
  },
};

export function sanitizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("./") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return "";
}

export function detectPlatform(url: string): Platform {
  const u = url.toLowerCase();
  if (u.includes("tiktok.com")) return "tiktok";
  if (u.includes("youtube.com") || u.includes("youtu.be")) return "youtube";
  if (u.includes("instagram.com")) return "reels";
  return "vlog";
}

export interface ParsedEmbed {
  kind: "tiktok" | "youtube" | "mp4" | "external";
  embedUrl?: string;
}

export function parseVideoEmbed(rawUrl: string): ParsedEmbed {
  const url = sanitizeUrl(rawUrl);
  if (!url) return { kind: "external" };

  // TikTok direct video URL: https://www.tiktok.com/@user/video/7123456789012345678
  const ttMatch = url.match(/tiktok\.com\/@[^/]+\/video\/(\d{6,})/i);
  if (ttMatch) {
    return {
      kind: "tiktok",
      embedUrl: `https://www.tiktok.com/embed/v2/${ttMatch[1]}`,
    };
  }

  // YouTube / Shorts / youtu.be
  const ytWatch = url.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (ytWatch) {
    return {
      kind: "youtube",
      embedUrl: `https://www.youtube.com/embed/${ytWatch[1]}?rel=0`,
    };
  }
  const ytShort = url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})|youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/i);
  if (ytShort) {
    const id = ytShort[1] || ytShort[2];
    return {
      kind: "youtube",
      embedUrl: `https://www.youtube.com/embed/${id}?rel=0`,
    };
  }

  // Direct MP4 / WebM
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
    return { kind: "mp4", embedUrl: url };
  }

  return { kind: "external" };
}

export function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      lang: parsed.lang === "ur" || parsed.lang === "ar" ? parsed.lang : "en",
      profile: { ...DEFAULT_STATE.profile, ...(parsed.profile || {}) },
      videos: Array.isArray(parsed.videos) ? parsed.videos : structuredClone(DEFAULT_STATE.videos),
      links: Array.isArray(parsed.links) ? parsed.links : structuredClone(DEFAULT_STATE.links),
      posts: Array.isArray(parsed.posts) ? parsed.posts : structuredClone(DEFAULT_STATE.posts),
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
