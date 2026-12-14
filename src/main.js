import './style.css'

const STORAGE_KEY = 'plant-care-server-url'

document.querySelector('#app').innerHTML = `
  <div class="container">
    <h1>Календарь ухода за растениями</h1>

    <section class="server-settings">
      <h2>Подключение к серверу</h2>

      <div class="server-row">
        <input
          id="server-url"
          type="text"
          placeholder="http://localhost:8000"
        >

        <button id="save-server">
          Сохранить
        </button>
      </div>

      <p id="server-status"></p>
    </section>

    <section class="add-plant">
      <h2>Добавить растение</h2>

      <form id="plant-form">
        <input
          id="plant-name"
          type="text"
          placeholder="Название растения"
          required
        >

        <input
          id="plant-interval"
          type="number"
          min="1"
          max="365"
          value="7"
          required
        >

        <button type="submit">
          Добавить растение
        </button>
      </form>
    </section>

    <section>
      <div class="plants-header">
        <h2>Мои растения</h2>

        <button id="refresh">
          Обновить
        </button>
      </div>

      <div id="plants"></div>
    </section>
  </div>
`

const serverUrlInput = document.querySelector('#server-url')
const serverStatus = document.querySelector('#server-status')
const plantsContainer = document.querySelector('#plants')

serverUrlInput.value = localStorage.getItem(STORAGE_KEY) || ''

function getServerUrl() {
  return serverUrlInput.value.trim().replace(/\/$/, '')
}

function saveServerUrl() {
  const url = getServerUrl()

  localStorage.setItem(STORAGE_KEY, url)

  serverStatus.textContent = `Адрес сервера сохранён: ${url}`

  loadPlants()
}

async function loadPlants() {
  const serverUrl = getServerUrl()

  if (!serverUrl) {
    plantsContainer.innerHTML =
      '<p class="message">Укажите адрес сервера.</p>'
    return
  }

  try {
    const response = await fetch(`${serverUrl}/api/plants`)

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const plants = await response.json()

    renderPlants(plants)

    serverStatus.textContent = 'Соединение с сервером установлено'
    serverStatus.className = 'success'
  } catch (error) {
    serverStatus.textContent =
      `Ошибка подключения к серверу: ${error.message}`

    serverStatus.className = 'error'

    plantsContainer.innerHTML =
      '<p class="message">Не удалось загрузить растения.</p>'
  }
}

function renderPlants(plants) {
  if (plants.length === 0) {
    plantsContainer.innerHTML =
      '<p class="message">Растений пока нет.</p>'
    return
  }

  plantsContainer.innerHTML = plants
    .map(
      (plant) => `
        <div class="plant-card">
          <h3>${escapeHtml(plant.name)}</h3>

          <p>
            Интервал полива:
            <strong>${plant.watering_interval_days} дн.</strong>
          </p>

          <p>
            Последний полив:
            <strong>${plant.last_watered}</strong>
          </p>

          <p>
            Следующий полив:
            <strong>${plant.next_watering}</strong>
          </p>

          <div class="actions">
            <button
              class="water-button"
              data-id="${plant.id}"
            >
              Полито
            </button>

            <button
              class="delete-button"
              data-id="${plant.id}"
            >
              Удалить
            </button>
          </div>
        </div>
      `,
    )
    .join('')

  document
    .querySelectorAll('.water-button')
    .forEach((button) => {
      button.addEventListener('click', () =>
        waterPlant(button.dataset.id),
      )
    })

  document
    .querySelectorAll('.delete-button')
    .forEach((button) => {
      button.addEventListener('click', () =>
        deletePlant(button.dataset.id),
      )
    })
}

async function addPlant(event) {
  event.preventDefault()

  const serverUrl = getServerUrl()

  if (!serverUrl) {
    alert('Сначала укажите адрес сервера')
    return
  }

  const name = document.querySelector('#plant-name').value.trim()

  const interval = Number(
    document.querySelector('#plant-interval').value,
  )

  try {
    const response = await fetch(`${serverUrl}/api/plants`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },

      body: JSON.stringify({
        name,
        watering_interval_days: interval,
      }),
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    event.target.reset()

    document.querySelector('#plant-interval').value = 7

    await loadPlants()
  } catch (error) {
    alert(`Ошибка добавления растения: ${error.message}`)
  }
}

async function waterPlant(id) {
  const serverUrl = getServerUrl()

  try {
    const response = await fetch(
      `${serverUrl}/api/plants/${id}/water`,
      {
        method: 'POST',
      },
    )

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    await loadPlants()
  } catch (error) {
    alert(`Ошибка выполнения полива: ${error.message}`)
  }
}

async function deletePlant(id) {
  const serverUrl = getServerUrl()

  try {
    const response = await fetch(
      `${serverUrl}/api/plants/${id}`,
      {
        method: 'DELETE',
      },
    )

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    await loadPlants()
  } catch (error) {
    alert(`Ошибка удаления растения: ${error.message}`)
  }
}

function escapeHtml(text) {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

document
  .querySelector('#save-server')
  .addEventListener('click', saveServerUrl)

document
  .querySelector('#refresh')
  .addEventListener('click', loadPlants)

document
  .querySelector('#plant-form')
  .addEventListener('submit', addPlant)

if (serverUrlInput.value) {
  loadPlants()
}
