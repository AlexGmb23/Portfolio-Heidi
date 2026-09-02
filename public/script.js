const API_URL = window.location.origin + '/api';

const translations = {
	fr: {
		'nav.about': 'À PROPOS',
		'nav.experiences': 'EXPÉRIENCES',
		'nav.projects': 'PROJETS',
		'nav.contact': 'ME CONTACTER',
		'brand.tagline': '3D | SOUND | COMPOSITION | JEU VIDÉO',
		'hero.text': "Une artiste autodidacte et polyvalente, explorant la frontière entre la 3D, l'audio et le développement de jeux vidéos.",
		'hero.cta': 'EXPLORER LE TRAVAIL',
		'about.label': 'À PROPOS',
		'about.title': 'Je façonne des atmosphères où le visuel et le sonore ne font qu\'un.',
		'about.p1': 'Basée dans le Sud-Ouest, je conçois des mondes combinant des rendus 3D, des compositions originales et du design sonore.',
		'about.p2': 'Chacun de mes projets est réalisé avec passion et précision.',
		'about.path': 'PARCOURS',
		'about.stat.games': 'JEUX VIDÉOS RÉALISÉS OU EN COURS DE RÉALISATION',
		'about.stat.compos': 'COMPOSITIONS',
		'about.stat.awards': 'PRIX',
		'projects.label': 'SÉLECTION',
		'projects.title': 'Projets',
		'projects.desc': "J'ai conçu du sound design à l'image, que ce soit en enregistrant, en mixant et en utilisant des synthétiseurs. Je réalise des jeux vidéos de tout genre, multijoueurs, didacticiels, 3D et 2D sur plusieurs thèmes différents, ainsi que pour mes musiques, j'explore plusieurs dizaines de styles pour m'améliorer et découvrir différentes manières de mixer.",
		'projects.chip.music': 'COMPOSITIONS MUSICALES',
		'projects.player': 'Sélectionnez une musique ou un son',
		'contact.label': 'CONTACT',
		'contact.text': "Si mon profil vous intéresse, je suis heureuse d'échanger<br />sur de futures collaborations.",
		'contact.talk': 'Parlons',
		'contact.start': 'Démarrer un projet ↗',
		'contact.email': 'Votre email',
		'contact.send': 'ENVOYER →',
		'contact.sent': 'ENVOYÉ ✓',
		'contact.alert.empty': 'Veuillez entrer votre email',
		'contact.alert.invalid': 'Veuillez entrer un email valide',
		'footer.credits': '© 2026 HEIDI LEBOEUF — 3D | SOUND | COMPOSITION | JEU VIDÉO',
		'lang.aria': 'Passer en anglais',
		'category.music': 'MUSIQUE',
		'category.sound': 'SOUND DESIGN',
		'fallback.3d': 'Projet 3D',
		'fallback.audio': 'Projet audio'
	},
	en: {
		'nav.about': 'ABOUT',
		'nav.experiences': 'EXPERIENCE',
		'nav.projects': 'PROJECTS',
		'nav.contact': 'CONTACT ME',
		'brand.tagline': '3D | SOUND | COMPOSITION | VIDEO GAME',
		'hero.text': 'A self-taught, versatile artist exploring the boundary between 3D, audio and video game development.',
		'hero.cta': 'EXPLORE THE WORK',
		'about.label': 'ABOUT',
		'about.title': 'I shape atmospheres where visuals and sound become one.',
		'about.p1': 'Based in South-West France, I design worlds that combine 3D renders, original compositions and sound design.',
		'about.p2': 'Each of my projects is made with passion and precision.',
		'about.path': 'BACKGROUND',
		'about.stat.games': 'VIDEO GAMES COMPLETED OR IN PROGRESS',
		'about.stat.compos': 'COMPOSITIONS',
		'about.stat.awards': 'AWARDS',
		'projects.label': 'SELECTION',
		'projects.title': 'Projects',
		'projects.desc': 'I have created picture-led sound design by recording, mixing and using synthesizers. I make video games of all kinds — multiplayer, tutorials, 3D and 2D — across many themes, and for my music I explore dozens of styles to improve and discover different ways of mixing.',
		'projects.chip.music': 'MUSICAL COMPOSITIONS',
		'projects.player': 'Select a track or a sound',
		'contact.label': 'CONTACT',
		'contact.text': 'If my profile interests you, I would be happy to talk<br />about future collaborations.',
		'contact.talk': "Let's talk",
		'contact.start': 'Start a project ↗',
		'contact.email': 'Your email',
		'contact.send': 'SEND →',
		'contact.sent': 'SENT ✓',
		'contact.alert.empty': 'Please enter your email',
		'contact.alert.invalid': 'Please enter a valid email',
		'footer.credits': '© 2026 HEIDI LEBOEUF — 3D | SOUND | COMPOSITION | VIDEO GAME',
		'lang.aria': 'Switch to French',
		'category.music': 'MUSIC',
		'category.sound': 'SOUND DESIGN',
		'fallback.3d': '3D project',
		'fallback.audio': 'Audio project'
	}
};

let currentLang = localStorage.getItem('lang') === 'en' ? 'en' : 'fr';

