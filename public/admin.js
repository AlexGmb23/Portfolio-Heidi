const API_URL = window.location.origin + '/api';
let token = localStorage.getItem('adminToken');
let userId = localStorage.getItem('adminUserId');
let currentEditingProjectId = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
	if (token && userId) {
		showDashboard();
	} else {
		showLoginScreen();
	}

	document.getElementById('loginForm').addEventListener('submit', handleLogin);
	document.getElementById('registerForm').addEventListener('submit', handleRegister);
	document.getElementById('logoutBtn').addEventListener('click', handleLogout);
	document.getElementById('addProjectBtn').addEventListener('click', openProjectModal);
	document.getElementById('projectForm').addEventListener('submit', handleProjectSubmit);
});

// Toggle between login and register screens
function toggleScreen() {
	document.getElementById('loginScreen').classList.toggle('active');
	document.getElementById('registerScreen').classList.toggle('active');
}

// Authentication handlers
async function handleLogin(e) {
	e.preventDefault();
	const username = document.getElementById('username').value;
	const password = document.getElementById('password').value;

	try {
		const response = await fetch(`${API_URL}/auth/login`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ username, password })
		});

		const data = await response.json();

		if (!response.ok) {
			showAlert('Identifiants invalides', 'error');
			return;
		}

		localStorage.setItem('adminToken', data.token);
		localStorage.setItem('adminUserId', data.userId);
		token = data.token;
		userId = data.userId;

		showAlert('Connecté avec succès!', 'success');
		setTimeout(() => showDashboard(), 500);
	} catch (error) {
		showAlert('Erreur de connexion', 'error');
	}
}

async function handleRegister(e) {
	e.preventDefault();
	const username = document.getElementById('regUsername').value;
	const email = document.getElementById('regEmail').value;
	const password = document.getElementById('regPassword').value;

	try {
		const response = await fetch(`${API_URL}/auth/register`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ username, email, password })
		});

		const data = await response.json();

		if (!response.ok) {
			showAlert('Cet utilisateur existe déjà', 'error');
			return;
		}

		localStorage.setItem('adminToken', data.token);
		localStorage.setItem('adminUserId', data.userId);
		token = data.token;
		userId = data.userId;

		showAlert('Compte créé avec succès!', 'success');
		setTimeout(() => showDashboard(), 500);
	} catch (error) {
		showAlert('Erreur lors de la création du compte', 'error');
	}
}

function handleLogout() {
	localStorage.removeItem('adminToken');
	localStorage.removeItem('adminUserId');
	token = null;
	userId = null;
	showLoginScreen();
}

// Screen management
function showLoginScreen() {
	document.getElementById('loginScreen').classList.add('active');
	document.getElementById('registerScreen').classList.remove('active');
	document.getElementById('dashboardScreen').style.display = 'none';
	document.getElementById('adminContainer').style.display = 'flex';
}

function showDashboard() {
	document.getElementById('loginScreen').classList.remove('active');
	document.getElementById('registerScreen').classList.remove('active');
	document.getElementById('dashboardScreen').style.display = 'block';
	document.getElementById('adminContainer').style.display = 'block';
	loadProjects();
}

// Project Management
async function loadProjects() {
	try {
		const response = await fetch(`${API_URL}/projects/user/${userId}`, {
			headers: { 'Authorization': `Bearer ${token}` }
		});

		const projects = await response.json();

		if (!response.ok) {
			showAlert('Erreur lors du chargement des projets', 'error');
			return;
		}

		const projectsList = document.getElementById('projectsList');
		
		if (projects.length === 0) {
			projectsList.innerHTML = `
				<div class="empty-state" style="grid-column: 1/-1;">
					<div class="empty-state-icon">📁</div>
					<p>Aucun projet pour le moment</p>
					<button class="btn-add" onclick="openProjectModal()">Créer un projet</button>
				</div>
			`;
			return;
		}

		projectsList.innerHTML = projects.map(project => `
			<div class="project-card">
				<div class="project-card-image">
					${project.imageUrl 
						? `<img src="/uploads/${project.imageUrl}" alt="${project.title}">` 
						: '🖼️'
					}
				</div>
				<div class="project-card-content">
					<div class="project-card-category">${getCategoryLabel(project.category)}</div>
					<h3>${project.title}</h3>
					<p>${project.description || 'Pas de description'}</p>
					<div class="project-card-actions">
						<button class="btn-edit" onclick="editProject(${project.id})">Éditer</button>
						<button class="btn-delete" onclick="deleteProject(${project.id})">Supprimer</button>
					</div>
				</div>
			</div>
		`).join('');
	} catch (error) {
		showAlert('Erreur lors du chargement des projets', 'error');
	}
}

