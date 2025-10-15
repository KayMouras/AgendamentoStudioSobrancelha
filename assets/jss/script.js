// ===== CONFIGURAÇÕES =====
const DAYS = ["Terça", "Quarta", "Quinta", "Sexta", "Sábado"]
const HOURS = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"]

// ===== FUNÇÕES DE ARMAZENAMENTO =====
function getBookings() {
  const bookings = localStorage.getItem("bookings")
  return bookings ? JSON.parse(bookings) : {}
}

function saveBookings(bookings) {
  localStorage.setItem("bookings", JSON.stringify(bookings))
}

function getLastReset() {
  return localStorage.getItem("lastReset")
}

function setLastReset(date) {
  localStorage.setItem("lastReset", date)
}

// ===== RESET AUTOMÁTICO (TODA TERÇA-FEIRA) =====
function checkAndResetSchedule() {
  const now = new Date()
  const lastReset = getLastReset()

  // Verifica se é terça-feira (dia 2 da semana)
  const isTuesday = now.getDay() === 2

  if (lastReset) {
    const lastResetDate = new Date(lastReset)
    const daysSinceReset = Math.floor((now - lastResetDate) / (1000 * 60 * 60 * 24))

    // Se passou mais de 7 dias E é terça-feira, reseta
    if (daysSinceReset >= 7 && isTuesday) {
      localStorage.removeItem("bookings")
      setLastReset(now.toISOString())
      console.log("[v0] Agendamentos resetados automaticamente (nova semana)")
    }
  } else {
    // Primeira vez usando o sistema
    setLastReset(now.toISOString())
  }
}

// ===== CRIAR TABELA DE HORÁRIOS =====
function createScheduleTable() {
  const scheduleTable = document.getElementById("scheduleTable")
  if (!scheduleTable) return

  checkAndResetSchedule()
  const bookings = getBookings()

  // Cabeçalho vazio (canto superior esquerdo)
  const emptyHeader = document.createElement("div")
  emptyHeader.className = "schedule-header"
  emptyHeader.textContent = "Horário"
  scheduleTable.appendChild(emptyHeader)

  // Cabeçalhos dos dias
  DAYS.forEach((day) => {
    const header = document.createElement("div")
    header.className = "schedule-header"
    header.textContent = day
    scheduleTable.appendChild(header)
  })

  // Linhas de horários
  HOURS.forEach((hour) => {
    // Coluna de horário
    const timeCell = document.createElement("div")
    timeCell.className = "schedule-time"
    timeCell.textContent = hour
    scheduleTable.appendChild(timeCell)

    // Células de agendamento para cada dia
    DAYS.forEach((day) => {
      const slot = document.createElement("div")
      const slotKey = `${day}-${hour}`

      if (bookings[slotKey]) {
        slot.className = "schedule-slot booked"
        slot.textContent = "FECHADO"
      } else {
        slot.className = "schedule-slot available"
        slot.textContent = "VAGA"
        slot.onclick = () => openBookingModal(day, hour)
      }

      scheduleTable.appendChild(slot)
    })
  })
}

// ===== MODAL DE AGENDAMENTO =====
let selectedDay = ""
let selectedHour = ""

function openBookingModal(day, hour) {
  selectedDay = day
  selectedHour = hour

  const modal = document.getElementById("bookingModal")
  const selectedSlot = document.getElementById("selectedSlot")

  selectedSlot.textContent = `${day} às ${hour}`
  modal.style.display = "block"
}

function closeBookingModal() {
  const modal = document.getElementById("bookingModal")
  modal.style.display = "none"
  document.getElementById("bookingForm").reset()
}

// ===== CONFIRMAR AGENDAMENTO =====
function confirmBooking(event) {
  event.preventDefault()

  const name = document.getElementById("clientName").value
  const phone = document.getElementById("clientPhone").value

  console.log("[v0] Confirmando agendamento...")
  console.log("[v0] Nome:", name)
  console.log("[v0] Telefone:", phone)
  console.log("[v0] Dia:", selectedDay)
  console.log("[v0] Hora:", selectedHour)

  if (!name || !phone) {
    alert("Por favor, preencha todos os campos!")
    return
  }

  const bookings = getBookings()
  const slotKey = `${selectedDay}-${selectedHour}`

  bookings[slotKey] = {
    name: name,
    phone: phone,
    day: selectedDay,
    hour: selectedHour,
    date: new Date().toISOString(),
  }

  console.log("[v0] Salvando agendamento com chave:", slotKey)
  console.log("[v0] Dados do agendamento:", bookings[slotKey])

  saveBookings(bookings)

  const savedBookings = getBookings()
  console.log("[v0] Agendamentos após salvar:", savedBookings)
  console.log("[v0] Total de agendamentos salvos:", Object.keys(savedBookings).length)

  closeBookingModal()

  // Recarregar tabela
  document.getElementById("scheduleTable").innerHTML = ""
  createScheduleTable()

  alert("Agendamento confirmado com sucesso! ✨")
}

