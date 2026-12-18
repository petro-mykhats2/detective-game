import "./StageSix.css"

export default function StageSix({ onBack }: { onBack: () => void }) {
  return (
    <section className="stage-six-screen" aria-label="Шостий етап розслідування">
      <div className="stage-six-topline">
        <span><i /> ПРОДОВЖЕННЯ РОЗСЛІДУВАННЯ</span>
        <span>ЕТАП 06 · НОВІ МАТЕРІАЛИ</span>
      </div>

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
          Подальший хід розслідування відкриється тут.
        </p>
        <div className="stage-six-card__footer">
          <span><i /> ОЧІКУЄМО НА ОЗНАЙОМЛЕННЯ З МАТЕРІАЛАМИ</span>
          <button type="button" onClick={onBack}>Повернутися до попереднього етапу <span>↗</span></button>
        </div>
      </div>
    </section>
  )
}
