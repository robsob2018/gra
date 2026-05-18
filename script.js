(() => {
  'use strict';

  const levels = {
    web: {
      title: 'Poziom 1: podstawy WWW',
      items: [
        {
          id: 'html',
          term: 'HTML',
          definition: 'Język znaczników opisujący strukturę strony internetowej.'
        },
        {
          id: 'css',
          term: 'CSS',
          definition: 'Język arkuszy stylów odpowiedzialny za wygląd i układ elementów.'
        },
        {
          id: 'javascript',
          term: 'JavaScript',
          definition: 'Język programowania dodający stronie interakcje i logikę działania.'
        },
        {
          id: 'dom',
          term: 'DOM',
          definition: 'Model dokumentu, który pozwala skryptom odczytywać i zmieniać elementy strony.'
        },
        {
          id: 'responsive',
          term: 'Responsywność',
          definition: 'Dostosowanie interfejsu do różnych szerokości ekranu i urządzeń.'
        }
      ]
    },
    git: {
      title: 'Poziom 2: Git i GitHub',
      items: [
        {
          id: 'git',
          term: 'Git',
          definition: 'Rozproszony system kontroli wersji używany do śledzenia zmian w plikach.'
        },
        {
          id: 'commit',
          term: 'Commit',
          definition: 'Zapisany punkt historii projektu zawierający konkretny zestaw zmian.'
        },
        {
          id: 'repository',
          term: 'Repozytorium',
          definition: 'Miejsce przechowywania kodu projektu oraz historii jego zmian.'
        },
        {
          id: 'github-pages',
          term: 'GitHub Pages',
          definition: 'Usługa publikowania statycznych stron bezpośrednio z repozytorium GitHub.'
        },
        {
          id: 'branch',
          term: 'Gałąź',
          definition: 'Oddzielna linia rozwoju projektu, która pozwala pracować nad zmianami niezależnie.'
        }
      ]
    }
  };

  const state = {
    currentLevel: 'web',
    shuffledItems: [],
    assignments: new Map(),
    attempts: 0,
    selectedTermId: null,
    checked: false
  };

  const elements = {
    levelSelect: document.querySelector('#levelSelect'),
    termsList: document.querySelector('#termsList'),
    targetsList: document.querySelector('#targetsList'),
    checkButton: document.querySelector('#checkButton'),
    resetButton: document.querySelector('#resetButton'),
    shuffleButton: document.querySelector('#shuffleButton'),
    scoreText: document.querySelector('#scoreText'),
    attemptText: document.querySelector('#attemptText'),
    progressText: document.querySelector('#progressText'),
    progressBar: document.querySelector('#progressBar'),
    feedbackText: document.querySelector('#feedbackText'),
    messagePanel: document.querySelector('.message-panel'),
    availableCount: document.querySelector('#availableCount')
  };

  function shuffleArray(array) {
    const result = [...array];

    for (let index = result.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
    }

    return result;
  }

  function getCurrentItems() {
    return levels[state.currentLevel].items;
  }

  function createTermCard(item) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'term-card';
    card.draggable = true;
    card.dataset.termId = item.id;
    card.textContent = item.term;
    card.setAttribute('aria-label', `Pojęcie: ${item.term}`);

    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragend', handleDragEnd);
    card.addEventListener('keydown', handleTermKeydown);
    card.addEventListener('click', () => selectTerm(item.id));

    return card;
  }

  function createDropZone(item) {
    const zone = document.createElement('article');
    zone.className = 'drop-zone';
    zone.dataset.targetId = item.id;
    zone.tabIndex = 0;
    zone.setAttribute('aria-label', `Pole odpowiedzi dla definicji: ${item.definition}`);

    const definitionWrap = document.createElement('div');
    const definition = document.createElement('p');
    definition.className = 'definition';
    definition.textContent = item.definition;

    const resultLabel = document.createElement('div');
    resultLabel.className = 'result-label';
    resultLabel.setAttribute('aria-live', 'polite');

    definitionWrap.append(definition, resultLabel);

    const slot = document.createElement('div');
    slot.className = 'slot';
    slot.textContent = 'Upuść tutaj';

    zone.append(definitionWrap, slot);
    zone.addEventListener('dragover', handleDragOver);
    zone.addEventListener('dragleave', handleDragLeave);
    zone.addEventListener('drop', handleDrop);
    zone.addEventListener('keydown', handleZoneKeydown);

    return zone;
  }

  function renderGame(keepAttempts = false) {
    const items = getCurrentItems();
    state.shuffledItems = state.shuffledItems.length ? state.shuffledItems : shuffleArray(items);
    state.assignments.clear();
    state.selectedTermId = null;
    state.checked = false;

    if (!keepAttempts) {
      state.attempts = 0;
    }

    elements.termsList.replaceChildren();
    elements.targetsList.replaceChildren();

    state.shuffledItems.forEach((item) => {
      elements.termsList.appendChild(createTermCard(item));
    });

    shuffleArray(items).forEach((item) => {
      elements.targetsList.appendChild(createDropZone(item));
    });

    updateStatus(0);
    setFeedback('Uzupełnij wszystkie pola, a następnie sprawdź odpowiedzi.', 'neutral');
  }

  function handleDragStart(event) {
    const termId = event.currentTarget.dataset.termId;
    event.dataTransfer.setData('text/plain', termId);
    event.dataTransfer.effectAllowed = 'move';
    event.currentTarget.classList.add('dragging');
  }

  function handleDragEnd(event) {
    event.currentTarget.classList.remove('dragging');
    document.querySelectorAll('.drag-over').forEach((zone) => zone.classList.remove('drag-over'));
  }

  function handleDragOver(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    event.currentTarget.classList.add('drag-over');
  }

  function handleDragLeave(event) {
    event.currentTarget.classList.remove('drag-over');
  }

  function handleDrop(event) {
    event.preventDefault();
    const termId = event.dataTransfer.getData('text/plain');
    const targetId = event.currentTarget.dataset.targetId;
    event.currentTarget.classList.remove('drag-over');
    assignTermToTarget(termId, targetId);
  }

  function handleTermKeydown(event) {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }

    event.preventDefault();
    selectTerm(event.currentTarget.dataset.termId);
  }

  function handleZoneKeydown(event) {
    if ((event.key !== 'Enter' && event.key !== ' ') || !state.selectedTermId) {
      return;
    }

    event.preventDefault();
    assignTermToTarget(state.selectedTermId, event.currentTarget.dataset.targetId);
    clearSelectedTerm();
  }

  function selectTerm(termId) {
    state.selectedTermId = state.selectedTermId === termId ? null : termId;
    refreshSelectedTerm();

    if (state.selectedTermId) {
      const item = getCurrentItems().find((entry) => entry.id === termId);
      setFeedback(`Wybrano kafelek „${item.term}”. Wskaż definicję i naciśnij Enter lub Spację.`, 'neutral');
    }
  }

  function refreshSelectedTerm() {
    document.querySelectorAll('.term-card').forEach((card) => {
      card.classList.toggle('selected', card.dataset.termId === state.selectedTermId);
    });
  }

  function clearSelectedTerm() {
    state.selectedTermId = null;
    refreshSelectedTerm();
  }

  function assignTermToTarget(termId, targetId) {
    const termCard = document.querySelector(`[data-term-id="${termId}"]`);
    const targetZone = document.querySelector(`[data-target-id="${targetId}"]`);

    if (!termCard || !targetZone) {
      return;
    }

    const previousTargetId = findTargetByTerm(termId);
    if (previousTargetId) {
      state.assignments.delete(previousTargetId);
      resetSlot(previousTargetId);
    }

    const occupiedTermId = state.assignments.get(targetId);
    if (occupiedTermId && occupiedTermId !== termId) {
      returnTermToList(occupiedTermId);
    }

    state.assignments.set(targetId, termId);
    const slot = targetZone.querySelector('.slot');
    slot.replaceChildren(termCard);
    targetZone.classList.remove('correct', 'incorrect');
    targetZone.querySelector('.result-label').textContent = '';

    state.checked = false;
    updateStatus(calculateScore());
    setFeedback('Kafelek przypisany. Uzupełnij pozostałe pola lub sprawdź odpowiedzi.', 'neutral');
  }

  function findTargetByTerm(termId) {
    for (const [targetId, assignedTermId] of state.assignments.entries()) {
      if (assignedTermId === termId) {
        return targetId;
      }
    }

    return null;
  }

  function resetSlot(targetId) {
    const zone = document.querySelector(`[data-target-id="${targetId}"]`);
    if (!zone) {
      return;
    }

    const slot = zone.querySelector('.slot');
    slot.textContent = 'Upuść tutaj';
    zone.classList.remove('correct', 'incorrect');
    zone.querySelector('.result-label').textContent = '';
  }

  function returnTermToList(termId) {
    const card = document.querySelector(`[data-term-id="${termId}"]`);
    const previousTargetId = findTargetByTerm(termId);

    if (previousTargetId) {
      state.assignments.delete(previousTargetId);
      resetSlot(previousTargetId);
    }

    if (card) {
      elements.termsList.appendChild(card);
    }
  }

  function validateAllAssigned() {
    return state.assignments.size === getCurrentItems().length;
  }

  function calculateScore() {
    let score = 0;

    state.assignments.forEach((termId, targetId) => {
      if (termId === targetId) {
        score += 1;
      }
    });

    return score;
  }

  function checkAnswers() {
    if (!validateAllAssigned()) {
      const missing = getCurrentItems().length - state.assignments.size;
      setFeedback(`Nie można jeszcze sprawdzić. Uzupełnij brakujące pola: ${missing}.`, 'warning');
      return;
    }

    state.attempts += 1;
    state.checked = true;

    document.querySelectorAll('.drop-zone').forEach((zone) => {
      const targetId = zone.dataset.targetId;
      const assignedTermId = state.assignments.get(targetId);
      const isCorrect = assignedTermId === targetId;
      const resultLabel = zone.querySelector('.result-label');

      zone.classList.toggle('correct', isCorrect);
      zone.classList.toggle('incorrect', !isCorrect);
      resultLabel.textContent = isCorrect ? 'Poprawna odpowiedź' : 'Błędna odpowiedź';
    });

    const score = calculateScore();
    updateStatus(score);

    if (score === getCurrentItems().length) {
      setFeedback(`Gratulacje! Wszystkie odpowiedzi są poprawne. Wynik: ${score}/${getCurrentItems().length}.`, 'success');
    } else {
      setFeedback(`Wynik: ${score}/${getCurrentItems().length} poprawnych. Popraw oznaczone odpowiedzi i spróbuj ponownie.`, 'error');
    }
  }

  function updateStatus(score) {
    const total = getCurrentItems().length;
    const progress = Math.round((score / total) * 100);
    const available = total - state.assignments.size;

    elements.scoreText.textContent = `${score}/${total}`;
    elements.attemptText.textContent = String(state.attempts);
    elements.progressText.textContent = `${progress}%`;
    elements.progressBar.style.width = `${progress}%`;
    elements.availableCount.textContent = `${available} dostępnych`;
  }

  function setFeedback(message, type) {
    elements.feedbackText.textContent = message;
    elements.messagePanel.classList.remove('success', 'warning', 'error');

    if (type !== 'neutral') {
      elements.messagePanel.classList.add(type);
    }
  }

  function resetCurrentLevel() {
    state.shuffledItems = shuffleArray(getCurrentItems());
    renderGame(false);
  }

  function shuffleCurrentLevel() {
    state.shuffledItems = shuffleArray(getCurrentItems());
    renderGame(true);
  }

  function changeLevel(event) {
    state.currentLevel = event.target.value;
    state.shuffledItems = shuffleArray(getCurrentItems());
    renderGame(false);
  }

  function bindEvents() {
    elements.checkButton.addEventListener('click', checkAnswers);
    elements.resetButton.addEventListener('click', resetCurrentLevel);
    elements.shuffleButton.addEventListener('click', shuffleCurrentLevel);
    elements.levelSelect.addEventListener('change', changeLevel);
  }

  bindEvents();
  state.shuffledItems = shuffleArray(getCurrentItems());
  renderGame(false);
})();
