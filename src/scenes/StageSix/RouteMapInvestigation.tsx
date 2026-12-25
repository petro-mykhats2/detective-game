import { useRef, useState, type PointerEvent } from "react"
import "./RouteMapInvestigation.css"

type House = { x: number; y: number; w: number; h: number; number: string }

const houses: House[] = [
  { x: 90, y: 92, w: 42, h: 25, number: "12" }, { x: 150, y: 88, w: 36, h: 24, number: "14" },
  { x: 215, y: 92, w: 44, h: 27, number: "16" }, { x: 300, y: 78, w: 48, h: 28, number: "21" },
  { x: 375, y: 92, w: 38, h: 25, number: "23" }, { x: 450, y: 78, w: 46, h: 28, number: "25" },
  { x: 590, y: 85, w: 42, h: 27, number: "31" }, { x: 660, y: 100, w: 40, h: 25, number: "33" },
  { x: 755, y: 88, w: 48, h: 28, number: "35" }, { x: 90, y: 190, w: 42, h: 27, number: "18" },
  { x: 160, y: 185, w: 46, h: 27, number: "20" }, { x: 240, y: 190, w: 40, h: 25, number: "22" },
  { x: 320, y: 180, w: 44, h: 28, number: "24" }, { x: 395, y: 190, w: 42, h: 26, number: "26" },
  { x: 485, y: 180, w: 46, h: 27, number: "28" }, { x: 575, y: 190, w: 42, h: 25, number: "30" },
  { x: 665, y: 185, w: 46, h: 28, number: "32" }, { x: 755, y: 190, w: 42, h: 26, number: "34" },
  { x: 80, y: 330, w: 44, h: 27, number: "41" }, { x: 160, y: 340, w: 40, h: 25, number: "43" },
  { x: 240, y: 330, w: 46, h: 28, number: "45" }, { x: 330, y: 340, w: 42, h: 25, number: "47" },
  { x: 420, y: 330, w: 46, h: 27, number: "49" }, { x: 510, y: 340, w: 42, h: 25, number: "51" },
  { x: 600, y: 330, w: 46, h: 28, number: "53" }, { x: 690, y: 340, w: 42, h: 25, number: "55" },
  { x: 775, y: 330, w: 44, h: 27, number: "57" }, { x: 100, y: 500, w: 44, h: 26, number: "61" },
  { x: 185, y: 505, w: 42, h: 25, number: "63" }, { x: 275, y: 495, w: 46, h: 28, number: "65" },
  { x: 370, y: 505, w: 42, h: 25, number: "67" }, { x: 465, y: 495, w: 44, h: 27, number: "69" },
  { x: 560, y: 505, w: 42, h: 25, number: "71" }, { x: 650, y: 495, w: 46, h: 28, number: "73" },
  { x: 745, y: 505, w: 42, h: 25, number: "75" }, { x: 500, y: 245, w: 48, h: 29, number: "254" },
]

const streetPaths = [
  "M0 145 C180 130 300 150 430 140 S700 130 900 150",
  "M0 285 C160 270 270 300 430 285 S700 270 900 290",
  "M0 430 C180 415 300 445 460 430 S700 415 900 435",
  "M0 590 C180 575 300 605 460 590 S700 575 900 595",
  "M55 0 C70 130 45 250 65 360 S75 540 55 680",
  "M300 0 C280 150 320 250 300 360 S280 540 310 680",
  "M555 0 C535 130 570 250 550 360 S530 540 560 680",
  "M810 0 C790 150 825 250 805 360 S790 540 820 680",
  "M0 215 L900 215", "M0 365 L900 365", "M0 515 L900 515",
]

