import "./globals.css";

export const metadata = {
  title: "Менеджер задач",
  description: "Личные задачи: создание, редактирование, статусы и канбан-доска",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
