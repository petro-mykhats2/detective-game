import { useEffect, useMemo, useState } from "react"
import {
  discoverableProfiles,
  profiles,
  relationshipDatabase,
  type InstagremComment,
  type InstagremPost,
  type InstagremProfile,
} from "./data/instagremData"
import "./instagrem.css"

type Props = { onClose: () => void; initialProfileId?: string | null }
type RelationshipTab = "followers" | "following"
type SelectedPost = { profileId: string; postId: string }

type UiIconName = "heart" | "message" | "send" | "bookmark" | "pin" | "home" | "search" | "sun" | "moon"

function UiIcon({ name, filled = false, size = 22 }: { name: UiIconName; filled?: boolean; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const }
  switch (name) {
    case "heart": return <svg {...common} fill={filled ? "currentColor" : "none"}><path d="M20.8 8.7c0 4.1-7.1 9.2-8.4 10.1a.7.7 0 0 1-.8 0C10.3 17.9 3.2 12.8 3.2 8.7A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.8 2.6Z" /></svg>
    case "message": return <svg {...common}><path d="M20 11.5a7.5 7.5 0 0 1-7.8 7.5 8.8 8.8 0 0 1-3.5-.7L4 20l1.2-3.6A7.2 7.2 0 0 1 4 12c0-4.1 3.6-7.5 8.2-7.5S20 7.4 20 11.5Z" /></svg>
    case "send": return <svg {...common}><path d="m21 3-7.2 18-3.6-7.2L3 10.2 21 3Z" /><path d="M10.2 13.8 15 9" /></svg>
    case "bookmark": return <svg {...common} fill={filled ? "currentColor" : "none"}><path d="M6.5 4.2h11a1 1 0 0 1 1 1v15l-6.5-4.3-6.5 4.3v-15a1 1 0 0 1 1-1Z" /></svg>
    case "pin": return <svg {...common}><path d="M19 10.1c0 5.1-7 11-7 11s-7-5.9-7-11a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2.3" /></svg>
    case "home": return <svg {...common}><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1V10Z" /></svg>
    case "search": return <svg {...common}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>
    case "sun": return <svg {...common}><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
    case "moon": return <svg {...common}><path d="M20.5 15.3A8.5 8.5 0 0 1 8.7 3.5 8.6 8.6 0 1 0 20.5 15.3Z" /></svg>
  }
}

function BrandMark() {
  return <svg className="insta-brand-mark" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="insta-brand-gradient" x1="4" y1="36" x2="36" y2="4" gradientUnits="userSpaceOnUse"><stop stopColor="#feda75"/><stop offset=".48" stopColor="#fa7e1e"/><stop offset=".76" stopColor="#d62976"/><stop offset="1" stopColor="#962fbf"/></linearGradient></defs><rect x="3" y="3" width="34" height="34" rx="10" stroke="url(#insta-brand-gradient)" strokeWidth="3" fill="none"/><circle cx="20" cy="20" r="7.5" stroke="url(#insta-brand-gradient)" strokeWidth="3" fill="none"/><circle cx="29.2" cy="10.8" r="2.1" fill="#d62976"/></svg>
}


function Avatar({ profile, size = "normal" }: { profile: InstagremProfile; size?: "normal" | "large" }) {
  return <img className={`insta-avatar insta-avatar--${size}`} src={profile.avatar} alt="" />
}

