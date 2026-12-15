import phoneDatabase from "../../../baza_danych_telefoniv.json"
import generatedImages from "./generatedImages.json"
import { postMetadata } from "./postMetadata"
import { relationships } from "./relationships"
import communityUsers from "./communityUsers.json"
import communityConnections from "./communityConnections.json"

type SocialProfile = { platform: string; username: string; status?: string }
type PhoneRecord = {
  id: string
  identity: { fullName: string; aliases?: string[] }
  notes?: string[]
  socialProfiles?: SocialProfile[]
}
const records = (phoneDatabase as { records: PhoneRecord[] }).records

// Список семи відкритих профілів. Інші GramNet-акаунти існують, але приватні.
export const PUBLIC_PROFILE_IDS = ["PHONE-001","PHONE-002","PHONE-003","PHONE-005","PHONE-006","PHONE-008","PHONE-010","PHONE-025"] as const

export type InstagremComment = {
  id: string
  authorId: string
  authorUsername?: string
  authorName?: string
  authorAvatar?: string
  text: string
  date?: string
}

export type InstagremPost = {
  id: string
  image: string
  fileName: string
  caption: string
  date?: string
  location?: string
  likesCount: number
  likedBy: string[]
  comments: InstagremComment[]
  /** ID персонажів та інших профілів, яких можна впізнати на фото. Не показується гравцеві як прямий тег. */
  peopleInPhoto?: string[]
}

export type InstagremProfile = {
  id: string
  fullName: string
  username: string
  isPublic: boolean
  avatar: string
  posts: InstagremPost[]
  bio: string
}

type PostMeta = {
  caption?: string
  date?: string
  location?: string
  likesCount?: number
  likedBy?: string[]
  comments?: InstagremComment[]
}

const imageManifest = generatedImages as Record<string, string[]>

const profileNotes: Record<string, string> = {
  "PHONE-001": "Риболовля • автомобілі • вихідні за містом",
  "PHONE-002": "Книги, подорожі та трохи повсякденного життя",
  "PHONE-003": "Особистий профіль",
  "PHONE-005": "Родина • дім • маленькі радощі",
  "PHONE-006": "Риболовля та відпочинок",
  "PHONE-008": "Автомобілі та запчастини",
  // PHONE-010 — відкритий ігровий профіль Дмитра Малишева; фото профілю задається окремо нижче.
  "PHONE-010": "Автомобілі • власна справа • Дністровськ",
  "PHONE-025": "Моменти, які хочеться залишити собі",
}

// Для акаунтів без власних публікацій можна задати окремий аватар. Це не створює фальшивих дописів.
const profileAvatars: Record<string, string> = {
  "PHONE-010": "/instagrem/avatars/dima-malyshev.svg",
}

const databaseProfiles: InstagremProfile[] = records.flatMap((record) => {
  const gramNet = record.socialProfiles?.find((item) => item.platform === "GramNet")
  if (!gramNet?.username) return []

  const username = gramNet.username
  const isPublic = (PUBLIC_PROFILE_IDS as readonly string[]).includes(record.id)
  const files = imageManifest[username] ?? []
  const posts = files.map((fileName, index) => {
    const key = `${username}/${fileName}`
    const meta: PostMeta = postMetadata[key] ?? {}
    return {
      id: `${record.id}-post-${index + 1}`,
      image: `/instagrem/users/${username}/${fileName}`,
      fileName,
      caption: meta.caption ?? "",
      date: meta.date,
      location: meta.location,
      likesCount: meta.likesCount ?? meta.likedBy?.length ?? 0,
      likedBy: meta.likedBy ?? [],
      comments: meta.comments ?? [],
    }
  })

  return [{
    id: record.id,
    fullName: record.identity.fullName,
    username,
    isPublic,
    avatar: profileAvatars[record.id] ?? posts[0]?.image ?? "/instagrem/default-avatar.svg",
    bio: profileNotes[record.id] ?? "Особистий профіль",
    posts,
  }]
})

const familyProfileDetails: Record<string, { username: string; avatar: string; bio: string }> = {
  "PHONE-019": {
    username: "mariya.koval61",
    avatar: "/instagrem/avatars/mariya-kovalchuk.svg",
    bio: "Родина — найбільше щастя ❤️ Люблю домашній затишок, квіти та сімейні зустрічі.",
  },
  "PHONE-021": {
    username: "hanna.klymenko64",
    avatar: "/instagrem/avatars/hanna-klymenko.svg",
    bio: "Сім'я, онуки та квіти 🌸 Теплі миті й добрі слова — щодня.",
  },
}

const familyProfiles: InstagremProfile[] = records.flatMap((record) => {
  const details = familyProfileDetails[record.id]
  if (!details) return []
  return [{
    id: record.id,
    fullName: record.identity.fullName,
    username: details.username,
    isPublic: false,
    avatar: details.avatar,
    posts: [],
    bio: details.bio,
  }]
})

const communityProfiles = communityUsers as InstagremProfile[]

export const profiles: InstagremProfile[] = [...databaseProfiles, ...familyProfiles, ...communityProfiles]

// Зв'язки спільноти доповнюють наявну базу підписок. Тип friend означає взаємну підписку.
const mergedRelationships: Record<string, { followers: string[]; following: string[] }> = Object.fromEntries(
  Object.entries(relationships).map(([id, value]) => [id, { followers: [...value.followers], following: [...value.following] }]),
)
const ensureRelationshipEntry = (id: string) => {
  mergedRelationships[id] ??= { followers: [], following: [] }
  return mergedRelationships[id]
}
const addUnique = (items: string[], id: string) => { if (!items.includes(id)) items.push(id) }

for (const connection of communityConnections as { userId: string; relatedUserId: string; type: string }[]) {
  const owner = ensureRelationshipEntry(connection.userId)
  const related = ensureRelationshipEntry(connection.relatedUserId)
  addUnique(owner.following, connection.relatedUserId)
  addUnique(related.followers, connection.userId)
  if (connection.type === "friend") {
    addUnique(related.following, connection.userId)
    addUnique(owner.followers, connection.relatedUserId)
  }
}

export const relationshipDatabase = mergedRelationships
export const discoverableProfiles = profiles.filter((profile) => profile.isPublic)
