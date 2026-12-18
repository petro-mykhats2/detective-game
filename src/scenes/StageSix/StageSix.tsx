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
              <div className="stage-six-task-detail__placeholder">
                <span className="stage-six-task-detail__placeholder-mark">///</span>
                <div>
                  <strong>Матеріали готуються</strong>
                  <span>Інтерактивна частина цього завдання з'явиться тут пізніше.</span>
                </div>
              </div>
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
