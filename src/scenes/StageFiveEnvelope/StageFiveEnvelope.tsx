import { useEffect, useRef, useState } from "react"
import { useInvestigatorNotebook } from "../../components/InvestigatorNotebook/InvestigatorNotebookContext"
import { WITNESS_CROSS_CHECK_CONFIG } from "../../config/witnessCrossCheck"
import "./StageFiveEnvelope.css"

const SCROLL_STORAGE_KEY = "detective-stage-five-scroll-v1"

const SUSPECT_NAMES = ["Вадим Світличний", ...WITNESS_CROSS_CHECK_CONFIG.witnesses]

const GROUND_LABELS: Record<string, string> = {
  shoe: "збіг розміру взуття зі слідом",
  motive: "мотив особистого конфлікту",
  alibi: "відсутність підтвердженого алібі",
  park: "непідтверджена прогулянка в парку",
  phone: "телефон залишався вдома",
  absence: "тривала відсутність",
  behavior: "зміна поведінки після події",
}

const RECEIVED_MATERIAL_TITLES = [
  "Аналіз радіоелектронної обстановки (Cell ID 4598)",
  "Вилучення документів КП «Міськводоканал»",
  "Допит Вадима Світличного",
  "Витребування відео з банкомату «ДністроБанк»",
  "Повторний допит Олени Ковальчук",
]

