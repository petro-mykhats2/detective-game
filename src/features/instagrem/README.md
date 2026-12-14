# Instagrem

Окрема ігрова соціальна мережа, що читає акаунти GramNet із `src/baza_danych_telefoniv.json`.

## Де що змінювати

- **Ніки та акаунти:** `src/baza_danych_telefoniv.json`, масив `socialProfiles`, запис із `platform: "GramNet"`. GramNet — стара назва платформи; у грі вона відображається як Instagrem.
- **Публічні профілі:** `src/features/instagrem/data/instagremData.ts`, масив `PUBLIC_PROFILE_IDS`. Наразі відкриті рівно сім потрібних профілів. Решта профілів приватні.
- **Підписники та підписки:** `src/features/instagrem/data/relationships.ts`. Додавай ID типу `PHONE-001` до `followers` або `following`. Коментар у файлі містить приклад.
- **Фото:** `public/instagrem/users/<username>/post-01.svg` та `post-02.svg`. Замінюй SVG власними JPG/PNG/WebP і за потреби онови шлях у `instagremData.ts`. Назви файлів можна залишити такими самими, якщо формат SVG збережено.
- **Підписи/біо тестових профілів:** `profileNotes` у `instagremData.ts`.

Приватні профілі не з'являються у стрічці та пошуку. Їх можна відкрити через зв'язок із підписниками/підписками після внесення відповідного ID у базу зв'язків.
