// Active Heat Pump Website - Main JavaScript
// Premium conversion-focused functionality

class HeatPumpApp {
    constructor() {
        this.currentStep = 1;
        this.formData = {};
        this.calculatorData = {};
        this.init();
    }

    init() {
        this.initAnimations();
        this.initForms();
        this.initCalculator();
        this.initCarousels();
        this.initScrollEffects();
        this.initNavigation();
    }

    // Initialize animations
    initAnimations() {
        // Typewriter effect for hero text
        if (document.querySelector('.hero-typewriter')) {
            new Typed('.hero-typewriter', {
                strings: [
                    'Cut your energy bills by up to 75%',
                    'Get £7,500 government grant',
                    'Join 250,000+ UK homeowners'
                ],
                typeSpeed: 50,
                backSpeed: 30,
                backDelay: 2000,
                loop: true,
                showCursor: true,
                cursorChar: '|'
            });
        }

        // Animate elements on scroll
        this.observeElements();
    }

    // Intersection Observer for scroll animations
    observeElements() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const element = entry.target;
                    
                    if (element.classList.contains('fade-up')) {
                        anime({
                            targets: element,
                            translateY: [24, 0],
                            opacity: [0, 1],
                            duration: 600,
                            easing: 'easeOutQuart'
                        });
                    }
                    