function t(key) {
	return translations[currentLang][key] || translations.fr[key] || key;
}

function applyLanguage() {
	document.documentElement.lang = currentLang;
	localStorage.setItem('lang', currentLang);

	document.querySelectorAll('[data-i18n]').forEach((el) => {
		const key = el.getAttribute('data-i18n');
		if (translations[currentLang][key]) {
			el.textContent = translations[currentLang][key];
		}
	});

	document.querySelectorAll('[data-i18n-html]').forEach((el) => {
		const key = el.getAttribute('data-i18n-html');
		if (translations[currentLang][key]) {
			el.innerHTML = translations[currentLang][key];
		}
	});

	document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
		const key = el.getAttribute('data-i18n-placeholder');
		if (translations[currentLang][key]) {
			el.setAttribute('placeholder', translations[currentLang][key]);
		}
	});

	document.querySelectorAll('.lang-toggle [data-lang]').forEach((el) => {
		el.classList.toggle('active', el.getAttribute('data-lang') === currentLang);
	});

	const langToggle = document.getElementById('langToggle');
	if (langToggle) {
		langToggle.setAttribute('aria-label', t('lang.aria'));
	}

	document.querySelectorAll('[data-category-label]').forEach((el) => {
		el.textContent = t(el.getAttribute('data-category-label'));
	});

	document.querySelectorAll('[data-fallback-key]').forEach((el) => {
		if (!el.getAttribute('data-has-description')) {
			el.textContent = t(el.getAttribute('data-fallback-key'));
		}
	});

	document.querySelectorAll('[data-desc-fr]').forEach((el) => {
		const fr = el.getAttribute('data-desc-fr') || '';
		const en = el.getAttribute('data-desc-en') || '';
		const chosen = currentLang === 'en' ? (en || fr) : (fr || en);
		if (chosen) {
			el.textContent = chosen;
		}
	});
}

function localizedDescription(project) {
	const fr = project.description || '';
	const en = project.descriptionEn || '';
	return currentLang === 'en' ? (en || fr) : (fr || en);
}

function fillProjectDescription(el, project, fallbackKey) {
	const text = localizedDescription(project);
	if (text) {
		el.setAttribute('data-desc-fr', project.description || '');
		el.setAttribute('data-desc-en', project.descriptionEn || '');
		el.setAttribute('data-has-description', 'true');
		el.textContent = text;
	} else {
		el.removeAttribute('data-desc-fr');
		el.removeAttribute('data-desc-en');
		el.removeAttribute('data-has-description');
		el.textContent = fallbackKey ? t(fallbackKey) : '';
	}
}

// Project filtering
document.addEventListener('DOMContentLoaded', function() {
	const filterButtons = document.querySelectorAll('.chip');
	const globalAudio = document.getElementById('globalAudio');
	const playerTitle = document.querySelector('.player-title');
	const playerDescription = document.querySelector('.player-description');

	applyLanguage();

	const langToggle = document.getElementById('langToggle');
	if (langToggle) {
		langToggle.addEventListener('click', function() {
			currentLang = currentLang === 'fr' ? 'en' : 'fr';
			applyLanguage();
		});
	}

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
							<p data-fallback-key="fallback.3d"></p>
						</div>
					`;
					fillProjectDescription(card.querySelector('.project-info p'), project, 'fallback.3d');
					gallery.appendChild(card);
				} else if (project.category === 'music' || project.category === 'sound') {
					// Carte audio avec icône cliquable
					const card = document.createElement('article');
					card.className = 'project-card';
					card.setAttribute('data-category', project.category);
					const icon = project.category === 'music' ? '♪' : '🎚';
					const categoryKey = project.category === 'music' ? 'category.music' : 'category.sound';
					
					card.innerHTML = `
						<div class="audio-player-icon">${icon}</div>
						<div class="project-info">
							<span class="project-category" data-category-label="${categoryKey}">${t(categoryKey)}</span>
							<h3>${project.title}</h3>
							<p data-fallback-key="fallback.audio"></p>
						</div>
					`;
					fillProjectDescription(card.querySelector('.project-info p'), project, 'fallback.audio');
					
					// Ajouter l'événement click pour charger le lecteur
					card.addEventListener('click', function() {
						if (project.audioUrl) {
							globalAudio.src = `/uploads/${project.audioUrl}`;
							playerTitle.textContent = project.title;
							playerTitle.removeAttribute('data-i18n');
							fillProjectDescription(playerDescription, project);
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
	let sendResetTimer;

	if (sendBtn) {
		sendBtn.addEventListener('click', function() {
			const email = emailInput.value.trim();
			
			if (!email) {
				alert(t('contact.alert.empty'));
				return;
			}

			// Check email format
			const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
			if (!emailRegex.test(email)) {
				alert(t('contact.alert.invalid'));
				return;
			}

			// Simulate sending
			sendBtn.textContent = t('contact.sent');
			sendBtn.style.color = '#4ade80';
			clearTimeout(sendResetTimer);
			
			sendResetTimer = setTimeout(() => {
				sendBtn.textContent = t('contact.send');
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
