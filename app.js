// Firebase initialization
const firebaseConfig = {
  apiKey: "AIzaSyDmqE3SVazQKfIg5mxylW9GbsjF9ezzmbw",
  authDomain: "webx-cc2ab.firebaseapp.com",
  projectId: "webx-cc2ab",
  storageBucket: "webx-cc2ab.firebasestorage.app",
  messagingSenderId: "220528389393",
  appId: "1:220528389393:web:a9d526c92fb59b8a9630b0",
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

document.addEventListener('DOMContentLoaded', () => {

  /*=============================================
    1. APP STATE & INITIALIZATION
  =============================================*/
  let siteData = null;

  const initApp = async () => {
    // Show Loading
    setTimeout(() => {
      document.getElementById('loading-screen').style.opacity = '0';
      setTimeout(() => {
        document.getElementById('loading-screen').style.display = 'none';
      }, 500);
    }, 2500);

    // Fetch Data
    try {
      const response = await fetch('data.json');
      siteData = await response.json();
      populateData();
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  /*=============================================
    2. AUTHENTICATION (Firebase)
  =============================================*/

  // Listen to Firebase auth state — shows/hides auth screen automatically
  auth.onAuthStateChanged((user) => {
    if (user) {
      document.getElementById('auth-screen').style.display = 'none';
      document.body.style.overflow = 'auto';
    } else {
      document.getElementById('auth-screen').style.display = 'flex';
      document.body.style.overflow = 'hidden';
    }
  });

  const authTabs = document.querySelectorAll('.auth-tab');
  const authForms = document.querySelectorAll('.auth-form');

  authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      authTabs.forEach(t => t.classList.remove('active'));
      authForms.forEach(f => f.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(tab.dataset.target).classList.add('active');
    });
  });

  // Sign In
  document.getElementById('signin-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = e.target.querySelector('input[type="email"]').value;
    const password = e.target.querySelector('input[type="password"]').value;
    const errDiv = document.getElementById('signin-error');
    errDiv.style.display = 'none';
    try {
      await auth.signInWithEmailAndPassword(email, password);
      document.getElementById('auth-screen').style.opacity = '0';
      setTimeout(() => {
        document.getElementById('auth-screen').style.display = 'none';
        document.getElementById('auth-screen').style.opacity = '1';
        document.body.style.overflow = 'auto';
      }, 500);
    } catch (err) {
      errDiv.textContent = err.message.replace('Firebase: ', '');
      errDiv.style.display = 'block';
    }
  });

  // Sign Up
  document.getElementById('signup-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = e.target.querySelector('input[type="text"]').value;
    const email = e.target.querySelector('input[type="email"]').value;
    const password = e.target.querySelector('input[type="password"]').value;
    const errDiv = document.getElementById('signup-error');
    errDiv.style.display = 'none';
    try {
      const cred = await auth.createUserWithEmailAndPassword(email, password);
      await cred.user.updateProfile({ displayName: name });

      // Save user profile to Firestore so it's visible in the console
      await db.collection('users').doc(cred.user.uid).set({
        uid: cred.user.uid,
        displayName: name,
        email: email,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      });

      document.getElementById('auth-screen').style.opacity = '0';
      setTimeout(() => {
        document.getElementById('auth-screen').style.display = 'none';
        document.getElementById('auth-screen').style.opacity = '1';
        document.body.style.overflow = 'auto';
      }, 500);
    } catch (err) {
      errDiv.textContent = err.message.replace('Firebase: ', '');
      errDiv.style.display = 'block';
    }
  });

  // Forgot Password
  const forgotLink = document.getElementById('forgot-password-link');
  if (forgotLink) {
    forgotLink.addEventListener('click', async (e) => {
      e.preventDefault();
      const email = document.getElementById('signin-form').querySelector('input[type="email"]').value;
      if (!email) {
        alert('Please enter your email address first.');
        return;
      }
      try {
        await auth.sendPasswordResetEmail(email);
        alert('Password reset email sent! Check your inbox.');
      } catch (err) {
        alert(err.message.replace('Firebase: ', ''));
      }
    });
  }

  // Logout
  document.getElementById('logout-btn').addEventListener('click', async (e) => {
    e.preventDefault();
    await auth.signOut();
  });

  /*=============================================
    3. UI & INTERACTIONS
  =============================================*/
  
  // Custom Cursor
  const cursor = document.createElement('div');
  cursor.classList.add('custom-cursor');
  document.body.appendChild(cursor);
  
  document.addEventListener('mousemove', (e) => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
  });
  
  document.querySelectorAll('a, button, .solution-card, .tech-card, .gallery-item').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
  });

  // Mobile Nav
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  mobileToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
  });
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('active');
    });
  });

  // Navbar Scroll
  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('back-to-top');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
      backToTop.classList.add('show');
    } else {
      navbar.classList.remove('scrolled');
      backToTop.classList.remove('show');
    }
  });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Scroll Animations (Intersection Observer)
  const observerOptions = { threshold: 0.1, rootMargin: "0px 0px -50px 0px" };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible-scroll');
        
        // Counter Animation
        if (entry.target.classList.contains('stats-row')) {
          animateCounters();
        }
        
        // Timeline Animation
        if (entry.target.classList.contains('timeline-container')) {
          const progress = entry.target.querySelector('.timeline-progress');
          if(progress) progress.style.width = '100%';
        }
      }
    });
  }, observerOptions);

  document.querySelectorAll('.hidden-scroll').forEach(el => observer.observe(el));

  // Active Nav Link Update
  const sections = document.querySelectorAll('section');
  const navItems = document.querySelectorAll('.nav-links a');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      if (scrollY >= sectionTop - 150) {
        current = section.getAttribute('id');
      }
    });
    navItems.forEach(a => {
      a.classList.remove('active');
      if (a.getAttribute('href').includes(current)) {
        a.classList.add('active');
      }
    });
  });

  // Typing Effect
  const words = ["AI-Powered Prediction", "Drone Rescue Systems", "Smart Flood Monitoring", "Emergency Networks"];
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  const typingSpan = document.querySelector('.typing-effect');
  
  function typeEffect() {
    const currentWord = words[wordIndex];
    if (isDeleting) {
      typingSpan.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
    } else {
      typingSpan.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
    }

    let speed = isDeleting ? 50 : 100;
    if (!isDeleting && charIndex === currentWord.length) {
      speed = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      speed = 500;
    }
    setTimeout(typeEffect, speed);
  }
  typeEffect();

  // Counters
  let countersAnimated = false;
  function animateCounters() {
    if(countersAnimated) return;
    countersAnimated = true;
    const counters = document.querySelectorAll('.counter-val');
    counters.forEach(counter => {
      const target = +counter.getAttribute('data-target');
      const prefix = counter.getAttribute('data-prefix') || '';
      const suffix = counter.getAttribute('data-suffix') || '';
      const duration = 2000;
      const step = target / (duration / 16);
      let current = 0;
      
      const updateCounter = () => {
        current += step;
        if (current < target) {
          counter.innerText = prefix + Math.ceil(current) + suffix;
          requestAnimationFrame(updateCounter);
        } else {
          counter.innerText = prefix + target + suffix;
        }
      };
      updateCounter();
    });
  }

  // Hero Canvas Particles
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * 0.5;
      this.vy = (Math.random() - 0.5) * 0.5;
      this.radius = Math.random() * 2;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 217, 255, 0.5)';
      ctx.fill();
    }
  }

  for(let i=0; i<100; i++) particles.push(new Particle());

  function animateCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    // Draw lines
    for(let i=0; i<particles.length; i++) {
      for(let j=i+1; j<particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if(dist < 100) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0, 217, 255, ${1 - dist/100})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animateCanvas);
  }
  animateCanvas();

  // Tech Cards — click opens tech detail modal (hover flip retained via CSS)
  const TECH_DATA = {
    'Artificial Intelligence': {
      icon: '🧠', sub: 'Predictive Modeling & Decision Intelligence',
      desc: 'Machine learning and deep learning models process vast environmental, satellite, and sensor data to predict disasters, identify patterns, and automate decision-making at speeds impossible for humans.',
      usedIn: [
        { sol: 'RescueNet AI', role: 'Core prediction and resource allocation engine — analyzes 50+ data streams simultaneously in real time.' },
        { sol: 'Smart Flood Monitoring', role: '72-hour flood forecast model with 98% accuracy trained on rainfall and sensor time-series data.' },
        { sol: 'AI Earthquake Prediction', role: 'Deep learning model detecting pre-earthquake microseismic anomaly signatures up to 72 hours ahead.' },
        { sol: 'Drone Rescue System', role: 'Computer vision for autonomous navigation, obstacle avoidance, and thermal survivor detection.' }
      ]
    },
    'Internet of Things': {
      icon: '🕸️', sub: 'Sensor Networks & Real-Time Data Collection',
      desc: 'Thousands of interconnected physical sensors deployed across rivers, fault lines, coastlines, and urban infrastructure stream live environmental data 24/7 to the cloud analytics platform.',
      usedIn: [
        { sol: 'Smart Flood Monitoring', role: 'River water-level sensors, rainfall gauges, and soil saturation probes forming the primary data layer.' },
        { sol: 'AI Earthquake Prediction', role: 'Seismic boundary sensors monitoring tectonic plate micro-stress changes continuously.' },
        { sol: 'RescueNet AI', role: 'Field sensor grid providing live situational data during active disaster events.' },
        { sol: 'Command Dashboard', role: 'Feeds real-time environmental metrics into the unified operational command view.' }
      ]
    },
    'Cloud Computing': {
      icon: '☁️', sub: 'Scalable Infrastructure & 99.999% Uptime',
      desc: 'Distributed cloud architecture (AWS/Azure hybrid) ensures the entire Innovation Hub platform stays online with 99.999% uptime — even during regional infrastructure failures when reliability matters most.',
      usedIn: [
        { sol: 'Command Dashboard', role: 'Hosts the entire real-time platform with auto-scaling during crisis demand peaks.' },
        { sol: 'RescueNet AI', role: 'Runs GPU-accelerated ML inference for real-time prediction at global scale.' },
        { sol: 'Emergency Comm Network', role: 'Cloud-based coordination server acts as the satellite backhaul anchor point.' },
        { sol: 'Smart Flood Monitoring', role: 'Stores and processes petabytes of historical sensor data for continuous model training.' }
      ]
    },
    'GPS & Satellite': {
      icon: '🛰️', sub: 'Global Monitoring & Positioning',
      desc: 'GPS positioning combined with SAR (Synthetic Aperture Radar) satellite imagery provides macro-level disaster monitoring, guides ground teams, and tracks crustal deformation in earthquake-prone regions.',
      usedIn: [
        { sol: 'AI Earthquake Prediction', role: 'GPS crustal movement data detects tectonic plate stress build-up over weeks.' },
        { sol: 'Drone Rescue System', role: 'Precise centimeter-level drone positioning and pre-planned waypoint navigation.' },
        { sol: 'Smart Flood Monitoring', role: 'Satellite imagery maps actual flood extent and inundation zones in real time.' },
        { sol: 'Emergency Comm Network', role: 'Satellite backhaul provides internet connectivity when all terrestrial networks fail.' }
      ]
    },
    'Autonomous Drones': {
      icon: '🚁', sub: 'Rapid Response & Aerial Operations',
      desc: 'AI-guided UAVs equipped with thermal cameras, LiDAR sensors, and payload delivery systems autonomously navigate disaster zones, detect survivors via heat signatures, and deliver essential supplies without risking human rescuers.',
      usedIn: [
        { sol: 'Drone Rescue System', role: 'Core platform — swarms of 50+ coordinated drones deployed per disaster zone.' },
        { sol: 'RescueNet AI', role: 'Aerial data collection nodes providing real-time zone mapping and survivor identification.' },
        { sol: 'Command Dashboard', role: 'Live drone video feeds integrated directly into the command interface panels.' },
        { sol: 'Smart Flood Monitoring', role: 'Aerial flood extent mapping in areas inaccessible to ground sensors.' }
      ]
    },
    'Big Data Analytics': {
      icon: '📊', sub: 'Actionable Insights from Massive Datasets',
      desc: 'Real-time aggregation and analysis of data from social media, weather APIs, sensor networks, satellite feeds, and historical disaster records — transformed into actionable intelligence for decision-makers.',
      usedIn: [
        { sol: 'Command Dashboard', role: 'Aggregates all platform data streams into a unified situational awareness layer.' },
        { sol: 'RescueNet AI', role: 'Social media NLP analysis to identify survivor reports and map affected communities.' },
        { sol: 'AI Earthquake Prediction', role: 'Historical seismic dataset analysis used for model training and ongoing validation.' },
        { sol: 'Smart Flood Monitoring', role: 'Multi-decade rainfall and flood pattern analysis that underpins prediction accuracy.' }
      ]
    },
    'Mesh Networks': {
      icon: '📡', sub: 'Resilient Communications Infrastructure',
      desc: 'Self-healing LoRaWAN mesh networks of solar-powered relay nodes create a localized communication web operating completely independently of cellular infrastructure — purpose-built for the worst-case disaster scenario.',
      usedIn: [
        { sol: 'Emergency Comm Network', role: 'Core technology — mesh backbone connecting all responders across 100km+ operational ranges.' },
        { sol: 'Drone Rescue System', role: 'Drone-to-drone and drone-to-ground comms in GPS-degraded and signal-blocked areas.' },
        { sol: 'RescueNet AI', role: 'Field communication layer ensuring ground team data reaches the AI engine reliably.' },
        { sol: 'Command Dashboard', role: 'Last-mile connectivity for field teams reporting status back to the command center.' }
      ]
    },
    'Mobile Apps': {
      icon: '📱', sub: 'Public Interface & Citizen Engagement',
      desc: 'Cross-platform mobile applications deliver geolocation-based push alerts, offline evacuation route maps, digital SOS signaling, and real-time shelter locations — bridging the system and affected citizens.',
      usedIn: [
        { sol: 'Smart Flood Monitoring', role: 'Citizen-facing app delivering 72-hour flood warnings with downloadable offline evacuation maps.' },
        { sol: 'Emergency Comm Network', role: 'Mesh-connected app providing text communication when cellular data is unavailable.' },
        { sol: 'Command Dashboard', role: 'Field responder app with real-time task assignments, team locations, and map overlays.' },
        { sol: 'RescueNet AI', role: 'Survivor SOS app that broadcasts GPS location directly to the AI rescue coordination system.' }
      ]
    }
  };

  document.querySelectorAll('.tech-card-wrapper').forEach(wrapper => {
    wrapper.addEventListener('click', function() {
      const title = this.querySelector('.tech-title').innerText;
      const data = TECH_DATA[title];
      if (!data) return;
      document.getElementById('tech-modal-icon').innerText = data.icon;
      document.getElementById('tech-modal-title').innerText = title;
      const usageHtml = data.usedIn.map(u => `
        <div class="tech-usage-item">
          <strong>${u.sol}</strong>
          <span>${u.role}</span>
        </div>`).join('');
      document.getElementById('tech-modal-body').innerHTML = `
        <p style="color:var(--accent-cyan); font-size:0.85rem; margin-bottom:0.8rem;">${data.sub}</p>
        <p style="color:var(--text-secondary); margin-bottom:1.5rem;">${data.desc}</p>
        <h4 style="margin-bottom:0.8rem;">Used In Our Solutions</h4>
        <div class="tech-usage-list">${usageHtml}</div>
      `;
      document.getElementById('tech-modal').classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  document.getElementById('tech-modal-close').addEventListener('click', () => {
    document.getElementById('tech-modal').classList.remove('active');
    document.body.style.overflow = 'auto';
  });
  document.getElementById('tech-modal').addEventListener('click', (e) => {
    if (e.target === document.getElementById('tech-modal')) {
      document.getElementById('tech-modal').classList.remove('active');
      document.body.style.overflow = 'auto';
    }
  });

  // Star Rating
  const stars = document.querySelectorAll('.stars span');
  const ratingInput = document.getElementById('rating-input');
  stars.forEach(star => {
    star.addEventListener('click', function() {
      const val = this.getAttribute('data-val');
      ratingInput.value = val;
      stars.forEach(s => s.classList.remove('active'));
      for(let i=0; i<val; i++) {
        stars[i].classList.add('active');
      }
    });
  });

  // Request Info popup
  document.getElementById('btn-request-info').addEventListener('click', () => {
    document.getElementById('popup-request-info').classList.add('active');
  });

  // SOS Connect popup
  document.getElementById('btn-sos-connect').addEventListener('click', () => {
    document.getElementById('popup-sos').classList.add('active');
  });

  // Close buttons for both popups
  document.querySelectorAll('.popup-close-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-target');
      document.getElementById(target).classList.remove('active');
    });
  });

  // Close popups on overlay click
  document.querySelectorAll('.contact-popup-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.remove('active');
    });
  });

  // Feedback Form Submit — saves to Firebase Firestore
  document.getElementById('feedback-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const toast = document.getElementById('toast');
    const inputs = e.target.querySelectorAll('input[type="text"], input[type="email"]');
    const name = inputs[0] ? inputs[0].value : '';
    const email = inputs[1] ? inputs[1].value : '';
    const location = inputs[2] ? inputs[2].value : '';
    const rating = ratingInput ? parseInt(ratingInput.value) || 0 : 0;
    const message = e.target.querySelector('textarea') ? e.target.querySelector('textarea').value : '';

    try {
      await db.collection('feedbacks').add({
        name,
        email,
        location,
        rating,
        message,
        userId: auth.currentUser ? auth.currentUser.uid : null,
        submittedAt: firebase.firestore.FieldValue.serverTimestamp(),
      });
      toast.classList.add('show');
      e.target.reset();
      stars.forEach(s => s.classList.remove('active'));
      if (ratingInput) ratingInput.value = '';
      setTimeout(() => toast.classList.remove('show'), 3000);
    } catch (err) {
      console.error('Feedback error:', err);
      alert('Error submitting feedback. Please try again.');
    }
  });

  /*=============================================
    4. DATA POPULATION (JSON)
  =============================================*/
  function populateData() {
    if(!siteData) return;

    // Solutions
    const solutionsGrid = document.querySelector('.solutions-grid');
    siteData.solutions.forEach(sol => {
      const card = document.createElement('div');
      card.className = 'solution-card glass hidden-scroll';
      card.innerHTML = `
        <div class="solution-icon">${sol.icon}</div>
        <h3>${sol.title}</h3>
        <p class="solution-tagline">${sol.tagline}</p>
        <p class="solution-desc">${sol.problem}</p>
        <button class="solution-btn" data-id="${sol.id}">Learn More</button>
      `;
      solutionsGrid.appendChild(card);
      observer.observe(card);

      card.addEventListener('click', () => openSolutionModal(sol));
    });

    // Gallery
    const galleryGrid = document.querySelector('.gallery-grid');
    siteData.gallery.forEach(item => {
      const el = document.createElement('div');
      el.className = `gallery-item hidden-scroll ${item.category.replace(/\s+/g, '-').toLowerCase()}`;
      el.innerHTML = `
        <div class="gallery-item-bg">
          ${item.photo
            ? `<img src="${item.photo}" alt="${item.title}" loading="lazy" onerror="this.parentElement.innerHTML='<span class=gallery-fallback-icon>${getCategoryIcon(item.category)}</span>'">`
            : `<span class="gallery-fallback-icon">${getCategoryIcon(item.category)}</span>`
          }
        </div>
        <div class="gallery-overlay">
          <h4>${item.title}</h4>
          <span>${item.category}</span>
        </div>
      `;
      galleryGrid.appendChild(el);
      observer.observe(el);

      el.addEventListener('click', () => openLightbox(item));
    });

    // Map
    initMap(siteData.mapMarkers);

    // Chatbot Quick Replies
    const quickRepliesContainer = document.querySelector('.quick-replies');
    siteData.chatbot.slice(0, 4).forEach(faq => {
      const btn = document.createElement('button');
      btn.className = 'quick-reply-btn';
      btn.innerText = faq.question;
      btn.addEventListener('click', () => sendChatMessage(faq.question));
      quickRepliesContainer.appendChild(btn);
    });
  }

  /*=============================================
    5. MODALS & LIGHTBOX
  =============================================*/
  const modalOverlay = document.getElementById('solution-modal');
  const modalClose = document.querySelector('.modal-close');
  const modalContent = document.querySelector('.modal-body-content');

  /* ---- Flowchart builder per solution ---- */
  function buildFlowchart(solId) {
    const charts = {
      1: `<div class="flow-row">
            <div class="flow-box input">🛰️ Satellite Data</div>
            <div class="flow-box input">📡 IoT Sensors</div>
            <div class="flow-box input">📱 Social Media</div>
          </div>
          <div class="flow-merge">▼ merge inputs ▼</div>
          <div class="flow-row"><div class="flow-box process wide">🧠 AI Processing Engine (RescueNet)</div></div>
          <div class="flow-arrow">▼</div>
          <div class="flow-row"><div class="flow-box process wide">🗺️ Zone Priority Mapping</div></div>
          <div class="flow-merge">▼ auto-dispatch ▼</div>
          <div class="flow-row">
            <div class="flow-box output">🚒 Rescue Teams</div>
            <div class="flow-box output">🏥 Medical Aid</div>
            <div class="flow-box output">🚌 Evacuation</div>
          </div>`,
      2: `<div class="flow-row">
            <div class="flow-box input">🌧️ Rainfall Gauges</div>
            <div class="flow-box input">💧 Water Sensors</div>
            <div class="flow-box input">🛰️ Satellite</div>
          </div>
          <div class="flow-merge">▼ stream to cloud ▼</div>
          <div class="flow-row"><div class="flow-box process wide">🧠 AI Prediction Model</div></div>
          <div class="flow-arrow">▼</div>
          <div class="flow-row"><div class="flow-box decision">⏱️ 72-Hour Flood Forecast</div></div>
          <div class="flow-arrow">▼</div>
          <div class="flow-row"><div class="flow-box process wide">🗺️ Flood Zone Mapping</div></div>
          <div class="flow-merge">▼ alert citizens ▼</div>
          <div class="flow-row">
            <div class="flow-box output">📲 SMS Alerts</div>
            <div class="flow-box output">📱 App Push</div>
            <div class="flow-box output">🛣️ Evacuation Routes</div>
          </div>`,
      3: `<div class="flow-row"><div class="flow-box input">🔭 Seismic Sensors (Boundaries)</div></div>
          <div class="flow-arrow">▼</div>
          <div class="flow-row"><div class="flow-box process wide">📊 Microseismic Data Stream</div></div>
          <div class="flow-arrow">▼</div>
          <div class="flow-row"><div class="flow-box process wide">🧠 Deep Learning Model</div></div>
          <div class="flow-arrow">▼</div>
          <div class="flow-row"><div class="flow-box decision">🔍 Pre-Quake Pattern Detected?</div></div>
          <div class="flow-arrow">▼ YES</div>
          <div class="flow-row"><div class="flow-box decision">⏱️ 72-Hour Warning Issued</div></div>
          <div class="flow-merge">▼ trigger actions ▼</div>
          <div class="flow-row">
            <div class="flow-box output">🏗️ Structural Alerts</div>
            <div class="flow-box output">📢 Public Warning</div>
            <div class="flow-box output">🚑 Pre-Position Aid</div>
          </div>`,
      4: `<div class="flow-row"><div class="flow-box input">🚨 Disaster Event Detected</div></div>
          <div class="flow-arrow">▼</div>
          <div class="flow-row"><div class="flow-box process wide">🚁 Drone Swarm Deployed</div></div>
          <div class="flow-arrow">▼</div>
          <div class="flow-row">
            <div class="flow-box process">🗺️ 3D Terrain Map</div>
            <div class="flow-box process">🔴 Thermal Scan</div>
          </div>
          <div class="flow-merge">▼ merge findings ▼</div>
          <div class="flow-row"><div class="flow-box decision">👤 Survivor Located</div></div>
          <div class="flow-merge">▼ simultaneous actions ▼</div>
          <div class="flow-row">
            <div class="flow-box output">📦 Supply Drop</div>
            <div class="flow-box output">📍 Location Broadcast</div>
            <div class="flow-box output">🚒 Team Dispatch</div>
          </div>`,
      5: `<div class="flow-row"><div class="flow-box input">⚡ Disaster Strikes</div></div>
          <div class="flow-arrow">▼</div>
          <div class="flow-row"><div class="flow-box decision">📵 Cellular Towers Down</div></div>
          <div class="flow-arrow">▼</div>
          <div class="flow-row"><div class="flow-box process wide">📡 Mesh Nodes Auto-Activate</div></div>
          <div class="flow-arrow">▼</div>
          <div class="flow-row">
            <div class="flow-box process">☀️ Solar Relay Grid</div>
            <div class="flow-box process">🛰️ Satellite Backhaul</div>
          </div>
          <div class="flow-merge">▼ network formed ▼</div>
          <div class="flow-row"><div class="flow-box process wide">🔒 Encrypted Mesh Channel</div></div>
          <div class="flow-arrow">▼</div>
          <div class="flow-row">
            <div class="flow-box output">👥 Responders Connected</div>
            <div class="flow-box output">📲 Citizens Alerted</div>
          </div>`,
      6: `<div class="flow-row">
            <div class="flow-box input">🚁 Drone Feeds</div>
            <div class="flow-box input">📡 Sensor Grid</div>
            <div class="flow-box input">📍 Team GPS</div>
            <div class="flow-box input">🧠 AI Alerts</div>
          </div>
          <div class="flow-merge">▼ unified ingestion ▼</div>
          <div class="flow-row"><div class="flow-box process wide">☁️ Cloud Integration Layer</div></div>
          <div class="flow-arrow">▼</div>
          <div class="flow-row"><div class="flow-box process wide">📊 AI Analytics Engine</div></div>
          <div class="flow-arrow">▼</div>
          <div class="flow-row"><div class="flow-box decision">🖥️ Unified Command Dashboard</div></div>
          <div class="flow-merge">▼ commander decisions ▼</div>
          <div class="flow-row">
            <div class="flow-box output">📋 Resource Dispatch</div>
            <div class="flow-box output">📣 Command Orders</div>
            <div class="flow-box output">📈 Situation Reports</div>
          </div>`
    };
    return charts[solId] ? `
      <div class="sol-flowchart">
        <div class="fc-label">⟶ PROCESS FLOWCHART</div>
        <div class="flow-diagram">${charts[solId]}</div>
      </div>` : '';
  }

  function openSolutionModal(sol) {
    document.querySelector('.modal-icon').innerText = sol.icon;
    document.querySelector('.modal-title').innerText = sol.title;
    
    let techHtml = sol.technologies.map(t => `<span class="tech-tag">${t}</span>`).join('');
    let appHtml = sol.applications.map(a => `<li>${a}</li>`).join('');

    modalContent.innerHTML = `
      <h4>The Problem</h4>
      <p>${sol.problem}</p>
      <h4>How It Works</h4>
      <p>${sol.mechanism}</p>
      <h4>Key Advantages</h4>
      <ul>${sol.advantages.map(a => `<li>${a}</li>`).join('')}</ul>
      <h4>Technologies Used</h4>
      <div class="tech-tags">${techHtml}</div>
      <h4>Real-World Applications</h4>
      <ul>${appHtml}</ul>
      <h4>Future Scope</h4>
      <p>${sol.future}</p>
      ${buildFlowchart(sol.id)}
    `;

    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  modalClose.addEventListener('click', () => {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = 'auto';
  });
  modalOverlay.addEventListener('click', (e) => {
    if(e.target === modalOverlay) {
      modalOverlay.classList.remove('active');
      document.body.style.overflow = 'auto';
    }
  });

  const lightbox = document.getElementById('lightbox');
  function openLightbox(item) {
    const lbIcon = document.getElementById('lb-icon');
    if (item.photo) {
      lbIcon.innerHTML = `<img src="${item.photo}" alt="${item.title}" style="width:100%;max-height:380px;object-fit:cover;border-radius:0.75rem;" onerror="this.parentElement.innerText='${getCategoryIcon(item.category)}'">`;
    } else {
      lbIcon.innerText = getCategoryIcon(item.category);
    }
    document.getElementById('lb-title').innerText = item.title;
    document.getElementById('lb-desc').innerText = item.desc;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
  document.querySelector('.lightbox-close').addEventListener('click', () => {
    lightbox.classList.remove('active');
    document.body.style.overflow = 'auto';
  });
  lightbox.addEventListener('click', (e) => {
    if(e.target === lightbox) {
      lightbox.classList.remove('active');
      document.body.style.overflow = 'auto';
    }
  });

  function getCategoryIcon(cat) {
    const icons = { 'Control Rooms': '🖥️', 'Drones': '🚁', 'App UI': '📱', 'Sensors': '📡', 'Infrastructure': '🏗️' };
    return icons[cat] || '💡';
  }

  // Gallery Filters
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');
      const items = document.querySelectorAll('.gallery-item');
      items.forEach(item => {
        if(filter === 'all' || item.classList.contains(filter)) {
          item.style.display = 'flex';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  /*=============================================
    6. MAP (LEAFLET)
  =============================================*/
  let mapInitialized = false;
  function initMap(markers) {
    // Only init when map section is visible
    const mapObserver = new IntersectionObserver((entries) => {
      if(entries[0].isIntersecting && !mapInitialized) {
        mapInitialized = true;
        const map = L.map('leaflet-map', { scrollWheelZoom: false }).setView([20, 0], 2);
        L.tileLayer('https://cartodb-basemaps-a.global.ssl.fastly.net/dark_all/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap, &copy; CartoDB'
        }).addTo(map);

        markers.forEach(m => {
          const icon = L.divIcon({
            className: `custom-marker marker-${m.type}`,
            iconSize: [20, 20]
          });
          const statusColor = m.status === 'Active' ? '#22C55E' : m.status === 'Monitoring' ? '#EAB308' : '#94A3B8';
          const popupContent = `
            <div style="font-family:'Poppins',sans-serif; min-width:160px;">
              <h4 style="margin:0 0 6px;color:var(--accent-cyan);font-family:'Orbitron',sans-serif;font-size:0.85rem;">${m.name}</h4>
              <p style="margin:0 0 3px;font-size:0.8rem"><b>Type:</b> <span style="text-transform:capitalize">${m.type}</span></p>
              <p style="margin:0;font-size:0.8rem"><b>Status:</b> <span style="color:${statusColor};font-weight:600;">${m.status}</span></p>
            </div>
          `;
          L.marker([m.lat, m.lng], { icon }).addTo(map).bindPopup(popupContent);
        });

        // Fix map rendering
        setTimeout(() => map.invalidateSize(), 500);
      }
    }, { threshold: 0.1 });
    mapObserver.observe(document.getElementById('map-section'));
  }

  /*=============================================
    7. CHATBOT
  =============================================*/
  const chatBtn = document.getElementById('chatbot-btn');
  const chatWindow = document.getElementById('chat-window');
  const closeChat = document.getElementById('close-chat');
  const minChat = document.getElementById('min-chat');
  const chatInput = document.getElementById('chat-input-field');
  const sendChat = document.getElementById('send-chat');
  const chatMessages = document.getElementById('chat-messages');

  chatBtn.addEventListener('click', () => {
    chatWindow.classList.add('active');
    chatBtn.style.transform = 'scale(0)';
  });

  const closeChatAction = () => {
    chatWindow.classList.remove('active');
    chatBtn.style.transform = 'scale(1)';
  };
  closeChat.addEventListener('click', closeChatAction);
  minChat.addEventListener('click', closeChatAction);

  function appendMessage(text, sender) {
    const div = document.createElement('div');
    div.className = `msg msg-${sender}`;
    div.innerText = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function showTyping() {
    const div = document.createElement('div');
    div.className = 'msg msg-bot typing-indicator';
    div.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return div;
  }

  function getBotResponse(text) {
    if(!siteData) return "I'm currently offline.";
    const lower = text.toLowerCase();
    for(let faq of siteData.chatbot) {
      // Support both explicit keywords array and auto-derived words from the question
      const keywords = Array.isArray(faq.keywords)
        ? faq.keywords
        : faq.question.toLowerCase().split(/\s+/).filter(w => w.length > 3);
      if(keywords.some(k => lower.includes(k))) {
        return faq.answer;
      }
    }
    return "I'm sorry, I don't have information on that. Please visit our Contact section or email us at info@innovationhub.edu.";
  }

  function sendChatMessage(text) {
    if(!text.trim()) return;
    appendMessage(text, 'user');
    chatInput.value = '';
    
    const typing = showTyping();
    setTimeout(() => {
      typing.remove();
      const reply = getBotResponse(text);
      appendMessage(reply, 'bot');
    }, 1000);
  }

  sendChat.addEventListener('click', () => sendChatMessage(chatInput.value));
  chatInput.addEventListener('keypress', (e) => {
    if(e.key === 'Enter') sendChatMessage(chatInput.value);
  });

  /*=============================================
    8. DEMO CAROUSEL
  =============================================*/
  (function initCarousel() {
    const track = document.querySelector('.carousel-track');
    const slides = document.querySelectorAll('.carousel-slide');
    const dots = document.querySelectorAll('.c-dot');
    const prevBtn = document.querySelector('.carousel-prev');
    const nextBtn = document.querySelector('.carousel-next');
    if (!track || !slides.length) return;

    let current = 0;
    let autoTimer;

    function goTo(idx) {
      slides[current].classList.remove('active');
      dots[current].classList.remove('active');
      current = (idx + slides.length) % slides.length;
      track.style.transform = `translateX(-${current * 100}%)`;
      slides[current].classList.add('active');
      dots[current].classList.add('active');
    }

    function startAuto() {
      clearInterval(autoTimer);
      autoTimer = setInterval(() => goTo(current + 1), 5000);
    }

    prevBtn.addEventListener('click', () => { goTo(current - 1); startAuto(); });
    nextBtn.addEventListener('click', () => { goTo(current + 1); startAuto(); });
    dots.forEach(dot => {
      dot.addEventListener('click', () => { goTo(+dot.dataset.slide); startAuto(); });
    });

    // Touch/swipe support
    let touchStartX = 0;
    track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) { goTo(diff > 0 ? current + 1 : current - 1); startAuto(); }
    });

    startAuto();
  })();

  // START
  initApp();

});
