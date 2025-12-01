window.currentOrder = 'asc'; 
let loadedUsers = [];

function init() {
    const root = document.getElementById('main');

    const headerEl = document.createElement('header');
    
    const menuItems = ['Рейтинг', 'Новини', 'Контакти', 'Про нас', 'Галерея'];
    menuItems.forEach(name => {
        const btn = document.createElement('button');
        btn.innerText = name;
        btn.onclick = () => {

            if (name === 'Галерея') {
                showGallery();
            } else {
                const title = document.querySelector('#content h2');
                const contentDiv = document.getElementById('content');
                contentDiv.innerHTML = '';
                const h2 = document.createElement('h2');
                h2.innerText = name;
                contentDiv.appendChild(h2);
                
                if (name === 'Рейтинг') {
                    const loadBtn = document.createElement('button');
                    loadBtn.innerText = 'Завантажити';
                    loadBtn.onclick = loadUsersHandler;
                    contentDiv.appendChild(loadBtn);
                }
            }
        };
        headerEl.appendChild(btn);
    });

    function initWeatherWidget() {
        const weatherBlock = document.createElement('div');
        weatherBlock.id = 'weather-widget';
        weatherBlock.style.marginTop = '20px';
        weatherBlock.style.padding = '10px';
        weatherBlock.style.border = '1px solid #ccc';
    }

    const mainContainer = document.createElement('div');
    mainContainer.id = 'main-wrapper';

    const leftBox = document.createElement('div');
    leftBox.id = 'leftPanel';
    
    const centerBox = document.createElement('div');
    centerBox.id = 'content';
    
    const rightBox = document.createElement('div');
    rightBox.id = 'rightPanel';

    [leftBox, centerBox, rightBox].forEach(box => {
        const loader = document.createElement('div');
        loader.className = 'loader';
        box.appendChild(loader);
    });

    mainContainer.append(leftBox, centerBox, rightBox);

    const footerEl = document.createElement('footer');
    
    root.append(headerEl, mainContainer, footerEl);

    const weatherBlock = document.createElement('div');
    weatherBlock.id = 'weather-widget';
    weatherBlock.style.marginTop = '20px';
    weatherBlock.style.padding = '10px';
    weatherBlock.style.border = '1px solid #ccc';
    leftBox.appendChild(weatherBlock);

    async function updateWeather() {
        try {
            const response = await fetch('/weather');
            const data = await response.json();
            weatherBlock.innerHTML = `<h3>Weather</h3><p>City: ${data.city}</p><p>Temp: ${data.temperature}°C</p>`;
        } catch (e) {
            weatherBlock.innerHTML = 'Weather unavailable';
        }
    }
    updateWeather();
    setInterval(updateWeather, 60000);


    setTimeout(() => {
        centerBox.innerHTML = ''; 
        const h2 = document.createElement('h2');
        h2.innerText = 'Рейтинг';
        
        const statusText = document.createElement('p');
        statusText.innerText = 'Немає даних';
        
        const loadBtn = document.createElement('button');
        loadBtn.innerText = 'Завантажити';
        loadBtn.onclick = loadUsersHandler;

        centerBox.append(h2, statusText, loadBtn);

        leftBox.innerHTML = '';
    
        leftBox.appendChild(weatherBlock); 

        const inputSearch = document.createElement('input');
        inputSearch.placeholder = 'Пошук...';
        
        const btnSearch = document.createElement('button');
        btnSearch.innerText = 'Знайти';
        btnSearch.onclick = () => {
            const term = inputSearch.value.toLowerCase();
            const rows = document.querySelectorAll('tbody tr');
            rows.forEach(r => {
                r.classList.remove('found');
                if (term && r.innerText.toLowerCase().includes(term)) {
                    r.classList.add('found');
                }
            });
        };
        leftBox.append(inputSearch, btnSearch);

        rightBox.innerHTML = '';
        const scoreInfo = document.createElement('div');
        scoreInfo.id = 'score-display';
        scoreInfo.innerText = 'Загальний бал: 0';
        
        const editLabel = document.createElement('label');
        const editCheck = document.createElement('input');
        editCheck.type = 'checkbox';
        editCheck.id = 'mode-switch';
        editCheck.onchange = buildUserTable; 
        
        editLabel.append(editCheck, document.createTextNode(' Редагувати'));
        rightBox.append(scoreInfo, editLabel);

    }, 1000);
}

