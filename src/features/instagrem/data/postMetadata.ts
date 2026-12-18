/**
 * Дані кожної публікації Instagrem.
 * Ключ: "<username>/<filename>".
 * Для кожного фото можна задати caption, date, location, likesCount, likedBy та comments.
 */
type PostMetadata = {
  caption?: string
  date?: string
  location?: string
  likesCount?: number
  likedBy?: string[]
  comments?: {
    id: string
    authorId: string
    authorUsername?: string
    authorName?: string
    authorAvatar?: string
    text: string
    date?: string
  }[]
}

export const postMetadata: Record<string, PostMetadata> = {
  // Коментарі PHONE-010 додають Дмитра до обговорень автомобільної тематики.
  // authorId посилається на телефонну базу: натискання на нік/аватар відкриє його публічний профіль.
  "razborka_oleg/post-01.svg": {
    comments: [{
      id: "dima-malyshev-razborka-01",
      authorId: "PHONE-010",
      text: "Дякую, якраз шукав таку деталь. Напишу вам окремо щодо наявності.",
      date: "12 липня",
    }],
  },
  "oleg_kov96/post-01.svg": {
    comments: [{
      id: "dima-malyshev-oleg-01",
      authorId: "PHONE-010",
      text: "Після вихідних заїду, треба буде дещо перевірити по машині.",
      date: "14 липня",
    }],
  },
  "helen_k91/post-03.png": {
    caption:
      "Найкращі вихідні — коли поруч коханий і тиша природи 🌿☀️ Просто вдячна за кожну нашу спільну мить ❤️✨",
    date: "7 червня 2026",
    location: "Дністровськ",
    likesCount: 24,
    likedBy: [
      "PHONE-001",
      "PHONE-005",
      "PHONE-013",
      "PHONE-019",
      "PHONE-021",
      "PHONE-022",
      "PHONE-034",
    ],
    comments: [
      {
        id: "helen-post-03-comment-01",
        authorId: "PHONE-019",
        authorUsername: "mariya.koval61",
        authorName: "Марія Ковальчук · мама",
        authorAvatar: "/instagrem/avatars/mariya-kovalchuk.svg",
        text: "Які ви в мене гарні та щасливі! 🥰 Бережіть одне одного, дітки мої ❤️🙏",
        date: "7 червня",
      },
      {
        id: "helen-post-03-comment-02",
        authorId: "PHONE-021",
        authorUsername: "hanna.klymenko64",
        authorName: "Ганна Клименко · свекруха",
        authorAvatar: "/instagrem/avatars/hanna-klymenko.svg",
        text: "Чудове фото, сонечка мої! 🌸☀️ Так приємно на вас дивитися, хай у вашій сім'ї завжди панує любов 💐💕",
        date: "7 червня",
      },
    ],
  },
}
