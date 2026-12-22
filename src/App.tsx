import { useCallback, useEffect, useRef, useState } from "react"
import "./App.css"
import ChiefOffice from "./scenes/ChiefOffice/ChiefOffice"
import { introLines } from "./scenes/ChiefOffice/sceneData"
import StageOne from "./scenes/StageOne/StageOne"
import StageTwo from "./scenes/StageTwo/StageTwo"
import ThirdEnvelope from "./scenes/ThirdEnvelope/ThirdEnvelope"
import ChiefBriefing from "./scenes/ChiefBriefing/ChiefBriefing"
import MaterialsGuide from "./scenes/MaterialsGuide/MaterialsGuide"
import StageFour from "./scenes/StageFour/StageFour"
import FourthEnvelope from "./scenes/FourthEnvelope/FourthEnvelope"
import StageFourQuestions from "./scenes/StageFourQuestions/StageFourQuestions"
import StageFourContinuation from "./scenes/StageFourContinuation/StageFourContinuation"
import StageFiveEnvelope from "./scenes/StageFiveEnvelope/StageFiveEnvelope"
import StageSix from "./scenes/StageSix/StageSix"
import AssistantReview from "./scenes/AssistantReview/AssistantReview"
import WitnessCrossCheckScreen from "./scenes/AssistantReview/WitnessCrossCheck"
import InvestigatorNotebook from "./components/InvestigatorNotebook/InvestigatorNotebook"
import { InvestigatorNotebookProvider } from "./components/InvestigatorNotebook/InvestigatorNotebookContext"
import { VehicleSearchProvider } from "./components/VehicleSearch/VehicleSearchContext"
import VehicleSearchModal from "./components/VehicleSearch/VehicleSearchModal"
import PhoneSearchPage from "./components/PhoneSearch/PhoneSearchPage"
import InstagremApp from "./features/instagrem/InstagremApp"
import { isPhoneSearchUnlocked, PHONE_SEARCH_OPEN_EVENT } from "./components/PhoneSearch/openPhoneSearchWindow"
import DetectiveMenu from "./components/DetectiveMenu/DetectiveMenu"
import RouteMapModal from "./components/RouteMap/RouteMapModal"
import NotebookTestForm from "./components/InvestigatorNotebook/NotebookTestForm"
import { AudioManagerProvider, type AudioManagerValue } from "./audio/AudioManagerContext"

type Screen =
  | "start"
  | "intro"
  | "handoff"
  | "stage-one"
  | "stage-two"
  | "stage-three-briefing"
  | "stage-three-intro"
  | "materials-guide"
  | "stage-three"
  | "terminal"
  | "stage-four"
  | "fourth-envelope"
  | "stage-four-questions"
  | "stage-four-continuation"
  | "assistant-review"
  | "witness-cross-check"
  | "stage-five-envelope"
  | "stage-six"

const BACKGROUND_IMAGE = "/background.jpeg"
const STAGE_FIVE_BACKGROUND_IMAGE = "/background-2.jpeg"
const MUSIC_FILE = "/investigation-theme.mp3"
const INTRO_VOICE_FILE = "/audio/intro-01.mp3.mp3"

// НАЛАШТУВАННЯ ГУЧНОСТІ (значення від 0 до 1):
// MUSIC_VOLUME_NORMAL — гучність фонової музики до/після озвучки.
// MUSIC_VOLUME_DURING_VOICE — гучність музики, поки говорить диктор.
// Щоб музика звучала тихіше під голосом, зменшуй DURING_VOICE (наприклад, 0.08).
// Щоб вона звучала голосніше під голосом, збільшуй це значення (наприклад, 0.22).
// const MUSIC_VOLUME_NORMAL = 0.38;
const MUSIC_VOLUME_NORMAL = 0.98
const MUSIC_VOLUME_DURING_VOICE = 0.22
const MUSIC_DUCK_DURATION_MS = 800
const VOICE_VOLUME = 1

// ПАУЗА ПЕРЕД АВТОВІДТВОРЕННЯМ ВСТУПНОГО ГОЛОСУ (мс), окремо для пристроїв.
// Комп’ютер: 2500 = 2,5 секунди. Мобільний: 200 = 0,2 секунди, щоб зберегти дозвіл autoplay.
// Довший таймер на мобільних браузерах може блокувати автоматичний запуск звуку.
const INTRO_VOICE_DELAY_DESKTOP_MS = 2500
const INTRO_VOICE_DELAY_MOBILE_MS = 200

