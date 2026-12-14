import phoneDatabase from "../../../baza_danych_telefoniv.json"
import { relationships } from "./relationships"

type SocialProfile = { platform: string; username: string; status?: string }
type PhoneRecord = {
  id: string
  identity: { fullName: string; aliases?: string[] }
  notes?: string[]
  socialProfiles?: SocialProfile[]
}
const records = (phoneDatabase as { records: PhoneRecord[] }).records

// Список семи відкритих профілів. Інші GramNet-акаунти існують, але приватні.
export const PUBLIC_PROFILE_IDS = ["PHONE-001","PHONE-002","PHONE-003","PHONE-005","PHONE-006","PHONE-008","PHONE-025"] as const

export type InstagremProfile = {
  id: string
  fullName: string
  username: string
  isPublic: boolean
  avatar: string
  posts: { id: string; image: string; caption: string; location?: string }[]
  bio: string
}

const profileNotes: Record<string, string> = {
  "PHONE-001": "Риболовля • автомобілі • вихідні за містом",
  "PHONE-002": "Книги, подорожі та трохи повсякденного життя",
  "PHONE-003": "Особистий профіль",
  "PHONE-005": "Родина • дім • маленькі радощі",
  "PHONE-006": "Риболовля та відпочинок",
  "PHONE-008": "Автомобілі та запчастини",
  "PHONE-025": "Моменти, які хочеться залишити собі",
}

// Для кожного акаунта з GramNet створюється профіль автоматично.
// Фото лежать у public/instagrem/users/<нік>/ — їх можна замінювати без змін React-коду.
export const profiles: InstagremProfile[] = records.flatMap((record) => {
  const gramNet = record.socialProfiles?.find((item) => item.platform === "GramNet")
  if (!gramNet?.username) return []
  const username = gramNet.username
  const isPublic = (PUBLIC_PROFILE_IDS as readonly string[]).includes(record.id)
  const folder = `/instagrem/users/${username}`
  const postCount = isPublic ? 2 : 1
  const captions = [
    profileNotes[record.id] ?? "Звичайні моменти мого життя ✨",
    "Ще один день, ще одна історія.",
  ]
  return [{
    id: record.id,
    fullName: record.identity.fullName,
    username,
    isPublic,
    avatar: `${folder}/post-01.svg`,
    bio: profileNotes[record.id] ?? "Особистий профіль",
    posts: Array.from({ length: postCount }, (_, index) => ({
      id: `${record.id}-post-${index + 1}`,
      image: `${folder}/post-0${index + 1}.svg`,
      caption: captions[index],
    })),
  }]
})

export const relationshipDatabase = relationships
export const discoverableProfiles = profiles.filter((profile) => profile.isPublic)