export default function RouteMapInvestigation() {
  const [expanded, setExpanded] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [selectedHouse, setSelectedHouse] = useState<string | null>(null)
  const drag = useRef<{ x: number; y: number; originX: number; originY: number } | null>(null)

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!expanded || event.button !== 0) return
    if ((event.target as Element).closest("[data-house]")) return
    drag.current = { x: event.clientX, y: event.clientY, originX: offset.x, originY: offset.y }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    setOffset({
      x: drag.current.originX + event.clientX - drag.current.x,
      y: drag.current.originY + event.clientY - drag.current.y,
    })
  }
  const stopDrag = () => { drag.current = null }

  return (
    <section className="route-map-investigation" aria-label="Картографічна перевірка маршруту Ковальчука">
      <div className="route-map-investigation__heading">
        <div>
          <span className="route-map-investigation__eyebrow">ДОДАТКОВА ПЕРЕВІРКА · КАМЕРИ 1105 / 3322</span>
          <h3>Ділянка між двома фіксаціями</h3>
          <p>Орієнтовне місце зупинки автомобіля Ковальчука. Збільште виділену ділянку, щоб оглянути вулиці та забудову.</p>
        </div>
        <span className="route-map-investigation__status">КАРТА МІСЦЕВОСТІ</span>
      </div>

      {!expanded ? (
        <button className="route-map-overview" type="button" onClick={() => setExpanded(true)} aria-label="Збільшити виділену ділянку карти">
          <svg viewBox="0 0 900 680" role="img" aria-label="Оглядова карта з виділеною ділянкою">
            <rect width="900" height="680" fill="#e9e6d8" />
            <path d="M0 80 C170 20 240 130 390 70 S680 30 900 100 L900 0 L0 0Z" fill="#d2e0bd" />
            <path d="M0 540 C170 490 230 600 390 550 S690 500 900 570 L900 680 L0 680Z" fill="#d5e5c4" />
            <path d="M0 330 C180 280 250 390 430 330 S700 280 900 350" fill="none" stroke="#9bc9df" strokeWidth="13" />
            <path d="M-20 440 C180 410 280 450 430 420 S700 390 920 420" fill="none" stroke="#e8c94e" strokeWidth="22" />
            <path d="M-20 440 C180 410 280 450 430 420 S700 390 920 420" fill="none" stroke="#fff1a0" strokeWidth="13" />
            {streetPaths.slice(0, 8).map((path) => <path key={path} d={path} fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" />)}
            <path d="M0 145 C180 130 300 150 430 140 S700 130 900 150" fill="none" stroke="#c4bca9" strokeWidth="2" />
            <path d="M0 285 C160 270 270 300 430 285 S700 270 900 290" fill="none" stroke="#c4bca9" strokeWidth="2" />
            <path d="M0 590 C180 575 300 605 460 590 S700 575 900 595" fill="none" stroke="#c4bca9" strokeWidth="2" />
            <rect x="365" y="215" width="270" height="255" fill="rgba(185,148,93,.13)" stroke="#a56d43" strokeWidth="4" strokeDasharray="12 8" />
            <circle cx="500" cy="340" r="8" fill="#a56d43" />
            <text x="500" y="500" textAnchor="middle" fill="#6f5940" fontSize="18" fontWeight="700">ЗБІЛЬШИТИ ДІЛЯНКУ</text>
          </svg>
          <span className="route-map-overview__zoom">ВІДКРИТИ ЗБІЛЬШЕНУ КАРТУ <b>↗</b></span>
        </button>
      ) : (
        <div className="route-map-detail">
          <div className="route-map-detail__toolbar">
            <span>ДЕТАЛЬНИЙ ПЛАН · УМОВНА АДРЕСНА СІТКА</span>
            <div className="route-map-detail__controls">
              <button type="button" onClick={() => setZoom((value) => Math.max(0.8, value - 0.2))} aria-label="Зменшити масштаб">−</button>
              <span>{Math.round(zoom * 100)}%</span>
              <button type="button" onClick={() => setZoom((value) => Math.min(2.4, value + 0.2))} aria-label="Збільшити масштаб">+</button>
              <button type="button" onClick={() => { setZoom(1); setOffset({ x: 0, y: 0 }) }}>Скинути</button>
              <button type="button" onClick={() => { setExpanded(false); setSelectedHouse(null) }}>← Огляд</button>
            </div>
          </div>
          <div className="route-map-detail__viewport" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={stopDrag} onPointerCancel={stopDrag} onWheel={(event) => setZoom((value) => Math.max(0.8, Math.min(2.4, value + (event.deltaY < 0 ? 0.1 : -0.1))))}>
            <svg viewBox="0 0 900 680" role="img" aria-label="Збільшена карта вулиць та будинків" style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})` }}>
              <rect width="900" height="680" fill="#eeeade" />
              <path d="M0 0 H900 V70 C740 100 650 60 510 92 S220 120 0 85Z" fill="#dce8c9" />
              <path d="M0 625 C160 580 280 660 430 620 S700 590 900 640 V680 H0Z" fill="#d9e8c7" />
              <path d="M0 45 C190 100 260 30 420 75 S700 110 900 55" fill="none" stroke="#a8d1df" strokeWidth="10" />
              {streetPaths.map((path) => <path key={path} d={path} fill="none" stroke="#c8c0af" strokeWidth="17" strokeLinecap="round" />)}
              {streetPaths.map((path) => <path key={`${path}-inner`} d={path} fill="none" stroke="#fffdf7" strokeWidth="12" strokeLinecap="round" />)}
              <path d="M-20 40 L920 650" stroke="#e6c94e" strokeWidth="18" fill="none" />
              <path d="M-20 40 L920 650" stroke="#fff0a0" strokeWidth="11" fill="none" />
              <g fill="#d8c6a6" stroke="#c3ad8b" strokeWidth="2">
                {houses.map((house) => <rect key={house.number} x={house.x} y={house.y} width={house.w} height={house.h} rx="2" />)}
              </g>
              <g fill="#8d806b" fontSize="12" fontFamily="Arial, sans-serif">
                {houses.map((house) => <text key={`label-${house.number}`} x={house.x + house.w / 2} y={house.y + house.h / 2 + 4} textAnchor="middle">{house.number}</text>)}
              </g>
              <g fill="#77766e" fontSize="17" fontWeight="600" fontFamily="Arial, sans-serif">
                <text x="130" y="260" transform="rotate(-4 130 260)">вул. Садова</text>
                <text x="570" y="315" transform="rotate(3 570 315)">вул. Польова</text>
                <text x="340" y="565" transform="rotate(-3 340 565)">вул. Тиха</text>
              </g>
              <g>
                <rect x="486" y="232" width="78" height="56" rx="5" fill="#b9945d" opacity=".18" stroke="#a56d43" strokeWidth="2" />
                <rect data-house="254" x="500" y="245" width="48" height="29" rx="3" fill="#d5b987" stroke="#8f6c43" strokeWidth="3" onClick={() => setSelectedHouse("254")} style={{ cursor: "pointer" }} />
                <text x="524" y="264" textAnchor="middle" fontSize="12" fill="#59452f" pointerEvents="none">254</text>
                <rect data-house="254" x="485" y="230" width="82" height="62" fill="transparent" onClick={() => setSelectedHouse("254")} style={{ cursor: "pointer" }} />
              </g>
            </svg>
          </div>
          <p className="route-map-detail__hint">Перетягуйте карту для огляду. Масштаб змінюється кнопками або колесом миші. Натисніть на будинок, щоб переглянути його картку.</p>
          {selectedHouse && (
            <div className="route-map-house-card">
              <button type="button" onClick={() => setSelectedHouse(null)} aria-label="Закрити картку">×</button>
              <span>ОБ'ЄКТ НА КАРТІ · ЖИТЛОВА ЗАБУДОВА</span>
              <strong>Будинок № 254</strong>
              <p>вул. Польова, 254 · приватний житловий будинок</p>
              <small>Відомості про власника не встановлені. Потребує окремої перевірки.</small>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
