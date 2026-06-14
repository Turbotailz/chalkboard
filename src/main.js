import './styles.css'
import { registerSW } from 'virtual:pwa-register'

registerSW({ immediate: true })

const STORAGE_KEY = 'chalkboard-message'
const SAVED_KEY = 'chalkboard-saved'

const display = document.getElementById('display')
const messageEl = document.getElementById('message')
const controls = document.getElementById('controls')
const messageInput = document.getElementById('message-input')
const hint = document.getElementById('hint')
const savedPanel = document.getElementById('saved-panel')
const savedList = document.getElementById('saved-list')
const savedEmpty = document.getElementById('saved-empty')

const btnShow = document.getElementById('btn-show')
const btnSave = document.getElementById('btn-save')
const btnSaved = document.getElementById('btn-saved')
const btnFullscreen = document.getElementById('btn-fullscreen')
const btnCloseSaved = document.getElementById('btn-close-saved')

let currentMessage = localStorage.getItem(STORAGE_KEY) ?? ''
let resizeObserver

function getSavedMessages() {
  try {
    const raw = localStorage.getItem(SAVED_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function setSavedMessages(messages) {
  localStorage.setItem(SAVED_KEY, JSON.stringify(messages))
}

function renderMessage() {
  messageEl.textContent = currentMessage
  fitMessageText()
  hint.classList.toggle('hidden', Boolean(currentMessage) || !controls.classList.contains('hidden'))
}

function fitMessageText() {
  if (!currentMessage) {
    messageEl.style.fontSize = ''
    return
  }

  const container = display
  const padding = 32
  const maxWidth = container.clientWidth - padding
  const maxHeight = container.clientHeight - padding

  if (maxWidth <= 0 || maxHeight <= 0) return

  let min = 12
  let max = Math.floor(Math.min(maxWidth, maxHeight))

  messageEl.style.fontSize = `${max}px`

  while (min < max) {
    const mid = Math.ceil((min + max) / 2)
    messageEl.style.fontSize = `${mid}px`

    const fits =
      messageEl.scrollWidth <= maxWidth && messageEl.scrollHeight <= maxHeight

    if (fits) {
      min = mid
    } else {
      max = mid - 1
    }
  }

  messageEl.style.fontSize = `${max}px`
}

function openEditor() {
  controls.classList.remove('hidden')
  controls.setAttribute('aria-hidden', 'false')
  hint.classList.add('hidden')
  messageInput.value = currentMessage
  messageInput.focus()
  messageInput.setSelectionRange(messageInput.value.length, messageInput.value.length)
}

function closeEditor() {
  controls.classList.add('hidden')
  controls.setAttribute('aria-hidden', 'true')
  currentMessage = messageInput.value.trim()
  localStorage.setItem(STORAGE_KEY, currentMessage)
  renderMessage()
}

function openSavedPanel() {
  renderSavedList()
  savedPanel.classList.remove('hidden')
  savedPanel.setAttribute('aria-hidden', 'false')
}

function closeSavedPanel() {
  savedPanel.classList.add('hidden')
  savedPanel.setAttribute('aria-hidden', 'true')
}

function renderSavedList() {
  const messages = getSavedMessages()
  savedList.replaceChildren()
  savedEmpty.classList.toggle('hidden', messages.length > 0)

  for (const item of messages) {
    const li = document.createElement('li')
    li.className = 'saved-item'

    const loadBtn = document.createElement('button')
    loadBtn.type = 'button'
    loadBtn.className = 'saved-item-text'
    loadBtn.textContent = item.text
    loadBtn.addEventListener('click', () => {
      currentMessage = item.text
      messageInput.value = item.text
      localStorage.setItem(STORAGE_KEY, currentMessage)
      renderMessage()
      closeSavedPanel()
      closeEditor()
    })

    const deleteBtn = document.createElement('button')
    deleteBtn.type = 'button'
    deleteBtn.className = 'saved-item-delete'
    deleteBtn.setAttribute('aria-label', 'Delete message')
    deleteBtn.textContent = '×'
    deleteBtn.addEventListener('click', (event) => {
      event.stopPropagation()
      setSavedMessages(getSavedMessages().filter((m) => m.id !== item.id))
      renderSavedList()
    })

    li.append(loadBtn, deleteBtn)
    savedList.append(li)
  }
}

function saveCurrentMessage() {
  const text = messageInput.value.trim()
  if (!text) return

  const messages = getSavedMessages()
  const exists = messages.some((m) => m.text === text)
  if (exists) return

  messages.unshift({
    id: crypto.randomUUID(),
    text,
    createdAt: Date.now(),
  })

  setSavedMessages(messages.slice(0, 20))
}

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen()
    } else {
      await document.exitFullscreen()
    }
  } catch {
    // Fullscreen may be blocked without a user gesture or on some platforms.
  }
}

display.addEventListener('click', () => {
  if (controls.classList.contains('hidden') && savedPanel.classList.contains('hidden')) {
    openEditor()
  }
})

btnShow.addEventListener('click', closeEditor)
btnSave.addEventListener('click', saveCurrentMessage)
btnSaved.addEventListener('click', openSavedPanel)
btnFullscreen.addEventListener('click', toggleFullscreen)
btnCloseSaved.addEventListener('click', closeSavedPanel)

savedPanel.addEventListener('click', (event) => {
  if (event.target === savedPanel) closeSavedPanel()
})

messageInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    closeEditor()
  }
  if (event.key === 'Escape') {
    closeEditor()
  }
})

window.addEventListener('resize', fitMessageText)
window.addEventListener('orientationchange', () => {
  requestAnimationFrame(fitMessageText)
})

document.addEventListener('fullscreenchange', fitMessageText)

resizeObserver = new ResizeObserver(fitMessageText)
resizeObserver.observe(display)

renderMessage()
