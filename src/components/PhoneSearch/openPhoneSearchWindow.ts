export const PHONE_SEARCH_UNLOCKED_KEY = "detective-phone-search-unlocked-v1"
export const PHONE_SEARCH_UNLOCKED_EVENT = "detective-phone-search-unlocked"

export function isPhoneSearchUnlocked() {
  try {
    return window.localStorage.getItem(PHONE_SEARCH_UNLOCKED_KEY) === "true"
  } catch {
    return false
  }
}

export function unlockPhoneSearch() {
  try {
    window.localStorage.setItem(PHONE_SEARCH_UNLOCKED_KEY, "true")
    window.dispatchEvent(new Event(PHONE_SEARCH_UNLOCKED_EVENT))
  } catch {
    // Якщо сховище недоступне, відкриття інструмента не повинно ламати гру.
  }
}

export const PHONE_SEARCH_OPEN_EVENT = "detective-phone-search-open"

export function openPhoneSearchWindow() {
  if (!isPhoneSearchUnlocked()) return
  window.dispatchEvent(new Event(PHONE_SEARCH_OPEN_EVENT))
}