export default function InstagremApp({ onClose, initialProfileId = null }: Props) {
  const [activeProfileId, setActiveProfileId] = useState<string | null>(initialProfileId)
  const [search, setSearch] = useState("")
  const [relationshipTab, setRelationshipTab] = useState<RelationshipTab | null>(null)
  const [relationshipOwnerId, setRelationshipOwnerId] = useState<string | null>(null)
  const [activeView, setActiveView] = useState<"home" | "explore">("home")
  const [selectedPost, setSelectedPost] = useState<SelectedPost | null>(null)
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({})
  const [savedPosts, setSavedPosts] = useState<Record<string, boolean>>({})
  const [sessionComments, setSessionComments] = useState<Record<string, InstagremComment[]>>({})
  const [commentDraft, setCommentDraft] = useState("")
  const [darkMode, setDarkMode] = useState(true)

  const activeProfile = profiles.find((profile) => profile.id === activeProfileId) ?? null
  const filteredDiscoverable = useMemo(() => discoverableProfiles.filter((profile) =>
    `${profile.fullName} ${profile.username}`.toLowerCase().includes(search.toLowerCase().trim())
  ), [search])

  /**
   * Єдина точка навігації до профілю.
   * Передавай сюди profile.id з картки, stories, пошуку або коментаря.
   * activeProfileId визначає профіль у масиві profiles і показує компонент ProfileView.
   * Також повертає інтерфейс на головну вкладку та закриває відкритий допис.
   */
  const openProfile = (id: string) => {
    setActiveProfileId(id)
    setActiveView("home")
    setRelationshipTab(null)
    setSelectedPost(null)
  }
  const goHome = () => { setActiveProfileId(null); setActiveView("home"); setSearch(""); setSelectedPost(null) }
  const goExplore = () => { setActiveProfileId(null); setActiveView("explore"); setSelectedPost(null) }
  const openPost = (profileId: string, postId: string) => {
    setSelectedPost({ profileId, postId })
    setCommentDraft("")
  }
  const selectedProfile = selectedPost ? profiles.find((profile) => profile.id === selectedPost.profileId) ?? null : null
  const selectedPostData = selectedProfile?.posts.find((post) => post.id === selectedPost?.postId) ?? null
  const selectedKey = selectedPostData ? postKey(selectedPostData) : ""
  const postComments = selectedPostData ? [...selectedPostData.comments, ...(sessionComments[selectedKey] ?? [])] : []

  const toggleLike = (key: string) => setLikedPosts((current) => ({ ...current, [key]: !current[key] }))
  const toggleSave = (key: string) => setSavedPosts((current) => ({ ...current, [key]: !current[key] }))
  const addComment = () => {
    const text = commentDraft.trim()
    if (!text || !selectedPostData) return
    const comment: InstagremComment = {
      id: `player-${Date.now()}`,
      authorId: "PLAYER",
      text,
      date: "щойно",
    }
    setSessionComments((current) => ({ ...current, [selectedKey]: [...(current[selectedKey] ?? []), comment] }))
    setCommentDraft("")
  }

  const relationshipOwner = profiles.find((profile) => profile.id === relationshipOwnerId) ?? null
  const relationshipIds = relationshipOwnerId
    ? relationshipDatabase[relationshipOwnerId]?.[relationshipTab ?? "followers"] ?? []
    : []
  const relationshipProfiles = relationshipIds
    .map((id) => profiles.find((profile) => profile.id === id))
    .filter((profile): profile is InstagremProfile => Boolean(profile))

  return (
    <div className={`insta-shell${darkMode ? " theme-dark" : ""}`} role="dialog" aria-modal="true" aria-label="Instagrem — соціальна мережа">
      <header className="insta-topbar">
        <button className="insta-wordmark" onClick={goHome} aria-label="Instagrem — головна"><BrandMark /><span>instagrem</span></button>
        <label className="insta-search">
          <span aria-hidden="true">⌕</span>
          <input value={search} onChange={(event) => { setSearch(event.target.value); setActiveView("explore"); setActiveProfileId(null) }} placeholder="Пошук" />
          {search && <button onClick={() => setSearch("")} aria-label="Очистити пошук">×</button>}
        </label>
        <div className="insta-top-actions">
          <button className="insta-icon-button" onClick={goHome} aria-label="Головна"><UiIcon name="home" /></button>
          <button className="insta-icon-button" onClick={goExplore} aria-label="Пошук профілів"><UiIcon name="search" /></button>
          <button className="insta-theme-toggle" onClick={() => setDarkMode((value) => !value)} aria-label={darkMode ? "Увімкнути світлу тему" : "Увімкнути темну тему"} title={darkMode ? "Світла тема" : "Темна тема"}><UiIcon name={darkMode ? "sun" : "moon"} size={19} /></button>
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
              onOpenRelationships={(tab) => { setRelationshipOwnerId(activeProfile.id); setRelationshipTab(tab) }}
              onOpenPost={openPost}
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
                  <PostCard
                    key={post.id}
                    profile={profile}
                    post={post}
                    liked={Boolean(likedPosts[postKey(post)])}
                    saved={Boolean(savedPosts[postKey(post)])}
                    extraComments={sessionComments[postKey(post)] ?? []}
                    onOpenPost={() => openPost(profile.id, post.id)}
                    onToggleLike={() => toggleLike(postKey(post))}
                    onToggleSave={() => toggleSave(postKey(post))}
                    onOpenProfile={() => openProfile(profile.id)}
                  />
                ))}
                {!discoverableProfiles.some((profile) => profile.posts.length) && <div className="insta-empty">У стрічці поки немає публікацій.</div>}
              </div>
            </section>
          )}
        </main>
      </div>

      {relationshipTab && relationshipOwner && (
        <div className="insta-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setRelationshipTab(null) }}>
          <section className="insta-relationship-modal" role="dialog" aria-modal="true" aria-label="Соціальні зв'язки">
            <header><strong>{relationshipTab === "followers" ? "Читачі" : "Стежить за"}</strong><button onClick={() => setRelationshipTab(null)} aria-label="Закрити">×</button></header>
            <div className="insta-relationship-tabs">
              <button className={relationshipTab === "followers" ? "is-active" : ""} onClick={() => setRelationshipTab("followers")}>Читачі</button>
              <button className={relationshipTab === "following" ? "is-active" : ""} onClick={() => setRelationshipTab("following")}>Стежить за</button>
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

      {selectedProfile && selectedPostData && (
        <PostDetail
          profile={selectedProfile}
          post={selectedPostData}
          liked={Boolean(likedPosts[selectedKey])}
          saved={Boolean(savedPosts[selectedKey])}
          comments={postComments}
          commentDraft={commentDraft}
          onCommentDraft={setCommentDraft}
          onClose={() => setSelectedPost(null)}
          onToggleLike={() => toggleLike(selectedKey)}
          onToggleSave={() => toggleSave(selectedKey)}
          onAddComment={addComment}
          onOpenProfile={() => openProfile(selectedProfile.id)}
          onOpenCommenterProfile={openProfile}
        />
      )}
    </div>
  )
}