function getCategoryLabel(category) {
	const labels = {
		'3d': '3D',
		'music': 'Musique',
		'sound': 'Sound Design'
	};
	return labels[category] || category;
}

function openProjectModal() {
	currentEditingProjectId = null;
	document.getElementById('modalTitle').textContent = 'Ajouter un Projet';
	document.getElementById('projectForm').reset();
	document.getElementById('projectImage').value = '';
	document.getElementById('projectAudio').value = '';
	document.getElementById('submitProjectBtn').textContent = 'AJOUTER';
	document.getElementById('projectModal').classList.add('active');
}

async function editProject(projectId) {
	try {
		const response = await fetch(`${API_URL}/projects/user/${userId}`, {
			headers: { 'Authorization': `Bearer ${token}` }
		});

		const projects = await response.json();
		const project = projects.find(p => p.id === projectId);

		if (!project) {
			showAlert('Projet introuvable', 'error');
			return;
		}

		currentEditingProjectId = projectId;
		document.getElementById('modalTitle').textContent = 'Éditer le Projet';
		document.getElementById('projectTitle').value = project.title;
		document.getElementById('projectDescription').value = project.description || '';
		document.getElementById('projectCategory').value = project.category;
		document.getElementById('submitProjectBtn').textContent = 'METTRE À JOUR';
		document.getElementById('projectModal').classList.add('active');
	} catch (error) {
		showAlert('Erreur lors du chargement du projet', 'error');
	}
}

async function handleProjectSubmit(e) {
	e.preventDefault();

	const formData = new FormData();
	formData.append('title', document.getElementById('projectTitle').value);
	formData.append('description', document.getElementById('projectDescription').value);
	formData.append('category', document.getElementById('projectCategory').value);

	const imageFile = document.getElementById('projectImage').files[0];
	const audioFile = document.getElementById('projectAudio').files[0];

	if (imageFile) formData.append('image', imageFile);
	if (audioFile) formData.append('audio', audioFile);

	try {
		const url = currentEditingProjectId 
			? `${API_URL}/projects/${currentEditingProjectId}`
			: `${API_URL}/projects`;

		const method = currentEditingProjectId ? 'PUT' : 'POST';

		const response = await fetch(url, {
			method: method,
			headers: { 'Authorization': `Bearer ${token}` },
			body: formData
		});

		if (!response.ok) {
			const error = await response.json();
			showAlert(error.error || 'Erreur lors de la sauvegarde', 'error');
			return;
		}

		showAlert(currentEditingProjectId ? 'Projet mise à jour!' : 'Projet créé!', 'success');
		closeProjectModal();
		loadProjects();
	} catch (error) {
		showAlert('Erreur lors de la sauvegarde du projet', 'error');
	}
}

async function deleteProject(projectId) {
	if (!confirm('Êtes-vous sûr de vouloir supprimer ce projet?')) {
		return;
	}

	try {
		const response = await fetch(`${API_URL}/projects/${projectId}`, {
			method: 'DELETE',
			headers: { 'Authorization': `Bearer ${token}` }
		});

		if (!response.ok) {
			showAlert('Erreur lors de la suppression', 'error');
			return;
		}

		showAlert('Projet supprimé!', 'success');
		loadProjects();
	} catch (error) {
		showAlert('Erreur lors de la suppression', 'error');
	}
}

function closeProjectModal() {
	document.getElementById('projectModal').classList.remove('active');
	currentEditingProjectId = null;
}

// Alert system
function showAlert(message, type = 'success') {
	const alert = document.createElement('div');
	alert.className = `alert ${type}`;
	alert.textContent = message;
	document.body.appendChild(alert);

	setTimeout(() => {
		alert.remove();
	}, 3000);
}

// Close modal when clicking outside
window.addEventListener('click', (event) => {
	const modal = document.getElementById('projectModal');
	if (event.target === modal) {
		closeProjectModal();
	}
});
