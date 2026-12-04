import { useEffect, useRef, useState } from "react"
import { useInvestigatorNotebook } from "../../components/InvestigatorNotebook/InvestigatorNotebookContext"
import "./StageFiveEnvelope.css"

const SCROLL_STORAGE_KEY = "detective-stage-five-scroll-v1"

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
                      <div className="witness-cross-check__options stage-five-envelope__suspect-options" role="group" aria-label="Вибір пріоритетного підозрюваного">
                        <button type="button" className={selectedSuspect === "svitlychnyi" ? "is-selected" : ""}
                          onClick={() => setSelectedSuspect("svitlychnyi")} aria-pressed={selectedSuspect === "svitlychnyi"}>
                          <span className="stage-five-envelope__choice-mark">{selectedSuspect === "svitlychnyi" ? "✓" : "01"}</span>
                          <span><strong>Вадим Світличний</strong><small>Мотив ревнощів · збіг розміру взуття</small></span>
                        </button>
                        <button type="button" className={selectedSuspect === "other" ? "is-selected" : ""}
                          onClick={() => setSelectedSuspect("other")} aria-pressed={selectedSuspect === "other"}>
                          <span className="stage-five-envelope__choice-mark">{selectedSuspect === "other" ? "✓" : "02"}</span>
                          <span><strong>Інший фігурант</strong><small>Потрібно повернутися до матеріалів і уточнити версію</small></span>
                        </button>
                      </div>

                      {selectedSuspect === "other" && (
                        <div className="stage-five-envelope__feedback">
                          Цю версію можна залишити в роботі. Для переходу до наступного кроку зафіксуйте, кого саме з фігурантів і на підставі яких матеріалів ви визначаєте пріоритетним.
                        </div>
                      )}

                      {selectedSuspect === "svitlychnyi" && (
                        <div className="stage-five-envelope__grounds">
                          <div className="stage-five-envelope__grounds-heading">
                            <span>ПІДСТАВИ РОБОЧОЇ ВЕРСІЇ</span>
                            <p>Позначте обставини, на яких ґрунтується ваш вибір.</p>
                          </div>
                          <label className="stage-five-envelope__ground">
                            <input type="checkbox" checked={selectedGrounds.includes("motive")}
                              onChange={(event) => setSelectedGrounds((current) => event.target.checked ? [...current, "motive"] : current.filter((item) => item !== "motive"))} />
                            <span><strong>Мотив</strong><small>Світличний сам підтвердив ревнощі та конфлікти через стосунки дружини з Ковальчуком.</small></span>
                          </label>
                          <label className="stage-five-envelope__ground">
                            <input type="checkbox" checked={selectedGrounds.includes("shoe")}
                              onChange={(event) => setSelectedGrounds((current) => event.target.checked ? [...current, "shoe"] : current.filter((item) => item !== "shoe"))} />
                            <span><strong>Збіг розміру взуття</strong><small>Розмір взуття Світличного — 44, іноді 45; він збігається з розміром сліду, зафіксованого на місці події.</small></span>
                          </label>
                          <p className="stage-five-envelope__caution">Ці обставини обґрунтовують пріоритет перевірки версії, але самі по собі не доводять причетність Світличного до злочину.</p>
                          <button type="button" className="stage-five-envelope__action"
                            disabled={selectedGrounds.length !== 2}
                            onClick={() => setRequestStep("request")}>
                            Сформувати клопотання про обшук <span>→</span>
                          </button>
                        </div>
                      )}
                    </>
                  )}

                  {requestStep === "request" && (
                    <div className="stage-five-envelope__request">
                      <div className="stage-five-envelope__request-topline"><span>ПРОЄКТ ПРОЦЕСУАЛЬНОГО ДОКУМЕНТА</span><span>СПРАВА № 12026170010000456</span></div>
                      <h3>Клопотання про дозвіл на обшук житла</h3>
                      <p><strong>Об’єкт:</strong> квартира Вадима Світличного.</p>
                      <p><strong>Обґрунтування:</strong> наявні відомості про мотив особистого конфлікту з потерпілим, підтверджений показаннями самого Світличного, а також збіг розміру його взуття з розміром сліду, зафіксованого на місці події.</p>
                      <p><strong>Мета обшуку:</strong> відшукати та вилучити предмети одягу і взуття, які можуть бути зіставлені зі слідами з місця події, а також інші речі чи предмети, що можуть мати значення для перевірки причетності Світличного.</p>
                      <p className="stage-five-envelope__request-note">Клопотання передбачає перевірку робочої версії. Воно не означає, що причетність особи вже встановлена.</p>
                      <div className="stage-five-envelope__request-actions">
                        <button type="button" className="stage-five-envelope__back-action" onClick={() => setRequestStep("analysis")}>← Повернутися</button>
                        <button type="button" className="stage-five-envelope__action"
                          onClick={() => {
                            if (!existingSearchRequest) {
                              addNote({
                                title: searchRequestTitle,
                                details: "Об’єкт: квартира Вадима Світличного. Підстави: підтверджений ним мотив особистого конфлікту з Ковальчуком та збіг розміру взуття (44–45) зі слідом на місці події. Мета: відшукати одяг і взуття для порівняння зі слідами, а також інші предмети, що можуть мати доказове значення.",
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
