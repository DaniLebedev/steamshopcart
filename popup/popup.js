// popup.js - работает в popup окне

let games = [];
let gamelist = document.getElementById("games-container");
let btnget = document.querySelector(".btn-get");

// Функция для получения данных со страницы
async function getGamesFromPage() {
  try {
    // 1. Получаем активную вкладку
    const [tab] = await browser.tabs.query({
      active: true,
      currentWindow: true
    });

    console.log('Отправляем запрос в content.js для вкладки:', tab.id);

    // 2. Отправляем запрос в content.js
    const response = await browser.tabs.sendMessage(tab.id, {
      action: 'getPageInfo'
    });

    console.log('Получен ответ от content.js:', response);

    // 3. Обрабатываем ответ
    if (response.success) {
      // Сохраняем игры
      games = response.games.map((game, index) => ({
        id: index,
        name: game.name,
        pageId: game.id,
        price: game.price
      }));

      // Отображаем игры в popup
      displayGames();

      // Показываем информацию
      document.getElementById('status').textContent =
        `Найдено ${response.totalGames} игр на странице ${response.title}`;

    } else {
      document.getElementById('status').textContent = 'Не удалось получить данные';
    }

  } catch (error) {
    console.error('Ошибка:', error);
    document.getElementById('status').textContent =
      'Ошибка: ' + error.message;
  }
}

// Функция для поиска элемента по XPath
async function getElementByXPath(xpath) {
  try {
    const [tab] = await browser.tabs.query({
      active: true,
      currentWindow: true
    });

    const response = await browser.tabs.sendMessage(tab.id, {
      action: 'getElementByXPath',
      xpath: xpath
    });

    console.log('Результат поиска по XPath:', response);
    return response;

  } catch (error) {
    console.error('Ошибка:', error);
    return null;
  }
}

// Функция для отображения игр в popup
function displayGames() {

  let bufer = "";
  let sum = 0;
  let last = 0;

  if (!gamelist) return;

  // Очищаем контейнер
  gamelist.textContent = '';

  if (games.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'Игры не найдены';
    gamelist.appendChild(empty);
    return;
  }

  // Добавляем каждую игру
  games.forEach((game, index) => {
    sum += parseInt(game.price.replaceAll(' ', '').slice(0, -4));
    const item = document.createElement('div');
    item.className = 'game';
    item.dataset.index = String(index);
    const label = document.createElement('label');
    const heading = document.createElement('h1');
    heading.className = 'game-id';
    heading.textContent = `${game.id}: ${game.name}  ${game.price}`;
    label.appendChild(heading);
    item.appendChild(label);
    gamelist.appendChild(item);
    last = index;
  });
  last++;
  const totalItem = document.createElement('div');
  totalItem.className = 'game';
  totalItem.dataset.index = String(last);
  const totalLabel = document.createElement('label');
  const totalHeading = document.createElement('h1');
  totalHeading.className = 'game-id';
  totalHeading.textContent = `Итого: ${sum}₸`;
  totalLabel.appendChild(totalHeading);
  totalItem.appendChild(totalLabel);
  gamelist.appendChild(totalItem);
  games.forEach((game) => {
    bufer += `${game.id}: ${game.name}  ${game.price}\n`;
  });
  bufer += `Итого: ${sum}₸`;
  try {
    navigator.clipboard.writeText(bufer);
  }
  catch { }
}



// Функция ручного добавления игр (как у вас было)
function SetGames() {
  console.clear();
  games = [];

  for (let i = 0; i < 5; i++) {
    games.push({ id: i, name: `game ${i}` });
  }

  displayGames();
  console.log('Созданы игры:', games);
}

// Обработчик кнопки "Получить игры со страницы"
btnget.addEventListener("click", () => {
  getGamesFromPage();
});

// Обработчик кнопки "Создать тестовые игры" (если есть)
const btnSetGames = document.querySelector(".btn-set-games");
if (btnSetGames) {
  btnSetGames.addEventListener("click", SetGames);
}

// Загрузка при открытии popup
document.addEventListener('DOMContentLoaded', () => {
  // Показываем статус
  const status = document.getElementById('status');
  if (status) {
    status.textContent = 'Нажмите кнопку для получения игр';
  }

  // Если есть сохранённые игры, загружаем их
  loadGamesFromStorage();
});

// Сохранение игр в storage
async function saveGamesToStorage() {
  await browser.storage.local.set({ games: games });
  console.log('Игры сохранены в storage');
}

// Загрузка игр из storage
async function loadGamesFromStorage() {
  const result = await browser.storage.local.get('games');
  if (result.games) {
    games = result.games;
    displayGames();
    console.log('Игры загружены из storage:', games);
  }
}