function postKey(post: InstagremPost) {
  return post.id
}

function PostCard({ profile, post, liked, saved, extraComments, onOpenPost, onToggleLike, onToggleSave, onOpenProfile }: {
  profile: InstagremProfile
  post: InstagremPost
  liked: boolean
  saved: boolean
  extraComments: InstagremComment[]
  onOpenPost: () => void
  onToggleLike: () => void
  onToggleSave: () => void
  onOpenProfile: () => void
}) {
  const likes = post.likesCount + (liked ? 1 : 0)
  const commentsCount = post.comments.length + extraComments.length
  return (
    <article className="insta-post">
      <header className="insta-post-header">
        <button className="insta-post-author" onClick={onOpenProfile}><Avatar profile={profile} /><span><strong>{profile.username}</strong><small>{profile.fullName}</small></span></button>
        {post.location && <span className="insta-post-location"><UiIcon name="pin" size={14} /><span>{post.location}</span></span>}
        <span className="insta-more" aria-hidden="true">•••</span>
      </header>
      <button className="insta-post-image" onClick={onOpenPost} aria-label={`Відкрити публікацію ${post.fileName}`}><img src={post.image} alt={post.caption || post.fileName} /></button>
      <div className="insta-post-actions">
        <button className={liked ? "is-liked" : ""} onClick={onToggleLike} aria-label={liked ? "Прибрати вподобайку" : "Вподобати"}><UiIcon name="heart" filled={liked} /></button>
        <button onClick={onOpenPost} aria-label="Коментарі"><UiIcon name="message" /></button>
        <button onClick={onOpenPost} aria-label="Поділитися"><UiIcon name="send" /></button>
        <button className={`insta-bookmark ${saved ? "is-saved" : ""}`} onClick={onToggleSave} aria-label={saved ? "Прибрати зі збереженого" : "Зберегти"}><UiIcon name="bookmark" filled={saved} /></button>
      </div>
      <div className="insta-post-meta">
        <strong>{likes.toLocaleString("uk-UA")} вподобань</strong>
        <p><strong>{profile.username}</strong>{post.caption ? ` ${post.caption}` : <span className="insta-no-caption"> Підпис ще не додано</span>}</p>
        {commentsCount > 0 && <button className="insta-view-comments" onClick={onOpenPost}>Переглянути всі коментарі ({commentsCount})</button>}
        {post.date && <time>{post.date}</time>}
      </div>
    </article>
  )
}

