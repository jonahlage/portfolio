// Custom Cursor
const cursor = document.querySelector('.cursor');
const cursorFollower = document.querySelector('.cursor-follower');

let mouseX = 0;
let mouseY = 0;
let followerX = 0;
let followerY = 0;

let rafId = null;

function followerIsSettled() {
    return Math.abs(mouseX - followerX) <= 0.25 && Math.abs(mouseY - followerY) <= 0.25;
}

function startFollowerLoop() {
    if (rafId === null && !document.hidden) {
        rafId = requestAnimationFrame(animateFollower);
    }
}

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    cursor.style.left = mouseX + 'px';
    cursor.style.top = mouseY + 'px';

    if (rafId === null) {
        startFollowerLoop();
    }
});

function animateFollower() {
    if (document.hidden) {
        rafId = null;
        return;
    }

    followerX += (mouseX - followerX) * 0.1;
    followerY += (mouseY - followerY) * 0.1;

    if (followerIsSettled()) {
        followerX = mouseX;
        followerY = mouseY;
        cursorFollower.style.left = followerX + 'px';
        cursorFollower.style.top = followerY + 'px';
        rafId = null;
        return;
    }

    cursorFollower.style.left = followerX + 'px';
    cursorFollower.style.top = followerY + 'px';
    rafId = requestAnimationFrame(animateFollower);
}


document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    } else if (!followerIsSettled()) {
        startFollowerLoop();
    }
});

// Cursor hover effects.
// Event delegation covers elements added later and controls that are not
// links or buttons (progress track, disabled "Private repo" label).
const cursorHoverSelector = [
    'a',
    'button',
    'label',
    'summary',
    'select',
    'input',
    'textarea',
    'video',
    '[role="button"]',
    '[role="progressbar"]',
    '.project-card',
    '.skill-card',
    '.project-link',
    '.mini-progress-track'
].join(', ');

document.addEventListener('mouseover', (e) => {
    if (e.target.closest(cursorHoverSelector)) {
        document.body.classList.add('cursor-hover');
    }
});

document.addEventListener('mouseout', (e) => {
    const left = e.target.closest(cursorHoverSelector);
    const entered = e.relatedTarget && e.relatedTarget.closest
        ? e.relatedTarget.closest(cursorHoverSelector)
        : null;
    if (left && !entered) {
        document.body.classList.remove('cursor-hover');
    }
});

// Navbar scroll effect + hero orb parallax (one passive, rAF-throttled listener)
const navbar = document.querySelector('.navbar');
const gradientOrbs = document.querySelectorAll('.gradient-orb');
let scrollTicking = false;

function updateOnScroll() {
    const scrolled = window.scrollY;

    if (scrolled > 100) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }

    gradientOrbs.forEach((orb, index) => {
        const speed = 0.5 + (index * 0.2);
        orb.style.transform = `translateY(${scrolled * speed}px)`;
    });

    scrollTicking = false;
}

window.addEventListener('scroll', () => {
    if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateOnScroll);
    }
}, { passive: true });

// Smooth scroll for navigation links
const navLinks = document.querySelectorAll('.nav-link');

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        const targetSection = document.querySelector(targetId);
        
        if (targetSection) {
            const offsetTop = targetSection.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('aos-animate');
        }
    });
}, observerOptions);

const animatedElements = document.querySelectorAll('[data-aos]');
animatedElements.forEach(element => {
    observer.observe(element);
});

// Add security headers via meta tags (media-src 'self' added for video playback)
const securityHeaders = [
    { httpEquiv: 'Content-Security-Policy', content: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; media-src 'self';" },
    { httpEquiv: 'X-Content-Type-Options', content: 'nosniff' },
    { httpEquiv: 'Referrer-Policy', content: 'strict-origin-when-cross-origin' }
];

securityHeaders.forEach(header => {
    const meta = document.createElement('meta');
    meta.httpEquiv = header.httpEquiv;
    meta.content = header.content;
    document.head.appendChild(meta);
});

// Prevent right-click on images (optional security measure)
document.addEventListener('contextmenu', (e) => {
    if (e.target.tagName === 'IMG') {
        e.preventDefault();
    }
});

// Simple form validation and XSS prevention (for future contact form)
function sanitizeInput(input) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        "/": '&#x2F;',
    };
    const reg = /[&<>"'\/]/ig;
    return input.replace(reg, (match) => (map[match]));
}

// Performance monitoring
window.addEventListener('load', () => {
    const [navEntry] = performance.getEntriesByType('navigation');
    if (navEntry) {
        console.log(`Page load time: ${Math.round(navEntry.loadEventEnd - navEntry.startTime)}ms`);
    }
});

// Keyboard navigation accessibility
document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
        document.body.classList.add('keyboard-nav');
    }
});

document.addEventListener('mousedown', () => {
    document.body.classList.remove('keyboard-nav');
});