                    if (element.classList.contains('counter')) {
                        this.animateCounter(element);
                    }
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('.fade-up, .counter').forEach(el => {
            observer.observe(el);
        });
    }

    // Animate counters
    animateCounter(element) {
        const target = parseInt(element.dataset.target);
        const suffix = element.dataset.suffix || '';
        
        anime({
            targets: { value: 0 },
            value: target,
            duration: 2000,
            easing: 'easeOutQuart',
            update: function(anim) {
                element.textContent = Math.round(anim.animatables[0].target.value) + suffix;
            }
        });
    }

    // Initialize forms
    initForms() {
        // Multi-step quote form
        const quoteForm = document.getElementById('quote-form');
        if (quoteForm) {
            this.initQuoteForm();
        }

        // Contact forms
        document.querySelectorAll('.contact-form').forEach(form => {
            this.initContactForm(form);
        });

        // Newsletter signup
        const newsletterForm = document.getElementById('newsletter-form');
        if (newsletterForm) {
            this.initNewsletterForm(newsletterForm);
        }
    }

    // Multi-step quote form
    initQuoteForm() {
        const steps = document.querySelectorAll('.form-step');
        const nextBtns = document.querySelectorAll('.next-step');
        const prevBtns = document.querySelectorAll('.prev-step');
        const progressBar = document.querySelector('.progress-bar');

        // Next step functionality
        nextBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                if (this.validateStep(this.currentStep)) {
                    this.nextStep();
                }
            });
        });

        // Previous step functionality
        prevBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.prevStep();
            });
        });

        // Postcode lookup
        const postcodeInput = document.getElementById('postcode');
        if (postcodeInput) {
            postcodeInput.addEventListener('blur', this.lookupPostcode.bind(this));
        }

        // Update progress bar
        this.updateProgress();
    }

    validateStep(step) {
        const currentStepElement = document.querySelector(`[data-step="${step}"]`);
        const requiredFields = currentStepElement.querySelectorAll('[required]');
        let isValid = true;

        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                this.showFieldError(field, 'This field is required');
                isValid = false;
            } else {
                this.clearFieldError(field);
            }
        });

        return isValid;
    }

    showFieldError(field, message) {
        this.clearFieldError(field);
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error text-red-500 text-sm mt-1';
        errorDiv.textContent = message;
        field.parentNode.appendChild(errorDiv);
        field.classList.add('border-red-500');
    }

    clearFieldError(field) {
        const existingError = field.parentNode.querySelector('.field-error');
        if (existingError) {
            existingError.remove();
        }
        field.classList.remove('border-red-500');
    }

    nextStep() {
        const currentStepElement = document.querySelector(`[data-step="${this.currentStep}"]`);
        const nextStepElement = document.querySelector(`[data-step="${this.currentStep + 1}"]`);

        if (nextStepElement) {
            // Animate out current step
            anime({
                targets: currentStepElement,
                translateX: [-50, 0],
                opacity: [1, 0],
                duration: 300,
                easing: 'easeInQuart',
                complete: () => {
                    currentStepElement.classList.add('hidden');
                    nextStepElement.classList.remove('hidden');
                    
                    // Animate in next step
                    anime({
                        targets: nextStepElement,
                        translateX: [50, 0],
                        opacity: [0, 1],
                        duration: 300,
                        easing: 'easeOutQuart'
                    });
                }
            });

            this.currentStep++;
            this.updateProgress();
        }
    }

    prevStep() {
        const currentStepElement = document.querySelector(`[data-step="${this.currentStep}"]`);
        const prevStepElement = document.querySelector(`[data-step="${this.currentStep - 1}"]`);

        if (prevStepElement) {
            anime({
                targets: currentStepElement,
                translateX: [0, 50],
                opacity: [1, 0],
                duration: 300,
                easing: 'easeInQuart',
                complete: () => {
                    currentStepElement.classList.add('hidden');
                    prevStepElement.classList.remove('hidden');
                    
                    anime({
                        targets: prevStepElement,
                        translateX: [0, -50],
                        opacity: [0, 1],
                        duration: 300,
                        easing: 'easeOutQuart'
                    });
                }
            });

            this.currentStep--;
            this.updateProgress();
        }
    }

    updateProgress() {
        const progressBar = document.querySelector('.progress-bar');
        if (progressBar) {
            const progress = (this.currentStep / 6) * 100;
            anime({
                targets: progressBar,
                width: `${progress}%`,
                duration: 400,
                easing: 'easeOutQuart'
            });
        }
    }

    // Postcode lookup functionality
    async lookupPostcode() {
        const postcode = document.getElementById('postcode').value;
        const addressSelect = document.getElementById('address-select');
        
        if (postcode.length >= 5) {
            try {
                // Simulate postcode lookup (replace with real API)
                const addresses = await this.mockPostcodeLookup(postcode);
                this.populateAddressDropdown(addressSelect, addresses);
            } catch (error) {
                console.error('Postcode lookup failed:', error);
            }
        }
    }

    async mockPostcodeLookup(postcode) {
        // Mock implementation - replace with real API
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve([
                    `1 Example Street, ${postcode}`,
                    `2 Example Street, ${postcode}`,
                    `3 Example Street, ${postcode}`
                ]);
            }, 500);
        });
    }

    populateAddressDropdown(select, addresses) {
        select.innerHTML = '<option value="">Select your address</option>';
        addresses.forEach(address => {
            const option = document.createElement('option');
            option.value = address;
            option.textContent = address;
            select.appendChild(option);
        });
    }

    // Energy savings calculator
    initCalculator() {
        const calculator = document.getElementById('savings-calculator');
        if (!calculator) return;

        const sliders = calculator.querySelectorAll('.calculator-slider');
        const resultDisplay = calculator.querySelector('.savings-result');

        sliders.forEach(slider => {
            slider.addEventListener('input', this.updateCalculation.bind(this));
        });

        this.updateCalculation();
    }

    updateCalculation() {
        const currentSpend = parseFloat(document.getElementById('current-spend')?.value || 0);
        const propertySize = parseFloat(document.getElementById('property-size')?.value || 0);
        const heatingType = document.getElementById('heating-type')?.value || 'gas';

        // Calculate potential savings
        const savings = this.calculateSavings(currentSpend, propertySize, heatingType);
        
        // Animate the result
        const resultElement = document.querySelector('.savings-amount');
        if (resultElement) {
            anime({
                targets: { value: 0 },
                value: savings,
                duration: 1000,
                easing: 'easeOutQuart',
                update: function(anim) {
                    resultElement.textContent = '£' + Math.round(anim.animatables[0].target.value);
                }
            });
        }
    }

    calculateSavings(currentSpend, propertySize, heatingType) {
        // Simplified calculation - replace with real algorithm
        const efficiencyGains = {
            'gas': 0.25,
            'oil': 0.35,
            'electric': 0.50,
            'lpg': 0.30
        };

        const baseSavings = currentSpend * 12 * (efficiencyGains[heatingType] || 0.25);
        const sizeMultiplier = Math.min(propertySize / 100, 2);
        
        return baseSavings * sizeMultiplier;
    }

    // Initialize carousels
    initCarousels() {
        // Testimonials carousel
        const testimonialCarousel = document.getElementById('testimonial-carousel');
        if (testimonialCarousel) {
            new Splide(testimonialCarousel, {
                type: 'loop',
                perPage: 1,
                autoplay: true,
                interval: 5000,
                arrows: false,
                pagination: true
            }).mount();
        }

        // Case studies carousel
        const caseStudyCarousel = document.getElementById('case-study-carousel');
        if (caseStudyCarousel) {
            new Splide(caseStudyCarousel, {
                type: 'loop',
                perPage: 3,
                perPageMobile: 1,
                gap: '2rem',
                autoplay: true,
                interval: 4000
            }).mount();
        }
    }

    // Scroll effects
    initScrollEffects() {
        // Smooth scrolling for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Sticky navigation
        const nav = document.querySelector('.main-nav');
        if (nav) {
            let lastScrollY = window.scrollY;
            
            window.addEventListener('scroll', () => {
                const currentScrollY = window.scrollY;
                
                if (currentScrollY > 100) {
                    nav.classList.add('nav-scrolled');
                } else {
                    nav.classList.remove('nav-scrolled');
                }
                
                lastScrollY = currentScrollY;
            });
        }
    }

    // Navigation functionality
    initNavigation() {
        // Mobile menu toggle
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        const mobileMenu = document.querySelector('.mobile-menu');
        
        if (mobileMenuBtn && mobileMenu) {
            mobileMenuBtn.addEventListener('click', () => {
                mobileMenu.classList.toggle('active');
                mobileMenuBtn.classList.toggle('active');
            });
        }

        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (mobileMenu && mobileMenu.classList.contains('active')) {
                if (!mobileMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                    mobileMenu.classList.remove('active');
                    mobileMenuBtn.classList.remove('active');
                }
            }
        });
    }

    // Contact form handling
    initContactForm(form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            
            submitBtn.disabled = true;
            submitBtn.textContent = 'Sending...';
            
            try {
                // Simulate form submission
                await this.submitForm(form);
                this.showSuccessMessage(form);
            } catch (error) {
                this.showErrorMessage(form, 'Failed to send message. Please try again.');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });
    }

    async submitForm(form) {
        // Mock form submission - replace with real endpoint
        return new Promise((resolve) => {
            setTimeout(resolve, 1000);
        });
    }

    showSuccessMessage(form) {
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mt-4';
        successDiv.textContent = 'Thank you! We\'ll be in touch soon.';
        
        form.appendChild(successDiv);
        form.reset();
        
        setTimeout(() => {
            successDiv.remove();
        }, 5000);
    }

    showErrorMessage(form, message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mt-4';
        errorDiv.textContent = message;
        
        form.appendChild(errorDiv);
        
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }

    // Newsletter form
    initNewsletterForm(form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = form.querySelector('input[type="email"]').value;
            if (email) {
                // Simulate newsletter signup
                this.showSuccessMessage(form);
            }
        });
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new HeatPumpApp();
});

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}