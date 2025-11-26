// Стан тваринки
const petState = {
    happiness: 50,
    tiredness: 30,
    hunger: 60
};

// Поточна кімната песика
let currentPetRoom = null;
let petElement = null;
let rooms = [];

// Позиції кімнат для песика
const roomPositions = {
    kitchen: { x: 0, y: 0 },
    bedroom: { x: 1, y: 0 },
    yard: { x: 2, y: 0 },
    bathroom: { x: 0, y: 1 },
    'living-room': { x: 1, y: 1 }
};

// Ефекти від кімнат
const roomEffects = {
    kitchen: {
        message: "Смачна їжа! 🍽️",
        hunger: +20,
        happiness: +5
    },
    bedroom: {
        message: "Відпочинок у ліжку! 😴",
        tiredness: -25,
        happiness: +5
    },
    yard: {
        message: "Гра на подвір'ї! 🌳",
        happiness: +15,
        tiredness: +10
    },
    bathroom: {
        message: "Освіжаюча ванна! 🚿",
        happiness: +10,
        tiredness: -15
    },
    'living-room': {
        message: "Відпочинок у вітальні! 🛋️",
        happiness: +12,
        tiredness: -5
    }
};

// Оновлення шкали
function updateStat(statName, value) {
    // Обмежуємо значення від 0 до 100
    petState[statName] = Math.max(0, Math.min(100, value));
    
    const bar = document.getElementById(`${statName}-bar`);
    const percentage = Math.round(petState[statName]);
    bar.style.width = `${percentage}%`;
    bar.querySelector('.stat-value').textContent = `${percentage}%`;
}

// Показати повідомлення
function showNotification(message) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 2000);
}

// Створити ефект кліку
function createClickEffect(event, element) {
    const rect = element.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    const effect = document.createElement('div');
    effect.className = 'click-effect';
    effect.style.left = `${x - 50}px`;
    effect.style.top = `${y - 50}px`;
    
    element.appendChild(effect);
    
    setTimeout(() => {
        effect.remove();
    }, 600);
}

// Обробка кліку на кімнату
function handleRoomClick(event, roomElement) {
    const roomType = roomElement.dataset.room;
    const effects = roomEffects[roomType];
    
    if (!effects) return;
    
    // Створити ефект кліку
    createClickEffect(event, roomElement);
    
    // Застосувати ефекти
    if (effects.happiness !== undefined) {
        updateStat('happiness', petState.happiness + effects.happiness);
    }
    if (effects.tiredness !== undefined) {
        updateStat('tiredness', petState.tiredness + effects.tiredness);
    }
    if (effects.hunger !== undefined) {
        updateStat('hunger', petState.hunger + effects.hunger);
    }
    
    // Показати повідомлення
    showNotification(effects.message);
}

// Ініціалізація песика
function initPet() {
    petElement = document.getElementById('pet');
    rooms = Array.from(document.querySelectorAll('.room'));
    
    // Почати з випадкової кімнати
    const randomRoom = rooms[Math.floor(Math.random() * rooms.length)];
    movePetToRoom(randomRoom.dataset.room, false);
    
    // Автоматичне переміщення між кімнатами
    setInterval(() => {
        if (rooms.length > 0) {
            const randomRoom = rooms[Math.floor(Math.random() * rooms.length)];
            movePetToRoom(randomRoom.dataset.room, true);
        }
    }, 8000); // Кожні 8 секунд
}

// Переміщення песика до кімнати
function movePetToRoom(roomType, animate = true) {
    if (!petElement || !roomPositions[roomType]) return;
    
    const room = document.querySelector(`[data-room="${roomType}"]`);
    if (!room) return;
    
    const roomRect = room.getBoundingClientRect();
    const gridRect = document.querySelector('.rooms-grid').getBoundingClientRect();
    
    // Позиція в центрі кімнати
    const x = roomRect.left - gridRect.left + roomRect.width / 2 - 40;
    const y = roomRect.top - gridRect.top + roomRect.height / 2 - 40;
    
    if (animate) {
        petElement.classList.add('walking');
        petElement.style.transition = 'left 2s ease-in-out, top 2s ease-in-out';
    } else {
        petElement.style.transition = 'none';
    }
    
    petElement.style.left = `${x}px`;
    petElement.style.top = `${y}px`;
    
    currentPetRoom = roomType;
    
    if (animate) {
        setTimeout(() => {
            petElement.classList.remove('walking');
        }, 2000);
    }
}

// Додати обробники подій для всіх кімнат
document.querySelectorAll('.room').forEach(room => {
    room.addEventListener('click', (event) => {
        handleRoomClick(event, room);
        // Перемістити песика до клікнутої кімнати
        movePetToRoom(room.dataset.room, true);
    });
});

// Ініціалізація після завантаження сторінки
document.addEventListener('DOMContentLoaded', () => {
    initPet();
});

// Автоматичне зменшення показників з часом
setInterval(() => {
    // Щастя зменшується в 8 разів швидше
    updateStat('happiness', petState.happiness - 4.0);
    // Втома збільшується (песик втомлюється)
    updateStat('tiredness', petState.tiredness + 0.5);
    // Їжа зменшується в 8 разів швидше (песик голодніє)
    updateStat('hunger', petState.hunger - 4.8);
}, 5000); // Кожні 5 секунд