// ===== PAINEL DO PROFISSIONAL =====
function loadProfessionalData() {
  console.log("[v0] ========== INICIANDO CARREGAMENTO DO PAINEL ==========")
  console.log("[v0] Carregando dados do profissional...")

  checkAndResetSchedule()
  const bookings = getBookings()

  console.log("[v0] Dados brutos do localStorage:", localStorage.getItem("bookings"))
  console.log("[v0] Agendamentos parseados:", bookings)
  console.log("[v0] Tipo de dados:", typeof bookings)
  console.log("[v0] É um objeto?", bookings !== null && typeof bookings === "object")
  console.log("[v0] Chaves encontradas:", Object.keys(bookings))

  const bookingsList = document.getElementById("bookingsList")

  if (!bookingsList) {
    console.log("[v0] ERRO: Elemento bookingsList não encontrado!")
    return
  }

  const bookingsArray = Object.values(bookings)
  console.log("[v0] Array de agendamentos:", bookingsArray)
  console.log("[v0] Total de agendamentos:", bookingsArray.length)

  // Atualizar estatísticas
  document.getElementById("totalBookings").textContent = bookingsArray.length

  // Agendamentos de hoje
  const today = new Date().toLocaleDateString("pt-BR", { weekday: "long" })
  const todayBookings = bookingsArray.filter((b) => b.day.toLowerCase() === today.toLowerCase())
  document.getElementById("todayBookings").textContent = todayBookings.length

  // Agendamentos da semana
  document.getElementById("weekBookings").textContent = bookingsArray.length

  createWeekOverview(bookings)

  // Listar agendamentos
  if (bookingsArray.length === 0) {
    console.log("[v0] Nenhum agendamento encontrado, mostrando estado vazio")
    bookingsList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📅</div>
                <p>Nenhum agendamento no momento</p>
                <small style="color: #666; margin-top: 8px;">Os agendamentos aparecerão aqui quando os clientes agendarem</small>
            </div>
        `
    return
  }

  // Ordenar por dia e hora
  const dayOrder = { Terça: 0, Quarta: 1, Quinta: 2, Sexta: 3, Sábado: 4 }
  bookingsArray.sort((a, b) => {
    if (dayOrder[a.day] !== dayOrder[b.day]) {
      return dayOrder[a.day] - dayOrder[b.day]
    }
    return a.hour.localeCompare(b.hour)
  })

  bookingsList.innerHTML = ""
  bookingsArray.forEach((booking, index) => {
    console.log(`[v0] Criando item ${index + 1}:`, booking)
    const item = document.createElement("div")
    item.className = "booking-item"
    item.innerHTML = `
            <div class="booking-info">
                <h3>${booking.name}</h3>
                <p>📞 ${booking.phone}</p>
                <p style="color: #666; font-size: 0.9rem; margin-top: 4px;">
                    Agendado em: ${new Date(booking.date).toLocaleDateString("pt-BR")} às ${new Date(booking.date).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                </p>
            </div>
            <div class="booking-time">
                <strong>${booking.day}</strong><br>
                ${booking.hour}
            </div>
            <button class="btn-delete" onclick="deleteBooking('${booking.day}', '${booking.hour}')">
                Excluir
            </button>
        `
    bookingsList.appendChild(item)
  })

  console.log("[v0] ========== CARREGAMENTO CONCLUÍDO ==========")
}

function deleteBooking(day, hour) {
  if (!confirm("Deseja realmente excluir este agendamento?")) {
    return
  }

  const bookings = getBookings()
  const slotKey = `${day}-${hour}`
  delete bookings[slotKey]
  saveBookings(bookings)

  loadProfessionalData()
}

function clearAllBookings() {
  if (!confirm("Deseja realmente limpar TODOS os agendamentos?")) {
    return
  }

  localStorage.removeItem("bookings")
  loadProfessionalData()
}

// ===== NOVA FUNÇÃO DE LOGIN =====
function checkPassword(event) {
  event.preventDefault()
  console.log("[v0] Verificando senha...")
  const password = document.getElementById("password").value
  console.log("[v0] Senha digitada:", password)

  // Senha padrão: 1234 (você pode mudar aqui)
  if (password === "1234") {
    console.log("[v0] Senha correta! Fazendo login...")
    sessionStorage.setItem("professionalLoggedIn", "true")
    showProfessionalPanel()
  } else {
    console.log("[v0] Senha incorreta!")
    alert("Senha incorreta! Tente novamente.")
    document.getElementById("password").value = ""
    document.getElementById("password").focus()
  }
}

function showProfessionalPanel() {
  console.log("[v0] ========== MOSTRANDO PAINEL PROFISSIONAL ==========")
  const loginModal = document.getElementById("loginModal")
  const professionalPanel = document.getElementById("professionalPanel")

  console.log("[v0] loginModal encontrado:", !!loginModal)
  console.log("[v0] professionalPanel encontrado:", !!professionalPanel)

  if (loginModal) {
    loginModal.style.display = "none"
    console.log("[v0] Modal de login ocultado")
  }

  if (professionalPanel) {
    professionalPanel.style.display = "block"
    console.log("[v0] Painel profissional exibido")
  }

  console.log("[v0] Carregando dados do profissional...")
  loadProfessionalData()
}

// ===== NOVA FUNÇÃO PARA CRIAR VISÃO GERAL DA SEMANA =====
function createWeekOverview(bookings) {
  console.log("[v0] ========== CRIANDO VISÃO GERAL DA SEMANA ==========")
  console.log("[v0] Agendamentos recebidos:", bookings)

  const weekOverview = document.getElementById("weekOverview")
  if (!weekOverview) {
    console.log("[v0] ERRO: Elemento weekOverview não encontrado!")
    return
  }

  weekOverview.innerHTML = ""

  DAYS.forEach((day) => {
    console.log(`[v0] Processando dia: ${day}`)
    const daySection = document.createElement("div")
    daySection.className = "day-section"

    const dayTitle = document.createElement("h4")
    dayTitle.textContent = day
    daySection.appendChild(dayTitle)

    const hoursContainer = document.createElement("div")
    hoursContainer.className = "hours-container"

    let dayHasBookings = false

    HOURS.forEach((hour) => {
      const slotKey = `${day}-${hour}`
      const hourSlot = document.createElement("div")

      if (bookings[slotKey]) {
        dayHasBookings = true
        console.log(`[v0] Agendamento encontrado em ${slotKey}:`, bookings[slotKey])
        hourSlot.className = "hour-slot booked"
        hourSlot.innerHTML = `
          <div class="hour-time">${hour}</div>
          <div class="hour-client">
            <strong>${bookings[slotKey].name}</strong><br>
            <small>${bookings[slotKey].phone}</small>
          </div>
        `
      } else {
        hourSlot.className = "hour-slot available"
        hourSlot.innerHTML = `
          <div class="hour-time">${hour}</div>
          <div class="hour-status">Disponível</div>
        `
      }

      hoursContainer.appendChild(hourSlot)
    })

    console.log(`[v0] ${day} tem agendamentos:`, dayHasBookings)
    daySection.appendChild(hoursContainer)
    weekOverview.appendChild(daySection)
  })

  console.log("[v0] ========== VISÃO GERAL CRIADA ==========")
}

// ===== INICIALIZAÇÃO =====
document.addEventListener("DOMContentLoaded", () => {
  console.log("[v0] ========== PÁGINA CARREGADA ==========")
  console.log("[v0] URL atual:", window.location.pathname)

  // Criar tabela de agendamentos
  createScheduleTable()

  // Configurar modal
  const modal = document.getElementById("bookingModal")
  if (modal) {
    const closeBtn = document.querySelector(".close-modal")
    const form = document.getElementById("bookingForm")

    closeBtn.onclick = closeBookingModal
    form.onsubmit = confirmBooking

    window.onclick = (event) => {
      if (event.target === modal) {
        closeBookingModal()
      }
    }
  }

  // Máscara de telefone
  const phoneInput = document.getElementById("clientPhone")
  if (phoneInput) {
    phoneInput.addEventListener("input", (e) => {
      let value = e.target.value.replace(/\D/g, "")
      if (value.length > 11) value = value.slice(0, 11)

      if (value.length > 6) {
        value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7)}`
      } else if (value.length > 2) {
        value = `(${value.slice(0, 2)}) ${value.slice(2)}`
      } else if (value.length > 0) {
        value = `(${value}`
      }

      e.target.value = value
    })
  }

  // Verificar se o profissional já está logado
  if (sessionStorage.getItem("professionalLoggedIn") === "true") {
    console.log("[v0] Profissional já está logado, carregando painel...")
    showProfessionalPanel()
  }
})
