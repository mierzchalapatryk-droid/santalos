document.addEventListener('DOMContentLoaded', function() {
    const namesSection = document.getElementById('names-section');
    const exclusionsSection = document.getElementById('exclusions-section');
    const resultsSection = document.getElementById('results-section');
    const userSection = document.getElementById('user-section');
    const namesInput = document.getElementById('names-input');
    const exclusionsForm = document.getElementById('exclusions-form');
    const nextButton = document.getElementById('next-button');
    const drawButton = document.getElementById('draw-button');
    const resetButton = document.getElementById('reset-button');
    const linksList = document.getElementById('links-list');
    const userDrawButton = document.getElementById('user-draw-button');
    const animationContainer = document.getElementById('animation-container');
    const userResult = document.getElementById('user-result');
    const userGreeting = document.getElementById('user-greeting'); // Nowy element
    const snowContainer = document.getElementById('snow-container'); // Nowy kontener

    // Sprawdź URL na ?user=
    const urlParams = new URLSearchParams(window.location.search);
    const user = urlParams.get('user');
    if (user) {
        userSection.style.display = 'block';
        loadUserView(user);
    } else {
        namesSection.style.display = 'block';
    }

    nextButton.addEventListener('click', function() {
        const names = namesInput.value.trim().split(',').map(name => name.trim()).filter(name => name);
        if (names.length < 2) {
            alert('Potrzebujesz co najmniej 2 uczestników!');
            return;
        }

        // Generuj formularz wykluczeń z checkboxami
        exclusionsForm.innerHTML = '';
        names.forEach(giver => {
            const div = document.createElement('div');
            div.classList.add('checkbox-group');
            div.innerHTML = `<h3>${giver} nie może wylosować:</h3>`;
            names.forEach(receiver => {
                if (receiver !== giver) {
                    const label = document.createElement('label');
                    const checkbox = document.createElement('input');
                    checkbox.type = 'checkbox';
                    checkbox.name = `exclude-${giver}`;
                    checkbox.value = receiver;
                    label.appendChild(checkbox);
                    label.appendChild(document.createTextNode(` ${receiver}`));
                    div.appendChild(label);
                }
            });
            exclusionsForm.appendChild(div);
        });

        namesSection.style.display = 'none';
        exclusionsSection.style.display = 'block';
        window.names = names; // Zapisz na później
    });

    drawButton.addEventListener('click', function() {
        const names = window.names;
        const exclusions = {};
        names.forEach(giver => {
            const checkboxes = document.querySelectorAll(`input[name="exclude-${giver}"]:checked`);
            exclusions[giver] = Array.from(checkboxes).map(cb => cb.value);
        });

        const assignments = secretSanta(names, exclusions);
        if (!assignments) {
            alert('Błąd losowania – zbyt wiele wykluczeń lub spróbuj ponownie!');
            return;
        }

        // Mieszaj dla chaotyczności
        assignments.sort(() => Math.random() - 0.5);

        // Zapisz do localStorage
        localStorage.setItem('secretSantaAssignments', JSON.stringify(assignments));

        // Generuj tylko linki (bez par)
        linksList.innerHTML = '';
        assignments.forEach(([giver]) => {
            const linkLi = document.createElement('li');
            const privateLink = `${window.location.origin}${window.location.pathname}?user=${encodeURIComponent(giver)}`;
            linkLi.innerHTML = `Link dla ${giver}: <a href="${privateLink}" target="_blank">${privateLink}</a>`;
            linksList.appendChild(linkLi);
        });

        exclusionsSection.style.display = 'none';
        resultsSection.style.display = 'block';
    });

    resetButton.addEventListener('click', function() {
        localStorage.removeItem('secretSantaAssignments');
        namesSection.style.display = 'block';
        resultsSection.style.display = 'none';
        namesInput.value = '';
        exclusionsForm.innerHTML = '';
    });

    userDrawButton.addEventListener('click', function() {
        animationContainer.style.display = 'block';
        setTimeout(() => {
            animationContainer.style.display = 'none';
            userResult.style.display = 'block';
        }, 3000); // Czas animacji GIF
    });

    function loadUserView(userName) {
        const assignments = JSON.parse(localStorage.getItem('secretSantaAssignments')) || [];
        const assignment = assignments.find(([giver]) => giver === userName);
        if (assignment) {
            // Spersonalizowane przywitanie
            userGreeting.textContent = `Witaj ${userName}, bierzesz udział w losowaniu prezentów.`;
            userResult.textContent = `Twój wylosowany uczestnik: ${assignment[1]}! Ho Ho Ho! 🎁`;
        } else {
            userGreeting.textContent = 'Błąd: Nie znaleziono losowania dla Ciebie.';
            userResult.style.display = 'block';
            userDrawButton.style.display = 'none';
        }
    }

    // Funkcja Secret Santa z wykluczeniami
    function secretSanta(participants, exclusions) {
        let attempts = 0;
        while (attempts < 1000) {
            const shuffled = [...participants].sort(() => Math.random() - 0.5);
            let valid = true;
            for (let i = 0; i < participants.length; i++) {
                const giver = participants[i];
                const receiver = shuffled[i];
                if (giver === receiver || (exclusions[giver] && exclusions[giver].includes(receiver))) {
                    valid = false;
                    break;
                }
            }
            if (valid) {
                return participants.map((giver, i) => [giver, shuffled[i]]);
            }
            attempts++;
        }
        return null;
    }

    // Efekt śniegu – dodawany do kontenera
    function createSnowflake() {
        const snowflake = document.createElement('div');
        snowflake.classList.add('snowflake');
        snowflake.textContent = '❄';
        snowflake.style.left = `${Math.random() * window.innerWidth}px`; // Użyj px zamiast vw, aby uniknąć wystawania
        snowflake.style.animationDuration = `${Math.random() * 3 + 2}s`;
        snowflake.style.opacity = Math.random();
        snowContainer.appendChild(snowflake);
        setTimeout(() => snowflake.remove(), 6000); // Usuń po max czasie animacji + margines
    }
    setInterval(createSnowflake, 200);
});