import { useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import phoneRecords from "../../baza_danych_telefoniv.json"
import { useInvestigatorNotebook, type PhoneContactStatus } from "../InvestigatorNotebook/InvestigatorNotebookContext"
import "./PhoneSearchPage.css"

type PhoneRecord = {
  id: string
  phone: { number: string; normalized: string; country: string; operator: string }
  identity: { fullName: string | null; aliases: string[]; category: string }
  callerId: (string | { service: string; name: string; source: string; dateAdded?: string })[]
  socialProfiles: { platform: string; icon: string; username: string; url: string; verification: string; status?: string; dateFound?: string }[]
  marketplace: { platform: string; title: string; url: string; dateFound: string; verification: string }[]
  business: { isBusiness: boolean; companyName: string | null; website: string | null; publicAddress: string | null }
  notes: (string | { id: string; type: string; text: string })[]
  sources: { type: string; name: string; description: string; url: string | null; dateAdded?: string }[]
}

const records = phoneRecords.records as PhoneRecord[]

function normalizePhone(value: string) {
  return value.replace(/\D/g, "")
}

function SocialIcon({ platform, icon }: { platform: string; icon: string }) {
  const glyph = icon === "instagram" ? "◎"
    : icon === "facebook" ? "f"
    : icon === "telegram" ? "➤"
    : icon === "youtube" ? "▶"
    : icon === "linkedin" ? "in"
    : icon === "tiktok" ? "♪"
    : "𝕏"
  return <span className={`phone-social__icon phone-social__icon--${icon}`} aria-label={platform}>{glyph}</span>
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-")
  return year && month && day ? `${day}.${month}.${year}` : value
}

export default function PhoneSearchPage({ onClose }: { onClose: () => void }) {
  const { phoneContacts, addPhoneContact, updatePhoneContact, openNotebook } = useInvestigatorNotebook()
  const [query, setQuery] = useState("")
  const [submittedQuery, setSubmittedQuery] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState("")
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    document.title = "Пошук за номером телефону · Справа № 001"
    const previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKeyDown)

    return () => {
      document.body.style.overflow = previousBodyOverflow
      window.removeEventListener("keydown", handleKeyDown)
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [onClose])

  const matches = useMemo(() => {
    const needle = normalizePhone(submittedQuery)
    if (!needle) return []
    return records.filter((record) => record.phone.normalized.includes(needle))
  }, [submittedQuery])

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = query.trim()
    if (normalizePhone(value).length < 4) {
      setError("Введіть щонайменше чотири цифри номера телефону.")
      setSubmittedQuery("")
      return
    }
    setError("")
    setIsSearching(true)
    setSubmittedQuery("")
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      setSubmittedQuery(value)
      setIsSearching(false)
      timerRef.current = null
    }, 1100)
  }

  return (
    <main className="phone-search-page" role="dialog" aria-modal="true" aria-label="Пошук за номером телефону">
      <div className="phone-search-page__scanline" aria-hidden="true" />
      <header className="phone-search-page__topline">
        <span><i /> ЗАХИЩЕНИЙ ВНУТРІШНІЙ РЕЄСТР</span>
        <span>СПРАВА № 001 · ЕТАП 05</span>
        <button type="button" className="phone-search-page__close" onClick={onClose}>
          Закрити <span aria-hidden="true">×</span>
        </button>
      </header>

      <div className="phone-search-page__wrap">
        <div className="phone-search-page__heading">
          <span className="phone-search-page__eyebrow">АНАЛІТИЧНИЙ МОДУЛЬ / PHONE TRACE</span>
          <h1>Пошук за номером телефону</h1>
          <p>Перевірка абонентських записів, контактних позначок та відкритих цифрових слідів.</p>
        </div>

        <section className="phone-search-panel" aria-label="Пошук абонента">
          <form className="phone-search-form" onSubmit={submitSearch}>
            <label htmlFor="phone-search-query">НОМЕР ТЕЛЕФОНУ</label>
            <div className="phone-search-form__controls">
              <span aria-hidden="true">⌕</span>
              <input
                id="phone-search-query"
                type="tel"
                inputMode="tel"
                autoComplete="off"
                placeholder="+380 XX XXX XX XX"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <button type="submit" disabled={isSearching}>{isSearching ? "Пошук…" : "Перевірити"}</button>
            </div>
            {error && <p className="phone-search-form__error" role="alert">{error}</p>}
            <p className="phone-search-form__hint">Можна вводити номер із кодом країни, пробілами або без них.</p>
          </form>
        </section>

        <section className="phone-search-results" aria-live="polite">
          {isSearching ? (
            <div className="phone-search-state">
              <div className="phone-search-state__scanner"><i /></div>
              <strong>ВИКОНУЄТЬСЯ ЗАПИТ ДО РЕЄСТРУ</strong>
              <p>Зіставляємо номер із локальною базою абонентських записів…</p>
              <div className="phone-search-state__track"><i /></div>
            </div>
          ) : !submittedQuery ? (
            <div className="phone-search-state phone-search-state--empty">
              <span>⌕</span>
              <strong>ОЧІКУЄТЬСЯ ЗАПИТ</strong>
              <p>Введіть номер телефону, щоб переглянути знайдені записи.</p>
            </div>
          ) : matches.length === 0 ? (
            <div className="phone-search-state phone-search-state--empty">
              <span>!</span>
              <strong>ЗАПИСІВ НЕ ЗНАЙДЕНО</strong>
              <p>Перевірте номер і повторіть пошук.</p>
            </div>
          ) : (
            <>
              <div className="phone-search-results__summary">
                <span>ЗНАЙДЕНО ЗАПИСІВ: {matches.length}</span>
                <span>ДЖЕРЕЛО: ЛОКАЛЬНА НАВЧАЛЬНА БАЗА</span>
              </div>
              {matches.map((record) => (
                <article className="phone-record" key={record.id}>
                  <div className="phone-record__header">
                    <div>
                      <span className="phone-record__eyebrow">АБОНЕНТСЬКИЙ НОМЕР · {record.id}</span>
                      <h2>{record.phone.number}</h2>
                    </div>
                    <span className={`phone-record__status ${record.identity.fullName ? "" : "phone-record__status--unknown"}`}>
                      <i /> {record.identity.fullName ? "ЗАПИС ЗНАЙДЕНО" : "ВЛАСНИК НЕ ВСТАНОВЛЕНИЙ"}
                    </span>
                  </div>

                  <div className="phone-record__primary">
                    <div><span>АБОНЕНТ</span><strong>{record.identity.fullName ?? "Невідомий абонент"}</strong></div>
                    <div><span>ОПЕРАТОР</span><strong>{record.phone.operator}</strong></div>
                    <div><span>КРАЇНА</span><strong>{record.phone.country}</strong></div>
                  </div>

                  {(() => {
                    const savedContact = phoneContacts.find((contact) => contact.phoneRecordId === record.id)
                    const gramnetProfile = record.socialProfiles.find((profile) => profile.platform === "GramNet")
                    const contactInput = {
                      phoneRecordId: record.id,
                      phoneNumber: record.phone.number,
                      fullName: record.identity.fullName ?? "Невідомий абонент",
                      operator: record.phone.operator,
                      country: record.phone.country,
                      gramnetUrl: gramnetProfile?.url,
                      status: savedContact?.status ?? "important" as PhoneContactStatus,
                      note: savedContact?.note ?? "",
                    }
                    return (
                      <section className="phone-record__actions" aria-label="Дії детектива">
                        <div className="phone-record__actions-heading">
                          <span>РОБОЧІ ДІЇ</span>
                          {savedContact && <em>АБОНЕНТ У БЛОКНОТІ</em>}
                        </div>
                        <div className="phone-record__actions-controls">
                          {savedContact ? (
                            <button type="button" className="phone-record__action-button phone-record__action-button--saved"
                              onClick={() => { onClose(); openNotebook() }}>У блокноті · Переглянути</button>
                          ) : (
                            <button type="button" className="phone-record__action-button"
                              onClick={() => addPhoneContact(contactInput)}>＋ До блокнота</button>
                          )}
                          <label>
                            <span>ПОЗНАЧИТИ АБОНЕНТА</span>
                            <select value={savedContact?.status ?? "unmarked"}
                              onChange={(event) => {
                                const status = event.target.value as PhoneContactStatus
                                if (savedContact) updatePhoneContact(savedContact.id, { status })
                                else addPhoneContact({ ...contactInput, status })
                              }}>
                              <option value="unmarked" disabled>Без позначки</option>
                              <option value="important">Важливий контакт</option>
                              <option value="suspicious">Підозрілий</option>
                              <option value="related">Пов'язаний зі справою</option>
                              <option value="cleared">Виключений із підозри</option>
                            </select>
                          </label>
                        </div>
                        <p>Позначки та нотатки є особистими записами детектива й не змінюють хід справи автоматично.</p>
                      </section>
                    )
                  })()}

                  {record.identity.aliases.length > 0 && (
                    <section className="phone-record__section">
                      <h3>ІНШІ ІМЕНА ТА ПОЗНАЧКИ</h3>
                      <div className="phone-record__chips">
                        {record.identity.aliases.map((alias) => <span key={alias}>{alias}</span>)}
                      </div>
                    </section>
                  )}

                  {record.callerId.length > 0 && (
                    <section className="phone-record__section">
                      <h3>КОНТАКТНІ ПОЗНАЧКИ</h3>
                      <div className="phone-record__caller-list">
                        {record.callerId.map((item, index) => (
                          <div key={typeof item === "string" ? `${item}-${index}` : `${item.service}-${item.name}-${index}`}>
                            {typeof item === "string" ? (
                              <strong>{item}</strong>
                            ) : (
                              <><span>{item.service}</span><strong>{item.name}</strong></>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {record.socialProfiles.length > 0 && (
                    <section className="phone-record__section">
                      <h3>СОЦІАЛЬНІ МЕРЕЖІ ТА ПРОФІЛІ</h3>
                      <div className="phone-record__socials">
                        {record.socialProfiles.map((profile) => (
                          <a
                            className="phone-social"
                            href={profile.url}
                            target={profile.platform === "GramNet" ? undefined : "_blank"}
                            rel={profile.platform === "GramNet" ? undefined : "noreferrer"}
                            onClick={profile.platform === "GramNet" ? (event) => {
                              event.preventDefault()
                              window.dispatchEvent(new CustomEvent("instagrem:open", { detail: { profileId: record.id } }))
                            } : undefined}
                            key={profile.platform}
                          >
                            <SocialIcon platform={profile.platform} icon={profile.icon} />
                            <span><strong>{profile.platform}</strong><small>@{profile.username}</small></span>
                            <em>{profile.status === "inactive" ? "Неактивний" : profile.status === "active" ? "Профіль знайдено" : "Не перевірено"}</em>
                          </a>
                        ))}
                      </div>
                    </section>
                  )}

                  {record.marketplace.length > 0 && (
                    <section className="phone-record__section">
                      <h3>ОГОЛОШЕННЯ НА МАРКЕТПЛЕЙСАХ</h3>
                      <div className="phone-record__marketplace">
                        {record.marketplace.map((ad) => (
                          <a href={ad.url} target="_blank" rel="noreferrer" className="phone-ad" key={ad.url}>
                            <span>{ad.platform} · {formatDate(ad.dateFound)}</span>
                            <strong>{ad.title}</strong>
                            <small>Відкрити запис →</small>
                          </a>
                        ))}
                      </div>
                    </section>
                  )}

                  {record.business.isBusiness && (
                    <section className="phone-record__section">
                      <h3>ПІДПРИЄМНИЦЬКА ДІЯЛЬНІСТЬ</h3>
                      <p>{record.business.companyName}</p>
                    </section>
                  )}

                  {record.notes.length > 0 && (
                    <section className="phone-record__section">
                      <h3>ДОДАТКОВІ ВІДОМОСТІ</h3>
                      <ul className="phone-record__notes">
                        {record.notes.map((note, index) => (
                          <li key={typeof note === "string" ? `${note}-${index}` : note.id}>
                            {typeof note === "string" ? note : note.text}
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  <details className="phone-record__sources">
                    <summary>ДЖЕРЕЛА ТА ПОХОДЖЕННЯ ЗАПИСІВ</summary>
                    <div>
                      {record.sources.map((source, index) => (
                        <p key={`${source.type}-${index}`}><strong>{source.name}</strong> — {source.description}</p>
                      ))}
                    </div>
                  </details>
                </article>
              ))}
            </>
          )}
        </section>

        <footer className="phone-search-page__footer">
          НАВЧАЛЬНА БАЗА ДАНИХ · УСІ ЗАПИСИ ВИГАДАНІ · СПРАВА № 001
        </footer>
      </div>
    </main>
  )
}
