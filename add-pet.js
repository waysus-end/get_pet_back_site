// Функции для страницы добавления животного (демо-версия)

class AddPetForm {
    constructor() {
        this.form = document.getElementById('add-pet-form');
        this.messageDiv = document.getElementById('message');
        this.nextPetId = this.getNextPetId();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.autoFillUserData();
    }

    setupEventListeners() {
        // Переключение режима регистрации
        document.querySelectorAll('input[name="register"]').forEach(radio => {
            radio.addEventListener('change', (e) => this.togglePasswordFields(e.target.value));
        });

        // Предпросмотр фото
        ['photo1', 'photo2', 'photo3'].forEach(photoId => {
            const input = document.getElementById(photoId);
            if (input) {
                input.addEventListener('change', (e) => this.previewImage(e.target, photoId));
            }
        });

        // Отправка формы
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    getNextPetId() {
        const pets = JSON.parse(localStorage.getItem('demoPets')) || {};
        const ids = Object.keys(pets).map(Number);
        return ids.length > 0 ? Math.max(...ids) + 1 : 7; // Начинаем с 7, так как 1-6 уже заняты
    }

    togglePasswordFields(registerValue) {
        const passwordFields = document.getElementById('password-fields');
        const passwordInputs = passwordFields.querySelectorAll('input[type="password"]');
        
        if (registerValue === '1') {
            passwordFields.classList.add('show');
            passwordInputs.forEach(input => input.required = true);
        } else {
            passwordFields.classList.remove('show');
            passwordInputs.forEach(input => input.required = false);
        }
    }

    previewImage(input, previewId) {
        const preview = document.getElementById(`preview${previewId.slice(-1)}`);
        const file = input.files[0];
        
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                preview.innerHTML = `<img src="${e.target.result}" alt="Предпросмотр" style="max-width: 100%; border-radius: 8px;">`;
            };
            reader.readAsDataURL(file);
        } else {
            preview.innerHTML = '';
        }
    }

    validateForm(formData) {
        const registerValue = document.querySelector('input[name="register"]:checked').value;
        
        // Валидация пароля при регистрации
        if (registerValue === '1') {
            const password = formData.get('password');
            const passwordConfirmation = formData.get('password_confirmation');
            
            // Проверка сложности пароля
            if (!this.validatePassword(password)) {
                return 'Пароль должен содержать не менее 7 символов, включая 1 цифру, 1 строчную и 1 заглавную букву';
            }
            
            // Проверка совпадения паролей
            if (password !== passwordConfirmation) {
                return 'Пароли не совпадают';
            }
        }

        // Проверка обязательного фото
        const photo1 = document.getElementById('photo1').files[0];
        if (!photo1) {
            return 'Необходимо загрузить хотя бы одно фото животного';
        }

        return null;
    }

    validatePassword(password) {
        const regex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{7,}$/;
        return regex.test(password);
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(this.form);
        
        // Валидация
        const validationError = this.validateForm(formData);
        if (validationError) {
            this.showMessage(validationError, 'error');
            return;
        }

        // Показываем загрузку
        this.showMessage('Добавление объявления...', 'info');

        try {
            // Имитация задержки сети
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Сохраняем в localStorage
            const success = this.savePetToLocalStorage(formData);
            
            if (success) {
                this.showMessage('Объявление успешно добавлено!', 'success');
                this.resetForm();
                
                // Перенаправление на страницу всех животных через 2 секунды
                setTimeout(() => {
                    window.location.href = 'all-pets.html';
                }, 2000);
            } else {
                throw new Error('Ошибка при сохранении объявления');
            }
        } catch (error) {
            this.showMessage(`Ошибка: ${error.message}`, 'error');
            console.error('Submit error:', error);
        }
    }

    savePetToLocalStorage(formData) {
        try {
            // Получаем текущие данные
            const pets = JSON.parse(localStorage.getItem('demoPets')) || {};
            
            // Создаем новое животное
            const newPet = {
                id: this.nextPetId,
                name: formData.get('name'),
                phone: formData.get('phone'),
                email: formData.get('email'),
                kind: formData.get('kind'),
                petName: formData.get('petName') || 'Неизвестно',
                description: formData.get('description'),
                mark: formData.get('mark') || '',
                district: formData.get('district'),
                date: new Date().toISOString().split('T')[0], // Текущая дата
                status: 'active',
                userId: this.getCurrentUserId(),
                photos: this.processPhotos(formData)
            };

            // Добавляем в хранилище
            pets[this.nextPetId] = newPet;
            localStorage.setItem('demoPets', JSON.stringify(pets));

            // Обновляем ID для следующего животного
            this.nextPetId++;
            
            return true;
        } catch (error) {
            console.error('Save error:', error);
            return false;
        }
    }

    processPhotos(formData) {
        const photos = [];
        
        // Обрабатываем загруженные фото
        for (let i = 1; i <= 3; i++) {
            const file = formData.get(`photo${i}`);
            if (file) {
                // В демо-версии сохраняем как data URL
                // В реальном приложении здесь была бы загрузка на сервер
                photos.push(this.getDemoPhotoUrl(i));
            }
        }

        // Если фото не загружены, используем демо-фото
        if (photos.length === 0) {
            photos.push(this.getDemoPhotoUrl(1));
        }

        return photos;
    }

    getDemoPhotoUrl(photoNumber) {
        // Демо-фото для разных видов животных
        const demoPhotos = {
            1: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400&h=300&fit=crop',
            2: 'https://images.unsplash.com/photo-1543852786-1cf6624b9987?w=400&h=300&fit=crop', 
            3: 'https://images.unsplash.com/photo-1517849845537-4d257902454a?w=400&h=300&fit=crop'
        };
        return demoPhotos[photoNumber] || demoPhotos[1];
    }

    getCurrentUserId() {
        // Получаем ID текущего пользователя из localStorage
        const user = JSON.parse(localStorage.getItem('user'));
        return user ? user.id : 0; // 0 для анонимных пользователей
    }

    showMessage(text, type) {
        this.messageDiv.textContent = text;
        this.messageDiv.className = `message ${type}`;
        this.messageDiv.style.display = 'block';
        
        // Автоскрытие успешных сообщений
        if (type === 'success') {
            setTimeout(() => {
                this.messageDiv.style.display = 'none';
            }, 5000);
        }
        
        // Прокрутка к сообщению
        this.messageDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    resetForm() {
        this.form.reset();
        document.getElementById('password-fields').classList.remove('show');
        
        // Очистка превью фото
        ['preview1', 'preview2', 'preview3'].forEach(previewId => {
            const preview = document.getElementById(previewId);
            if (preview) preview.innerHTML = '';
        });
        
        // Автозаполнение для авторизованных пользователей
        this.autoFillUserData();
    }

    autoFillUserData() {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            // Для авторизованных пользователей заполняем контактные данные
            document.getElementById('name').value = user.name || '';
            document.getElementById('phone').value = user.phone || '';
            document.getElementById('email').value = user.email || '';
            
            // Делаем поля readonly для авторизованных пользователей
            document.getElementById('name').readOnly = true;
            document.getElementById('phone').readOnly = true;
            document.getElementById('email').readOnly = true;
            
            // Скрываем блок регистрации для авторизованных
            document.querySelector('.form-section:nth-child(2)').style.display = 'none';
        }
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    new AddPetForm();
});