// Для всього вступу використовується один аудіофайл. Текст показується повністю,
// а рядки з'являються поступово; синхронізації по таймкодах немає.

const NOTE_KEY = "detective-case-notes-v1"
const REVIEW_STORAGE_KEY = "detective-assistant-review-v1"
const NOTEBOOK_STORAGE_KEY = "detective-investigation-notebook-v1"
const STAGE_FIVE_SCROLL_STORAGE_KEY = "detective-stage-five-scroll-v1"
const WITNESS_CROSS_CHECK_STORAGE_KEY = "detective-witness-cross-check-state-v1"
const WITNESS_CONTRADICTIONS_STORAGE_KEY = "detective-witness-contradictions-v1"

function resetGameProgressOnReload() {
  try {
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined
    const isReload = navigation?.type === "reload"

    if (!isReload) return

    // Тимчасовий режим тестування: після звичайного перезавантаження
    // завжди повертаємо гру на головний екран і очищаємо прогрес проходження.
    // Коли буде готова фінальна система збереження етапів, цей блок замінимо
    // на відновлення останнього підтвердженого етапу.
    localStorage.removeItem(NOTE_KEY)
    localStorage.removeItem(REVIEW_STORAGE_KEY)
    localStorage.removeItem(NOTEBOOK_STORAGE_KEY)
    localStorage.removeItem(STAGE_FIVE_SCROLL_STORAGE_KEY)
    localStorage.removeItem(WITNESS_CROSS_CHECK_STORAGE_KEY)
    localStorage.removeItem(WITNESS_CONTRADICTIONS_STORAGE_KEY)
  } catch {
    // Якщо API навігації або localStorage недоступні, старт гри не блокуємо.
  }
}

resetGameProgressOnReload()

function hasUnlockedStageFive() {
  try {
    const raw = localStorage.getItem(REVIEW_STORAGE_KEY)
    if (!raw) return false
    const parsed = JSON.parse(raw) as { stageFiveUnlocked?: boolean }
    return parsed.stageFiveUnlocked === true
  } catch {
    return false
  }
}

function shouldResumeWitnessCrossCheck() {
  try {
    const crossCheck = localStorage.getItem(WITNESS_CROSS_CHECK_STORAGE_KEY)
    const review = localStorage.getItem(REVIEW_STORAGE_KEY)
    const parsedCrossCheck = crossCheck ? JSON.parse(crossCheck) : null
    const parsedReview = review ? JSON.parse(review) : null
    return Boolean(parsedCrossCheck?.isOpen === true && parsedReview && parsedReview.stageFiveUnlocked !== true)
  } catch {
    return false
  }
}

function hasReviewState() {
  try {
    return Boolean(localStorage.getItem(REVIEW_STORAGE_KEY))
  } catch {
    return false
  }
}

