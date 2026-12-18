import { useState } from "react"
import "./StageSix.css"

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

export default function StageSix({ onBack }: { onBack: () => void }) {
  const [view, setView] = useState<StageSixView>("envelope")
  const [activeTask, setActiveTask] = useState<number | null>(null)
  const [viewedCameraIds, setViewedCameraIds] = useState<string[]>([])
  const [routeReconstructed, setRouteReconstructed] = useState(false)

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
                    <p>Капітане, Ковальчук обмінював значні суми, хоча його дружина говорила, що таких заощаджень у родини немає. Треба з'ясувати, звідки в нього ці гроші.</p>
                    <p>За наявними даними, перед обміном Ковальчук приїжджав до торгового центру. Відновімо його маршрут за камерами спостереження. Запросіть записи з потрібних точок і зіставте їх.</p>
                  </div>
                  <div className="stage-six-money-investigation__section-heading">
                    <span>01 / ВІДЕОСПОСТЕРЕЖЕННЯ</span><span>ОБЕРІТЬ КАМЕРИ ДЛЯ ПЕРЕВІРКИ</span>
                  </div>
                  <div className="stage-six-camera-grid">
                    <article className="stage-six-camera">
                      <div className="stage-six-camera__number">CAM 01</div>
                      <div className="stage-six-camera__visual stage-six-camera__visual--street" aria-hidden="true"><span className="stage-six-camera__rec">● REC</span><span className="stage-six-camera__visual-code">STREET / 04</span></div>
                      <h3>Перехрестя біля центральної вулиці</h3>
                      <p>Міська камера. Перевіряємо, чи їхав автомобіль Ковальчука в напрямку торгового центру.</p>
                      {viewedCameraIds.includes("street") ? <div className="stage-six-camera__result"><strong>✓ ЗАПИС ПЕРЕГЛЯНУТО</strong><p>Зафіксовано автомобіль, схожий на автомобіль Ковальчука. Він рухається в бік торгового центру.</p></div> : <button type="button" onClick={() => setViewedCameraIds((ids) => [...ids, "street"])}>Запросити запис <span>→</span></button>}
                    </article>
                    <article className="stage-six-camera">
                      <div className="stage-six-camera__number">CAM 02</div>
                      <div className="stage-six-camera__visual stage-six-camera__visual--parking" aria-hidden="true"><span className="stage-six-camera__rec">● REC</span><span className="stage-six-camera__visual-code">PARKING / 02</span></div>
                      <h3>В'їзд на парковку торгового центру</h3>
                      <p>Камера на в'їзді до паркінгу. Встановлюємо, чи прибув Ковальчук на своєму автомобілі.</p>
                      {viewedCameraIds.includes("parking") ? <div className="stage-six-camera__result"><strong>✓ ЗАПИС ПЕРЕГЛЯНУТО</strong><p>Схожий автомобіль заїжджає на парковку. Час збігається з рухом на попередній камері.</p></div> : <button type="button" onClick={() => setViewedCameraIds((ids) => [...ids, "parking"])}>Запросити запис <span>→</span></button>}
                    </article>
                    <article className="stage-six-camera">
                      <div className="stage-six-camera__number">CAM 03</div>
                      <div className="stage-six-camera__visual stage-six-camera__visual--entrance" aria-hidden="true"><span className="stage-six-camera__rec">● REC</span><span className="stage-six-camera__visual-code">ENTRANCE / 01</span></div>
                      <h3>Головний вхід до торгового центру</h3>
                      <p>Камера біля входу. Перевіряємо, чи зустрічався Ковальчук із кимось після відвідування ТЦ.</p>
                      {viewedCameraIds.includes("entrance") ? <div className="stage-six-camera__result"><strong>✓ ЗАПИС ПЕРЕГЛЯНУТО</strong><p>Ковальчук виходить із торгового центру та зустрічається з невідомим чоловіком. Деталей розмови не розібрати.</p></div> : <button type="button" onClick={() => setViewedCameraIds((ids) => [...ids, "entrance"])}>Запросити запис <span>→</span></button>}
                    </article>
                  </div>
                  {viewedCameraIds.length === 3 && !routeReconstructed && <div className="stage-six-route-action"><div><strong>Усі три записи отримано</strong><span>Зіставте час і напрямок руху автомобіля.</span></div><button type="button" onClick={() => setRouteReconstructed(true)}>Зіставити записи <span>→</span></button></div>}
                  {routeReconstructed && <div className="stage-six-route-result" aria-live="polite">
                    <div className="stage-six-route-result__label">02 / РЕЗУЛЬТАТ ВІДПРАЦЮВАННЯ</div>
                    <h3>Маршрут Ковальчука підтверджено</h3>
                    <ol>
                      <li><span>01</span><div><strong>Міська вулиця</strong><small>Автомобіль рухається в напрямку торгового центру.</small></div></li>
                      <li><span>02</span><div><strong>Парковка торгового центру</strong><small>Автомобіль заїжджає на територію паркінгу.</small></div></li>
                      <li><span>03</span><div><strong>Головний вхід</strong><small>Після відвідування ТЦ Ковальчук зустрічається з невідомим чоловіком.</small></div></li>
                    </ol>
                    <div className="stage-six-route-result__conclusion"><strong>НОВА ЗАЧІПКА</strong><p>Запис підтверджує зустріч, але не дає змоги встановити особу чоловіка або побачити, що саме відбувалося між ними. Потрібен додатковий доказ. Матеріали наступного конверта можуть допомогти встановити особу незнайомця.</p></div>
                  </div>}
                </div>
              ) : (
                <div className="stage-six-task-detail__placeholder">
                  <span className="stage-six-task-detail__placeholder-mark">///</span>
                  <div><strong>Матеріали готуються</strong><span>Інтерактивна частина цього завдання з'явиться тут пізніше.</span></div>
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
                    className="stage-six-task"
                    key={task.number}
                    type="button"
                    onClick={() => setActiveTask(Number(task.number))}
                    aria-label={`Відкрити завдання ${task.number}: ${task.title}`}
                  >
                    <span className="stage-six-task__topline">
                      <span>НАПРЯМОК {task.number}</span>
                      <span aria-hidden="true">↗</span>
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
