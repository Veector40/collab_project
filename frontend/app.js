document.addEventListener('DOMContentLoaded', () => {
    const map = document.getElementById('warehouse-map');
    const robotList = document.getElementById('robot-list');
    const taskForm = document.getElementById('task-form');
    const eStopBtn = document.getElementById('e-stop-btn');

    let emergencyMode = false;

    // База данни за симулираните роботи
    const robots = {
        'R-01': { x: 40, y: 40, battery: 85, status: 'Idle', element: null, listElement: null },
        'R-02': { x: 200, y: 80, battery: 62, status: 'Moving', element: null, listElement: null },
        'R-03': { x: 360, y: 400, battery: 90, status: 'Idle', element: null, listElement: null }
    };

    // Функция за първоначално създаване на роботите в DOM-а
    function initRobots() {
        for (const [id, data] of Object.entries(robots)) {
            // Създаваме визуалната точка на картата
            const dot = document.createElement('div');
            dot.className = 'robot';
            dot.style.left = data.x + 'px';
            dot.style.top = data.y + 'px';
            
            const label = document.createElement('span');
            label.className = 'robot-label';
            label.innerText = id;
            dot.appendChild(label);
            
            map.appendChild(dot);
            data.element = dot;

            // Създаваме елемента в списъка вдясно
            const listItem = document.createElement('li');
            listItem.className = 'list-group-item d-flex justify-content-between align-items-center';
            listItem.innerHTML = `
                ${id} <span class="badge ${data.battery > 50 ? 'bg-success' : 'bg-warning'} rounded-pill">${data.battery}%</span>
            `;
            robotList.appendChild(listItem);
            data.listElement = listItem;
        }
    }

    // Симулация: Сървърът ни праща нови координати всяка секунда
    function simulateIncomingData() {
        setInterval(() => {
            if (emergencyMode) return; // Ако сме в авария, не се движат

            for (const [id, data] of Object.entries(robots)) {
                // Симулираме леко движение (+/- 40 пиксела, за да пасва на решетката)
                if (Math.random() > 0.5) {
                    data.x += (Math.random() > 0.5 ? 40 : -40);
                    data.y += (Math.random() > 0.5 ? 40 : -40);
                    
                    // Ограничаваме ги да не излизат от картата
                    data.x = Math.max(20, Math.min(data.x, map.clientWidth - 20));
                    data.y = Math.max(20, Math.min(data.y, map.clientHeight - 20));

                    // Ъпдейтваме UI
                    data.element.style.left = data.x + 'px';
                    data.element.style.top = data.y + 'px';
                    data.battery = Math.max(0, data.battery - 0.1).toFixed(1);
                    data.listElement.querySelector('.badge').innerText = data.battery + '%';
                }
            }
        }, 1000); // на всеки 1000ms (1 секунда)
    }

    // Слушаме за нова заявка от формата
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Спираме презареждането на страницата
        const shelf = document.getElementById('shelfSelect').value;
        const dest = document.getElementById('destinationSelect').value;
        
        // В бъдеще тук ще правим: mqttClient.publish('tasks/new', JSON.stringify({shelf, dest}))
        alert(`СИМУЛАЦИЯ: Заявка изпратена към сървъра!\nЦел: Стелаж ${shelf} -> ${dest}`);
        taskForm.reset();
    });

    // Аварийно спиране
    eStopBtn.addEventListener('click', () => {
        emergencyMode = !emergencyMode;
        
        if(emergencyMode) {
            eStopBtn.classList.replace('btn-danger', 'btn-warning');
            eStopBtn.innerText = 'ВЪЗСТАНОВИ ДВИЖЕНИЕТО (CLEAR E-STOP)';
            document.querySelectorAll('.robot').forEach(r => r.classList.add('emergency'));
            // В бъдеще: mqttClient.publish('fleet/control', 'STOP')
        } else {
            eStopBtn.classList.replace('btn-warning', 'btn-danger');
            eStopBtn.innerText = 'АВАРИЙНО СПИРАНЕ (E-STOP)';
            document.querySelectorAll('.robot').forEach(r => r.classList.remove('emergency'));
            // В бъдеще: mqttClient.publish('fleet/control', 'RESUME')
        }
    });

    // Стартираме магията
    initRobots();
    simulateIncomingData();
});