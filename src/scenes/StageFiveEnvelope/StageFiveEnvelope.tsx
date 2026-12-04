import { useEffect, useRef } from "react"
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
  const { notes, updateNote } = useInvestigatorNotebook()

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

        <section className="stage-five-envelope__instruction" aria-label="Обов’язковий крок">
            <div className="stage-five-envelope__instruction-mark" aria-hidden="true">!</div>
            <div>
              <span className="stage-five-envelope__instruction-label">ОБОВ’ЯЗКОВИЙ КРОК</span>
              <h3>Відкрийте конверт № 5</h3>
              <p>
                Ознайомтеся з усіма документами в паперовому конверті. Після цього
                поверніться до гри, щоб зіставити отримані відомості та визначити
                пріоритетного підозрюваного.
              </p>
            </div>
          </section>

        <section className="stage-five-envelope__next-task" aria-labelledby="stage-five-next-title">
          <div>
            <span className="stage-five-envelope__next-label">НАСТУПНЕ ЗАВДАННЯ</span>
            <h2 id="stage-five-next-title">Визначте підозрюваного № 1</h2>
            <p>
              Проаналізуйте отримані матеріали та сформуйте свою робочу версію.
            </p>
          </div>
          <span className="stage-five-envelope__next-index">01 / 02</span>
        </section>

        <div className="stage-five-envelope__footer">
          <span><i /> МАТЕРІАЛИ СПРАВИ · ЕТАП 05</span>
          <span>ПРАЦЮЙТЕ З ФАКТАМИ, А НЕ ПРИПУЩЕННЯМИ</span>
        </div>
      </div>
    </main>
  )
}
