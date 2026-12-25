import { useState } from "react"
import { useInvestigatorNotebook } from "../../components/InvestigatorNotebook/InvestigatorNotebookContext"
import "./StageSix.css"
import RouteMapInvestigation from "./RouteMapInvestigation"

const investigationTasks = [
  {
    number: "01",
    category: "ФІНАНСОВА ЗАЧІПКА",
    title: "Звідки гроші Ковальчука?",
    description:
      "Ковальчук міняв значні суми грошей, хоча його дружина стверджувала, що родина не має таких заощаджень. Звідки взялися ці кошти? Необхідно з'ясувати їхнє походження та перевірити можливі джерела доходу.",
  },
  {
    number: "02",
    category: "АНАЛІЗ СВІДЧЕНЬ",
    title: "Допити Бурого та Малишева",
    description:
      "Поверніться до показань Бурого та Малишева. Зіставте їхні слова, зверніть увагу на суперечності й визначте, наскільки свідчення узгоджуються з іншими матеріалами справи.",
  },
  {
    number: "03",
    category: "СЛІДЧІ ДІЇ",
    title: "Обшук у Світличних",
    description:
      "Потрібно провести обшук у Світличних. Уважно перевірте знайдені речі та документи й визначте, які з них можуть мати значення для розслідування.",
  },
  {
    number: "04",
    category: "ПЕРЕВІРКА ЗАЧІПОК",
    title: "Два сервіси технічного обслуговування",
    description:
      "У матеріалах справи фігурують два сервіси технічного обслуговування. Необхідно відпрацювати обидва заклади, встановити їхніх власників та перевірити можливий зв'язок із подіями справи.",
  },
]

type StageSixView = "envelope" | "board"

const MONEY_PLAN_SOURCE = "Етап 6 · Звідки гроші Ковальчука?"
const MONEY_DIRECTION_NOTES: Record<string, { title: string; details: string }> = {
  route: {
    title: "Відпрацювати маршрут до торгового центру",
    details: "Визначити камери зовнішнього спостереження на маршруті Ковальчука, ініціювати збереження записів та підготувати запити на їх отримання.",
  },
  offences: {
    title: "Перевірити можливу причетність до іншої протиправної діяльності",
    details: "Проаналізувати матеріали та перевірити можливі зв'язки Ковальчука з особами, які фігурують в інших епізодах або провадженнях.",
  },
  contacts: {
    title: "Встановити осіб, які могли передавати йому гроші",
    details: "Встановити та опитати близьке оточення, друзів і колег щодо додаткових заробітків, позик, боргів або незвичних фінансових домовленостей.",
  },
  finances: {
    title: "Перевірити доходи та витрати Ковальчука",
    details: "Зібрати відомості про місце роботи, офіційні доходи, майно та фінансові зобов'язання; за наявності законних підстав ініціювати отримання фінансових документів.",
  },
  debts: {
    title: "Перевірити можливі борги та фінансові домовленості",
    details: "Встановити можливих кредиторів і позичальників, перевірити відомі домовленості та з'ясувати, чи звертався Ковальчук до знайомих по фінансову допомогу.",
  },
}

const ALIBI_PLAN_SOURCE = "Етап 6 · Перевірка алібі Бурого та Малишева"
const ALIBI_ACTIONS: Record<string, { title: string; details: string }> = {
  buriyFriend: { title: "Повторно допитати товариша Бурого", details: "Уточнити час зустрічі, її тривалість і деталі, які можна перевірити незалежно." },
  buriyVerify: { title: "Незалежно перевірити алібі Бурого", details: "Перевірити незалежні джерела, які можуть підтвердити маршрут і перебування Бурого." },
  malyshevOriginal: { title: "Отримати оригінали відеозаписів щодо Малишева", details: "Забезпечити збереження та офіційне отримання оригінальних файлів із камер." },
  malyshevExpert: { title: "Перевірити цілісність і часові дані відео", details: "Перевірити метадані, часові мітки, безперервність запису та можливі ознаки редагування." },
  compare: { title: "Зіставити обидва алібі з матеріалами справи", details: "Порівняти часові проміжки та маршрути з іншими відомостями у справі." },
}
const ALIBI_EVIDENCE = [
  { id: "buriy", person: "Бурий", title: "Підтвердження товариша", detail: "Товариш підтверджує перебування Бурого в нього лише усно." },
  { id: "malyshev", person: "Малишев", title: "Відео від товариша", detail: "Товариш Малишева надав відеозапис, який має підтвердити його перебування в гостях." },
  { id: "blindspot", person: "Обидва маршрути", title: "Сліпа зона камер", detail: "Обидва автомобілі були поза оглядом камер у критичний проміжок. Це саме по собі нічого не доводить." },
] as const


