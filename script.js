let draggedItem = null;
let boards = JSON.parse(localStorage.getItem('kanbanBoards')) || { 'default': { name: 'Main Board', cards: [] } };
let currentBoard = 'default';
let currentEditCard = null;
let currentCommentCard = null;

window.onload = function() {
    loadBoards();
    loadBoard();
};

function loadBoards() {
    const select = document.getElementById('boardSelect');
    select.innerHTML = '';
    for (let id in boards) {
        const option = document.createElement('option');
        option.value = id;
        option.textContent = boards[id].name;
        if (id === currentBoard) option.selected = true;
        select.appendChild(option);
    }
}

function createBoard() {
    const name = document.getElementById('boardName').value.trim();
    if (!name) return alert('Enter board name');
    const id = 'board-' + Date.now();
    boards[id] = { name, cards: [] };
    currentBoard = id;
    saveBoards();
    loadBoards();
    loadBoard();
    document.getElementById('boardName').value = '';
}

function switchBoard() {
    currentBoard = document.getElementById('boardSelect').value;
    loadBoard();
}

function loadBoard() {
    document.getElementById('todo').innerHTML = '<h2>To Do</h2>';
    document.getElementById('progress').innerHTML = '<h2>In Progress</h2>';
    document.getElementById('done').innerHTML = '<h2>Done</h2>';
    
    const cards = boards[currentBoard].cards || [];
    cards.forEach(card => {
        if (!card.archived) createCardElement(card);
    });
}

function saveBoards() {
    localStorage.setItem('kanbanBoards', JSON.stringify(boards));
}

function addTask() {
    const input = document.getElementById("taskInput");
    const columnId = document.getElementById("columnSelect").value;
    const taskText = input.value.trim();

    if (!taskText) {
        alert("Please enter a task!");
        return;
    }

    const card = {
        id: 'task-' + Date.now(),
        type: 'text',
        title: taskText,
        column: columnId,
        desc: '',
        comments: [],
        archived: false
    };
    
    boards[currentBoard].cards.push(card);
    saveBoards();
    createCardElement(card);
    input.value = "";
}

function createCardElement(card) {
    const taskCard = document.createElement("div");
    taskCard.className = "image-card";
    taskCard.draggable = true;
    taskCard.id = card.id;
    taskCard.ondragstart = drag;

    taskCard.innerHTML = `
        <button class="delete-btn" onclick="archiveCard('${card.id}')">📦</button>
        <button class="edit-btn" onclick="openEditModal('${card.id}')">✏️</button>
        <button class="comment-btn" onclick="openCommentModal('${card.id}')">💬</button>
        <div class="card-title">${card.title}</div>
        ${card.desc ? `<div class="card-desc">${card.desc}</div>` : ''}
    `;

    document.getElementById(card.column).appendChild(taskCard);
}

function archiveCard(id) {
    const card = boards[currentBoard].cards.find(c => c.id === id);
    if (card) {
        card.archived = true;
        saveBoards();
        loadBoard();
    }
}

function toggleArchive() {
    const section = document.getElementById('archiveSection');
    const isVisible = section.style.display !== 'none';
    section.style.display = isVisible ? 'none' : 'block';
    
    if (!isVisible) {
        const list = document.getElementById('archiveList');
        list.innerHTML = '';
        const archived = boards[currentBoard].cards.filter(c => c.archived);
        archived.forEach(card => {
            const div = document.createElement('div');
            div.className = 'archive-item';
            div.innerHTML = `
                <span>${card.title || 'Untitled'}</span>
                <button onclick="restoreCard('${card.id}')">Restore</button>
                <button onclick="deleteCard('${card.id}')">Delete</button>
            `;
            list.appendChild(div);
        });
    }
}

function restoreCard(id) {
    const card = boards[currentBoard].cards.find(c => c.id === id);
    if (card) {
        card.archived = false;
        saveBoards();
        loadBoard();
        toggleArchive();
        toggleArchive();
    }
}

function deleteCard(id) {
    boards[currentBoard].cards = boards[currentBoard].cards.filter(c => c.id !== id);
    saveBoards();
    toggleArchive();
    toggleArchive();
}

function openEditModal(id) {
    currentEditCard = id;
    const card = boards[currentBoard].cards.find(c => c.id === id);
    document.getElementById('editTitle').value = card.title || '';
    document.getElementById('editDesc').value = card.desc || '';
    document.getElementById('editModal').style.display = 'block';
}

function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
}

function saveEdit() {
    const card = boards[currentBoard].cards.find(c => c.id === currentEditCard);
    card.title = document.getElementById('editTitle').value;
    card.desc = document.getElementById('editDesc').value;
    saveBoards();
    loadBoard();
    closeEditModal();
}

function openCommentModal(id) {
    currentCommentCard = id;
    const card = boards[currentBoard].cards.find(c => c.id === id);
    const list = document.getElementById('commentList');
    list.innerHTML = '';
    (card.comments || []).forEach(comment => {
        const div = document.createElement('div');
        div.className = 'comment';
        div.textContent = comment;
        list.appendChild(div);
    });
    document.getElementById('commentModal').style.display = 'block';
}

function closeCommentModal() {
    document.getElementById('commentModal').style.display = 'none';
}

function addComment() {
    const text = document.getElementById('newComment').value.trim();
    if (!text) return;
    const card = boards[currentBoard].cards.find(c => c.id === currentCommentCard);
    if (!card.comments) card.comments = [];
    card.comments.push(text);
    saveBoards();
    document.getElementById('newComment').value = '';
    openCommentModal(currentCommentCard);
}

function drag(event) {
    draggedItem = event.target;
}

function allowDrop(event) {
    event.preventDefault();
}

function drop(event) {
    event.preventDefault();
    let column;
    if (event.target.classList.contains("column")) {
        column = event.target;
    } else if (event.target.closest(".column")) {
        column = event.target.closest(".column");
    }
    
    if (column) {
        column.appendChild(draggedItem);
        const card = boards[currentBoard].cards.find(c => c.id === draggedItem.id);
        if (card) {
            card.column = column.id;
            saveBoards();
        }
    }
}
