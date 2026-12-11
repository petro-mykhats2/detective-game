import { useEffect, useRef, useState } from "react"
import { useInvestigatorNotebook } from "../../components/InvestigatorNotebook/InvestigatorNotebookContext"
import {
  openPhoneSearchWindow,
  unlockPhoneSearch,
} from "../../components/PhoneSearch/openPhoneSearchWindow"
import { WITNESS_CROSS_CHECK_CONFIG } from "../../config/witnessCrossCheck"
import "./StageFiveEnvelope.css"

const SCROLL_STORAGE_KEY = "detective-stage-five-scroll-v1"

const SUSPECT_NAMES = [
  "Вадим Світличний",
  ...WITNESS_CROSS_CHECK_CONFIG.witnesses,
]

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
  const [selectedSuspect, setSelectedSuspect] = useState<
    "svitlychnyi" | "other" | null
  >(null)
  const [selectedGrounds, setSelectedGrounds] = useState<string[]>([])
  const [selectedPerson, setSelectedPerson] = useState<string | null>(null)
  const [isSuspectWindowOpen, setIsSuspectWindowOpen] = useState(false)
  const [requestStep, setRequestStep] = useState<
    "analysis" | "request" | "submitted"
  >("analysis")
  const [identificationStep, setIdentificationStep] = useState<
    | "closed"
    | "assistant"
    | "carousel"
    | "result"
    | "vehicleAssistant"
    | "vehicleTask"
    | "phoneAssistant"
  >("closed")
  const [selectedVehicleActions, setSelectedVehicleActions] = useState<
    string[]
  >([])
  const [vehicleTaskResult, setVehicleTaskResult] = useState<
    "success" | "partial" | "wrong" | null
  >(null)
  const [activeCameraCandidate, setActiveCameraCandidate] = useState(0)
  const [identifiedCandidate, setIdentifiedCandidate] = useState<string | null>(
    null,
  )
  const touchStartX = useRef<number | null>(null)
  const cameraCandidates = [
    {
      id: "victim",
      name: "Ковальчук І. В.",
      role: "Потерпілий",
      photo: "/osoby/kovalchuk.png",
    },
    {
      id: "kravchenko",
      name: "Кравченко Денис Дмитрович",
      role: "Фігурант справи",
      photo: "/osoby/kravchenko.png",
    },
    {
      id: "svitlychnyi",
      name: "Вадим Світличний",
      role: "Фігурант справи",
      photo: "/osoby/svitlychnyy.png",
    },
    {
      id: "zakharov",
      name: "Захаров Григорій Володимирович",
      role: "Фігурант справи",
      photo: "/osoby/zakharov.png",
    },
    {
      id: "slidchyy",
      name: "Марченко Сергій Романович",
      role: "Фігурант справи",
      photo: "/osoby/slidchyj.png",
    },
    {
      id: "osoba_6",
      name: "Мокринський Василь Володимирович",
      role: "Фігурант справи",
      photo: "/osoby/osoba_6.jpeg",
    },
    {
      id: "osoba_7",
      name: "Гулик Святослав Іванович",
      role: "Фігурант справи",
      photo: "/osoby/osoba_7.jpeg",
    },
    {
      id: "osoba_8",
      name: "Ломаченко Олег Дмитрович",
      role: "Фігурант справи",
      photo: "/osoby/osoba_8.jpeg",
    },
  ]
  const searchRequestTitle = "Клопотання про обшук квартири Вадима Світличного"
  const existingSearchRequest = notes.some(
    (note) => note.title === searchRequestTitle,
  )

  useEffect(() => {
    notes.forEach((note) => {
      if (
        note.status === "pending" &&
        RECEIVED_MATERIAL_TITLES.includes(note.title)
      ) {
        updateNote(note.id, { status: "received" })
        return
      }

      const ownerAndTitle =
        `${note.ownerName ?? ""} ${note.title}`.toLocaleLowerCase("uk-UA")
      const isTargetVehicleInterrogation =
        note.action === "interrogate" &&
        ["макаренко", "малишев", "бурий"].some((surname) =>
          ownerAndTitle.includes(surname),
        )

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
        const savedScrollTop = Number(
          localStorage.getItem(SCROLL_STORAGE_KEY) ?? "0",
        )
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
    <main
      ref={scrollRef}
      className="stage-five-envelope"
      aria-label="П'ятий конверт справи"
    >
      <header className="stage-five-envelope__topline">
        <span>
          <i /> НОВИЙ ФРАГМЕНТ СПРАВИ
        </span>
        <span>ЕТАП 05 · КОНВЕРТ № 5</span>
      </header>

      <div className="stage-five-envelope__wrap">
        <div className="stage-five-envelope__case-number">
          СПРАВА № 12026170010000456
        </div>

        <section className="stage-five-envelope__hero">
          <div className="stage-five-envelope__stamp" aria-hidden="true">
            05
          </div>
          <div className="stage-five-envelope__hero-content">
            <div className="stage-five-envelope__identity">
              <span>НОВІ РЕЗУЛЬТАТИ</span>
              <small>НАДІЙШЛИ РЕЗУЛЬТАТИ СЛІДЧИХ ДІЙ</small>
              <strong className="stage-five-envelope__open-envelope">
                Відкрийте конверт № 5
              </strong>
            </div>

            <div className="stage-five-envelope__assistant">
              <span className="stage-five-envelope__assistant-label">
                ПОМІЧНИК
              </span>
              <p>
                Капітане, ми розібрали матеріали п’ятого конверта. Там і
                результати обшуків, і свіжі білінги, і нові протоколи допитів.
                Деякі речі починають складатися в цікаву картину. Але тепер нам
                треба визначитися з пріоритетом. За ким, на вашу думку, варто
                копати в першу чергу?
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
            <em>
              Перейти до аналізу матеріалів і вибору пріоритетного фігуранта
            </em>
          </span>
          <b aria-hidden="true">→</b>
        </button>

        {isSuspectWindowOpen && (
          <div
            className="stage-five-decision"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget)
                setIsSuspectWindowOpen(false)
            }}
          >
            <div className="stage-five-decision__backdrop" aria-hidden="true" />
            <section
              className="stage-five-decision__window"
              role="dialog"
              aria-modal="true"
              aria-labelledby="stage-five-decision-title"
            >
              <header className="stage-five-decision__topline">
                <span>
                  <i /> ОКРЕМЕ СЛІДЧЕ РІШЕННЯ
                </span>
                <span>ЕТАП 05 · ВИБІР ПІДОЗРЮВАНОГО</span>
              </header>
              <div className="stage-five-decision__content">
                <div className="stage-five-decision__heading">
                  <div>
                    <span>СПРАВА № 12026170010000456</span>
                    <h1 id="stage-five-decision-title">
                      Хто підозрюваний № 1?
                    </h1>
                  </div>
                  <button
                    type="button"
                    aria-label="Закрити вікно"
                    onClick={() => setIsSuspectWindowOpen(false)}
                  >
                    ×
                  </button>
                </div>
                <section
                  className="stage-five-envelope__workflow"
                  aria-labelledby="stage-five-next-title"
                >
                  <div className="stage-five-envelope__workflow-heading">
                    <span className="stage-five-envelope__next-label">
                      СЛІДЧЕ РІШЕННЯ · КРОК 01
                    </span>
                    <h2 id="stage-five-next-title">
                      Визначте підозрюваного № 1
                    </h2>
                    <p>
                      Оберіть фігуранта, чия причетність наразі має найбільше
                      фактичних підстав.
                    </p>
                  </div>

                  {requestStep === "analysis" && (
                    <>
                      {!selectedPerson && (
                        <div className="stage-five-envelope__person-picker">
                          <div
                            className="witness-cross-check__options stage-five-envelope__suspect-options"
                            role="group"
                            aria-label="Список усіх фігурантів"
                          >
                            {SUSPECT_NAMES.map((name) => (
                              <button
                                key={name}
                                type="button"
                                onClick={() => {
                                  setSelectedPerson(name)
                                  setSelectedSuspect(
                                    name === "Вадим Світличний"
                                      ? "svitlychnyi"
                                      : "other",
                                  )
                                  setSelectedGrounds([])
                                }}
                              >
                                <span>{name}</span>
                                <b aria-hidden="true">→</b>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {selectedPerson && selectedSuspect === "other" && (
                        <section
                          className="stage-five-envelope__person-detail"
                          aria-live="polite"
                        >
                          <div className="stage-five-envelope__person-detail-kicker">
                            ПОПЕРЕДНЯ ОЦІНКА МАТЕРІАЛІВ
                          </div>
                          <h3>{selectedPerson}</h3>
                          <div className="stage-five-envelope__assessment-mark">
                            {selectedPerson === "Кравченко Денис Дмитрович"
                              ? "ВЕРСІЮ ПРИЙНЯТО ДО РОЗГЛЯДУ"
                              : "НЕДОСТАТНЬО ПІДСТАВ"}
                          </div>
                          {selectedPerson === "Кравченко Денис Дмитрович" ? (
                            <>
                              <p>
                                Білінг та зв’язки Кравченка містять окремі
                                обставини, які заслуговують на подальшу
                                перевірку. Однак на цей момент наявних даних
                                недостатньо, щоб обґрунтовано визначити його
                                пріоритетним підозрюваним.
                              </p>
                              <p>
                                Версію зафіксовано в матеріалах справи. До неї
                                варто повернутися після отримання додаткових
                                результатів розслідування.
                              </p>
                              <p className="stage-five-envelope__person-detail-note">
                                Визначте іншого фігуранта, щодо якого наразі є
                                вагоміші підстави для першочергової перевірки.
                              </p>
                            </>
                          ) : (
                            <>
                              <p>
                                <strong>
                                  На цьому етапі немає достатньої сукупності
                                  відомостей,
                                </strong>{" "}
                                які б дозволяли визначити цю особу пріоритетним
                                підозрюваним у справі.
                              </p>
                              <p>
                                Наявні матеріали поки що не встановлюють
                                переконливого зв’язку цієї особи зі злочином. Це
                                не означає, що її причетність остаточно
                                виключена. Версію можна повернути до розгляду,
                                якщо з’являться нові докази або будуть виявлені
                                суттєві суперечності в показаннях.
                              </p>
                              <p className="stage-five-envelope__person-detail-note">
                                Слідчий висновок має спиратися на конкретні
                                факти, а не на припущення чи сам факт
                                перебування особи серед фігурантів.
                              </p>
                            </>
                          )}
                          <button
                            type="button"
                            className="stage-five-envelope__back-action"
                            onClick={() => setSelectedPerson(null)}
                          >
                            ← Повернутися до списку фігурантів
                          </button>
                        </section>
                      )}

                      {selectedPerson === "Вадим Світличний" &&
                        selectedSuspect === "svitlychnyi" && (
                          <section
                            className="stage-five-envelope__person-detail"
                            aria-live="polite"
                          >
                            <div className="stage-five-envelope__person-detail-kicker">
                              ПРІОРИТЕТНИЙ НАПРЯМОК ПЕРЕВІРКИ
                            </div>
                            <h3>Вадим Світличний</h3>
                            <p>
                              У матеріалах справи є кілька обставин, які дають
                              підстави перевірити версію щодо Світличного
                              першочергово. Його показання підтверджують
                              особистий конфлікт із Ковальчуком через
                              спілкування того з його дружиною. Також є збіг
                              розміру взуття зі слідом на місці події.
                            </p>
                            <p>
                              Окремої уваги потребують його пояснення щодо
                              вечора 6 липня: незалежного підтвердження
                              перебування в парку наразі немає. Це не доводить
                              причетності до злочину, але залишає важливі
                              питання для перевірки.
                            </p>
                            <div className="stage-five-envelope__grounds">
                              <div className="stage-five-envelope__grounds-heading">
                                <span>
                                  ОБСТАВИНИ НА ПІДТВЕРДЖЕННЯ РОБОЧОЇ ВЕРСІЇ
                                </span>
                                <p>
                                  Оберіть усі обставини, які, на вашу думку,
                                  обґрунтовують подальші слідчі дії.
                                </p>
                              </div>
                              {[
                                {
                                  id: "shoe",
                                  title: "Збіг розміру взуття",
                                  description:
                                    "Розмір взуття Світличного — 44, іноді 45; це відповідає розміру сліду, зафіксованого на місці події.",
                                },
                                {
                                  id: "motive",
                                  title: "Мотив особистого конфлікту",
                                  description:
                                    "Світличний визнав ревнощі та конфлікти з дружиною через її спілкування з Ковальчуком.",
                                },
                                {
                                  id: "alibi",
                                  title: "Відсутність підтвердженого алібі",
                                  description:
                                    "Його перебування вдома або в іншому місці у важливий для слідства період незалежно не підтверджене.",
                                },
                                {
                                  id: "park",
                                  title: "Непідтверджена прогулянка в парку",
                                  description:
                                    "Світличний повідомив, що вийшов гуляти близько 22:30, однак свідків, які підтвердили б це, немає.",
                                },
                                {
                                  id: "phone",
                                  title: "Телефон залишився вдома",
                                  description:
                                    "За його словами, телефон був на зарядці вдома, тому телефонні дані не підтверджують його місцеперебування під час прогулянки.",
                                },
                                {
                                  id: "absence",
                                  title: "Тривала відсутність",
                                  description:
                                    "Дружина зазначила, що Світличний був відсутній тривалий час після виходу з дому.",
                                },
                                {
                                  id: "behavior",
                                  title: "Зміна поведінки після події",
                                  description:
                                    "Після 7 липня він став замкнутим і майже не спілкувався з дружиною. Сам по собі цей факт неоднозначний, але може враховуватися в загальному контексті.",
                                },
                              ].map((ground) => (
                                <label
                                  className="stage-five-envelope__ground"
                                  key={ground.id}
                                >
                                  <input
                                    type="checkbox"
                                    checked={selectedGrounds.includes(
                                      ground.id,
                                    )}
                                    onChange={(event) =>
                                      setSelectedGrounds((current) =>
                                        event.target.checked
                                          ? [...current, ground.id]
                                          : current.filter(
                                              (item) => item !== ground.id,
                                            ),
                                      )
                                    }
                                  />
                                  <span>
                                    <strong>{ground.title}</strong>
                                    <small>{ground.description}</small>
                                  </span>
                                </label>
                              ))}
                              <p className="stage-five-envelope__caution">
                                Важливо: жодна з цих обставин окремо не доводить
                                вини. Це підстави для перевірки робочої версії;
                                їхню вагу потрібно оцінювати в сукупності.
                              </p>
                              <div className="stage-five-envelope__selection-count">
                                Обрано обставин:{" "}
                                <strong>{selectedGrounds.length} із 7</strong>
                              </div>
                              <button
                                type="button"
                                className="stage-five-envelope__action"
                                disabled={
                                  selectedGrounds.length < 2 ||
                                  (!selectedGrounds.includes("shoe") &&
                                    !selectedGrounds.includes("alibi"))
                                }
                                onClick={() => setRequestStep("request")}
                              >
                                Сформувати клопотання про обшук <span>→</span>
                              </button>
                              <p className="stage-five-envelope__validation-hint">
                                Для переходу оберіть щонайменше дві обставини,
                                серед яких має бути збіг розміру взуття або
                                відсутність підтвердженого алібі.
                              </p>
                            </div>
                            <button
                              type="button"
                              className="stage-five-envelope__back-action"
                              onClick={() => {
                                setSelectedPerson(null)
                                setSelectedGrounds([])
                              }}
                            >
                              ← Повернутися до списку фігурантів
                            </button>
                          </section>
                        )}
                    </>
                  )}

                  {requestStep === "request" && (
                    <div className="stage-five-envelope__request">
                      <div className="stage-five-envelope__request-topline">
                        <span>ПРОЄКТ ПРОЦЕСУАЛЬНОГО ДОКУМЕНТА</span>
                        <span>СПРАВА № 12026170010000456</span>
                      </div>
                      <h3>Клопотання про дозвіл на обшук житла</h3>
                      <p>
                        <strong>Об’єкт:</strong> квартира Вадима Світличного.
                      </p>
                      <p>
                        <strong>Обґрунтування:</strong>{" "}
                        {selectedGrounds
                          .map((id) => GROUND_LABELS[id])
                          .join("; ")}
                        .
                      </p>
                      <p>
                        <strong>Мета обшуку:</strong> відшукати та вилучити
                        предмети одягу і взуття, які можуть бути зіставлені зі
                        слідами з місця події, а також інші речі чи предмети, що
                        можуть мати значення для перевірки причетності
                        Світличного.
                      </p>
                      <p className="stage-five-envelope__request-note">
                        Клопотання передбачає перевірку робочої версії. Воно не
                        означає, що причетність особи вже встановлена.
                      </p>
                      <div className="stage-five-envelope__request-actions">
                        <button
                          type="button"
                          className="stage-five-envelope__back-action"
                          onClick={() => setRequestStep("analysis")}
                        >
                          ← Повернутися
                        </button>
                        <button
                          type="button"
                          className="stage-five-envelope__action"
                          onClick={() => {
                            if (!existingSearchRequest) {
                              addNote({
                                title: searchRequestTitle,
                                details: `Об’єкт: квартира Вадима Світличного. Обрані підстави: ${selectedGrounds.map((id) => GROUND_LABELS[id]).join("; ")}. Мета: відшукати одяг і взуття для порівняння зі слідами, а також інші предмети, що можуть мати доказове значення.`,
                                status: "pending",
                                source:
                                  "Етап 05 · робоча версія щодо Вадима Світличного",
                              })
                            }
                            setRequestStep("submitted")
                          }}
                        >
                          Подати клопотання <span>→</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {requestStep === "submitted" && (
                    <div
                      className="stage-five-envelope__submitted"
                      role="status"
                    >
                      <span className="stage-five-envelope__submitted-mark">
                        ✓
                      </span>
                      <div>
                        <span>КЛОПОТАННЯ ПОДАНО</span>
                        <h3>Запит на обшук квартири Світличного зафіксовано</h3>
                        <p>
                          У плані слідства з’явився запис зі статусом «Очікує».
                          Дозвіл на обшук ще не отримано — очікуємо на розгляд
                          клопотання.
                        </p>
                        <button
                          type="button"
                          className="stage-five-envelope__action stage-five-envelope__identify-start"
                          onClick={() => setIdentificationStep("assistant")}
                        >
                          Перейти до наступного завдання <span>→</span>
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              </div>
            </section>
          </div>
        )}

        {identificationStep !== "closed" && (
          <div
            className="atm-identification"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget)
                setIdentificationStep("closed")
            }}
          >
            <div className="atm-identification__backdrop" aria-hidden="true" />
            <section
              className="atm-identification__window"
              role="dialog"
              aria-modal="true"
              aria-labelledby="atm-identification-title"
            >
              <header className="atm-identification__topline">
                <span>
                  <i /> НОВЕ СЛІДЧЕ ЗАВДАННЯ
                </span>
                <span>ІДЕНТИФІКАЦІЯ ЗА ВІДЕОЗАПИСОМ</span>
              </header>

              {identificationStep === "assistant" && (
                <div className="atm-identification__content">
                  <div className="atm-identification__assistant">
                    <img src="/assistant-mark.png" alt="" />
                    <div>
                      <span>НАПАРНИК · АНДРІЙ</span>
                      <h1 id="atm-identification-title">
                        Є ще один напрямок, який варто перевірити
                      </h1>
                    </div>
                  </div>
                  <p>
                    Капітане, ми отримали кадри з камер біля банкомата. На них
                    видно людину, яка здійснювала внесення готівки. Пропоную
                    уважно зіставити її зовнішність із фотографіями, які вже є в
                    матеріалах справи.
                  </p>
                  <p>
                    Переглядайте фотографії фігурантів по черзі та звертайте
                    увагу на риси обличчя, зачіску, статуру й інші помітні
                    ознаки. Не поспішайте з висновком — якість кадрів може бути
                    обмеженою.
                  </p>
                  <p>
                    Є й інша можливість: цієї людини може не бути серед тих,
                    кого ми вже встановили. Якщо жодне фото не здаватиметься
                    переконливим збігом, доведеться розширити пошук — звернутися
                    до доступних глобальних інформаційних баз і перевірити
                    відкриті джерела, зокрема соціальні мережі.
                  </p>
                  <div className="atm-identification__note">
                    <strong>Завдання:</strong> встановити, чи є особа на записі
                    серед відомих нам учасників справи.
                  </div>
                  <div className="atm-identification__actions">
                    <button
                      type="button"
                      className="stage-five-envelope__back-action"
                      onClick={() => setIdentificationStep("closed")}
                    >
                      Повернутися
                    </button>
                    <button
                      type="button"
                      className="stage-five-envelope__action"
                      onClick={() => setIdentificationStep("carousel")}
                    >
                      Перейти до порівняння <span>→</span>
                    </button>
                  </div>
                </div>
              )}

              {identificationStep === "carousel" && (
                <div className="atm-identification__content">
                  <div className="atm-identification__heading">
                    <div>
                      <span>МАТЕРІАЛИ ВІДЕОСПОСТЕРЕЖЕННЯ</span>
                      <h1 id="atm-identification-title">
                        Зіставте зовнішність
                      </h1>
                      <p>
                        Перегляньте кадр із банкомата, а потім гортайте
                        фотографії учасників. Імена до вибору не показуємо, щоб
                        не підказувати відповідь.
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Закрити"
                      onClick={() => setIdentificationStep("closed")}
                    >
                      ×
                    </button>
                  </div>
                  <div className="atm-identification__comparison">
                    <div className="atm-identification__camera">
                      <div className="atm-identification__section-label">
                        КАМЕРА · БАНКОМАТ № 01
                      </div>
                      <div className="atm-identification__placeholder atm-identification__placeholder--camera">
                        <span className="atm-identification__rec">
                          <i /> REC
                        </span>
                        <img
                          className="atm-identification__camera-image"
                          src="/osoby/foto-z-kamery.png"
                          alt="Кадр із камери банкомата"
                        />
                      </div>
                      <p>Особа, яка здійснювала внесення готівки</p>
                    </div>
                    <div className="atm-identification__candidate">
                      <div className="atm-identification__section-label">
                        ФОТО ДЛЯ ПОРІВНЯННЯ
                      </div>
                      <div
                        className="atm-identification__placeholder atm-identification__placeholder--portrait"
                        key={cameraCandidates[activeCameraCandidate].id}
                        onTouchStart={(event) => {
                          touchStartX.current =
                            event.changedTouches[0]?.clientX ?? null
                        }}
                        onTouchEnd={(event) => {
                          const endX = event.changedTouches[0]?.clientX
                          if (
                            touchStartX.current !== null &&
                            endX !== undefined &&
                            Math.abs(endX - touchStartX.current) > 45
                          )
                            setActiveCameraCandidate(
                              (current) =>
                                (current +
                                  (endX < touchStartX.current! ? 1 : -1) +
                                  cameraCandidates.length) %
                                cameraCandidates.length,
                            )
                          touchStartX.current = null
                        }}
                      >
                        <img
                          className="atm-identification__portrait-image"
                          src={cameraCandidates[activeCameraCandidate].photo}
                          alt={`Фотографія учасника: ${cameraCandidates[activeCameraCandidate].name}`}
                        />
                      </div>
                      <div className="atm-identification__counter">
                        {String(activeCameraCandidate + 1).padStart(2, "0")} /{" "}
                        {String(cameraCandidates.length).padStart(2, "0")}
                      </div>
                      <div className="atm-identification__carousel-controls">
                        <button
                          type="button"
                          aria-label="Попереднє фото"
                          onClick={() =>
                            setActiveCameraCandidate(
                              (current) =>
                                (current - 1 + cameraCandidates.length) %
                                cameraCandidates.length,
                            )
                          }
                        >
                          ←
                        </button>
                        <span>Гортайте фото учасників</span>
                        <button
                          type="button"
                          aria-label="Наступне фото"
                          onClick={() =>
                            setActiveCameraCandidate(
                              (current) =>
                                (current + 1) % cameraCandidates.length,
                            )
                          }
                        >
                          →
                        </button>
                      </div>
                      <button
                        type="button"
                        className="atm-identification__select"
                        onClick={() => {
                          setIdentifiedCandidate(
                            cameraCandidates[activeCameraCandidate].id,
                          )
                          setIdentificationStep("result")
                        }}
                      >
                        Ця особа найбільше схожа <span>✓</span>
                      </button>
                      <p className="atm-identification__swipe-hint">
                        На телефоні можна гортати фотографії свайпом або
                        стрілками.
                      </p>
                    </div>
                  </div>
                  <div className="atm-identification__actions">
                    <button
                      type="button"
                      className="stage-five-envelope__back-action"
                      onClick={() => setIdentificationStep("assistant")}
                    >
                      ← Інструкція
                    </button>
                    <button
                      type="button"
                      className="atm-identification__unknown"
                      onClick={() => {
                        setIdentifiedCandidate("unknown")
                        setIdentificationStep("result")
                      }}
                    >
                      Серед відомих осіб збігу немає
                    </button>
                  </div>
                </div>
              )}

              {identificationStep === "vehicleAssistant" && (
                <div className="atm-identification__content atm-identification__content--next">
                  <div className="atm-identification__assistant">
                    <img src="/assistant-mark.png" alt="" />
                    <div>
                      <span>НАПАРНИК · АНДРІЙ</span>
                      <h1 id="atm-identification-title">
                        Є ще один важливий матеріал для перевірки
                      </h1>
                    </div>
                  </div>
                  <p>
                    Капітане, з особою на записі банкомата ми визначилися з
                    попереднім висновком. Але в матеріалах справи є ще один
                    фрагмент відеоспостереження, який не варто залишати без
                    уваги.
                  </p>
                  <p>
                    На іншій камері зафіксовано автомобіль. Є сенс уважно
                    розібратися, що саме нам може повідомити цей запис.
                  </p>
                  <div className="atm-identification__actions">
                    <button
                      type="button"
                      className="stage-five-envelope__back-action"
                      onClick={() => setIdentificationStep("closed")}
                    >
                      Закрити
                    </button>
                    <button
                      type="button"
                      className="stage-five-envelope__action"
                      onClick={() => {
                        setSelectedVehicleActions([])
                        setVehicleTaskResult(null)
                        setIdentificationStep("vehicleTask")
                      }}
                    >
                      Перейти до завдання <span>→</span>
                    </button>
                  </div>
                </div>
              )}

              {identificationStep === "vehicleTask" && (
                <div className="atm-identification__content atm-identification__content--next atm-identification__content--vehicle-task">
                  <div className="atm-identification__assistant">
                    <img src="/assistant-mark.png" alt="" />
                    <div>
                      <span>НАПАРНИК · АНДРІЙ</span>
                      <h1 id="atm-identification-title">
                        Треба розібратися з автомобілем
                      </h1>
                    </div>
                  </div>
                  <p>
                    Дійсно, Toyota, яка проїхала повз Камеру № 1,
                    використовувала номери з автомобіля Макаренка, які той
                    начебто продав на розбірку.
                  </p>
                  <p>
                    Тут є декілька варіантів: або Макаренко бреше і передав ці
                    номери комусь, або хтось заволодів ними та перепродав. А
                    можливо, ці номери взагалі не мають жодного відношення до
                    нашої справи про вбивство Ковальчука.
                  </p>
                  <p>
                    Навіть якщо Toyota використовувала ці номери, це ще не
                    доводить, що саме цей автомобіль був на місці злочину. І ще
                    одне: чому він на Камері № 1 виїжджає з промзони, якщо
                    заїхати в місто було б ближче через Камеру № 2? Мусимо з цим
                    розібратися.
                  </p>

                  <div className="vehicle-task__prompt">
                    <span>ВАШ НАСТУПНИЙ КРОК</span>
                    <strong>Які дії необхідно провести?</strong>
                    <small>
                      Оберіть рівно дві дії, які допоможуть встановити
                      походження номерних знаків і простежити маршрут Toyota, не
                      сполохавши водія.
                    </small>
                  </div>

                  <div
                    className="vehicle-task__options"
                    role="group"
                    aria-label="Оберіть дві слідчі дії"
                  >
                    {[
                      {
                        id: "yards",
                        label:
                          "Перевірити авторозбірки та гаражі в районі промзони",
                      },
                      {
                        id: "expertise",
                        label:
                          "Призначити трасологічну експертизу та звірити пошкодження з Passat Ковальчука",
                      },
                      {
                        id: "makarenko",
                        label:
                          "Повторно допитати Макаренка та перевірити його білінг",
                      },
                      {
                        id: "intercept",
                        label:
                          "Оголосити Toyota в негайний план-перехоплення по місту",
                      },
                      {
                        id: "cameras",
                        label:
                          "Перевірити камери АЗС та магазинів між Камерою № 1 і Камерою № 2",
                      },
                    ].map((action) => {
                      const isSelected = selectedVehicleActions.includes(
                        action.id,
                      )
                      return (
                        <button
                          key={action.id}
                          type="button"
                          aria-pressed={isSelected}
                          className={
                            isSelected
                              ? "vehicle-task__option is-selected"
                              : "vehicle-task__option"
                          }
                          disabled={
                            !isSelected && selectedVehicleActions.length === 2
                          }
                          onClick={() => {
                            setSelectedVehicleActions((current) =>
                              current.includes(action.id)
                                ? current.filter((item) => item !== action.id)
                                : current.length < 2
                                  ? [...current, action.id]
                                  : current,
                            )
                          }}
                        >
                          <span
                            className="vehicle-task__radio"
                            aria-hidden="true"
                          >
                            {isSelected ? "✓" : ""}
                          </span>
                          <span>{action.label}</span>
                        </button>
                      )
                    })}
                  </div>

                  {!vehicleTaskResult ? (
                    <div className="atm-identification__actions">
                      <button
                        type="button"
                        className="stage-five-envelope__back-action"
                        onClick={() =>
                          setIdentificationStep("vehicleAssistant")
                        }
                      >
                        ← Назад
                      </button>
                      <button
                        type="button"
                        className="stage-five-envelope__action"
                        disabled={selectedVehicleActions.length !== 2}
                        onClick={() => {
                          const correctActions = ["yards", "cameras"]
                          const correctCount = selectedVehicleActions.filter(
                            (action) => correctActions.includes(action),
                          ).length

                          if (correctCount === 2) {
                            const investigationNotes = [
                              {
                                title:
                                  "Перевірка авторозбірок та гаражів у районі промзони",
                                details:
                                  "Перевірити авторозбірки, гаражі та бокси в районі промзони біля Камери № 1. З'ясувати, чи могли там опинитися номерні знаки AX 4772 BX, та встановити можливі місця перебування автомобіля Toyota.",
                              },
                              {
                                title:
                                  "Перевірка камер між Камерою № 1 і Камерою № 2",
                                details:
                                  "Витребувати та переглянути записи камер АЗС, магазинів і придорожніх закладів на ділянці між Камерою № 1 та Камерою № 2. Встановити, куди Toyota попрямувала після виїзду з промзони.",
                              },
                            ]

                            investigationNotes.forEach((note) => {
                              if (
                                !notes.some(
                                  (existingNote) =>
                                    existingNote.title === note.title,
                                )
                              ) {
                                addNote({
                                  ...note,
                                  status: "pending",
                                  source: "Етап 05 · автомобіль із Камери № 1",
                                })
                              }
                            })
                            setVehicleTaskResult("success")
                          } else {
                            setVehicleTaskResult(
                              correctCount === 1 ? "partial" : "wrong",
                            )
                          }
                        }}
                      >
                        Підтвердити план <span>→</span>
                      </button>
                    </div>
                  ) : (
                    <div
                      className="vehicle-task__feedback"
                      role="status"
                      aria-live="polite"
                    >
                      <span>НАПАРНИК · АНДРІЙ</span>
                      {vehicleTaskResult === "success" ? (
                        <>
                          <p>
                            Саме так, капітане. Оперативники вже виїхали
                            відпрацьовувати авторозбірки та бокси в промзоні, а
                            технічний відділ піднімає записи з АЗС і магазинів
                            на ділянці між камерами. Чекаємо на результати.
                          </p>
                          <strong className="vehicle-task__feedback-status">
                            ОБИДВА НАПРЯМКИ ДОДАНО ДО ПЛАНУ СЛІДСТВА
                          </strong>
                          <div className="atm-identification__actions">
                            <button
                              type="button"
                              className="stage-five-envelope__action"
                              onClick={() => {
                                unlockPhoneSearch()
                                setIdentificationStep("phoneAssistant")
                              }}
                            >
                              Продовжити <span>→</span>
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <p>
                            {vehicleTaskResult === "partial"
                              ? "Капітане, один із цих напрямків справді може вивести нас на слід, але другий зараз не зовсім доречний. Перегляньте ще раз нашу розмову. Нам потрібно зрозуміти, звідки саме у промзоні взялися ці номери та куди машина рушила після Камери № 1. І все це потрібно зробити, не сполохавши водія. Перегляньте наш план дій."
                              : "Ні, капітане. Такий план навряд чи допоможе нам просунутися. Ми ризикуємо витратити час або передчасно сполохати тих, кого шукаємо. Згадайте, що нас насторожило в маршруті Toyota. Треба тихо відпрацювати промзону та встановити, куди автомобіль попрямував після Камери № 1. Спробуйте сформувати інший план."}
                          </p>
                          <div className="atm-identification__actions">
                            <button
                              type="button"
                              className="stage-five-envelope__action"
                              onClick={() => {
                                setVehicleTaskResult(null)
                                setSelectedVehicleActions([])
                              }}
                            >
                              Переглянути план і спробувати ще раз{" "}
                              <span>↻</span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}

              {identificationStep === "phoneAssistant" && (
                <div className="atm-identification__content atm-identification__content--next">
                  <div className="atm-identification__assistant">
                    <img src="/assistant-mark.png" alt="" />
                    <div>
                      <span>НАПАРНИК · АНДРІЙ</span>
                      <div className="phone-assistant__kicker">
                        ДОДАТКОВИЙ НАПРЯМОК РОЗСЛІДУВАННЯ
                      </div>
                      <h1 id="atm-identification-title">
                        Перевірка абонентів у районі «Зеленого гаю»
                      </h1>
                    </div>
                  </div>
                  <p>
                    Капітане, можемо додатково перевірити абонентські номери,
                    які реєструвалися в зоні покриття базової станції біля
                    «Зеленого гаю» у важливий для справи період.
                  </p>
                  <p>
                    Це може допомогти виявити номери, які раніше не потрапили в
                    поле нашої уваги, знайти нові зачіпки та зіставити їх з
                    іншими матеріалами справи. Результати перевірки можуть стати
                    корисними для подальших рішень.
                  </p>
                  <p className="atm-identification__note">
                    <strong>Важливо:</strong> реєстрація телефону в зоні дії
                    базової станції сама по собі не доводить, що його власник
                    перебував на місці події.
                  </p>
                  <div className="phone-assistant__actions">
                    <div className="phone-assistant__choice phone-assistant__choice--primary">
                      <button
                        type="button"
                        className="stage-five-envelope__action"
                        onClick={() => openPhoneSearchWindow()}
                      >
                        Перевірити абонентів <span>→</span>
                      </button>
                      <small>
                        Дослідити номери та пошукати додаткові зачіпки.
                      </small>
                    </div>
                    <div className="phone-assistant__choice">
                      <button
                        type="button"
                        className="phone-assistant__skip"
                        disabled
                      >
                        Перейти до наступного етапу <span>→</span>
                      </button>
                      <small>
                        Продовжити розслідування без додаткової перевірки.
                        Наступний етап буде доступний після його розробки.
                      </small>
                    </div>
                  </div>
                  <div className="phone-assistant__menu-note">
                    <span aria-hidden="true">⌕</span>
                    <p>
                      <strong>Пошук завжди під рукою.</strong> Ви можете
                      відкрити його в будь-який момент через кнопку пошуку
                      телефонів у меню гри — навіть після переходу до наступних
                      матеріалів.
                    </p>
                  </div>
                </div>
              )}

              {identificationStep === "result" && identifiedCandidate && (
                <div className="atm-identification__content">
                  <div className="atm-identification__heading">
                    <div>
                      <span>ПОПЕРЕДНІЙ РЕЗУЛЬТАТ ЗІСТАВЛЕННЯ</span>
                      <h1 id="atm-identification-title">
                        Висновок за обраним фото
                      </h1>
                    </div>
                    <button
                      type="button"
                      aria-label="Закрити"
                      onClick={() => setIdentificationStep("closed")}
                    >
                      ×
                    </button>
                  </div>
                  <div className="atm-identification__result">
                    {identifiedCandidate === "victim" ? (
                      <>
                        <span className="atm-identification__result-mark">
                          ЗБІГ ЗА СЮЖЕТОМ СПРАВИ
                        </span>
                        <h2>Ковальчук І. В.</h2>
                        <p>
                          Ви зіставили кадр із фотографією потерпілого. За
                          матеріалами цієї справи саме Ковальчук здійснював
                          внесення грошей через банкомат.
                        </p>
                      </>
                    ) : identifiedCandidate === "unknown" ? (
                      <>
                        <span className="atm-identification__result-mark">
                          ПОТРІБНА ДОДАТКОВА ПЕРЕВІРКА
                        </span>
                        <h2>Серед наявних фото збігу не встановлено</h2>
                        <p>
                          Це не означає, що особу неможливо встановити.
                          Наступний крок — пошук у доступних інформаційних базах
                          та відкритих джерелах.
                        </p>
                      </>
                    ) : (
                      <>
                        <span className="atm-identification__result-mark">
                          ПОТРІБНО ПЕРЕВІРИТИ ВИСНОВОК
                        </span>
                        <h2>
                          {
                            cameraCandidates.find(
                              (candidate) =>
                                candidate.id === identifiedCandidate,
                            )?.name
                          }
                        </h2>
                        <p>
                          Це ваш попередній вибір. Зіставте ще раз характерні
                          ознаки та перевірте висновок за іншими матеріалами
                          справи.
                        </p>
                      </>
                    )}
                  </div>
                  <div className="atm-identification__actions">
                    <button
                      type="button"
                      className="stage-five-envelope__back-action"
                      onClick={() => setIdentificationStep("carousel")}
                    >
                      ← Повернутися до фото
                    </button>
                    <button
                      type="button"
                      className="stage-five-envelope__action"
                      onClick={() => setIdentificationStep("vehicleAssistant")}
                    >
                      Завершити <span>✓</span>
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        <div className="stage-five-envelope__footer">
          <span>
            <i /> МАТЕРІАЛИ СПРАВИ · ЕТАП 05
          </span>
          <span>ПРАЦЮЙТЕ З ФАКТАМИ, А НЕ ПРИПУЩЕННЯМИ</span>
        </div>
      </div>
    </main>
  )
}
