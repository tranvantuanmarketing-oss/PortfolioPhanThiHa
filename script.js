/* ====================================================
   0. PASSWORD AUTHENTICATION SYSTEM
   ==================================================== */
const EDIT_PASSWORD = '0706';
let isAuthenticated = false;

function checkAuth(callback) {
    if (isAuthenticated) {
        callback();
        return;
    }
    // Create modal
    const overlay = document.createElement('div');
    overlay.className = 'pw-modal-overlay';
    overlay.innerHTML = `
        <div class="pw-modal">
            <div class="pw-modal-header">
                <i class="fa-brands fa-tiktok pw-modal-icon"></i>
                <h3>Xác nhận quyền chỉnh sửa</h3>
            </div>
            <p class="pw-modal-desc">Nhập mật khẩu để chỉnh sửa nội dung</p>
            <input type="password" class="pw-modal-input" id="pw-input" placeholder="Mật khẩu..." autofocus>
            <p class="pw-modal-error" id="pw-error" style="display:none;">Sai mật khẩu! Thử lại.</p>
            <div class="pw-modal-actions">
                <button class="btn btn-small btn-primary pw-btn" onclick="submitPassword()">
                    <i class="fa-solid fa-lock-open"></i> Xác nhận
                </button>
                <button class="btn btn-small btn-ghost pw-btn" onclick="closePasswordModal()">
                    <i class="fa-solid fa-xmark"></i> Hủy
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
    // Store callback
    overlay._callback = callback;
    // Animate in
    requestAnimationFrame(() => overlay.classList.add('active'));
    // Focus input
    setTimeout(() => {
        const inp = document.getElementById('pw-input');
        if (inp) { inp.focus(); inp.addEventListener('keydown', e => { if (e.key === 'Enter') submitPassword(); }); }
    }, 100);
}

function submitPassword() {
    const inp = document.getElementById('pw-input');
    const err = document.getElementById('pw-error');
    const overlay = document.querySelector('.pw-modal-overlay');
    if (!inp || !overlay) return;
    if (inp.value === EDIT_PASSWORD) {
        isAuthenticated = true;
        const cb = overlay._callback;
        closePasswordModal();
        if (cb) cb();
    } else {
        err.style.display = 'block';
        inp.value = '';
        inp.focus();
        inp.style.animation = 'none';
        void inp.offsetHeight;
        inp.style.animation = 'shake 0.4s ease';
    }
}

function closePasswordModal() {
    const overlay = document.querySelector('.pw-modal-overlay');
    if (overlay) {
        overlay.classList.remove('active');
        setTimeout(() => overlay.remove(), 300);
    }
}

/* ====================================================
   1. INLINE EDIT SYSTEM (generic)
   ==================================================== */
function makeEditable(el) {
    el.setAttribute('contenteditable', 'true');
    el.classList.add('editing-active');
    el.focus();
    // Select all text
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
}

function saveEditable(el, storageKey) {
    el.removeAttribute('contenteditable');
    el.classList.remove('editing-active');
    if (storageKey) {
        localStorage.setItem(storageKey, el.innerHTML);
    }
    // Flash feedback using CSS class to protect gradient text color backgrounds
    el.classList.add('flash-active');
    setTimeout(() => { el.classList.remove('flash-active'); }, 1500);
}

function cancelEditable(el) {
    el.removeAttribute('contenteditable');
    el.classList.remove('editing-active');
}

/* ====================================================
   TIKTOK EDIT BUTTON - Creates a disguised TikTok icon button
   ==================================================== */
function createTikTokEditBtn(onClickFn) {
    const btn = document.createElement('button');
    btn.className = 'tiktok-edit-btn';
    btn.title = '';
    btn.innerHTML = `<svg viewBox="0 0 48 48" width="20" height="20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M34.1451 1.01392H26.0556V32.6961C26.0556 36.5736 22.9551 39.7624 19.0726 39.7624C15.1901 39.7624 12.0896 36.5736 12.0896 32.6961C12.0896 28.8882 15.1202 25.7691 18.8629 25.6299V17.5055C10.6336 17.6447 4 24.3553 4 32.6961C4 41.1065 10.7734 48 19.1425 48C27.5116 48 34.285 41.0369 34.285 32.6961V16.5076C37.3156 18.7368 41.0583 20.0369 45 20.1065V12.0517C38.9163 11.7733 34.1451 6.89494 34.1451 1.01392Z" fill="currentColor"/>
    </svg>`;
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        checkAuth(onClickFn);
    });
    return btn;
}

/* ====================================================
   2. SETUP EDITABLE SECTIONS ON DOM READY
   ==================================================== */
document.addEventListener('DOMContentLoaded', () => {

    // Reveal main site immediately
    const mainSite = document.getElementById('main-site');
    if (mainSite) {
        mainSite.classList.add('revealed');
        spawnMistParticles();
    }

    // Inject password modal + edit button styles
    injectEditStyles();

    // Setup all editable sections
    setupHeroEditing();
    setupAboutEditing();
    setupObjectiveEditing();
    setupExperienceEditing();
    setupSkillsEditing();
    setupPortfolioEditing();
    setupContactEditing();

    // Load saved data
    loadSavedData();

    /* ====================================================
       FLOATING MIST PARTICLES
       ==================================================== */
    function spawnMistParticles() {
        const container = mainSite;
        if (!container) return;
        const particleCount = 15;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'floating-particle';
            
            const size = Math.random() * 80 + 30;
            const startX = Math.random() * 100;
            const startY = Math.random() * 100;
            const duration = Math.random() * 15 + 10;
            const delay = Math.random() * 5;
            
            particle.style.cssText = `
                position: fixed;
                width: ${size}px;
                height: ${size}px;
                left: ${startX}%;
                top: ${startY}%;
                border-radius: 50%;
                background: radial-gradient(circle, rgba(206, 147, 216, 0.06) 0%, transparent 70%);
                pointer-events: none;
                z-index: 0;
                animation: particleFloat ${duration}s ease-in-out ${delay}s infinite;
            `;
            
            container.appendChild(particle);
        }
    }

    // Dynamic style definitions
    const helperStyle = document.createElement('style');
    helperStyle.textContent = `
        @keyframes particleFloat {
            0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.5; }
            25% { transform: translate(30px, -40px) scale(1.2); opacity: 0.8; }
            50% { transform: translate(-20px, -60px) scale(0.8); opacity: 0.4; }
            75% { transform: translate(40px, -20px) scale(1.1); opacity: 0.7; }
        }
        
        @keyframes iconWiggle {
            0% { transform: rotate(0deg) scale(1); }
            15% { transform: rotate(-15deg) scale(1.2); }
            30% { transform: rotate(12deg) scale(1.2); }
            45% { transform: rotate(-10deg) scale(1.15); }
            60% { transform: rotate(8deg) scale(1.1); }
            75% { transform: rotate(-4deg) scale(1.05); }
            100% { transform: rotate(0deg) scale(1); }
        }
    `;
    document.head.appendChild(helperStyle);

    /* ====================================================
       INTERACTIVE BUBBLE CANVAS (MOUSE TRAIL)
       ==================================================== */
    const bubbleCanvas = document.getElementById('bubble-canvas');
    if (bubbleCanvas) {
        const bCtx = bubbleCanvas.getContext('2d');
        let bubblesArray = [];

        function resizeBubbleCanvas() {
            bubbleCanvas.width = window.innerWidth;
            bubbleCanvas.height = window.innerHeight;
        }

        window.addEventListener('resize', resizeBubbleCanvas);
        resizeBubbleCanvas();

        class Bubble {
            constructor(x, y) {
                this.x = x;
                this.y = y;
                this.size = Math.random() * 8 + 3;
                this.speedX = (Math.random() - 0.5) * 1.5;
                this.speedY = -Math.random() * 2 - 0.5;
                this.color = Math.random() > 0.5 ? 'rgba(206, 147, 216, ' : 'rgba(255, 171, 145, ';
                this.alpha = 1;
                this.decay = Math.random() * 0.015 + 0.005;
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;
                this.alpha -= this.decay;
                if (this.size > 0.2) this.size -= 0.05;
            }
            draw() {
                bCtx.save();
                bCtx.beginPath();
                bCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                bCtx.fillStyle = this.color + this.alpha + ')';
                bCtx.fill();
                
                bCtx.beginPath();
                bCtx.arc(this.x - this.size * 0.3, this.y - this.size * 0.3, this.size * 0.2, 0, Math.PI * 2);
                bCtx.fillStyle = `rgba(255, 255, 255, ${this.alpha * 0.6})`;
                bCtx.fill();
                bCtx.restore();
            }
        }

        window.addEventListener('mousemove', (e) => {
            if (Math.random() < 0.25) {
                bubblesArray.push(new Bubble(e.clientX, e.clientY));
            }
        });

        window.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0 && Math.random() < 0.25) {
                bubblesArray.push(new Bubble(e.touches[0].clientX, e.touches[0].clientY));
            }
        });

        function handleBubbles() {
            bCtx.clearRect(0, 0, bubbleCanvas.width, bubbleCanvas.height);
            for (let i = 0; i < bubblesArray.length; i++) {
                bubblesArray[i].update();
                bubblesArray[i].draw();
                if (bubblesArray[i].alpha <= 0 || bubblesArray[i].size <= 0.2) {
                    bubblesArray.splice(i, 1);
                    i--;
                }
            }
            requestAnimationFrame(handleBubbles);
        }
        handleBubbles();
    }

    /* ====================================================
       3D CARD TILT EFFECT
       ==================================================== */
    const cards3d = document.querySelectorAll('.card-3d');
    
    cards3d.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = ((y - centerY) / centerY) * -4;
            const rotateY = ((x - centerX) / centerX) * 4;
            
            card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'rotateX(1deg) rotateY(0deg)';
        });
    });

    /* ====================================================
       PORTFOLIO FILTER SYSTEM
       ==================================================== */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filterValue = button.getAttribute('data-filter');

            portfolioItems.forEach(item => {
                item.style.transform = 'scale(0.85) rotateX(5deg)';
                item.style.opacity = '0';

                setTimeout(() => {
                    if (filterValue === 'all' || item.getAttribute('data-category') === filterValue) {
                        item.style.display = 'block';
                        setTimeout(() => {
                            item.style.transform = 'scale(1) rotateX(0deg)';
                            item.style.opacity = '1';
                        }, 50);
                    } else {
                        item.style.display = 'none';
                    }
                }, 250);
            });
        });
    });

    /* ====================================================
       SCROLL SPY (ACTIVE NAV LINKS)
       ==================================================== */
    const sections = document.querySelectorAll('.card-3d, .hero-section');
    const navLinks = document.querySelectorAll('.nav-links a');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= (sectionTop - sectionHeight / 3)) {
                current = section.closest('section')?.getAttribute('id') || '';
            }
        });
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (current && link.getAttribute('href').includes(current)) {
                link.classList.add('active');
            }
        });
    });

    /* ====================================================
       SCROLL REVEAL
       ==================================================== */
    const revealEls = document.querySelectorAll('.card-3d, .portfolio-item, .contact-card, .platform-icon');

    revealEls.forEach(el => {
        el.style.opacity = '0';
        el.style.transition = 'opacity 0.7s ease-out, transform 0.7s ease-out';
    });

    const revealOnScroll = () => {
        const triggerBottom = window.innerHeight * 0.88;
        revealEls.forEach((el, i) => {
            const elTop = el.getBoundingClientRect().top;
            if (elTop < triggerBottom) {
                const delay = el.classList.contains('platform-icon') ? i * 80 : 0;
                setTimeout(() => {
                    el.style.opacity = '1';
                    if (!el.classList.contains('card-3d')) {
                        el.style.transform = 'translateY(0)';
                    }
                }, delay);
            }
        });
    };

    setTimeout(revealOnScroll, 3600);
    window.addEventListener('scroll', revealOnScroll);

    /* ====================================================
       CLICK RIPPLE EFFECT
       ==================================================== */
    document.querySelectorAll('.clickable-section').forEach(el => {
        el.addEventListener('click', function(e) {
            if (e.target.closest('button, a, input, textarea, label, .tiktok-edit-btn, [contenteditable]')) return;

            const ripple = document.createElement('div');
            ripple.classList.add('ripple-effect');

            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
            ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';

            this.appendChild(ripple);
            ripple.addEventListener('animationend', () => ripple.remove());
        });
    });

    /* ====================================================
       PLATFORM ICONS WIGGLE ON CLICK
       ==================================================== */
    document.querySelectorAll('.platform-icon').forEach(icon => {
        icon.addEventListener('click', function() {
            this.style.animation = 'none';
            void this.offsetHeight;
            this.style.animation = 'iconWiggle 0.5s ease-in-out';
            setTimeout(() => {
                const cls = Array.from(this.classList).find(c => c.startsWith('bounce-'));
                if (cls) {
                    const delay = (parseInt(cls.replace('bounce-', '')) - 1) * 0.3;
                    this.style.animation = `iconBounce 3s ease-in-out infinite`;
                    this.style.animationDelay = delay + 's';
                }
            }, 600);
        });
    });

    /* ====================================================
       MARQUEE SPEED UP ON HOVER
       ==================================================== */
    document.querySelectorAll('.marquee-ribbon').forEach(ribbon => {
        ribbon.addEventListener('mouseenter', () => {
            ribbon.querySelector('.marquee-track').style.animationDuration = '8s';
        });
        ribbon.addEventListener('mouseleave', () => {
            const track = ribbon.querySelector('.marquee-track');
            track.style.animationDuration = track.classList.contains('marquee-reverse') ? '20s' : '25s';
        });
    });
});

/* ====================================================
   SECTION EDITING SETUP FUNCTIONS
   ==================================================== */

// ---- HERO: Name, Title, Bio ----
function setupHeroEditing() {
    // Name (h1)
    const nameEl = document.querySelector('.hero-text h1');
    const nameContainer = document.querySelector('.editable-name-container');
    if (nameEl && nameContainer) {
        const btn = createTikTokEditBtn(() => {
            makeEditable(nameEl);
            nameEl.addEventListener('blur', () => saveEditable(nameEl, 'pta_name'), { once: true });
        });
        nameContainer.appendChild(btn);
    }

    // Job title - replace old edit button
    const jobTitleContainer = document.querySelector('.editable-position');
    if (jobTitleContainer) {
        const oldBtn = jobTitleContainer.querySelector('.edit-btn');
        if (oldBtn) oldBtn.remove();
        const titleEl = document.getElementById('job-title');
        if (titleEl) {
            const btn = createTikTokEditBtn(() => {
                makeEditable(titleEl);
                titleEl.addEventListener('blur', () => {
                    saveEditable(titleEl, 'pta_jobtitle');
                    const printEl = document.getElementById('print-job-title');
                    if (printEl) printEl.textContent = titleEl.textContent;
                }, { once: true });
            });
            jobTitleContainer.appendChild(btn);
        }
    }

    // Bio - replace old edit button
    const bioContainer = document.querySelector('.editable-bio-container');
    if (bioContainer) {
        const oldBtn = bioContainer.querySelector('.edit-bio-btn');
        if (oldBtn) oldBtn.remove();
        const bioEl = document.getElementById('job-bio');
        if (bioEl) {
            const btn = createTikTokEditBtn(() => {
                makeEditable(bioEl);
                bioEl.addEventListener('blur', () => saveEditable(bioEl, 'pta_bio'), { once: true });
            });
            bioContainer.appendChild(btn);
        }
    }

    // Hide old form-based editors (keep them in DOM but hide)
    const oldForms = document.querySelectorAll('#edit-position-form, #edit-bio-form');
    oldForms.forEach(f => f.style.display = 'none');

    // Badge
    const badge = document.querySelector('.hero-text .badge');
    if (badge) {
        const btn = createTikTokEditBtn(() => {
            makeEditable(badge);
            badge.addEventListener('blur', () => saveEditable(badge, 'pta_badge'), { once: true });
        });
        badge.style.position = 'relative';
        badge.after(btn);
    }
}

// ---- ABOUT: All info items ----
function setupAboutEditing() {
    const aboutSection = document.getElementById('about');
    if (!aboutSection) return;

    // Section title
    const sectionTitle = aboutSection.querySelector('.section-title');
    if (sectionTitle) {
        const btn = createTikTokEditBtn(() => {
            const h2 = sectionTitle.querySelector('h2');
            if (h2) { makeEditable(h2); h2.addEventListener('blur', () => saveEditable(h2, 'pta_about_title'), { once: true }); }
        });
        sectionTitle.style.position = 'relative';
        sectionTitle.appendChild(btn);
    }

    // Each info-value
    aboutSection.querySelectorAll('.info-item').forEach((item, i) => {
        const val = item.querySelector('.info-value');
        if (val) {
            const btn = createTikTokEditBtn(() => {
                makeEditable(val);
                val.addEventListener('blur', () => saveEditable(val, `pta_about_info_${i}`), { once: true });
            });
            item.style.position = 'relative';
            item.appendChild(btn);
        }
    });
}

// ---- OBJECTIVE ----
function setupObjectiveEditing() {
    const objSection = document.getElementById('objective');
    if (!objSection) return;

    // Replace old edit button
    const oldBtn = objSection.querySelector('.edit-btn');
    if (oldBtn) oldBtn.remove();

    const objText = document.getElementById('objective-text');
    if (objText) {
        const btn = createTikTokEditBtn(() => {
            makeEditable(objText);
            objText.addEventListener('blur', () => saveEditable(objText, 'pta_objective'), { once: true });
        });
        const titleDiv = objSection.querySelector('.objective-section-header');
        if (titleDiv) {
            titleDiv.style.position = 'relative';
            titleDiv.appendChild(btn);
        }
    }

    // Hide old form
    const oldForm = document.getElementById('edit-objective-form');
    if (oldForm) oldForm.style.display = 'none';
}

// ---- EXPERIENCE ----
function setupExperienceEditing() {
    const expSection = document.getElementById('experience');
    if (!expSection) return;

    // Section title
    const sectionTitle = expSection.querySelector('.section-title');
    if (sectionTitle) {
        const btn = createTikTokEditBtn(() => {
            const h2 = sectionTitle.querySelector('h2');
            if (h2) { makeEditable(h2); h2.addEventListener('blur', () => saveEditable(h2, 'pta_exp_title'), { once: true }); }
        });
        sectionTitle.style.position = 'relative';
        sectionTitle.appendChild(btn);
    }

    // Each timeline item
    expSection.querySelectorAll('.timeline-item').forEach((item, i) => {
        const h3 = item.querySelector('h3');
        const date = item.querySelector('.timeline-date');
        const company = item.querySelector('.company-name');
        const ul = item.querySelector('.timeline-details');

        // Add edit btn to the timeline-header
        const header = item.querySelector('.timeline-header');
        if (header) {
            const btn = createTikTokEditBtn(() => {
                if (h3) { makeEditable(h3); h3.addEventListener('blur', () => saveEditable(h3, `pta_exp_h3_${i}`), { once: true }); }
                if (date) { makeEditable(date); date.addEventListener('blur', () => saveEditable(date, `pta_exp_date_${i}`), { once: true }); }
                if (company) { makeEditable(company); company.addEventListener('blur', () => saveEditable(company, `pta_exp_company_${i}`), { once: true }); }
                if (ul) { makeEditable(ul); ul.addEventListener('blur', () => saveEditable(ul, `pta_exp_details_${i}`), { once: true }); }
            });
            header.style.position = 'relative';
            header.appendChild(btn);
        }
    });
}

// ---- SKILLS ----
function setupSkillsEditing() {
    const skillsSection = document.getElementById('skills');
    if (!skillsSection) return;

    // Section title
    const sectionTitle = skillsSection.querySelector('.section-title');
    if (sectionTitle) {
        const btn = createTikTokEditBtn(() => {
            const h2 = sectionTitle.querySelector('h2');
            if (h2) { makeEditable(h2); h2.addEventListener('blur', () => saveEditable(h2, 'pta_skills_title'), { once: true }); }
        });
        sectionTitle.style.position = 'relative';
        sectionTitle.appendChild(btn);
    }

    // Each skill category
    skillsSection.querySelectorAll('.skill-category').forEach((cat, i) => {
        const h3 = cat.querySelector('h3');
        const tags = cat.querySelector('.skill-tags');
        const btn = createTikTokEditBtn(() => {
            if (h3) { makeEditable(h3); h3.addEventListener('blur', () => saveEditable(h3, `pta_skill_cat_${i}`), { once: true }); }
            if (tags) { makeEditable(tags); tags.addEventListener('blur', () => saveEditable(tags, `pta_skill_tags_${i}`), { once: true }); }
        });
        cat.style.position = 'relative';
        cat.appendChild(btn);
    });
}

// ---- PORTFOLIO ----
function setupPortfolioEditing() {
    const portfolioSection = document.getElementById('portfolio');
    if (!portfolioSection) return;

    // Section title
    const sectionTitle = portfolioSection.querySelector('.section-title');
    if (sectionTitle) {
        const btn = createTikTokEditBtn(() => {
            const h2 = sectionTitle.querySelector('h2');
            if (h2) { makeEditable(h2); h2.addEventListener('blur', () => saveEditable(h2, 'pta_portfolio_title'), { once: true }); }
        });
        sectionTitle.style.position = 'relative';
        sectionTitle.appendChild(btn);
    }

    const projKeys = Object.keys(projectDetailsData);

    // Each portfolio item
    portfolioSection.querySelectorAll('.portfolio-item').forEach((item, i) => {
        const info = item.querySelector('.portfolio-info');
        const projectId = projKeys[i];
        const data = projectDetailsData[projectId];
        if (info && data) {
            const btn = createTikTokEditBtn(() => {
                const tag = info.querySelector('.item-tag');
                const h3 = info.querySelector('h3');
                const p = info.querySelector('p');
                
                if (tag) {
                    makeEditable(tag);
                    tag.addEventListener('blur', () => {
                        data.tag = tag.innerText.trim();
                        localStorage.setItem('pta_project_details', JSON.stringify(projectDetailsData));
                        saveEditable(tag);
                    }, { once: true });
                }
                if (h3) {
                    makeEditable(h3);
                    h3.addEventListener('blur', () => {
                        data.title = h3.innerText.trim();
                        localStorage.setItem('pta_project_details', JSON.stringify(projectDetailsData));
                        saveEditable(h3);
                    }, { once: true });
                }
                if (p) {
                    makeEditable(p);
                    p.addEventListener('blur', () => {
                        localStorage.setItem(`pta_port_p_${i}`, p.innerHTML.trim());
                        saveEditable(p);
                    }, { once: true });
                }
            });
            info.style.position = 'relative';
            info.appendChild(btn);
        }
    });
}

// ---- CONTACT ----
function setupContactEditing() {
    const contactSection = document.getElementById('contact');
    if (!contactSection) return;

    // Section title
    const sectionTitle = contactSection.querySelector('.section-title');
    if (sectionTitle) {
        const btn = createTikTokEditBtn(() => {
            const h2 = sectionTitle.querySelector('h2');
            if (h2) { makeEditable(h2); h2.addEventListener('blur', () => saveEditable(h2, 'pta_contact_title'), { once: true }); }
        });
        sectionTitle.style.position = 'relative';
        sectionTitle.appendChild(btn);
    }

    // Each contact card
    contactSection.querySelectorAll('.contact-card').forEach((card, i) => {
        const details = card.querySelector('.contact-details');
        if (details) {
            const btn = createTikTokEditBtn(() => {
                const h4 = details.querySelector('h4');
                const p = details.querySelector('p');
                if (h4) { makeEditable(h4); h4.addEventListener('blur', () => saveEditable(h4, `pta_contact_h4_${i}`), { once: true }); }
                if (p) { makeEditable(p); p.addEventListener('blur', () => saveEditable(p, `pta_contact_p_${i}`), { once: true }); }
            });
            card.style.position = 'relative';
            card.appendChild(btn);
        }
    });
}

/* ====================================================
   LOAD SAVED DATA FROM LOCALSTORAGE
   ==================================================== */
function loadSavedData() {
    // Load saved projects details
    const savedProjects = localStorage.getItem('pta_project_details');
    if (savedProjects) {
        try {
            Object.assign(projectDetailsData, JSON.parse(savedProjects));
        } catch(e) {
            console.error(e);
        }
    }

    // Avatar
    const savedImage = localStorage.getItem('userAvatarImage');
    if (savedImage) {
        const output = document.getElementById('user-avatar');
        if (output) output.src = savedImage;
    }

    // Generic loader for innerHTML-based saves
    const mappings = {
        'pta_name': '.hero-text h1',
        'pta_jobtitle': '#job-title',
        'pta_bio': '#job-bio',
        'pta_badge': '.hero-text .badge',
        'pta_objective': '#objective-text',
        'pta_about_title': '#about .section-title h2',
        'pta_exp_title': '#experience .section-title h2',
        'pta_skills_title': '#skills .section-title h2',
        'pta_portfolio_title': '#portfolio .section-title h2',
        'pta_contact_title': '#contact .section-title h2',
    };

    for (const [key, selector] of Object.entries(mappings)) {
        const saved = localStorage.getItem(key);
        if (saved) {
            const el = document.querySelector(selector);
            if (el) el.innerHTML = saved;
        }
    }

    // About info items
    document.querySelectorAll('#about .info-item').forEach((item, i) => {
        const saved = localStorage.getItem(`pta_about_info_${i}`);
        if (saved) {
            const val = item.querySelector('.info-value');
            if (val) val.innerHTML = saved;
        }
    });

    // Experience items
    document.querySelectorAll('#experience .timeline-item').forEach((item, i) => {
        const h3Saved = localStorage.getItem(`pta_exp_h3_${i}`);
        const dateSaved = localStorage.getItem(`pta_exp_date_${i}`);
        const companySaved = localStorage.getItem(`pta_exp_company_${i}`);
        const detailsSaved = localStorage.getItem(`pta_exp_details_${i}`);
        if (h3Saved) { const el = item.querySelector('h3'); if (el) el.innerHTML = h3Saved; }
        if (dateSaved) { const el = item.querySelector('.timeline-date'); if (el) el.innerHTML = dateSaved; }
        if (companySaved) { const el = item.querySelector('.company-name'); if (el) el.innerHTML = companySaved; }
        if (detailsSaved) { const el = item.querySelector('.timeline-details'); if (el) el.innerHTML = detailsSaved; }
    });

    // Skills
    document.querySelectorAll('#skills .skill-category').forEach((cat, i) => {
        const h3Saved = localStorage.getItem(`pta_skill_cat_${i}`);
        const tagsSaved = localStorage.getItem(`pta_skill_tags_${i}`);
        if (h3Saved) { const el = cat.querySelector('h3'); if (el) el.innerHTML = h3Saved; }
        if (tagsSaved) { const el = cat.querySelector('.skill-tags'); if (el) el.innerHTML = tagsSaved; }
    });

    // Portfolio
    const projKeys = Object.keys(projectDetailsData);
    document.querySelectorAll('#portfolio .portfolio-info').forEach((info, i) => {
        const projectId = projKeys[i];
        const data = projectDetailsData[projectId];
        if (data) {
            const tagEl = info.querySelector('.item-tag');
            const h3El = info.querySelector('h3');
            if (tagEl) tagEl.innerText = data.tag;
            if (h3El) h3El.innerText = data.title;
        }
        const pSaved = localStorage.getItem(`pta_port_p_${i}`);
        if (pSaved) { const el = info.querySelector('p'); if (el) el.innerHTML = pSaved; }
    });

    // Contact
    document.querySelectorAll('#contact .contact-card').forEach((card, i) => {
        const h4Saved = localStorage.getItem(`pta_contact_h4_${i}`);
        const pSaved = localStorage.getItem(`pta_contact_p_${i}`);
        if (h4Saved) { const el = card.querySelector('.contact-details h4'); if (el) el.innerHTML = h4Saved; }
        if (pSaved) { const el = card.querySelector('.contact-details p'); if (el) el.innerHTML = pSaved; }
    });

    // Also support old localStorage keys for backward compat
    const oldTitle = localStorage.getItem('userJobTitle');
    if (oldTitle && !localStorage.getItem('pta_jobtitle')) {
        const el = document.getElementById('job-title');
        if (el) el.textContent = oldTitle;
    }
    const oldBio = localStorage.getItem('userJobBio');
    if (oldBio && !localStorage.getItem('pta_bio')) {
        const el = document.getElementById('job-bio');
        if (el) el.textContent = oldBio;
    }
    const oldObj = localStorage.getItem('userObjective');
    if (oldObj && !localStorage.getItem('pta_objective')) {
        const el = document.getElementById('objective-text');
        if (el) el.textContent = oldObj;
    }
}

/* ====================================================
   INJECT STYLES FOR EDIT SYSTEM
   ==================================================== */
function injectEditStyles() {
    const style = document.createElement('style');
    style.textContent = `
        /* ---- TikTok Edit Button ---- */
        .tiktok-edit-btn {
            position: absolute;
            top: 4px;
            right: 4px;
            width: 28px;
            height: 28px;
            border: none;
            background: transparent;
            color: var(--text-muted, #999);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            transition: all 0.3s ease;
            opacity: 0;
            z-index: 10;
            padding: 0;
        }
        .tiktok-edit-btn svg {
            width: 16px;
            height: 16px;
            transition: all 0.3s ease;
        }
        /* Show on hover of parent */
        *:hover > .tiktok-edit-btn,
        .tiktok-edit-btn:focus {
            opacity: 0.5;
        }
        .tiktok-edit-btn:hover {
            opacity: 1 !important;
            background: rgba(206, 147, 216, 0.15);
            color: var(--accent, #ce93d8);
            transform: scale(1.15);
        }

        /* ---- Editing Active State ---- */
        .editing-active {
            outline: 2px dashed rgba(206, 147, 216, 0.5) !important;
            outline-offset: 4px;
            border-radius: 6px;
            min-height: 1.2em;
            padding: 4px 6px !important;
            background: rgba(206, 147, 216, 0.04) !important;
            cursor: text;
        }

        /* ---- Save Flash Feedback ---- */
        @keyframes flashEffect {
            0% { background: rgba(206, 147, 216, 0.25); }
            100% { background: transparent; }
        }
        .flash-active {
            animation: flashEffect 1.5s ease-out;
            border-radius: 6px;
        }

        /* ---- Password Modal ---- */
        .pw-modal-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.6);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 100000;
            opacity: 0;
            transition: opacity 0.3s ease;
        }
        .pw-modal-overlay.active {
            opacity: 1;
        }
        .pw-modal {
            background: var(--card-bg, #1e1e2e);
            border: 1px solid rgba(206, 147, 216, 0.2);
            border-radius: 20px;
            padding: 32px;
            width: 340px;
            max-width: 90vw;
            text-align: center;
            box-shadow: 0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(206, 147, 216, 0.1);
            transform: scale(0.9) translateY(20px);
            transition: transform 0.3s ease;
        }
        .pw-modal-overlay.active .pw-modal {
            transform: scale(1) translateY(0);
        }
        .pw-modal-header {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            margin-bottom: 8px;
        }
        .pw-modal-icon {
            font-size: 24px;
            color: var(--accent, #ce93d8);
        }
        .pw-modal-header h3 {
            color: var(--text, #e0e0e0);
            font-size: 16px;
            margin: 0;
        }
        .pw-modal-desc {
            color: var(--text-muted, #999);
            font-size: 13px;
            margin-bottom: 16px;
        }
        .pw-modal-input {
            width: 100%;
            padding: 12px 16px;
            border: 1px solid rgba(206, 147, 216, 0.3);
            border-radius: 12px;
            background: rgba(255,255,255,0.05);
            color: var(--text, #e0e0e0);
            font-size: 16px;
            text-align: center;
            letter-spacing: 8px;
            outline: none;
            transition: border-color 0.3s;
            box-sizing: border-box;
        }
        .pw-modal-input:focus {
            border-color: var(--accent, #ce93d8);
            box-shadow: 0 0 12px rgba(206, 147, 216, 0.2);
        }
        .pw-modal-error {
            color: #ff6b6b;
            font-size: 12px;
            margin-top: 8px;
            margin-bottom: 0;
        }
        .pw-modal-actions {
            display: flex;
            gap: 10px;
            justify-content: center;
            margin-top: 20px;
        }
        .pw-btn {
            min-width: 100px;
        }
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-8px); }
            50% { transform: translateX(8px); }
            75% { transform: translateX(-4px); }
        }

        /* ---- Save Toast ---- */
        .save-toast {
            position: fixed;
            bottom: -60px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(30, 30, 46, 0.95);
            border: 1px solid rgba(206, 147, 216, 0.4);
            color: #fff;
            padding: 12px 24px;
            border-radius: 30px;
            font-size: 14px;
            font-weight: 500;
            display: flex;
            align-items: center;
            gap: 10px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5), 0 0 20px rgba(206, 147, 216, 0.2);
            z-index: 200000;
            transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            opacity: 0;
            pointer-events: none;
        }
        .save-toast.show {
            bottom: 30px;
            opacity: 1;
        }
        .save-toast i {
            color: var(--accent, #ce93d8);
            font-size: 16px;
        }
    `;
    document.head.appendChild(style);
}

/* ====================================================
   AVATAR PHOTO PREVIEW & UPLOAD
   ==================================================== */
function previewAvatar(event) {
    const reader = new FileReader();
    reader.onload = function() {
        const output = document.getElementById('user-avatar');
        output.src = reader.result;
        localStorage.setItem('userAvatarImage', reader.result);
    };
    reader.readAsDataURL(event.target.files[0]);
}

/* ====================================================
   PROJECTS MODALS SYSTEM
   ==================================================== */
const projectDetailsData = {
  'lilyfresh': {
    title: 'TikTok Ads GMV - Muối LilyFresh',
    tag: 'Đang học & thực hành',
    sections: [
      {
        heading: 'Mục tiêu & Quy trình',
        text: 'Thực hành các chiến dịch tối ưu doanh số trực tiếp trên TikTok Shop cho nhãn hàng Muối vệ sinh phụ nữ LilyFresh Việt Nam dưới dạng học hỏi và tích lũy kỹ năng trực chiến.'
      },
      {
        heading: 'Sản xuất nội dung Video',
        text: 'Lấy các sản phẩm video chất lượng do đội booking gửi về tiến hành cắt ghép, biên tập. Trực tiếp tự quay thêm các video mở hộp (unbox) sản phẩm thực tế của bản thân để lồng ghép. Đảm bảo sản lượng duy trì đều đặn <b>3 video hoàn thiện mỗi ngày</b> đăng lên kênh.'
      },
      {
        heading: 'Vận hành quảng cáo (Ads Camp)',
        text: 'Thực hiện phân phối các video tự sản xuất vào các camp quảng cáo. Theo dõi các báo cáo và chỉ số hiệu quả quảng cáo để tăng giảm ngân sách, hiệu chỉnh ROI (tỷ suất hoàn vốn đầu tư) linh hoạt tùy thuộc vào hiệu suất thực tế hàng ngày.'
      },
      {
        heading: 'Hoạt động bổ trợ',
        text: 'Tiếp nhận thêm các sản phẩm video chất lượng khác của các anh chị đi trước trong công ty để đăng tải lên kênh phục vụ tối ưu hóa hiệu quả tiếp thị.'
      }
    ]
  },
  'tiktok-us': {
    title: 'TikTok Shop US POD (Print on Demand)',
    tag: 'Part-time E-commerce',
    sections: [
      {
        heading: 'Nghiên cứu sản phẩm (Trend Research)',
        text: 'Tìm kiếm ý tưởng và mẫu áo thun (T-shirt) đang bán chạy, thịnh hành trên sàn Etsy Mỹ. Ứng dụng công cụ <b>HeyEtsy</b> hỗ trợ để lọc và chọn các dòng sản phẩm "áo sạch" (sản phẩm không vi phạm bản quyền thương hiệu lớn) tập trung vào chủ đề các mùa lễ hội cuối năm lớn tại Mỹ như Halloween và Giáng sinh (Christmas).'
      },
      {
        heading: 'Listing & Tối ưu hóa hình ảnh',
        text: 'Chụp và lấy ảnh tìm kiếm làm tham chiếu (các thiết kế meme, text vui nhộn như: "This Shirt Cost Me 50,000$", "Don\'t Ask Me How Much This Shirt Costs..."). Chỉnh sửa nhẹ nhàng lại hình ảnh mock-up để bắt mắt hơn và thực hiện list sản phẩm bán trên sàn TikTok Shop US.'
      },
      {
        heading: 'Xử lý đơn hàng (Fulfillment)',
        text: 'Khi có đơn hàng phát sinh, phối hợp làm việc với đơn vị fulfillment để đi đơn hàng kịp tiến độ tracking. Đồng thời phối hợp với Designer trong team thiết kế file in (print file) gửi cho nhà sản xuất in ấn đi đơn.'
      }
    ]
  },
  'luda-plan': {
    title: 'Lập kế hoạch Content T3-CCA',
    tag: 'Thực tập sinh Marketing',
    sections: [
      {
        heading: 'Lập kế hoạch chi tiết',
        text: 'Tham gia thực tập tại doanh nghiệp, cùng phòng ban xây dựng và quy hoạch chi tiết Content Plan hàng tháng cho cả hai nền tảng Facebook và TikTok.'
      },
      {
        heading: 'Bảng kế hoạch chi tiết đa kênh',
        text: 'Quy hoạch nội dung chi tiết dưới dạng bảng tính chuyên nghiệp phân chia rõ ràng: Số thứ tự (STT), Phân loại content (TH + SP, Dự án/KH, Kiến thức, Bán hàng), Đường dẫn source kịch bản chi tiết, Nội dung bài viết cụ thể và Hình thức hiển thị (Hình ảnh/Video).'
      },
      {
        heading: 'Sản phẩm truyền thông cốt lõi',
        text: 'Thiết lập nội dung tập trung xoay quanh 3 dòng sản phẩm cốt lõi của thương hiệu: <b>Phụ kiện Tesla</b> (giải pháp ôn định hệ cửa nhôm), <b>Keo Hualv</b> (luôn sẵn kho, giao hàng ngay trong ngày) và dòng sản phẩm <b>Gioăng EPDM</b>.'
      },
      {
        heading: 'Điều phối nhân sự',
        text: 'Phân chia nhiệm vụ thực hiện và phân bổ deadline chi tiết, rõ ràng cho từng thành viên trong team phụ trách (Hà, Thanh, Tâm).'
      }
    ]
  },
  'asuka': {
    title: 'TikTok Du học Asuka Việt Nam',
    tag: 'Xây dựng thương hiệu tuyển sinh',
    sections: [
      {
        heading: 'Xây dựng nội dung',
        text: 'Trực tiếp đảm nhiệm khâu lên kịch bản, quay và dựng các video ngắn giới thiệu thông tin du học Nhật Bản, định hướng việc làm và chuỗi bài giảng chia sẻ ngữ pháp tiếng Hàn cơ bản cho học sinh.'
      },
      {
        heading: 'Kết quả đạt được',
        text: 'Đẩy mạnh tương tác, bắt trend nhạc và hiệu ứng tối ưu, xây dựng kênh đạt mốc <b>812 followers</b> chỉ trong thời gian ngắn hoạt động.'
      },
      {
        heading: 'Trạng thái dự án',
        text: 'Dự án đang trong quá trình phát triển nội dung tuyển sinh và tăng trưởng tốt thì buộc phải dừng lại dang dở do công ty giải thể đột ngột.'
      }
    ]
  }
};

function openProjectModal(projectId) {
  const modal = document.getElementById('project-modal');
  const detailsContainer = document.getElementById('modal-project-details');
  const data = projectDetailsData[projectId];
  
  if (!data) return;

  let sectionsHtml = '';
  data.sections.forEach((sec, idx) => {
    sectionsHtml += `
      <div class="modal-body-section" style="position: relative; padding-right: 32px; margin-bottom: 20px;">
        <h4 id="modal-sec-head-${projectId}-${idx}">${sec.heading}</h4>
        <p id="modal-sec-text-${projectId}-${idx}">${sec.text}</p>
      </div>
    `;
  });

  detailsContainer.innerHTML = `
    <div class="modal-header" style="position: relative; padding-right: 32px; margin-bottom: 20px;">
      <h2 id="modal-project-title">${data.title}</h2>
      <span class="tag" id="modal-project-tag">${data.tag}</span>
    </div>
    <div class="modal-body">
      ${sectionsHtml}
    </div>
  `;

  // Bind TikTok edit buttons inside the modal for title and tag
  const header = detailsContainer.querySelector('.modal-header');
  if (header) {
    const btn = createTikTokEditBtn(() => {
      const titleEl = document.getElementById('modal-project-title');
      const tagEl = document.getElementById('modal-project-tag');
      
      makeEditable(titleEl);
      titleEl.addEventListener('blur', () => {
        data.title = titleEl.innerText.trim();
        localStorage.setItem('pta_project_details', JSON.stringify(projectDetailsData));
        saveEditable(titleEl);
        // Also update on main page
        const mainPortfolios = document.querySelectorAll('#portfolio .portfolio-item');
        mainPortfolios.forEach((item, i) => {
          const projKeys = Object.keys(projectDetailsData);
          if (projKeys[i] === projectId) {
            const mainH3 = item.querySelector('h3');
            if (mainH3) mainH3.innerText = data.title;
          }
        });
      }, { once: true });

      makeEditable(tagEl);
      tagEl.addEventListener('blur', () => {
        data.tag = tagEl.innerText.trim();
        localStorage.setItem('pta_project_details', JSON.stringify(projectDetailsData));
        saveEditable(tagEl);
        // Update tag on main page
        const mainPortfolios = document.querySelectorAll('#portfolio .portfolio-item');
        mainPortfolios.forEach((item, i) => {
          const projKeys = Object.keys(projectDetailsData);
          if (projKeys[i] === projectId) {
            const mainTag = item.querySelector('.item-tag');
            if (mainTag) mainTag.innerText = data.tag;
          }
        });
      }, { once: true });
    });
    header.appendChild(btn);
  }

  // Bind edit buttons for sections
  detailsContainer.querySelectorAll('.modal-body-section').forEach((secDiv, idx) => {
    const btn = createTikTokEditBtn(() => {
      const headEl = document.getElementById(`modal-sec-head-${projectId}-${idx}`);
      const textEl = document.getElementById(`modal-sec-text-${projectId}-${idx}`);
      
      makeEditable(headEl);
      headEl.addEventListener('blur', () => {
        data.sections[idx].heading = headEl.innerText.trim();
        localStorage.setItem('pta_project_details', JSON.stringify(projectDetailsData));
        saveEditable(headEl);
      }, { once: true });

      makeEditable(textEl);
      textEl.addEventListener('blur', () => {
        data.sections[idx].text = textEl.innerHTML.trim();
        localStorage.setItem('pta_project_details', JSON.stringify(projectDetailsData));
        saveEditable(textEl);
      }, { once: true });
    });
    secDiv.appendChild(btn);
  });

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeProjectModal(event) {
  const modal = document.getElementById('project-modal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

/* ====================================================
   LEGACY FUNCTIONS (kept for backward compat)
   ==================================================== */
function toggleEditPosition() { checkAuth(() => { const el = document.getElementById('job-title'); if (el) { makeEditable(el); el.addEventListener('blur', () => saveEditable(el, 'pta_jobtitle'), { once: true }); }}); }
function savePosition() {}
function cancelEditPosition() {}
function toggleEditBio() { checkAuth(() => { const el = document.getElementById('job-bio'); if (el) { makeEditable(el); el.addEventListener('blur', () => saveEditable(el, 'pta_bio'), { once: true }); }}); }
function saveBio() {}
function cancelEditBio() {}
function toggleEditObjective() { checkAuth(() => { const el = document.getElementById('objective-text'); if (el) { makeEditable(el); el.addEventListener('blur', () => saveEditable(el, 'pta_objective'), { once: true }); }}); }
function saveObjective() {}
function cancelEditObjective() {}
