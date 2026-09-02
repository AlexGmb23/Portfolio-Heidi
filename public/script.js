const API_URL = window.location.origin + '/api';

// Project filtering
document.addEventListener('DOMContentLoaded', function() {
	const filterButtons = document.querySelectorAll('.chip');
	const globalAudio = document.getElementById('globalAudio');
	const playerTitle = document.querySelector('.player-title');
	const playerDescription = document.querySelector('.player-description');

	// Load projects from API
	loadProjects();

	// Initialize filters on page load
	function initializeFilters() {
		const activeButton = document.querySelector('.chip.active');
		if (activeButton) {
			filterProjects(activeButton.getAttribute('data-filter'));
		}
	}

	async function loadProjects() {
		try {
			const response = await fetch(`${API_URL}/projects`);
			const projects = await response.json();

			const gallery = document.querySelector('.projects-gallery');
			gallery.innerHTML = '';

			// Grouper par catégorie
			const projectsByCategory = {};
			projects.forEach(project => {
				if (!projectsByCategory[project.category]) {
					projectsByCategory[project.category] = [];
				}
				projectsByCategory[project.category].push(project);
			});

			// Créer les cartes
			projects.forEach(project => {
				if (project.category === '3d') {
					// Carte 3D avec image
					const card = document.createElement('article');
					card.className = 'project-card';
					card.setAttribute('data-category', project.category);
					card.innerHTML = `
						<img src="/uploads/${project.imageUrl}" alt="${project.title}" onerror="this.src='https://via.placeholder.com/400x300?text=3D+Project'">
						<div class="project-info">
							<span class="project-category">3D</span>
							<h3>${project.title}</h3>
							<p>${project.description || 'Projet 3D'}</p>
						</div>
					`;
					gallery.appendChild(card);
				} else if (project.category === 'music' || project.category === 'sound') {
					// Carte audio avec icône cliquable
					const card = document.createElement('article');
					card.className = 'project-card';
					card.setAttribute('data-category', project.category);
					const icon = project.category === 'music' ? '♪' : '🎚';
					const categoryLabel = project.category === 'music' ? 'MUSIQUE' : 'SOUND DESIGN';
					
					card.innerHTML = `
						<div class="audio-player-icon">${icon}</div>
						<div class="project-info">
							<span class="project-category">${categoryLabel}</span>
							<h3>${project.title}</h3>
							<p>${project.description || 'Projet audio'}</p>
						</div>
					`;
					
					// Ajouter l'événement click pour charger le lecteur
					card.addEventListener('click', function() {
						if (project.audioUrl) {
							globalAudio.src = `/uploads/${project.audioUrl}`;
							playerTitle.textContent = project.title;
							playerDescription.textContent = project.description || '';
							globalAudio.play();

							document.querySelector('.global-player').scrollIntoView({
								behavior: 'smooth',
								block: 'nearest'
							});
						}
					});

					gallery.appendChild(card);
				}
			});

			initializeFilters();
		} catch (error) {
			console.error('Erreur lors du chargement des projets:', error);
		}
	}

	function filterProjects(filter) {
		const projectCards = document.querySelectorAll('.project-card');
		const globalPlayer = document.querySelector('.global-player');

		// Afficher/masquer le lecteur audio global
		if (filter === 'music' || filter === 'sound') {
			globalPlayer.classList.add('visible');
		} else {
			globalPlayer.classList.remove('visible');
		}

		// Filtrer les cartes
		projectCards.forEach(card => {
			const category = card.getAttribute('data-category');

			if (category === filter) {
				card.classList.remove('hidden');
				card.style.animation = 'none';
				setTimeout(() => {
					card.style.animation = 'fadeIn 0.5s ease';
				}, 10);
			} else {
				card.classList.add('hidden');
			}
		});
	}

	filterButtons.forEach(button => {
		button.addEventListener('click', function() {
			const selectedFilter = this.getAttribute('data-filter');

			// Update active button
			filterButtons.forEach(btn => btn.classList.remove('active'));
			this.classList.add('active');

			filterProjects(selectedFilter);
		});
	});

	// Smooth scroll for anchor links
	document.querySelectorAll('a[href^="#"]').forEach(anchor => {
		anchor.addEventListener('click', function(e) {
			const href = this.getAttribute('href');
			if (href !== '#' && document.querySelector(href)) {
				e.preventDefault();
				document.querySelector(href).scrollIntoView({
					behavior: 'smooth'
				});
			}
		});
	});

	// Send button functionality
	const sendBtn = document.querySelector('.send-btn');
	const emailInput = document.querySelector('.email-input');

	if (sendBtn) {
		sendBtn.addEventListener('click', function() {
			const email = emailInput.value.trim();
			
			if (!email) {
				alert('Veuillez entrer votre email');
				return;
			}

			// Check email format
			const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
			if (!emailRegex.test(email)) {
				alert('Veuillez entrer un email valide');
				return;
			}

			// Simulate sending
			sendBtn.textContent = 'ENVOYÉ ✓';
			sendBtn.style.color = '#4ade80';
			
			setTimeout(() => {
				sendBtn.textContent = 'ENVOYER →';
				sendBtn.style.color = 'var(--accent)';
				emailInput.value = '';
			}, 2000);
		});

		// Allow Enter key to send
		emailInput.addEventListener('keypress', function(e) {
			if (e.key === 'Enter') {
				sendBtn.click();
			}
		});
	}

	// Scroll indicator animation
	const scrollIndicator = document.querySelector('.hero-cta .arrow');
	if (scrollIndicator) {
		window.addEventListener('scroll', function() {
			if (window.scrollY > window.innerHeight / 2) {
				scrollIndicator.style.opacity = '0';
			} else {
				scrollIndicator.style.opacity = '1';
			}
		});
	}
});