function loadUsersHandler() {

    fetchUsers().then(data => {
        loadedUsers = data; 
        buildUserTable();
        calcTotalScore();
    });
}

function buildUserTable() {
    const container = document.getElementById('content');
    const isEditMode = document.getElementById('mode-switch')?.checked;

    const currentHeader = container.querySelector('h2');
    container.innerHTML = ''; 
    if(currentHeader) container.appendChild(currentHeader);

    const refreshBtn = document.createElement('button');
    refreshBtn.innerText = 'Оновити список';
    refreshBtn.onclick = loadUsersHandler;
    container.appendChild(refreshBtn);

    const tbl = document.createElement('table');
    const tHead = document.createElement('thead');
    const rowHead = document.createElement('tr');

    const headers = [
        { text: 'Ім\'я', key: 'firstname' },
        { text: 'Прізвище', key: 'lastname' },
        { text: 'Місто', key: 'city' },
        { text: 'Бали', key: 'score' }
    ];
    
    headers.forEach((hObj, idx) => {
        const th = document.createElement('th');
        th.innerText = hObj.text;
        
        if (idx === 0 || idx === 1) { 
            th.style.cursor = "pointer";
            th.style.textDecoration = "underline";
            th.onclick = () => {
                window.currentOrder = window.currentOrder === 'asc' ? 'desc' : 'asc';
                
                fetchUsers(hObj.key, window.currentOrder).then(data => {
                    loadedUsers = data;
                    buildUserTable();
                });
            };
        }
        rowHead.appendChild(th);
    });

    if (isEditMode) {
        const thDel = document.createElement('th');
        thDel.innerText = 'Дія';
        rowHead.appendChild(thDel);
    }

    tHead.appendChild(rowHead);
    
    const tBody = document.createElement('tbody');
    
    loadedUsers.forEach((u, index) => {
        const tr = document.createElement('tr');
        
        const tdName = document.createElement('td'); 
        tdName.innerText = u.firstname;
        
        const tdLast = document.createElement('td'); 
        tdLast.innerText = u.lastname;

        const tdCity = document.createElement('td');
        tdCity.innerText = u.city || '-'; 
        
        const tdScore = document.createElement('td'); 
        tdScore.innerText = u.score;

        tr.append(tdName, tdLast, tdCity, tdScore);

        if (isEditMode) {
            const tdAct = document.createElement('td');
            const btnDel = document.createElement('button');
            btnDel.innerText = 'X';
            btnDel.className = 'del-btn';
            btnDel.onclick = () => {
                loadedUsers.splice(index, 1);
                buildUserTable(); 
                calcTotalScore(); 
            };
            tdAct.appendChild(btnDel);
            tr.appendChild(tdAct);
        }

        tBody.appendChild(tr);
    });

    tbl.append(tHead, tBody);
    container.appendChild(tbl);
}

function calcTotalScore() {
    const display = document.getElementById('score-display');
    if (display) {
        const total = loadedUsers.reduce((sum, u) => sum + u.score, 0);
        display.innerText = `Загальний бал: ${total}`;
    }
}

window.onload = init;

async function showGallery() {
    const contentDiv = document.getElementById('content');
    contentDiv.innerHTML = '<h2>Галерея</h2>';
    
    const galleryContainer = document.createElement('div');
    galleryContainer.style.display = 'flex';
    galleryContainer.style.flexWrap = 'wrap';
    
    try {
        const response = await fetch('/api/gallery');
        const images = await response.json();
        
        images.forEach(imgName => {
            const img = document.createElement('img');
            img.src = `/gallery/${imgName}`;
            img.style.width = '150px';
            img.style.height = '150px';
            img.style.objectFit = 'cover';
            img.style.margin = '5px';
            galleryContainer.appendChild(img);
        });
    } catch (e) {
        galleryContainer.innerText = 'Помилка завантаження галереї';
    }
    contentDiv.appendChild(galleryContainer);
}