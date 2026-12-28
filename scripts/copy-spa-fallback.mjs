import { copyFileSync } from 'node:fs'

// GitHub Pages отдаёт 404.html для неизвестных путей.
// Копия index.html позволяет React Router открыть нужный экран.
copyFileSync('dist/index.html', 'dist/404.html')
