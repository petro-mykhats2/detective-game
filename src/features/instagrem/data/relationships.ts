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
  "PHONE-001": { followers: [], following: [] }, // Ковальчук Ігор Васильович
  "PHONE-002": { followers: [], following: [] }, // Ковальчук Олена Володимирівна
  "PHONE-003": { followers: [], following: [] }, // Кравченко Денис Дмитрович
  "PHONE-005": { followers: [], following: [] }, // Світлична Ірина Олексіївна
  "PHONE-006": { followers: [], following: [] }, // Світличний Вадим Миколайович
  "PHONE-008": { followers: [], following: [] }, // Сидоренко Олег Миколайович
  "PHONE-009": { followers: [], following: [] }, // Коваленко Петро Іванович
  "PHONE-013": { followers: [], following: [] }, // Бондаренко Марина Олегівна
  "PHONE-015": { followers: [], following: [] }, // Ткаченко Віктор Сергійович
  "PHONE-016": { followers: [], following: [] }, // Фітнес-клуб «Спарта»
  "PHONE-018": { followers: [], following: [] }, // АТ «ДНІСТРОБАНК»
  "PHONE-022": { followers: [], following: [] }, // Ковальчук Роман Васильович
  "PHONE-023": { followers: [], following: [] }, // Мартинюк Світлана Олегівна
  "PHONE-025": { followers: [], following: [] }, // Лисенко Марина Дмитрівна
  "PHONE-026": { followers: [], following: [] }, // Горбатюк Олексій Олександрович
  "PHONE-030": { followers: [], following: [] }, // Мельник Олександр Павлович
  "PHONE-032": { followers: [], following: [] }, // Антоненко Сергій Юрійович
  "PHONE-034": { followers: [], following: [] }, // Руденко Наталія Ігорівна
  "PHONE-035": { followers: [], following: [] }, // Василюк Володимир Іванович
  "PHONE-036": { followers: [], following: [] }, // Демченко Іван Олегович
  "PHONE-038": { followers: [], following: [] }, // Коваленко Олег Вікторович
}