export default function StageSix({ onBack }: { onBack: () => void }) {
  const { notes, addNote, removeNote } = useInvestigatorNotebook()
  const [view, setView] = useState<StageSixView>("envelope")
  const [activeTask, setActiveTask] = useState<number | null>(null)
  const [selectedMoneyDirections, setSelectedMoneyDirections] = useState<string[]>(() =>
    Object.entries(MONEY_DIRECTION_NOTES)
      .filter(([, direction]) => notes.some((note) => note.source === MONEY_PLAN_SOURCE && note.title === direction.title))
      .map(([id]) => id),
  )

  const toggleMoneyDirection = (id: string) => {
    const direction = MONEY_DIRECTION_NOTES[id]
    if (!direction) return
    const existingNote = notes.find((note) => note.source === MONEY_PLAN_SOURCE && note.title === direction.title)
    if (selectedMoneyDirections.includes(id)) {
      if (existingNote) removeNote(existingNote.id)
      setSelectedMoneyDirections((current) => current.filter((item) => item !== id))
      return
    }
    if (!existingNote) {
      addNote({
        title: direction.title,
        details: direction.details,
        status: "pending",
        source: MONEY_PLAN_SOURCE,
      })
    }
    setSelectedMoneyDirections((current) => current.includes(id) ? current : [...current, id])
  }


  const [alibiClassifications, setAlibiClassifications] = useState<Record<string, string>>({})
  const [selectedAlibiActions, setSelectedAlibiActions] = useState<string[]>(() => Object.entries(ALIBI_ACTIONS).filter(([, action]) => notes.some((note) => note.source === ALIBI_PLAN_SOURCE && note.title === action.title)).map(([id]) => id))
  const toggleAlibiAction = (id: string) => {
    const action = ALIBI_ACTIONS[id]
    if (!action) return
    const existing = notes.find((note) => note.source === ALIBI_PLAN_SOURCE && note.title === action.title)
    if (selectedAlibiActions.includes(id)) {
      if (existing) removeNote(existing.id)
      setSelectedAlibiActions((current) => current.filter((item) => item !== id))
    } else {
      if (!existing) addNote({ title: action.title, details: action.details, status: "pending", source: ALIBI_PLAN_SOURCE })
      setSelectedAlibiActions((current) => current.includes(id) ? current : [...current, id])
    }
  }
  const hasAlibiPlan = selectedAlibiActions.length > 0 && ALIBI_EVIDENCE.every((item) => Boolean(alibiClassifications[item.id]))

  const hasMoneyPlan = selectedMoneyDirections.length > 0

  const selectedTask =
    activeTask === null
      ? null
      : investigationTasks.find((task) => task.number === String(activeTask).padStart(2, "0"))

  return (
    <section className="stage-six-screen" aria-label="Шостий етап розслідування">
      <div className="stage-six-topline">
        <span><i /> ПРОДОВЖЕННЯ РОЗСЛІДУВАННЯ</span>
        <span>ЕТАП 06 · НОВІ МАТЕРІАЛИ</span>
      </div>

      {view === "envelope" && (
        <div className="stage-six-card" role="dialog" aria-modal="true" aria-labelledby="stage-six-title">
          <div className="stage-six-card__classification">СЛУЖБОВЕ ПОВІДОМЛЕННЯ <span>///</span> CASE FILE 001</div>
          <div className="stage-six-card__seal" aria-hidden="true">06</div>
          <div className="stage-six-card__kicker">НАПАРНИК · АНДРІЙ</div>
          <h1 id="stage-six-title">Капітане, відкрийте конверт № 6</h1>
          <p>
            Ми переходимо до наступної частини розслідування. Візьміть шостий
            конверт і уважно ознайомтеся з усіма матеріалами, які в ньому містяться.
          </p>
          <p className="stage-six-card__note">
            Коли будете готові продовжити, поверніться до вебпомічника.
            На вас чекають чотири нові напрямки розслідування.
          </p>
          <div className="stage-six-card__footer">
            <span><i /> МАТЕРІАЛИ КОНВЕРТА № 6</span>
            <div className="stage-six-card__actions">
              <button type="button" className="stage-six-card__back" onClick={onBack}>
                Попередній етап
              </button>
              <button type="button" onClick={() => setView("board")}>
                Продовжити <span>→</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {view === "board" && (
        <div className="stage-six-board">
          <div className="stage-six-board__heading">
            <div className="stage-six-card__classification">РОБОЧА ПАНЕЛЬ СЛІДЧОГО <span>///</span> CASE FILE 001</div>
            <div className="stage-six-card__kicker">НАПАРНИК · АНДРІЙ</div>
            <h1>Оберіть напрямок розслідування</h1>
            <p>
              У матеріалах шостого конверта з'явилися нові зачіпки. Кожна з них
              відкриває окремий напрямок роботи. Обирайте будь-яке завдання та
              переходьте між ними у довільному порядку.
            </p>
          </div>

          {selectedTask ? (
            <article className="stage-six-task-detail" aria-labelledby="stage-six-task-title">
              <div className="stage-six-task-detail__topline">
                <span>ЗАВДАННЯ {selectedTask.number} / 04</span>
                <span>НОВИЙ НАПРЯМОК</span>
              </div>
              <div className="stage-six-task-detail__category">{selectedTask.category}</div>
              <h2 id="stage-six-task-title">{selectedTask.title}</h2>
              <p>{selectedTask.description}</p>
              {activeTask === 1 ? (
                <div className="stage-six-money-investigation">
                  <div className="stage-six-money-investigation__brief">
                    <div className="stage-six-money-investigation__brief-label">ОПЕРАТИВНЕ ПОВІДОМЛЕННЯ · АНДРІЙ</div>
                    <p>Капітане, Ковальчук обмінював значні суми, хоча його дружина стверджувала, що таких заощаджень у родини немає. Нам потрібно встановити можливе походження цих коштів.</p>
                    <p>Поки що маємо кілька робочих версій. Визначте, які напрямки слід відпрацювати. На цьому етапі ми лише плануємо слідчі та оперативні дії — результати перевірок надійдуть окремо.</p>
                  </div>
                  <div className="stage-six-money-investigation__section-heading">
                    <span>ПЛАН ВІДПРАЦЮВАННЯ</span><span>ОБЕРІТЬ НАПРЯМКИ ПЕРЕВІРКИ</span>
                  </div>
                  <div className="stage-six-money-directions">
                    <article className="stage-six-money-direction">
                      <div className="stage-six-money-direction__top"><span>01 / МАРШРУТ</span><span>ПЕРШОЧЕРГОВО</span></div>
                      <h3>Відпрацювати маршрут до торгового центру</h3>
                      <p>Встановити маршрут пересування Ковальчука перед обміном грошей, можливі зупинки та місця, де він міг із кимось зустрічатися.</p>
                      <div className="stage-six-money-direction__action"><strong>Процесуальна / оперативна дія</strong><span>Визначити камери зовнішнього спостереження на маршруті, невідкладно ініціювати збереження записів та підготувати запити на їх отримання.</span></div>
                      <button type="button" className={selectedMoneyDirections.includes("route") ? "is-selected" : ""} onClick={() => toggleMoneyDirection("route")}>{selectedMoneyDirections.includes("route") ? "Додано до плану ✓" : "Обрати напрямок →"}</button>
                    </article>
                    <article className="stage-six-money-direction">
                      <div className="stage-six-money-direction__top"><span>02 / ІНШІ ПРАВОПОРУШЕННЯ</span><span>РОБОЧА ВЕРСІЯ</span></div>
                      <h3>Перевірити можливу причетність до іншої протиправної діяльності</h3>
                      <p>З'ясувати, чи могли кошти бути пов'язані з діяльністю, не пов'язаною безпосередньо з основним провадженням.</p>
                      <div className="stage-six-money-direction__action"><strong>Процесуальна / оперативна дія</strong><span>Проаналізувати наявні матеріали та перевірити можливі зв'язки Ковальчука з особами, які фігурують в інших епізодах або провадженнях.</span></div>
                      <button type="button" className={selectedMoneyDirections.includes("offences") ? "is-selected" : ""} onClick={() => toggleMoneyDirection("offences")}>{selectedMoneyDirections.includes("offences") ? "Додано до плану ✓" : "Обрати напрямок →"}</button>
                    </article>
                    <article className="stage-six-money-direction">
                      <div className="stage-six-money-direction__top"><span>03 / КОЛО СПІЛКУВАННЯ</span><span>ОПИТУВАННЯ</span></div>
                      <h3>Встановити осіб, які могли передавати йому гроші</h3>
                      <p>Перевірити, чи мав Ковальчук фінансові домовленості з друзями, знайомими або іншими особами.</p>
                      <div className="stage-six-money-direction__action"><strong>Процесуальна / оперативна дія</strong><span>Встановити та опитати близьке оточення, друзів і колег щодо додаткових заробітків, позик, боргів або незвичних фінансових домовленостей.</span></div>
                      <button type="button" className={selectedMoneyDirections.includes("contacts") ? "is-selected" : ""} onClick={() => toggleMoneyDirection("contacts")}>{selectedMoneyDirections.includes("contacts") ? "Додано до плану ✓" : "Обрати напрямок →"}</button>
                    </article>
                    <article className="stage-six-money-direction">
                      <div className="stage-six-money-direction__top"><span>04 / ФІНАНСОВИЙ СТАН</span><span>АНАЛІЗ ДАНИХ</span></div>
                      <h3>Перевірити доходи та витрати Ковальчука</h3>
                      <p>Зіставити його офіційні доходи з майном, витратами та сумами, якими він оперував.</p>
                      <div className="stage-six-money-direction__action"><strong>Процесуальна / оперативна дія</strong><span>Зібрати доступні відомості про місце роботи, офіційні доходи, майно та фінансові зобов'язання; за наявності законних підстав — ініціювати отримання фінансових документів.</span></div>
                      <button type="button" className={selectedMoneyDirections.includes("finances") ? "is-selected" : ""} onClick={() => toggleMoneyDirection("finances")}>{selectedMoneyDirections.includes("finances") ? "Додано до плану ✓" : "Обрати напрямок →"}</button>
                    </article>
                    <article className="stage-six-money-direction">
                      <div className="stage-six-money-direction__top"><span>05 / БОРГИ ТА ЗОБОВ'ЯЗАННЯ</span><span>ДОДАТКОВА ВЕРСІЯ</span></div>
                      <h3>Перевірити можливі борги та фінансові домовленості</h3>
                      <p>Не виключено, що гроші були поверненням боргу, позикою або оплатою послуги, про яку близькі Ковальчука не знали.</p>
                      <div className="stage-six-money-direction__action"><strong>Процесуальна / оперативна дія</strong><span>Встановити можливих кредиторів і позичальників, перевірити відомі домовленості та з'ясувати, чи звертався Ковальчук до знайомих по фінансову допомогу.</span></div>
                      <button type="button" className={selectedMoneyDirections.includes("debts") ? "is-selected" : ""} onClick={() => toggleMoneyDirection("debts")}>{selectedMoneyDirections.includes("debts") ? "Додано до плану ✓" : "Обрати напрямок →"}</button>
                    </article>
                  </div>
                  <div className="stage-six-money-plan" aria-live="polite">
                    <div><strong>ПЛАН СЛІДЧОЇ ГРУПИ</strong><span>{selectedMoneyDirections.length ? `Обрано напрямків: ${selectedMoneyDirections.length} із 5` : "Поки що не обрано жодного напрямку"}</span></div>
                    <p>Можна обрати кілька напрямків або змінити свій вибір. Конкретні матеріали та результати перевірок будуть надані на наступних етапах.</p>
                  </div>
                  <RouteMapInvestigation />
                </div>
              ) : activeTask === 2 ? (
                <div className="stage-six-alibi-investigation">
                  <div className="stage-six-alibi-brief">
                    <div className="stage-six-money-investigation__brief-label">АНАЛІТИЧНА ЗАПИСКА · АНДРІЙ</div>
                    <p>Капітане, маємо два алібі, але рівень їхнього підтвердження різний. Бурого підтверджує товариш лише на словах. Малишев посилається на відео, надане його другом.</p>
                    <p>Обидва автомобілі були поза оглядом камер у критичний проміжок. Це не доводить причетності жодного з них — наше завдання оцінити, що саме підтверджено, а що ще потрібно перевірити.</p>
                  </div>
                  <div className="stage-six-alibi-section-title"><span>01 / АНАЛІЗ МАТЕРІАЛІВ</span><span>ВИЗНАЧТЕ СТАН КОЖНОГО ФАКТУ</span></div>
                  <div className="stage-six-alibi-evidence">
                    {ALIBI_EVIDENCE.map((item) => (
                      <article className="stage-six-alibi-evidence__card" key={item.id}>
                        <div className="stage-six-alibi-evidence__eyebrow">{item.person}</div>
                        <h3>{item.title}</h3><p>{item.detail}</p>
                        <div className="stage-six-alibi-evidence__choices" role="group" aria-label={item.title}>
                          <button type="button" className={alibiClassifications[item.id] === "verbal" ? "is-active" : ""} onClick={() => setAlibiClassifications((v) => ({ ...v, [item.id]: "verbal" }))}>Лише зі слів</button>
                          <button type="button" className={alibiClassifications[item.id] === "material" ? "is-active" : ""} onClick={() => setAlibiClassifications((v) => ({ ...v, [item.id]: "material" }))}>Є матеріальне підтвердження</button>
                          <button type="button" className={alibiClassifications[item.id] === "verify" ? "is-active" : ""} onClick={() => setAlibiClassifications((v) => ({ ...v, [item.id]: "verify" }))}>Потребує перевірки</button>
                        </div>
                      </article>
                    ))}
                  </div>
                  <div className="stage-six-alibi-progress"><strong>АНАЛІЗ МАТЕРІАЛІВ</strong><span>{ALIBI_EVIDENCE.filter((item) => alibiClassifications[item.id]).length} із 3 позицій оцінено</span></div>
                  <div className="stage-six-alibi-section-title"><span>02 / ПЛАН ПЕРЕВІРКИ</span><span>ОБЕРІТЬ ДІЇ СЛІДЧОЇ ГРУПИ</span></div>
                  <div className="stage-six-alibi-actions">
                    {Object.entries(ALIBI_ACTIONS).map(([id, action], index) => (
                      <article className="stage-six-alibi-action" key={id}>
                        <div className="stage-six-alibi-action__number">{String(index + 1).padStart(2, "0")} / СЛІДЧА ДІЯ</div>
                        <h3>{action.title}</h3><p>{action.details}</p>
                        <button type="button" className={selectedAlibiActions.includes(id) ? "is-selected" : ""} onClick={() => toggleAlibiAction(id)}>{selectedAlibiActions.includes(id) ? "Додано до блокнота ✓" : "Додати до плану →"}</button>
                      </article>
                    ))}
                  </div>
                  <div className="stage-six-alibi-summary" aria-live="polite">
                    <div><strong>ПРОМІЖНИЙ ВИСНОВОК</strong><span>{selectedAlibiActions.length} слідчих дій додано до блокнота</span></div>
                    <p>Усне підтвердження Бурого не рівнозначне відеоматеріалам щодо Малишева. Водночас наявність відео ще не означає, що воно охоплює весь потрібний проміжок або є достатнім без перевірки оригіналу.</p>
                    <p className="stage-six-alibi-summary__status">{hasAlibiPlan ? "АНАЛІЗ ЗАВЕРШЕНО · ПЛАН СФОРМОВАНО ✓" : "Щоб завершити завдання, оцініть усі три позиції та додайте хоча б одну слідчу дію."}</p>
                  </div>
                </div>
              ) : (
                <div className="stage-six-task-detail__placeholder">
                  <span className="stage-six-task-detail__placeholder-mark">///</span>
                  <div><strong>Матеріали готуються</strong><span>Інтерактивна частина цього завдання з’явиться тут пізніше.</span></div>
                </div>
              )}
              <button
                type="button"
                className="stage-six-board__back"
                onClick={() => setActiveTask(null)}
              >
                <span aria-hidden="true">←</span> Повернутися до всіх напрямків
              </button>
            </article>
          ) : (
            <>
              <div className="stage-six-task-grid">
                {investigationTasks.map((task) => (
                  <button
                    className={`stage-six-task ${((task.number === "01" && hasMoneyPlan) || (task.number === "02" && hasAlibiPlan)) ? "is-completed" : ""}`}
                    key={task.number}
                    type="button"
                    onClick={() => setActiveTask(Number(task.number))}
                    aria-label={`Відкрити завдання ${task.number}: ${task.title}`}
                  >
                    <span className="stage-six-task__topline">
                      <span>НАПРЯМОК {task.number}</span>
                      {((task.number === "01" && hasMoneyPlan) || (task.number === "02" && hasAlibiPlan)) ? (
                        <span className="stage-six-task__completed">ПЛАН СФОРМОВАН ✓</span>
                      ) : (
                        <span aria-hidden="true">↗</span>
                      )}
                    </span>
                    <span className="stage-six-task__category">{task.category}</span>
                    <span className="stage-six-task__title">{task.title}</span>
                    <span className="stage-six-task__description">{task.description}</span>
                    <span className="stage-six-task__open">ВІДКРИТИ ЗАВДАННЯ <span>→</span></span>
                  </button>
                ))}
              </div>
              <div className="stage-six-board__footer">
                <span><i /> ДОСТУПНІ ВСІ 4 НАПРЯМКИ · ПОРЯДОК ВИКОНАННЯ ВІЛЬНИЙ</span>
                <button type="button" onClick={() => setView("envelope")}>← До повідомлення Андрія</button>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  )
}