// Вспомогательные функции
function formatPhoneNumber(phone) {
    return phone.replace(/\D/g, '').replace(/^(\d{1})(\d{3})(\d{3})(\d{2})(\d{2})$/, '+$1 ($2) $3-$4-$5');
}

function validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Инициализация демо-данных если их нет
function initializeDemoData() {
    if (!localStorage.getItem('demoPets')) {
        const demoPets = {
            '1': {
                id: 1,
                name: "Иван Иванов",
                phone: "+79111234567",
                email: "user@user.ru",
                kind: "Кошка",
                petName: "Мурка",
                photos: ['https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/GreekSphynxCat1.png/1280px-GreekSphynxCat1.png'],
                description: "Найдена маленькая кошечка породы сфинкс, очень грустная. Откликается на кличку Мурка",
                mark: "VL-0214",
                district: "Василеостровский",
                date: "2025-06-20",
                status: "active",
                userId: 1
            },
            '2': {
                id: 2,
                name: "Мария Петрова",
                phone: "+79119876543",
                email: "maria@mail.ru",
                kind: "Собака",
                petName: "Барсик",
                photos: ['https://zoopt.ru/upload/webp/resize_cache/773/1148_560_1/f85f1c4e22de5231c962eafc898476a0.webp'],
                description: "Найден веселый щенок породы лабрадор. Кличка - Барсик, отзывается на имя",
                mark: "SP-1234",
                district: "Центральный",
                date: "2025-08-19",
                status: "active",
                userId: 2
            }
        };
        localStorage.setItem('demoPets', JSON.stringify(demoPets));
    }
}

// Инициализируем демо-данные при загрузке
initializeDemoData();