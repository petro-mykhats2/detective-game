import { useEffect } from "react"
import RouteMapInvestigation from "../../scenes/StageSix/RouteMapInvestigation"
import "./RouteMapModal.css"

type RouteMapModalProps = { onClose: () => void }

export default function RouteMapModal({ onClose }: RouteMapModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [onClose])

  return (
    <div
      className="route-map-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="route-map-modal" role="dialog" aria-modal="true" aria-label="Картографічна система">
        <header className="route-map-modal__header">
          <div>
            <span>СЛУЖБОВИЙ ІНСТРУМЕНТ · CASE 001</span>
            <h2>Картографічна система</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Закрити карту">×</button>
        </header>
        <div className="route-map-modal__content">
          <RouteMapInvestigation />
        </div>
      </section>
    </div>
  )
}
