
const firstNames = [
    "Тарас", "Олена", "Андрій", "Марія", "Іван", 
    "Надія", "Петро", "Оксана", "Сергій", "Юлія", 
    "Дмитро", "Світлана", "Богдан", "Катерина", "Василь", 
    "Тетяна", "Олег", "Ірина", "Максим", "Вікторія"
];

const lastNames = [
    "Шевченко", "Коваленко", "Бондаренко", "Бойко", "Ткаченко", 
    "Кравченко", "Козак", "Олійник", "Шевчук", "Поліщук", 
    "Лисенко", "Мельник", "Павленко", "Мороз", "Савченко", 
    "Руденко", "Захарченко", "Петренко", "Клименко", "Гончар"
];

const cities = [
    "Київ", "Львів", "Одеса", "Харків", "Дніпро", 
    "Запоріжжя", "Вінниця", "Полтава", "Чернігів", "Житомир", 
    "Суми", "Рівне", "Івано-Франківськ", "Тернопіль", "Луцьк", 
    "Ужгород", "Херсон", "Миколаїв", "Черкаси", "Хмельницький"
];

const dbUsers = [];

for (let k = 0; k < 20; k++) {
    dbUsers.push({
        firstname: firstNames[Math.floor(Math.random() * firstNames.length)],
        lastname: lastNames[Math.floor(Math.random() * lastNames.length)],
        city: cities[Math.floor(Math.random() * cities.length)],
        score: Math.floor(Math.random() * 90) + 10
    });
}

async function fetchUsers(sortBy = null, order = 'asc') {
    let url = '/api/users';
    
    if (sortBy) {
        url += `?sortBy=${sortBy}&order=${order}`;
    }

    try {
        const response = await fetch(url);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching users:', error);
        return [];
    }
}

async function getNewUsers() {
    try {
        const response = await fetch('/api/new-users');
        return await response.json();
    } catch (error) {
        console.error('Error fetching new users:', error);
        return [];
    }
}