// Disable the custom cursor on touch devices and restore the system cursor
// (including on wide viewports where the max-width: 768px CSS gate does not apply).
if ('ontouchstart' in window) {
    document.documentElement.classList.add('no-custom-cursor');
    cursor.style.display = 'none';
    cursorFollower.style.display = 'none';
}


// Pause off-screen project videos (Image Converter, Quoin) until they are visible.
(function initProjectVideoPlayback() {
    const projectVideos = document.querySelectorAll('.project-video');
    if (!projectVideos.length) return;

    const visibleProjectVideos = new Set();

    function syncProjectVideo(video) {
        if (visibleProjectVideos.has(video) && !document.hidden) {
            video.play().catch(() => {});
        } else {
            video.pause();
        }
    }

    const projectVideoObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                visibleProjectVideos.add(entry.target);
            } else {
                visibleProjectVideos.delete(entry.target);
            }
            syncProjectVideo(entry.target);
        });
    }, { threshold: 0.1 });

    projectVideos.forEach((video) => projectVideoObserver.observe(video));

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            projectVideos.forEach((video) => video.pause());
        } else {
            projectVideos.forEach(syncProjectVideo);
        }
    });
})();

// ──────────────────────────────────────────────────────────────────
// TwiLight Card: Video hover autoplay + Mini Audio Player
// ──────────────────────────────────────────────────────────────────
(function initTwilightCard() {
    const card         = document.querySelector('.twilight-card');
    if (!card) return;

    const video        = card.querySelector('.twilight-video');
    const audioBtn     = card.querySelector('.audio-toggle-btn');
    const miniPlayer   = card.querySelector('.mini-player');
    const miniPlayBtn  = card.querySelector('.mini-play-btn');
    const progressFill = card.querySelector('.mini-progress-fill');
    const progressTrack= card.querySelector('.mini-progress-track');
    const timeDisplay  = card.querySelector('.mini-time');
    const closeBtn     = card.querySelector('.mini-close-btn');

    if (!video || !audioBtn || !miniPlayer) return;

    // State
    let miniPlayerOpen   = false;
    let audioPlaying     = false;
    let progressInterval = null;

    // Helpers
    function formatTime(seconds) {
        const s = Math.floor(seconds % 60);
        const m = Math.floor(seconds / 60);
        return `${m}:${s.toString().padStart(2, '0')}`;
    }

    function updateProgress() {
        if (!video.duration) return;
        const pct = (video.currentTime / video.duration) * 100;
        progressFill.style.width = pct + '%';
        timeDisplay.textContent  = formatTime(video.currentTime);
    }

    function startProgressPolling() {
        if (progressInterval) return;
        progressInterval = setInterval(updateProgress, 250);
    }

    function stopProgressPolling() {
        if (progressInterval) {
            clearInterval(progressInterval);
            progressInterval = null;
        }
    }

    function openMiniPlayer() {
        miniPlayerOpen = true;
        miniPlayer.classList.add('mini-player-open');
    }

    function closeMiniPlayer() {
        miniPlayerOpen = false;
        miniPlayer.classList.remove('mini-player-open');
        if (audioPlaying) {
            audioPlaying = false;
            video.muted = true;
            miniPlayer.classList.remove('audio-playing');
            audioBtn.classList.remove('audio-active');
            stopProgressPolling();
        }
    }

    function playAudio() {
        audioPlaying = true;
        video.muted  = false;
        miniPlayer.classList.add('audio-playing');
        audioBtn.classList.add('audio-active');
        startProgressPolling();
        video.play().catch(() => {});
    }

    function pauseAudio() {
        audioPlaying = false;
        video.muted  = true;
        miniPlayer.classList.remove('audio-playing');
        stopProgressPolling();
    }

    // Video hover autoplay
    card.addEventListener('mouseenter', () => {
        video.play().catch(() => {});
    });

    card.addEventListener('mouseleave', () => {
        if (!audioPlaying) {
            video.pause();
        }
    });

    // Audio toggle button
    audioBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!miniPlayerOpen) {
            openMiniPlayer();
            playAudio();
        } else {
            if (audioPlaying) {
                pauseAudio();
            } else {
                playAudio();
            }
        }
    });

    // Mini player: play/pause button
    miniPlayBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (audioPlaying) {
            pauseAudio();
        } else {
            playAudio();
        }
    });

    // Mini player: close button
    closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeMiniPlayer();
    });

    // Progress bar: click to seek
    progressTrack.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!video.duration) return;
        const rect = progressTrack.getBoundingClientRect();
        const fraction = (e.clientX - rect.left) / rect.width;
        video.currentTime = fraction * video.duration;
        updateProgress();
    });

    // Video timeupdate
    video.addEventListener('timeupdate', () => {
        if (miniPlayerOpen) updateProgress();
    });

    // Prevent project-info link from firing on audio controls
    miniPlayer.addEventListener('click', (e) => {
        e.stopPropagation();
    });

    // Close mini player if user clicks outside the card
    document.addEventListener('click', (e) => {
        if (!card.contains(e.target) && miniPlayerOpen) {
            closeMiniPlayer();
        }
    });
})();