function PostDetail({ profile, post, liked, saved, comments, commentDraft, onCommentDraft, onClose, onToggleLike, onToggleSave, onAddComment, onOpenProfile, onOpenCommenterProfile }: {
  profile: InstagremProfile
  post: InstagremPost
  liked: boolean
  saved: boolean
  comments: InstagremComment[]
  commentDraft: string
  onCommentDraft: (value: string) => void
  onClose: () => void
  onToggleLike: () => void
  onToggleSave: () => void
  onAddComment: () => void
  onOpenProfile: () => void
  onOpenCommenterProfile: (profileId: string) => void
}) {
  const likes = post.likesCount + (liked ? 1 : 0)
  const likedProfiles = post.likedBy.map((id) => profiles.find((item) => item.id === id)).filter((item): item is InstagremProfile => Boolean(item))
  return (
    <div className="insta-post-detail-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="insta-post-detail" role="dialog" aria-modal="true" aria-label="Публікація">
        <button className="insta-detail-close" onClick={onClose} aria-label="Закрити">×</button>
        <div className="insta-detail-photo"><img src={post.image} alt={post.caption || post.fileName} /></div>
        <div className="insta-detail-content">
          <header className="insta-detail-author">
            <button onClick={onOpenProfile}><Avatar profile={profile} /><span><strong>{profile.username}</strong><small>{profile.fullName}</small></span></button>
            <span>•••</span>
          </header>
          <div className="insta-detail-scroll">
            <div className="insta-detail-caption"><Avatar profile={profile} /><div><strong>{profile.username}</strong> {post.caption || <span className="insta-no-caption">Підпис ще не додано</span>}{post.date && <time>{post.date}</time>}</div></div>
            {post.location && <div className="insta-detail-location"><UiIcon name="pin" size={15} /><span>{post.location}</span></div>}
            {comments.map((comment) => {
              const author = profiles.find((item) => item.id === comment.authorId)
              const authorUsername = author?.username ?? comment.authorUsername ?? "detective"
              const authorName = author?.fullName ?? comment.authorName
              const authorAvatar = author?.avatar ?? comment.authorAvatar
              return (
                <div className="insta-comment" key={comment.id}>
                  {authorAvatar
                    ? <button className="insta-comment-avatar-button" onClick={() => author && onOpenCommenterProfile(author.id)} aria-label={"Відкрити профіль " + authorUsername}><img className="insta-avatar" src={authorAvatar} alt={authorName ?? authorUsername} /></button>
                    : <span className="insta-player-avatar">Д</span>}
                  <div>
                    {author ? <button className="insta-comment-username" onClick={() => onOpenCommenterProfile(author.id)}>{authorUsername}</button> : <strong>{authorUsername}</strong>}
                    {authorName && <span className="insta-comment-author-name">{authorName} </span>}
                    {comment.text}
                    {comment.date && <time>{comment.date}</time>}
                  </div>
                </div>
              )
            })}
            {!comments.length && <p className="insta-no-comments">Коментарів поки немає.</p>}
          </div>
          <div className="insta-detail-footer">
            <div className="insta-post-actions">
              <button className={liked ? "is-liked" : ""} onClick={onToggleLike} aria-label={liked ? "Прибрати вподобайку" : "Вподобати"}><UiIcon name="heart" filled={liked} /></button>
              <button aria-label="Коментарі"><UiIcon name="message" /></button>
              <button aria-label="Поділитися"><UiIcon name="send" /></button>
              <button className={`insta-bookmark ${saved ? "is-saved" : ""}`} onClick={onToggleSave} aria-label={saved ? "Прибрати зі збереженого" : "Зберегти"}><UiIcon name="bookmark" filled={saved} /></button>
            </div>
            <strong className="insta-detail-likes">{likes.toLocaleString("uk-UA")} вподобань</strong>
            {likedProfiles.length > 0 && <p className="insta-liked-by">Вподобали: {likedProfiles.map((item) => item.username).join(", ")}</p>}
            {post.date && <time>{post.date}</time>}
            <form className="insta-comment-form" onSubmit={(event) => { event.preventDefault(); onAddComment() }}>
              <input value={commentDraft} onChange={(event) => onCommentDraft(event.target.value)} placeholder="Додати коментар..." aria-label="Додати коментар" />
              <button type="submit" disabled={!commentDraft.trim()}>Опублікувати</button>
            </form>
            <p className="insta-session-note">Коментар гравця зберігається лише до закриття цієї сесії.</p>
          </div>
        </div>
      </section>
    </div>
  )
}