export default function StageFiveEnvelope() {
  const scrollRef = useRef<HTMLElement>(null)
  const { notes, updateNote, addNote } = useInvestigatorNotebook()
  const [selectedSuspect, setSelectedSuspect] = useState<"svitlychnyi" | "other" | null>(null)
  const [selectedGrounds, setSelectedGrounds] = useState<string[]>([])
  const [selectedPerson, setSelectedPerson] = useState<string | null>(null)
  const [isSuspectWindowOpen, setIsSuspectWindowOpen] = useState(false)
  const [requestStep, setRequestStep] = useState<"analysis" | "request" | "submitted">("analysis")
  const searchRequestTitle = "Клопотання про обшук квартири Вадима Світличного"
  const existingSearchRequest = notes.some((note) => note.title === searchRequestTitle)

  useEffect(() => {
    notes.forEach((note) => {
      if (note.status === "pending" && RECEIVED_MATERIAL_TITLES.includes(note.title)) {
        updateNote(note.id, { status: "received" })
        return
      }

      const ownerAndTitle = `${note.ownerName ?? ""} ${note.title}`.toLocaleLowerCase("uk-UA")
      const isTargetVehicleInterrogation = note.action === "interrogate" &&
        ["макаренко", "малишев", "бурий"].some((surname) => ownerAndTitle.includes(surname))

      if (isTargetVehicleInterrogation && note.status === "approved") {
        updateNote(note.id, { status: "pending" })
      }
    })
  }, [notes, updateNote])

  useEffect(() => {
    const container = scrollRef.current
    if (!container) return

    const restoreTimer = window.setTimeout(() => {
      try {
        const savedScrollTop = Number(localStorage.getItem(SCROLL_STORAGE_KEY) ?? "0")
        if (Number.isFinite(savedScrollTop)) {
          container.scrollTop = savedScrollTop
        }
      } catch {
        /* Скрол не критичний для роботи гри. */
      }
    }, 0)

    const saveScroll = () => {
      try {
        localStorage.setItem(SCROLL_STORAGE_KEY, String(container.scrollTop))
      } catch {
        /* Збереження може бути недоступним у приватному режимі. */
      }
    }

    container.addEventListener("scroll", saveScroll, { passive: true })

    return () => {
      window.clearTimeout(restoreTimer)
      container.removeEventListener("scroll", saveScroll)
    }
  }, [])

  return (
    <main ref={scrollRef} className="stage-five-envelope" aria-label="П'ятий конверт справи">
      <header className="stage-five-envelope__topline">
        <span><i /> НОВИЙ ФРАГМЕНТ СПРАВИ</span>
        <span>ЕТАП 05 · КОНВЕРТ № 5</span>
      </header>

      <div className="stage-five-envelope__wrap">
        <div className="stage-five-envelope__case-number">
          СПРАВА № 12026170010000456
        </div>

        <section className="stage-five-envelope__hero">
          <div className="stage-five-envelope__stamp" aria-hidden="true">05</div>
          <div className="stage-five-envelope__hero-content">
            <div className="stage-five-envelope__identity">
              <span>НОВІ РЕЗУЛЬТАТИ</span>
              <small>НАДІЙШЛИ РЕЗУЛЬТАТИ СЛІДЧИХ ДІЙ</small>
              <strong className="stage-five-envelope__open-envelope">Відкрийте конверт № 5</strong>
            </div>

            <div className="stage-five-envelope__assistant">
              <span className="stage-five-envelope__assistant-label">ПОМІЧНИК</span>
              <p>
                Капітане, ми розібрали матеріали п’ятого конверта. Там і результати
                обшуків, і свіжі білінги, і нові протоколи допитів. Деякі речі
                починають складатися в цікаву картину. Але тепер нам треба
                визначитися з пріоритетом. За ким, на вашу думку, варто копати
                в першу чергу?
              </p>
            </div>
          </div>
        </section>

        <button
          type="button"
          className="stage-five-envelope__open-decision"
          onClick={() => setIsSuspectWindowOpen(true)}
        >
          <span>
            <small>НАСТУПНЕ СЛІДЧЕ РІШЕННЯ</small>
            <strong>Визначити підозрюваного</strong>
            <em>Перейти до аналізу матеріалів і вибору пріоритетного фігуранта</em>
          </span>
          <b aria-hidden="true">→</b>
        </button>

        {isSuspectWindowOpen && (
          <div className="stage-five-decision" role="presentation" onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsSuspectWindowOpen(false)
          }}>
            <div className="stage-five-decision__backdrop" aria-hidden="true" />
            <section className="stage-five-decision__window" role="dialog" aria-modal="true" aria-labelledby="stage-five-decision-title">
              <header className="stage-five-decision__topline">
                <span><i /> ОКРЕМЕ СЛІДЧЕ РІШЕННЯ</span>
                <span>ЕТАП 05 · ВИБІР ПІДОЗРЮВАНОГО</span>
              </header>
              <div className="stage-five-decision__content">
                <div className="stage-five-decision__heading">
                  <div>
                    <span>СПРАВА № 12026170010000456</span>
                    <h1 id="stage-five-decision-title">Хто підозрюваний № 1?</h1>
                  </div>
                  <button type="button" aria-label="Закрити вікно" onClick={() => setIsSuspectWindowOpen(false)}>×</button>
                </div>
                <section className="stage-five-envelope__workflow" aria-labelledby="stage-five-next-title">
                  <div className="stage-five-envelope__workflow-heading">
                    <span className="stage-five-envelope__next-label">СЛІДЧЕ РІШЕННЯ · КРОК 01</span>
                    <h2 id="stage-five-next-title">Визначте підозрюваного № 1</h2>
                    <p>Оберіть фігуранта, чия причетність наразі має найбільше фактичних підстав.</p>
                  </div>

                  {requestStep === "analysis" && (
                    <>
                      {!selectedPerson && (
                        <div className="stage-five-envelope__person-picker">
                          <div className="witness-cross-check__options stage-five-envelope__suspect-options" role="group" aria-label="Список усіх фігурантів">
                            {SUSPECT_NAMES.map((name) => (
                              <button key={name} type="button" onClick={() => {
                                setSelectedPerson(name)
                                setSelectedSuspect(name === "Вадим Світличний" ? "svitlychnyi" : "other")
                                setSelectedGrounds([])
                              }}>
                                <span>{name}</span><b aria-hidden="true">→</b>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {selectedPerson && selectedSuspect === "other" && (
                        <section className="stage-five-envelope__person-detail" aria-live="polite">
                          <div className="stage-five-envelope__person-detail-kicker">ПОПЕРЕДНЯ ОЦІНКА МАТЕРІАЛІВ</div>
                          <h3>{selectedPerson}</h3>
                          <div className="stage-five-envelope__assessment-mark">НЕДОСТАТНЬО ПІДСТАВ</div>
                          <p><strong>На цьому етапі немає достатньої сукупності відомостей,</strong> які б дозволяли визначити цю особу пріоритетним підозрюваним у справі.</p>
                          <p>Наявні матеріали поки що не встановлюють переконливого зв’язку цієї особи зі злочином. Це не означає, що її причетність остаточно виключена. Версію можна повернути до розгляду, якщо з’являться нові докази або будуть виявлені суттєві суперечності в показаннях.</p>
                          <p className="stage-five-envelope__person-detail-note">Слідчий висновок має спиратися на конкретні факти, а не на припущення чи сам факт перебування особи серед фігурантів.</p>
                          <button type="button" className="stage-five-envelope__back-action" onClick={() => setSelectedPerson(null)}>← Повернутися до списку фігурантів</button>
                        </section>
                      )}

                      {selectedPerson === "Вадим Світличний" && selectedSuspect === "svitlychnyi" && (
                        <section className="stage-five-envelope__person-detail" aria-live="polite">
                          <div className="stage-five-envelope__person-detail-kicker">ПРІОРИТЕТНИЙ НАПРЯМОК ПЕРЕВІРКИ</div>
                          <h3>Вадим Світличний</h3>
                          <p>У матеріалах справи є кілька обставин, які дають підстави перевірити версію щодо Світличного першочергово. Його показання підтверджують особистий конфлікт із Ковальчуком через спілкування того з його дружиною. Також є збіг розміру взуття зі слідом на місці події.</p>
                          <p>Окремої уваги потребують його пояснення щодо вечора 6 липня: незалежного підтвердження перебування в парку наразі немає. Це не доводить причетності до злочину, але залишає важливі питання для перевірки.</p>
                          <div className="stage-five-envelope__grounds">
                            <div className="stage-five-envelope__grounds-heading">
                              <span>ОБСТАВИНИ НА ПІДТВЕРДЖЕННЯ РОБОЧОЇ ВЕРСІЇ</span>
                              <p>Оберіть усі обставини, які, на вашу думку, обґрунтовують подальші слідчі дії.</p>
                            </div>
                            {[
                              { id: "shoe", title: "Збіг розміру взуття", description: "Розмір взуття Світличного — 44, іноді 45; це відповідає розміру сліду, зафіксованого на місці події." },
                              { id: "motive", title: "Мотив особистого конфлікту", description: "Світличний визнав ревнощі та конфлікти з дружиною через її спілкування з Ковальчуком." },
                              { id: "alibi", title: "Відсутність підтвердженого алібі", description: "Його перебування вдома або в іншому місці у важливий для слідства період незалежно не підтверджене." },
                              { id: "park", title: "Непідтверджена прогулянка в парку", description: "Світличний повідомив, що вийшов гуляти близько 22:30, однак свідків, які підтвердили б це, немає." },
                              { id: "phone", title: "Телефон залишився вдома", description: "За його словами, телефон був на зарядці вдома, тому телефонні дані не підтверджують його місцеперебування під час прогулянки." },
                              { id: "absence", title: "Тривала відсутність", description: "Дружина зазначила, що Світличний був відсутній тривалий час після виходу з дому." },
                              { id: "behavior", title: "Зміна поведінки після події", description: "Після 7 липня він став замкнутим і майже не спілкувався з дружиною. Сам по собі цей факт неоднозначний, але може враховуватися в загальному контексті." },
                            ].map((ground) => (
                              <label className="stage-five-envelope__ground" key={ground.id}>
                                <input type="checkbox" checked={selectedGrounds.includes(ground.id)}
                                  onChange={(event) => setSelectedGrounds((current) => event.target.checked ? [...current, ground.id] : current.filter((item) => item !== ground.id))} />
                                <span><strong>{ground.title}</strong><small>{ground.description}</small></span>
                              </label>
                            ))}
                            <p className="stage-five-envelope__caution">Важливо: жодна з цих обставин окремо не доводить вини. Це підстави для перевірки робочої версії; їхню вагу потрібно оцінювати в сукупності.</p>
                            <div className="stage-five-envelope__selection-count">Обрано обставин: <strong>{selectedGrounds.length} із 7</strong></div>
                            <button type="button" className="stage-five-envelope__action"
                              disabled={selectedGrounds.length < 2 || (!selectedGrounds.includes("shoe") && !selectedGrounds.includes("alibi"))}
                              onClick={() => setRequestStep("request")}>
                              Сформувати клопотання про обшук <span>→</span>
                            </button>
                            <p className="stage-five-envelope__validation-hint">Для переходу оберіть щонайменше дві обставини, серед яких має бути збіг розміру взуття або відсутність підтвердженого алібі.</p>
                          </div>
                          <button type="button" className="stage-five-envelope__back-action" onClick={() => { setSelectedPerson(null); setSelectedGrounds([]) }}>← Повернутися до списку фігурантів</button>
                        </section>
                      )}
                    </>
                  )}

                  {requestStep === "request" && (
                    <div className="stage-five-envelope__request">
                      <div className="stage-five-envelope__request-topline"><span>ПРОЄКТ ПРОЦЕСУАЛЬНОГО ДОКУМЕНТА</span><span>СПРАВА № 12026170010000456</span></div>
                      <h3>Клопотання про дозвіл на обшук житла</h3>
                      <p><strong>Об’єкт:</strong> квартира Вадима Світличного.</p>
                      <p><strong>Обґрунтування:</strong> {selectedGrounds.map((id) => GROUND_LABELS[id]).join("; ")}.</p>
                      <p><strong>Мета обшуку:</strong> відшукати та вилучити предмети одягу і взуття, які можуть бути зіставлені зі слідами з місця події, а також інші речі чи предмети, що можуть мати значення для перевірки причетності Світличного.</p>
                      <p className="stage-five-envelope__request-note">Клопотання передбачає перевірку робочої версії. Воно не означає, що причетність особи вже встановлена.</p>
                      <div className="stage-five-envelope__request-actions">
                        <button type="button" className="stage-five-envelope__back-action" onClick={() => setRequestStep("analysis")}>← Повернутися</button>
                        <button type="button" className="stage-five-envelope__action"
                          onClick={() => {
                            if (!existingSearchRequest) {
                              addNote({
                                title: searchRequestTitle,
                                details: `Об’єкт: квартира Вадима Світличного. Обрані підстави: ${selectedGrounds.map((id) => GROUND_LABELS[id]).join("; ")}. Мета: відшукати одяг і взуття для порівняння зі слідами, а також інші предмети, що можуть мати доказове значення.`,
                                status: "pending",
                                source: "Етап 05 · робоча версія щодо Вадима Світличного",
                              })
                            }
                            setRequestStep("submitted")
                          }}>
                          Подати клопотання <span>→</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {requestStep === "submitted" && (
                    <div className="stage-five-envelope__submitted" role="status">
                      <span className="stage-five-envelope__submitted-mark">✓</span>
                      <div>
                        <span>КЛОПОТАННЯ ПОДАНО</span>
                        <h3>Запит на обшук квартири Світличного зафіксовано</h3>
                        <p>У плані слідства з’явився запис зі статусом «Очікує». Дозвіл на обшук ще не отримано — очікуємо на розгляд клопотання.</p>
                      </div>
                    </div>
                  )}
                </section>
              </div>
            </section>
          </div>
        )}

        <div className="stage-five-envelope__footer">
          <span><i /> МАТЕРІАЛИ СПРАВИ · ЕТАП 05</span>
          <span>ПРАЦЮЙТЕ З ФАКТАМИ, А НЕ ПРИПУЩЕННЯМИ</span>
        </div>
      </div>
    </main>
  )
}