export default function App() {
  const [screen, setScreen] = useState<Screen>(() =>
    hasUnlockedStageFive() ? "stage-five-envelope" : shouldResumeWitnessCrossCheck() ? "witness-cross-check" : hasReviewState() ? "assistant-review" : "start",
  )
  const [isPhoneSearchOpen, setIsPhoneSearchOpen] = useState(false)
  const [isInstagremOpen, setIsInstagremOpen] = useState(false)
  const [isRouteMapOpen, setIsRouteMapOpen] = useState(false)
  const [instagremProfileId, setInstagremProfileId] = useState<string | null>(null)
  const closePhoneSearch = useCallback(() => setIsPhoneSearchOpen(false), [])
  const [openVehicleSearchOnStageFourQuestions, setOpenVehicleSearchOnStageFourQuestions] = useState(false)

  useEffect(() => {
    const openInstagrem = (event: Event) => {
      const detail = (event as CustomEvent<{ profileId?: string }>).detail
      setInstagremProfileId(detail?.profileId ?? null)
      setIsInstagremOpen(true)
    }
    window.addEventListener("instagrem:open", openInstagrem)
    return () => window.removeEventListener("instagrem:open", openInstagrem)
  }, [])

  useEffect(() => {
    const openRouteMap = () => setIsRouteMapOpen(true)
    window.addEventListener("route-map:open", openRouteMap)
    return () => window.removeEventListener("route-map:open", openRouteMap)
  }, [])

  useEffect(() => {
    const openPhoneSearch = () => {
      if (isPhoneSearchUnlocked()) setIsPhoneSearchOpen(true)
    }
    window.addEventListener(PHONE_SEARCH_OPEN_EVENT, openPhoneSearch)
    return () => window.removeEventListener(PHONE_SEARCH_OPEN_EVENT, openPhoneSearch)
  }, [])

  function returnToVehicleDatabase() {
    setOpenVehicleSearchOnStageFourQuestions(true)
    setScreen("stage-four-questions")
  }
  const [musicEnabled, setMusicEnabled] = useState(true)
  const [audioBlocked, setAudioBlocked] = useState(false)
  const [voiceStatus, setVoiceStatus] = useState<
    "loading" | "playing" | "finished" | "unavailable"
  >("loading")
  const [note, setNote] = useState(() => {
    try {
      return localStorage.getItem(NOTE_KEY) ?? ""
    } catch {
      return ""
    }
  })
  const musicRef = useRef<HTMLAudioElement>(null)
  const voiceRef = useRef<HTMLAudioElement>(null)
  const voiceDelayRef = useRef<number | null>(null)
  const voiceEndedCallbackRef = useRef<(() => void) | null>(null)
  const musicFadeFrameRef = useRef<number | null>(null)

  useEffect(() => {
    const image = new Image()
    image.src = BACKGROUND_IMAGE

    const stageFiveImage = new Image()
    stageFiveImage.src = STAGE_FIVE_BACKGROUND_IMAGE
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(NOTE_KEY, note)
    } catch {
      /* Збереження може бути недоступним у приватному режимі. */
    }
  }, [note])

  useEffect(() => {
    const music = musicRef.current
    if (!music) return
    music.volume = MUSIC_VOLUME_NORMAL

    // Пробуємо запустити музику одразу при відкритті стартової сторінки.
    // Деякі браузери блокують autoplay зі звуком; кнопка звуку або «Почати розслідування»
    // повторить спробу після дії користувача.
    if (musicEnabled && screen !== "stage-three-briefing") {
      void music
        .play()
        .then(() => setAudioBlocked(false))
        .catch(() => setAudioBlocked(true))
    } else {
      // Під час брифінгу звучить окрема атмосфера кабінету — глобальну музику зупиняємо.
      music.pause()
    }
  }, [musicEnabled, screen])

  useEffect(
    () => () => {
      if (voiceDelayRef.current !== null)
        window.clearTimeout(voiceDelayRef.current)
    },
    [],
  )

  function beginInvestigation() {
    setVoiceStatus("loading")
    setScreen("intro")

    // Повторна спроба запуску музики в обробнику кліку обходить типове обмеження autoplay.
    if (musicEnabled && musicRef.current) {
      void musicRef.current
        .play()
        .then(() => setAudioBlocked(false))
        .catch(() => setAudioBlocked(true))
    }

    const voice = voiceRef.current
    if (!voice) {
      setVoiceStatus("unavailable")
      return
    }
    if (voiceDelayRef.current !== null)
      window.clearTimeout(voiceDelayRef.current)
    voice.pause()
    voice.currentTime = 0
    voice.volume = VOICE_VOLUME

    // Поки голос ще не почався, фонова музика звучить на звичайній гучності.
    const introDelay = window.matchMedia("(pointer: coarse)").matches
      ? INTRO_VOICE_DELAY_MOBILE_MS
      : INTRO_VOICE_DELAY_DESKTOP_MS
    voiceDelayRef.current = window.setTimeout(() => {
      if (musicRef.current && musicEnabled)
        musicRef.current.volume = MUSIC_VOLUME_DURING_VOICE
      void voice
        .play()
        .then(() => {
          setVoiceStatus("playing")
        })
        .catch(() => {
          if (musicRef.current) musicRef.current.volume = MUSIC_VOLUME_NORMAL
          // Якщо файл відсутній або браузер блокує звук, вступ лишається доступним як текст.
          setVoiceStatus("unavailable")
        })
    }, introDelay)
  }

  function handleVoiceEnded() {
    setVoiceStatus("finished")
    if (musicRef.current) musicRef.current.volume = MUSIC_VOLUME_NORMAL
  }

  function fadeMusicTo(targetVolume: number, durationMs = MUSIC_DUCK_DURATION_MS) {
    const music = musicRef.current
    if (!music) return

    if (musicFadeFrameRef.current !== null) {
      window.cancelAnimationFrame(musicFadeFrameRef.current)
    }

    const startVolume = music.volume
    const startTime = performance.now()

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs)
      music.volume = startVolume + (targetVolume - startVolume) * progress
      if (progress < 1) {
        musicFadeFrameRef.current = window.requestAnimationFrame(step)
      } else {
        musicFadeFrameRef.current = null
      }
    }

    musicFadeFrameRef.current = window.requestAnimationFrame(step)
  }

  function duckMusic(durationMs = MUSIC_DUCK_DURATION_MS, targetVolume = MUSIC_VOLUME_DURING_VOICE) {
    if (musicEnabled && musicRef.current) fadeMusicTo(targetVolume, durationMs)
  }

  function restoreMusic(durationMs = MUSIC_DUCK_DURATION_MS) {
    if (musicRef.current && musicEnabled) fadeMusicTo(MUSIC_VOLUME_NORMAL, durationMs)
  }

  async function playSharedVoice({ src, onStart, onEnded, duckDurationMs = MUSIC_DUCK_DURATION_MS, duckTargetVolume = MUSIC_VOLUME_DURING_VOICE }: {
    src: string
    onStart?: () => void
    onEnded?: () => void
    duckDurationMs?: number
    duckTargetVolume?: number
  }) {
    const voice = voiceRef.current
    if (!voice) return false

    voiceEndedCallbackRef.current = onEnded ?? null
    voice.pause()
    voice.currentTime = 0
    voice.src = src
    voice.volume = VOICE_VOLUME
    duckMusic(duckDurationMs, duckTargetVolume)

    try {
      await voice.play()
      onStart?.()
      return true
    } catch {
      voiceEndedCallbackRef.current = null
      restoreMusic()
      onEnded?.()
      return false
    }
  }

  function stopSharedVoice() {
    if (voiceRef.current) {
      voiceRef.current.pause()
      voiceRef.current.currentTime = 0
    }
    voiceEndedCallbackRef.current = null
    restoreMusic()
  }


  function continueToMaterials() {
    if (voiceDelayRef.current !== null)
      window.clearTimeout(voiceDelayRef.current)
    if (voiceRef.current) voiceRef.current.pause()
    if (musicRef.current) musicRef.current.volume = MUSIC_VOLUME_NORMAL
    setScreen("handoff")
  }

  async function toggleMusic() {
    // Під час сцени начальника використовується окрема фонова атмосфера.
    // Не запускаємо глобальну музику поверх неї.
    if (screen === "stage-three-briefing") return
    const next = !musicEnabled
    setMusicEnabled(next)
    const music = musicRef.current
    if (!music) return
    if (next) {
      music.volume =
        voiceStatus === "playing"
          ? MUSIC_VOLUME_DURING_VOICE
          : MUSIC_VOLUME_NORMAL
      try {
        await music.play()
        setAudioBlocked(false)
      } catch {
        setAudioBlocked(true)
      }
    } else {
      music.pause()
    }
  }

  return (
    <InvestigatorNotebookProvider>
      <AudioManagerProvider value={{ playVoice: playSharedVoice, stopVoice: stopSharedVoice, isVoicePlaying: () => Boolean(voiceRef.current && !voiceRef.current.paused), duckMusic, restoreMusic } satisfies AudioManagerValue}>
      <VehicleSearchProvider>
      <main className={`experience is-ready experience--${screen}`}>
      <div
        className="experience__background"
        style={{ backgroundImage: `url("${screen === "stage-five-envelope" || screen === "stage-six" ? STAGE_FIVE_BACKGROUND_IMAGE : BACKGROUND_IMAGE}")` }}
        aria-hidden="true"
      />
      <div className="experience__shade" aria-hidden="true" />
      <div className="film-grain" aria-hidden="true" />

      <DetectiveMenu />
      <InvestigatorNotebook />
      <VehicleSearchModal />

      {isPhoneSearchOpen && <PhoneSearchPage onClose={closePhoneSearch} />}
      {isInstagremOpen && <InstagremApp initialProfileId={instagremProfileId} onClose={() => setIsInstagremOpen(false)} />}
      {isRouteMapOpen && <RouteMapModal onClose={() => setIsRouteMapOpen(false)} />}

      {screen === "start" && (
        <section className="intro" aria-label="Початок гри">
          <div className="intro__classification">
            КРИМІНАЛЬНЕ РОЗСЛІДУВАННЯ <span>///</span> ДОСЬЄ № 001
          </div>
          <div className="intro__center">
            <div className="intro__overline">
              <span /> КОЖНА ДЕТАЛЬ МАЄ ЗНАЧЕННЯ
            </div>
            <h1 className="intro__title">
              Детектив<span>.</span>
            </h1>
            <p className="intro__subtitle">Істина прихована в деталях.</p>
            <button className="start-button" onClick={beginInvestigation}>
              <span>Почати розслідування</span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h13M13 6l6 6-6 6" />
              </svg>
            </button>
            {/* Тимчасова кнопка для тестування прямого переходу до службового брифінгу. Видаліть після тестів. */}
            <div className="intro__quick-links" aria-label="Швидкий доступ до етапів для тестування">
              <button className="briefing-test-button" onClick={() => setScreen("stage-three-briefing")}>
                ТЕСТ · СЛУЖБОВИЙ БРИФІНГ
              </button>
              <button className="briefing-test-button" onClick={() => setScreen("stage-four")}>
                ТЕСТ · ЕТАП 04
              </button>
              <button className="briefing-test-button" onClick={() => setScreen("witness-cross-check")}>
                ТЕСТ · ПЕРЕХРЕСНА ПЕРЕВІРКА
              </button>
              <button className="briefing-test-button" onClick={() => setScreen("stage-five-envelope")}>
                ТЕСТ · ЕТАП 05
              </button>
              <button className="briefing-test-button briefing-test-button--stage-six" onClick={() => setScreen("stage-six")}>
                ШВИДКИЙ ПЕРЕХІД · ЕТАП 06
              </button>
            </div>
            <NotebookTestForm />
          </div>
          <div className="intro__footer">
            <span>СИСТЕМА ГОТОВА ДО РОБОТИ</span>
            <span className="intro__footer-mark">
              <i /> CASE FILE / 001
            </span>
          </div>
        </section>
      )}

      {screen === "intro" && (
        <ChiefOffice
          lines={introLines}
          voiceStatus={voiceStatus}
          onContinue={continueToMaterials}
        />
      )}

      {screen === "handoff" && (
        <section className="handoff-screen" aria-label="Інструкція напарника">
          <div className="scene-topline">
            <span>
              <i /> ПОВІДОМЛЕННЯ ВІД НАПАРНИКА
            </span>
            <span>ЕТАП 01 · ПЕРВИННІ МАТЕРІАЛИ</span>
          </div>
          <div className="handoff-card">
            <img className="assistant-mark" src="/assistant-mark.png" />
            <div className="narration-kicker">КАПІТАНЕ МАРЧЕНКО, ДО УВАГИ</div>
            <h1>Почніть із матеріалів справи</h1>
            <p>
              Візьміть <strong>Конверт № 1</strong> із матеріалами справи та
              ознайомтеся з первинними документами: рапортом, протоколом допиту
              свідка Горбатюка та протоколом огляду місця події.
            </p>
            <p>
              Після вивчення зафіксуйте ключові факти у робочому терміналі. Не
              плутайте встановлені обставини з припущеннями.
            </p>
            <button
              className="start-button handoff-button"
              onClick={() => setScreen("stage-one")}
            >
              <span>Відкрити робочий термінал</span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h13M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </section>
      )}

      {screen === "stage-one" && (
        <StageOne
          onBack={() => setScreen("handoff")}
          onComplete={() => setScreen("stage-two")}
        />
      )}

      {screen === "stage-two" && (
        <StageTwo
          onBack={() => setScreen("stage-one")}
          onComplete={() => setScreen("stage-three-briefing")}
        />
      )}

      {screen === "stage-three-briefing" && (
        <ChiefBriefing onContinue={() => setScreen("stage-three-intro")} />
      )}

      {screen === "stage-three-intro" && (
        <ThirdEnvelope
            mode="intro"
            onBack={() => setScreen("stage-three-briefing")}
            onComplete={() => setScreen("materials-guide")}
          />
      )}

      {screen === "materials-guide" && (
        <MaterialsGuide
            onBack={() => setScreen("stage-three-intro")}
            onContinue={() => setScreen("stage-four")}
          />
      )}

      {screen === "stage-three" && (
        <ThirdEnvelope
            mode="choices"
            onBack={() => setScreen("stage-two")}
            onComplete={() => setScreen("terminal")}
          />
      )}

      {screen === "stage-four" && (
        <StageFour onComplete={() => setScreen("fourth-envelope")} />
      )}

      {screen === "fourth-envelope" && (
        <FourthEnvelope onContinue={() => setScreen("stage-four-questions")} />
      )}

      {screen === "stage-four-questions" && (
        <StageFourQuestions
          onBack={() => setScreen("fourth-envelope")}
          onContinue={() => setScreen("assistant-review")}
          autoOpenVehicleSearch={openVehicleSearchOnStageFourQuestions}
          onVehicleSearchAutoOpened={() => setOpenVehicleSearchOnStageFourQuestions(false)}
        />
      )}

      {screen === "assistant-review" && (
        <AssistantReview
          onBack={returnToVehicleDatabase}
          onOpenCrossCheck={() => setScreen("witness-cross-check")}
          onOpenStageFive={() => setScreen("stage-five-envelope")}
        />
      )}

      {screen === "witness-cross-check" && (
        <WitnessCrossCheckScreen
          onBack={() => setScreen("assistant-review")}
          onSuccess={() => {
            try {
              const raw = localStorage.getItem(REVIEW_STORAGE_KEY)
              const review = raw ? JSON.parse(raw) : null
              if (review) {
                localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify({ ...review, stageFiveUnlocked: true }))
              }
            } catch {
              // Перехід до наступного етапу не блокуємо через недоступне сховище.
            }
            setScreen("stage-five-envelope")
          }}
        />
      )}

      {screen === "stage-four-continuation" && (
        <StageFourContinuation
          onBack={() => setScreen("stage-four-questions")}
          onContinue={() => {
            if (hasUnlockedStageFive()) setScreen("stage-five-envelope")
            else setScreen("assistant-review")
          }}
        />
      )}

      {screen === "stage-five-envelope" && <StageFiveEnvelope onContinue={() => setScreen("stage-six")} />}

      {screen === "stage-six" && <StageSix onBack={() => setScreen("stage-five-envelope")} />}

      {screen === "terminal" && (
        <section className="terminal-screen" aria-label="Робочий термінал">
          <div className="scene-topline">
            <span>
              <i /> РОБОЧИЙ ТЕРМІНАЛ
            </span>
            <span>СПРАВА № 12026170010000456</span>
          </div>
          <div className="terminal-card">
            <div className="narration-kicker">ОСОБИСТІ НОТАТКИ СЛІДЧОГО</div>
            <h1>Зафіксуйте ключові факти</h1>
            <p className="terminal-instruction">
              Вивчіть документи з фізичного конверта № 1. Запишіть тут факти,
              які прямо підтверджені матеріалами, а питання та припущення
              позначайте окремо.
            </p>
            <label className="notes-label" htmlFor="case-notes">
              РОБОЧІ НОТАТКИ
            </label>
            <textarea
              id="case-notes"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Наприклад: що встановлено; хто повідомив про подію; які обставини потребують перевірки…"
              rows={7}
            />
            <div className="terminal-footer">
              <span>
                <i /> Нотатки автоматично зберігаються в цьому браузері
              </span>
              <button
                className="text-button"
                onClick={() => setScreen("handoff")}
              >
                До інструкції
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="experience__utilities">
        <button
          className={`sound-toggle ${musicEnabled ? "is-on" : "is-off"}`}
        onClick={toggleMusic}
        aria-label={
          musicEnabled ? "Вимкнути фонову музику" : "Увімкнути фонову музику"
        }
        title={
          audioBlocked && musicEnabled
            ? "Браузер заблокував автоматичний запуск звуку"
            : musicEnabled
              ? "Вимкнути фонову музику"
              : "Увімкнути фонову музику"
        }
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9v6h4l5 4V5L8 9H4Z" />
          {musicEnabled ? (
            <>
              <path d="M16 9a4 4 0 0 1 0 6" />
              <path d="M18.5 6.5a8 8 0 0 1 0 11" />
            </>
          ) : (
            <path d="m16 9 5 6m0-6-5 6" />
          )}
        </svg>
        <span>
          {audioBlocked && musicEnabled
            ? "НАТИСНІТЬ ДЛЯ ЗВУКУ"
            : musicEnabled
              ? "ФОНОВА МУЗИКА УВІМКНЕНА"
              : "ФОНОВА МУЗИКА ВИМКНЕНА"}
        </span>
      </button>

      <audio ref={musicRef} src={MUSIC_FILE} loop preload="auto" />
      <audio
        ref={voiceRef}
        src={INTRO_VOICE_FILE}
        onEnded={() => {
          const callback = voiceEndedCallbackRef.current
          voiceEndedCallbackRef.current = null
          if (callback) {
            restoreMusic()
            callback()
          } else {
            handleVoiceEnded()
          }
        }}
        onError={() => {
          voiceEndedCallbackRef.current = null
          setVoiceStatus("unavailable")
          restoreMusic()
        }}
        preload="auto"
      />
      </div>
      </main>
      </VehicleSearchProvider>
      </AudioManagerProvider>
    </InvestigatorNotebookProvider>
  )
}
