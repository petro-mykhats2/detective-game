/**
 * INSTAGREM · БАЗА СОЦІАЛЬНИХ ЗВ'ЯЗКІВ
 *
 * Тут вручну редагуються підписники та підписки кожного акаунта.
 * У масивах вказуй ID запису з baza_danych_telefoniv.json (наприклад PHONE-001),
 * а не нікнейм. Так зв'язки не зламаються, якщо нік згодом зміниться.
 *
 * followers — хто підписаний НА ЦЬОГО користувача.
 * following — НА КОГО підписаний цей користувач.
 *
 * Приклад:
 * "PHONE-001": {
 *   followers: ["PHONE-002", "PHONE-003"],
 *   following: ["PHONE-002", "PHONE-008"],
 * },
 *
 * Не забудь підтримувати обидва боки зв'язку узгодженими вручну.
 * Порожні масиви навмисні: початкові зв'язки не вигадуються замість автора гри.
 */
export type RelationshipEntry = { followers: string[]; following: string[] }

export const relationships: Record<string, RelationshipEntry> = {
  "PHONE-001": {
    followers: ["PHONE-002", "PHONE-003", "PHONE-005", "PHONE-006", "PHONE-015", "PHONE-022", "PHONE-030"],
    following: ["PHONE-002", "PHONE-003", "PHONE-005", "PHONE-008", "PHONE-015", "PHONE-016", "PHONE-018", "PHONE-022", "PHONE-030"],
  }, // Ковальчук Ігор Васильович
  "PHONE-002": {
    followers: ["PHONE-001", "PHONE-005", "PHONE-013", "PHONE-022", "PHONE-034"],
    following: ["PHONE-001", "PHONE-005", "PHONE-013", "PHONE-016", "PHONE-018", "PHONE-022", "PHONE-034"],
  }, // Ковальчук Олена Володимирівна
  "PHONE-003": {
    followers: ["PHONE-001", "PHONE-005", "PHONE-008", "PHONE-009", "PHONE-015", "PHONE-023", "PHONE-025"],
    following: ["PHONE-001", "PHONE-005", "PHONE-008", "PHONE-009", "PHONE-015", "PHONE-016", "PHONE-023", "PHONE-025"],
  }, // Кравченко Денис Дмитрович
  "PHONE-005": {
    followers: ["PHONE-001", "PHONE-002", "PHONE-003", "PHONE-006", "PHONE-023"],
    following: ["PHONE-001", "PHONE-002", "PHONE-003", "PHONE-006", "PHONE-013", "PHONE-016", "PHONE-018", "PHONE-023"],
  }, // Світлична Ірина Олексіївна
  "PHONE-006": {
    followers: ["PHONE-005", "PHONE-015", "PHONE-026"],
    following: ["PHONE-001", "PHONE-005", "PHONE-015", "PHONE-026"],
  }, // Світличний Вадим Миколайович
  "PHONE-008": {
    followers: ["PHONE-001", "PHONE-003", "PHONE-009", "PHONE-026", "PHONE-032", "PHONE-036"],
    following: ["PHONE-003", "PHONE-009", "PHONE-026"],
  }, // Сидоренко Олег Миколайович
  "PHONE-009": {
    followers: ["PHONE-003", "PHONE-008", "PHONE-026", "PHONE-032", "PHONE-035", "PHONE-036"],
    following: ["PHONE-003", "PHONE-008", "PHONE-026"],
  }, // Коваленко Петро Іванович
  "PHONE-013": {
    followers: ["PHONE-002", "PHONE-005", "PHONE-023", "PHONE-025", "PHONE-034"],
    following: ["PHONE-002", "PHONE-016", "PHONE-018", "PHONE-034"],
  }, // Бондаренко Марина Олегівна
  "PHONE-015": {
    followers: ["PHONE-001", "PHONE-003", "PHONE-006", "PHONE-030"],
    following: ["PHONE-001", "PHONE-003", "PHONE-006", "PHONE-030"],
  }, // Ткаченко Віктор Сергійович
  "PHONE-016": {
    followers: ["PHONE-001", "PHONE-002", "PHONE-003", "PHONE-005", "PHONE-013", "PHONE-023", "PHONE-034", "PHONE-038"],
    following: [],
  }, // Фітнес-клуб «Спарта»
  "PHONE-018": {
    followers: ["PHONE-001", "PHONE-002", "PHONE-005", "PHONE-013", "PHONE-034"],
    following: [],
  }, // АТ «ДНІСТРОБАНК»
  "PHONE-022": {
    followers: ["PHONE-001", "PHONE-002"],
    following: ["PHONE-001", "PHONE-002"],
  }, // Ковальчук Роман Васильович
  "PHONE-023": {
    followers: ["PHONE-003", "PHONE-005", "PHONE-025", "PHONE-034"],
    following: ["PHONE-003", "PHONE-005", "PHONE-013", "PHONE-016", "PHONE-025", "PHONE-034"],
  }, // Мартинюк Світлана Олегівна
  "PHONE-025": {
    followers: ["PHONE-003", "PHONE-023"],
    following: ["PHONE-003", "PHONE-013", "PHONE-023"],
  }, // Лисенко Марина Дмитрівна
  "PHONE-026": {
    followers: ["PHONE-006", "PHONE-008", "PHONE-009", "PHONE-036"],
    following: ["PHONE-006", "PHONE-008", "PHONE-009", "PHONE-036"],
  }, // Горбатюк Олексій Олександрович
  "PHONE-030": {
    followers: ["PHONE-001", "PHONE-015", "PHONE-032"],
    following: ["PHONE-001", "PHONE-015", "PHONE-032"],
  }, // Мельник Олександр Павлович
  "PHONE-032": {
    followers: ["PHONE-030", "PHONE-036"],
    following: ["PHONE-008", "PHONE-009", "PHONE-030", "PHONE-036"],
  }, // Антоненко Сергій Юрійович
  "PHONE-034": {
    followers: ["PHONE-002", "PHONE-013", "PHONE-023"],
    following: ["PHONE-002", "PHONE-013", "PHONE-016", "PHONE-018", "PHONE-023"],
  }, // Руденко Наталія Ігорівна
  "PHONE-035": {
    followers: ["PHONE-036"],
    following: ["PHONE-009", "PHONE-036"],
  }, // Василюк Володимир Іванович
  "PHONE-036": {
    followers: ["PHONE-026", "PHONE-032", "PHONE-035"],
    following: ["PHONE-008", "PHONE-009", "PHONE-026", "PHONE-032", "PHONE-035"],
  }, // Демченко Іван Олегович
  "PHONE-038": {
    followers: [],
    following: ["PHONE-016"],
  }, // Коваленко Олег Вікторович
}
