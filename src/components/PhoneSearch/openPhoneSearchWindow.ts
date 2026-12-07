export function openPhoneSearchWindow() {
  const url = new URL(window.location.href)
  url.searchParams.set("tool", "phone-search")
  url.hash = ""
  window.open(url.toString(), "_blank", "noopener,noreferrer")
}