function ProfileView({ profile, onOpenRelationships, onOpenPost }: {
  profile: InstagremProfile
  onOpenRelationships: (tab: RelationshipTab) => void
  onOpenPost: (profileId: string, postId: string) => void
}) {
  const relations = relationshipDatabase[profile.id] ?? { followers: [], following: [] }
  const isPrivate = !profile.isPublic
  return (
    <section className="insta-profile">
      <header className="insta-profile-header">
        <Avatar profile={profile} size="large" />
        <div className="insta-profile-details">
          <div className="insta-profile-title"><h1>{profile.username}</h1><span className={isPrivate ? "insta-private-label" : "insta-public-label"}>{isPrivate ? "Приватний акаунт" : "Відкритий акаунт"}</span><button className="insta-follow-button" type="button" aria-label="Підписатися (демо)">Підписатися</button></div>
          <div className="insta-profile-stats">
            <span><strong>{profile.posts.length}</strong> дописів</span>
            <button onClick={() => onOpenRelationships("followers")}><strong>{relations.followers.length}</strong> читачі</button>
            <button onClick={() => onOpenRelationships("following")}><strong>{relations.following.length}</strong> стежить</button>
          </div>
          <div className="insta-profile-bio"><strong>{profile.fullName}</strong><p>{profile.bio}</p></div>
        </div>
      </header>
      <div className="insta-profile-mobile-stats">
        <button onClick={() => onOpenRelationships("followers")}><strong>{relations.followers.length}</strong><span>читачі</span></button>
        <button onClick={() => onOpenRelationships("following")}><strong>{relations.following.length}</strong><span>стежить</span></button>
        <span><strong>{profile.posts.length}</strong><span>дописів</span></span>
      </div>
      {isPrivate ? (
        <div className="insta-private-notice"><span>♙</span><strong>Цей акаунт приватний</strong><p>Публікації приховані. Профіль можна відкрити через підписки або підписників, якщо ти додаси цей зв’язок у базу.</p></div>
      ) : (
        <>
          <div className="insta-profile-tabs"><span>▦</span> ПУБЛІКАЦІЇ</div>
          <div className="insta-post-grid">
            {profile.posts.map((post) => (
              <button key={post.id} onClick={() => onOpenPost(profile.id, post.id)}>
                <img src={post.image} alt={post.caption || post.fileName} />
                <span>♡ {post.likesCount}　◯ {post.comments.length}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
