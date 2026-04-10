document.addEventListener('DOMContentLoaded', () => {

    // Mobile Menu Toggle
    const menuToggle = document.getElementById('mobile-menu');
    const nav = document.querySelector('.nav');

    menuToggle.addEventListener('click', () => {
        nav.classList.toggle('active');
    });

    // Close mobile menu on link click
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('active');
        });
    });

    // Scroll Reveal Animation (Intersection Observer)
    const fadeElements = document.querySelectorAll('.animate-fade-up, .animate-fade-left, .animate-fade-right');

    const appearOptions = {
        threshold: 0.15, // Trigger when 15% of the element is visible
        rootMargin: "0px 0px -50px 0px"
    };

    const appearOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('visible');
                // Optional: Stop observing once revealed
                // observer.unobserve(entry.target); 
            }
        });
    }, appearOptions);

    fadeElements.forEach(element => {
        appearOnScroll.observe(element);
    });

    // Sticky Header Background styling on scroll
    const header = document.querySelector('.header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.style.backgroundColor = 'rgba(5, 5, 5, 0.98)';
            header.style.borderBottom = '1px solid rgba(209, 17, 36, 0.3)';
        } else {
            header.style.backgroundColor = 'rgba(5, 5, 5, 0.95)';
            header.style.borderBottom = '1px solid rgba(255,255,255,0.05)';
        }
    });

    // Star Rating Interaction
    const stars = document.querySelectorAll('.star-rating i');
    const starContainer = document.getElementById('star-rating');
    let currentRating = 0;

    function highlightStars(rating) {
        stars.forEach(star => {
            const starRating = star.getAttribute('data-rating');
            if (starRating <= rating) {
                star.classList.remove('fa-regular');
                star.classList.add('fa-solid', 'active');
            } else {
                star.classList.remove('fa-solid', 'active');
                star.classList.add('fa-regular');
            }
        });
    }
    
    if (stars.length > 0) {
        stars.forEach(star => {
            star.addEventListener('mouseover', function() {
                const rating = this.getAttribute('data-rating');
                highlightStars(rating);
            });

            star.addEventListener('mouseout', function() {
                highlightStars(currentRating);
            });

            star.addEventListener('click', function() {
                currentRating = this.getAttribute('data-rating');
                highlightStars(currentRating);
            });
        });
    }

    // Load Local Feedbacks
    const feedbackGrid = document.querySelector('.feedback-grid');
    if (feedbackGrid) {
        let savedFeedbacks = JSON.parse(localStorage.getItem('seven_feedbacks') || '[]');
        
        // Mantém apenas a proteção anti-spam para evitar quebrar o layout
        savedFeedbacks = savedFeedbacks.filter(fb => 
            fb.comment.length <= 250 && 
            !fb.comment.includes("FECHADOS.AMBIENTE")
        );
        
        localStorage.setItem('seven_feedbacks', JSON.stringify(savedFeedbacks));

        savedFeedbacks.forEach(fb => {
            let starsHTML = '';
            for(let i = 1; i <= 5; i++) {
                if(i <= fb.rating) {
                    starsHTML += '<i class="fa-solid fa-star"></i>';
                } else {
                    starsHTML += '<i class="fa-regular fa-star"></i>';
                }
            }
            const oldCard = document.createElement('div');
            oldCard.className = 'feedback-card visible';
            oldCard.style.opacity = '1';
            oldCard.style.transform = 'translateY(0)';
            oldCard.innerHTML = `
                <div class="feedback-header">
                    <div class="feedback-avatar">
                        <span>${fb.initials}</span>
                    </div>
                    <div class="feedback-info">
                        <h3 class="feedback-name">${fb.name}</h3>
                        <div class="feedback-stars">
                            ${starsHTML}
                        </div>
                    </div>
                </div>
                <p class="feedback-text">${fb.comment}</p>
            `;
            feedbackGrid.insertBefore(oldCard, feedbackGrid.firstChild);
        });
        
        // Força a rolagem para o início (onde estão os mais recentes) ao carregar
        setTimeout(() => {
            feedbackGrid.scrollLeft = 0;
        }, 100);
    }

    // Feedback Form Submission
    const feedbackForm = document.querySelector('.feedback-form');
    if (feedbackForm) {
        feedbackForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const nameInput = feedbackForm.querySelector('input[type="text"]').value;
            const commentInput = feedbackForm.querySelector('textarea').value;
            const rating = currentRating > 0 ? currentRating : 5;
            
            // Create avatar initials
            const initials = nameInput.trim().split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'A';
            
            // Save to Local Storage
            const newFeedbackObj = { name: nameInput, initials, rating, comment: commentInput };
            const savedFeedbacks = JSON.parse(localStorage.getItem('seven_feedbacks') || '[]');
            savedFeedbacks.push(newFeedbackObj);
            localStorage.setItem('seven_feedbacks', JSON.stringify(savedFeedbacks));

            // Build stars HTML
            let starsHTML = '';
            for(let i = 1; i <= 5; i++) {
                if(i <= rating) {
                    starsHTML += '<i class="fa-solid fa-star"></i>';
                } else {
                    starsHTML += '<i class="fa-regular fa-star"></i>';
                }
            }
            
            // Create new DOM card
            const newCard = document.createElement('div');
            newCard.className = 'feedback-card visible';
            newCard.style.opacity = '1';
            newCard.style.transform = 'translateY(0)';
            newCard.innerHTML = `
                <div class="feedback-header">
                    <div class="feedback-avatar">
                        <span>${initials}</span>
                    </div>
                    <div class="feedback-info">
                        <h3 class="feedback-name">${nameInput}</h3>
                        <div class="feedback-stars">
                            ${starsHTML}
                        </div>
                    </div>
                </div>
                <p class="feedback-text">${commentInput}</p>
            `;
            
            // Prepend to feedback grid
            if (feedbackGrid) {
                feedbackGrid.insertBefore(newCard, feedbackGrid.firstChild);
                setTimeout(() => {
                    feedbackGrid.scrollTo({ left: 0, behavior: 'smooth' });
                }, 100);
            }

            const btn = feedbackForm.querySelector('button');
            const originalText = btn.innerText;
            btn.innerText = 'Enviado com sucesso!';
            btn.style.backgroundColor = '#25d366'; // Green success color
            
            setTimeout(() => {
                feedbackForm.reset();
                if(stars.length > 0) {
                    currentRating = 0;
                    highlightStars(0);
                }
                btn.innerText = originalText;
                btn.style.backgroundColor = ''; // Reset
            }, 3000);
        });
    }

    // Mobile Auto-scroll for Portfólio & Feedbacks
    function initMobileAutoScroll(gridSelector, itemSelector, gap, delay) {
        const grid = document.querySelector(gridSelector);
        if (!grid) return;
        
        let autoScrollInterval;

        const startAutoScroll = () => {
            // Activate only on mobile devices (width <= 768px)
            if (window.innerWidth <= 768) {
                clearInterval(autoScrollInterval);
                autoScrollInterval = setInterval(() => {
                    const item = grid.querySelector(itemSelector);
                    if (!item) return;

                    const scrollAmount = item.offsetWidth + gap;
                    const maxScrollLeft = grid.scrollWidth - grid.clientWidth;
                    
                    if (grid.scrollLeft >= maxScrollLeft - 10) {
                        // Reset to beginning if at the end
                        grid.scrollTo({ left: 0, behavior: 'smooth' });
                    } else {
                        // Scroll to next item
                        grid.scrollBy({ left: scrollAmount, behavior: 'smooth' });
                    }
                }, delay);
            }
        };

        const stopAutoScroll = () => {
            clearInterval(autoScrollInterval);
        };

        // Start initially
        startAutoScroll();

        // Pause when user touches/drags to avoid jittering
        grid.addEventListener('touchstart', stopAutoScroll, {passive: true});
        grid.addEventListener('touchend', () => {
            setTimeout(startAutoScroll, 3000); // Restart after 3 seconds of inactivity
        }, {passive: true});

        // Re-evaluate on resize
        window.addEventListener('resize', () => {
            clearInterval(autoScrollInterval);
            startAutoScroll();
        });
    }

    initMobileAutoScroll('.portfolio-grid', '.portfolio-item', 15, 3000);
    initMobileAutoScroll('.feedback-grid', '.feedback-card', 30, 4000);

});
