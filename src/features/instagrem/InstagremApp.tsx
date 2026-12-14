import { useMemo, useState } from "react"
import { discoverableProfiles, profiles, relationshipDatabase, type InstagremProfile } from "./data/instagremData"
import "./instagrem.css"

type Props = { onClose: () => void }
type RelationshipTab = "followers" | "following"

function Avatar({ profile, size = "normal" }: { profile: InstagremProfile; size?: "normal" | "large" }) {
  return <img className={`insta-avatar insta-avatar--${size}`} src={profile.avatar} alt="" />
}

export default function InstagremApp({ onClose }: Props) {
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [relationshipTab, setRelationshipTab] = useState<RelationshipTab | null>(null)
  const [relationshipOwnerId, setRelationshipOwnerId] = useState<string | null>(null)
  const [activeView, setActiveView] = useState<"home" | "explore">("home")

  const activeProfile = profiles.find((profile) => profile.id === activeProfileId) ?? null
  const filteredDiscoverable = useMemo(() => discoverableProfiles.filter((profile) =>
    `${profile.fullName} ${profile.username}`.toLowerCase().includes(search.toLowerCase().trim())
  ), [search])

  const openProfile = (id: string) => {
    setActiveProfileId(id)
    setActiveView("home")
    setRelationshipTab(null)
  }
  const goHome = () => { setActiveProfileId(null); setActiveView("home"); setSearch("") }
  const goExplore = () => { setActiveProfileId(null); setActiveView("explore") }

  const relationshipOwner = profiles.find((profile) => profile.id === relationshipOwnerId) ?? null
  const relationshipIds = relationshipOwnerId
    ? relationshipDatabase[relationshipOwnerId]?.[relationshipTab ?? "followers"] ?? []
    : []
  const relationshipProfiles = relationshipIds
    .map((id) => profiles.find((profile) => profile.id === id))
    .filter((profile): profile is InstagremProfile => Boolean(profile))

  return (
    <div className="insta-shell" role="dialog" aria-modal="true" aria-label="Instagrem — соціальна мережа">
      <header className="insta-topbar">
        <button className="insta-wordmark" onClick={goHome} aria-label="Instagrem — головна">instagrem<span>·</span></button>
        <label className="insta-search">
          <span aria-hidden="true">⌕</span>
          <input value={search} onChange={(event) => { setSearch(event.target.value); setActiveView("explore"); setActiveProfileId(null) }} placeholder="Пошук" />
          {search && <button onClick={() => setSearch("")} aria-label="Очистити пошук">×</button>}
        </label>
        <div className="insta-top-actions">
          <button className="insta-icon-button" onClick={goHome} aria-label="Головна">⌂</button>
          <button className="insta-icon-button" onClick={goExplore} aria-label="Пошук профілів">⌕</button>
          <button className="insta-close" onClick={onClose} aria-label="Закрити Instagrem">×</button>
        </div>
      </header>

      <div className="insta-layout">
        <aside className="insta-sidebar">
          <button className={`insta-nav-item ${!activeProfile && activeView === "home" ? "is-active" : ""}`} onClick={goHome}><span>⌂</span> Головна</button>
          <button className={`insta-nav-item ${activeView === "explore" ? "is-active" : ""}`} onClick={goExplore}><span>⌕</span> Пошук</button>
          <div className="insta-sidebar-note"><span className="insta-live-dot" /> АРХІВ ПРОФІЛІВ · CASE 001</div>
          <button className="insta-sidebar-close" onClick={onClose}>Закрити мережу</button>
        </aside>

        <main className="insta-main">
          {activeProfile ? (
            <ProfileView
              profile={activeProfile}
              onOpenProfile={openProfile}
              onOpenRelationships={(tab) => { setRelationshipOwnerId(activeProfile.id); setRelationshipTab(tab) }}
            />
          ) : activeView === "explore" ? (
            <section className="insta-explore">
              <div className="insta-section-heading"><div><span className="insta-eyebrow">DISCOVER</span><h1>Знайомі обличчя</h1></div><span>{filteredDiscoverable.length} профілів</span></div>
              <div className="insta-profile-list">
                {filteredDiscoverable.map((profile) => (
                  <button className="insta-person-row" key={profile.id} onClick={() => openProfile(profile.id)}>
                    <Avatar profile={profile} />
                    <span className="insta-person-copy"><strong>{profile.fullName}</strong><small>@{profile.username}</small></span>
                    <span className="insta-person-arrow">↗</span>
                  </button>
                ))}
                {!filteredDiscoverable.length && <div className="insta-empty">Нікого не знайдено. Приватні акаунти не відображаються в пошуку.</div>}
              </div>
            </section>
          ) : (
            <section className="insta-feed">
              <div className="insta-stories">
                {discoverableProfiles.map((profile) => (
                  <button className="insta-story" key={profile.id} onClick={() => openProfile(profile.id)}>
                    <span className="insta-story-ring"><Avatar profile={profile} /></span>
                    <small>{profile.username}</small>
                  </button>
                ))}
              </div>
              <div className="insta-feed-heading"><span className="insta-eyebrow">YOUR DAILY SCROLL</span><h1>Стрічка</h1><p>Публікації відкритих профілів Instagrem</p></div>
              <div className="insta-post-list">
                {discoverableProfiles.flatMap((profile) => profile.posts.map((post) => ({ profile, post }))).map(({ profile, post }) => (
                  <article className="insta-post" key={post.id}>
                    <header className="insta-post-header">
                      <button className="insta-post-author" onClick={() => openProfile(profile.id)}><Avatar profile={profile} /><span><strong>{profile.username}</strong><small>{profile.fullName}</small></span></button>
                      <button className="insta-more" aria-label="Інші дії">•••</button>
                    </header>
                    <button className="insta-post-image" onClick={() => openProfile(profile.id)} aria-label={`Відкрити профіль ${profile.username}`}><img src={post.image} alt={post.caption} /></button>
                    <div className="insta-post-actions"><span>♡</span><span>◯</span><span>⌑</span><span className="insta-bookmark">▱</span></div>
                    <div className="insta-post-caption"><strong>{profile.username}</strong> {post.caption}</div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>

      {relationshipTab && relationshipOwner && (
        <div className="insta-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setRelationshipTab(null) }}>
          <section className="insta-relationship-modal" role="dialog" aria-modal="true" aria-label="Соціальні зв'язки">
            <header><strong>{relationshipTab === "followers" ? "Підписники" : "Підписки"}</strong><button onClick={() => setRelationshipTab(null)} aria-label="Закрити">×</button></header>
            <div className="insta-relationship-tabs">
              <button className={relationshipTab === "followers" ? "is-active" : ""} onClick={() => setRelationshipTab("followers")}>Підписники</button>
              <button className={relationshipTab === "following" ? "is-active" : ""} onClick={() => setRelationshipTab("following")}>Підписки</button>
            </div>
            <div className="insta-relationship-list">
              {relationshipProfiles.map((profile) => (
                <button key={profile.id} className="insta-person-row" onClick={() => { setRelationshipTab(null); openProfile(profile.id) }}>
                  <Avatar profile={profile} /><span className="insta-person-copy"><strong>{profile.fullName}</strong><small>@{profile.username}</small></span><span className="insta-person-arrow">↗</span>
                </button>
              ))}
              {!relationshipProfiles.length && <p className="insta-empty">Список поки порожній. Додай ID користувачів у relationships.ts.</p>}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

function ProfileView({ profile, onOpenProfile, onOpenRelationships }: {
  profile: InstagremProfile
  onOpenProfile: (id: string) => void
  onOpenRelationships: (tab: RelationshipTab) => void
}) {
  const relations = relationshipDatabase[profile.id] ?? { followers: [], following: [] }
  const isPrivate = !profile.isPublic
  return (
    <section className="insta-profile">
      <header className="insta-profile-header">
        <Avatar profile={profile} size="large" />
        <div className="insta-profile-details">
          <div className="insta-profile-title"><h1>{profile.username}</h1><span className={isPrivate ? "insta-private-label" : "insta-public-label"}>{isPrivate ? "Приватний акаунт" : "Відкритий акаунт"}</span></div>
          <div className="insta-profile-stats">
            <span><strong>{profile.posts.length}</strong> дописів</span>
            <button onClick={() => onOpenRelationships("followers")}><strong>{relations.followers.length}</strong> підписників</button>
            <button onClick={() => onOpenRelationships("following")}><strong>{relations.following.length}</strong> підписок</button>
          </div>
          <div className="insta-profile-bio"><strong>{profile.fullName}</strong><p>{profile.bio}</p></div>
        </div>
      </header>
      <div className="insta-profile-mobile-stats">
        <button onClick={() => onOpenRelationships("followers")}><strong>{relations.followers.length}</strong><span>підписників</span></button>
        <button onClick={() => onOpenRelationships("following")}><strong>{relations.following.length}</strong><span>підписок</span></button>
        <span><strong>{profile.posts.length}</strong><span>дописів</span></span>
      </div>
      {isPrivate ? (
        <div className="insta-private-notice"><span>♙</span><strong>Цей акаунт приватний</strong><p>Публікації приховані. Профіль можна відкрити через підписки або підписників, якщо ти додаси цей зв’язок у базу.</p></div>
      ) : (
        <>
          <div className="insta-profile-tabs"><span>▦</span> ПУБЛІКАЦІЇ</div>
          <div className="insta-post-grid">
            {profile.posts.map((post) => <button key={post.id} onClick={() => onOpenProfile(profile.id)}><img src={post.image} alt={post.caption} /><span>♡</span></button>)}
          </div>
        </>
      )}
    </section>
  )
}
