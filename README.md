# My Money

Офлайн PWA для учёта ежемесячных расходов и планирования накоплений.

## Возможности

- Несколько источников дохода и остаток: сумма доходов − постоянные − разовые траты
- Постоянные и разовые расходы с категориями
- Свои категории с цветом и иконкой
- Цели накопления с расчётом ежемесячного взноса, в том числе с процентами по вкладу
- Фильтры расходов по месяцу и категории
- Все данные хранятся в IndexedDB и доступны без сети

## Запуск

```bash
npm install
npm run dev
```

Сборка и проверка production-версии:

```bash
npm run build
npm run preview
```

## GitHub Pages

Приложение публикуется на [https://eakomlev.github.io/my-money/](https://eakomlev.github.io/my-money/).

Сборка для Pages:

```bash
npm run build:pages
npm run preview:pages
```

Деплой выполняется автоматически workflow `.github/workflows/deploy-pages.yml` при пуше в `main`.
В настройках репозитория Pages должен быть выбран источник **GitHub Actions**.

## Стек

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Dexie.js (IndexedDB)
- vite-plugin-pwa
