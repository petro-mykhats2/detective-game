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
    text: string
    date?: string
  }[]
}

export const postMetadata: Record<string, PostMetadata> = {
  // Приклад для нової публікації:
  // "helen_k91/post-03.png": {
  //   caption: "Текст під фото",
  //   date: "12 травня 2026",
  //   location: "Дніпро, набережна",
  //   likesCount: 18,
  //   likedBy: ["PHONE-001", "PHONE-003"],
  //   comments: [
  //     {
  //       id: "helen-post-03-comment-01",
  //       authorId: "PHONE-003",
  //       text: "Коментар під публікацією",
  //       date: "12 травня",
  //     },
  //   ],
  // },
}
