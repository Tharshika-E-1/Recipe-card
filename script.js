class RecipeCard {
    constructor() {
        this.currentStep = 0;
        this.totalSteps = 0;
        this.isTimerRunning = false;
        this.timerInterval = null;
        this.totalTime = 75 * 60; // 75 minutes in seconds
        this.remainingTime = this.totalTime;
        this.isCookingMode = false;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.setupInitialState();
        this.totalSteps = document.querySelectorAll('.instruction-step').length;
    }
    
    bindEvents() {
        // Toggle buttons for sections
        document.getElementById('ingredientsToggle').addEventListener('click', () => {
            this.toggleSection('ingredients');
        });
        
        document.getElementById('instructionsToggle').addEventListener('click', () => {
            this.toggleSection('instructions');
        });
        
        // Header clicks for sections
        document.getElementById('ingredientsHeader').addEventListener('click', () => {
            this.toggleSection('ingredients');
        });
        
        document.getElementById('instructionsHeader').addEventListener('click', () => {
            this.toggleSection('instructions');
        });
        
        // Start cooking button
        document.getElementById('startCookingBtn').addEventListener('click', () => {
            this.startCookingMode();
        });
        
        // Control buttons
        document.getElementById('nextBtn').addEventListener('click', () => {
            this.nextStep();
        });
        
        document.getElementById('prevBtn').addEventListener('click', () => {
            this.previousStep();
        });
        
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetCooking();
        });
        
        // Ingredient hover effects
        document.querySelectorAll('.ingredient-item').forEach(item => {
            item.addEventListener('mouseenter', () => {
                this.animateIngredient(item, 'enter');
            });
            
            item.addEventListener('mouseleave', () => {
                this.animateIngredient(item, 'leave');
            });
        });
        
        // Step hover effects
        document.querySelectorAll('.instruction-step').forEach(step => {
            step.addEventListener('mouseenter', () => {
                if (!step.classList.contains('active')) {
                    this.animateStep(step, 'enter');
                }
            });
            
            step.addEventListener('mouseleave', () => {
                if (!step.classList.contains('active')) {
                    this.animateStep(step, 'leave');
                }
            });
        });
    }
    
    setupInitialState() {
        // Expand ingredients by default
        this.toggleSection('ingredients', true);
        // Collapse instructions by default
        this.toggleSection('instructions', false);
        
        // Initialize progress
        this.updateProgress();
        this.updateTimer();
    }
    
    toggleSection(sectionName, forceState = null) {
        const content = document.getElementById(`${sectionName}Content`);
        const toggle = document.getElementById(`${sectionName}Toggle`).querySelector('.toggle-icon');
        
        const isExpanded = forceState !== null ? forceState : !content.classList.contains('expanded');
        
        if (isExpanded) {
            content.classList.add('expanded');
            toggle.classList.add('rotated');
        } else {
            content.classList.remove('expanded');
            toggle.classList.remove('rotated');
        }
        
        // Add animation effect
        this.animateToggle(content, isExpanded);
    }
    
    animateToggle(content, isExpanding) {
        if (isExpanding) {
            content.style.animation = 'slideDown 0.5s ease-out';
        }
        
        setTimeout(() => {
            content.style.animation = '';
        }, 500);
    }
    
    startCookingMode() {
        this.isCookingMode = true;
        
        // Show progress container and controls
        document.getElementById('progressContainer').classList.add('active');
        document.getElementById('cookingControls').classList.add('active');
        
        // Expand both sections
        this.toggleSection('ingredients', true);
        this.toggleSection('instructions', true);
        
        // Start timer
        this.startTimer();
        
        // Highlight first step
        this.currentStep = 0;
        this.updateStepHighlight();
        this.updateProgress();
        this.updateCurrentStepText();
        
        // Update button text
        document.getElementById('startCookingBtn').innerHTML = `
            <span class="btn-text">Cooking in Progress...</span>
            <span class="btn-icon">⏳</span>
        `;
        
        // Disable start button
        document.getElementById('startCookingBtn').disabled = true;
        document.getElementById('startCookingBtn').style.opacity = '0.6';
        document.getElementById('startCookingBtn').style.cursor = 'not-allowed';
        
        // Show success animation
        this.showSuccessAnimation();
    }
    
    nextStep() {
        if (this.currentStep < this.totalSteps - 1) {
            // Mark current step as completed
            const currentStepElement = document.querySelectorAll('.instruction-step')[this.currentStep];
            currentStepElement.classList.add('completed');
            currentStepElement.classList.remove('active');
            
            this.currentStep++;
            this.updateStepHighlight();
            this.updateProgress();
            this.updateCurrentStepText();
            this.updateControlButtons();
            
            // Add completion animation
            this.animateStepCompletion(currentStepElement);
        }
        
        if (this.currentStep === this.totalSteps - 1) {
            // Last step
            document.getElementById('nextBtn').textContent = 'Finish';
        }
        
        if (this.currentStep === this.totalSteps && !document.getElementById('nextBtn').classList.contains('finished')) {
            this.finishCooking();
        }
    }
    
    previousStep() {
        if (this.currentStep > 0) {
            // Remove completion from current step
            const currentStepElement = document.querySelectorAll('.instruction-step')[this.currentStep];
            currentStepElement.classList.remove('active');
            
            this.currentStep--;
            
            // Remove completion from previous step
            const prevStepElement = document.querySelectorAll('.instruction-step')[this.currentStep];
            prevStepElement.classList.remove('completed');
            
            this.updateStepHighlight();
            this.updateProgress();
            this.updateCurrentStepText();
            this.updateControlButtons();
            
            // Reset next button text if we're coming back from last step
            if (this.currentStep < this.totalSteps - 1) {
                document.getElementById('nextBtn').textContent = 'Next Step';
            }
        }
    }
    
    resetCooking() {
        this.currentStep = 0;
        this.isCookingMode = false;
        this.stopTimer();
        this.remainingTime = this.totalTime;
        
        // Reset UI
        document.getElementById('progressContainer').classList.remove('active');
        document.getElementById('cookingControls').classList.remove('active');
        
        // Clear all step states
        document.querySelectorAll('.instruction-step').forEach(step => {
            step.classList.remove('active', 'completed');
        });
        
        // Reset progress
        this.updateProgress();
        this.updateTimer();
        document.getElementById('currentStep').textContent = 'Ready to start';
        
        // Reset start button
        const startBtn = document.getElementById('startCookingBtn');
        startBtn.innerHTML = `
            <span class="btn-text">Start Cooking</span>
            <span class="btn-icon">👨‍🍳</span>
        `;
        startBtn.disabled = false;
        startBtn.style.opacity = '1';
        startBtn.style.cursor = 'pointer';
        
        // Reset control buttons
        document.getElementById('nextBtn').textContent = 'Next Step';
        document.getElementById('nextBtn').classList.remove('finished');
        this.updateControlButtons();
        
        // Collapse sections to default state
        this.toggleSection('instructions', false);
    }
    
    finishCooking() {
        // Mark last step as completed
        const lastStepElement = document.querySelectorAll('.instruction-step')[this.currentStep];
        lastStepElement.classList.add('completed');
        lastStepElement.classList.remove('active');
        
        this.currentStep = this.totalSteps;
        this.stopTimer();
        
        // Update UI
        document.getElementById('currentStep').textContent = 'Cooking Complete! 🎉';
        document.getElementById('nextBtn').textContent = 'Completed ✓';
        document.getElementById('nextBtn').classList.add('finished');
        document.getElementById('nextBtn').disabled = true;
        
        // Update progress to 100%
        this.updateProgress();
        
        // Show completion animation
        this.showCompletionAnimation();
    }
    
    updateStepHighlight() {
        document.querySelectorAll('.instruction-step').forEach((step, index) => {
            step.classList.remove('active');
            if (index === this.currentStep && this.currentStep < this.totalSteps) {
                step.classList.add('active');
                
                // Scroll to active step
                step.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'center' 
                });
            }
        });
    }
    
    updateProgress() {
        const progress = this.currentStep === this.totalSteps ? 100 : (this.currentStep / this.totalSteps) * 100;
        document.getElementById('progressFill').style.width = `${progress}%`;
    }
    
    updateCurrentStepText() {
        if (this.currentStep < this.totalSteps) {
            document.getElementById('currentStep').textContent = `Step ${this.currentStep + 1} of ${this.totalSteps}`;
        }
    }
    
    updateControlButtons() {
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        
        prevBtn.disabled = this.currentStep === 0;
        nextBtn.disabled = this.currentStep === this.totalSteps;
    }
    
    startTimer() {
        this.isTimerRunning = true;
        this.timerInterval = setInterval(() => {
            if (this.remainingTime > 0) {
                this.remainingTime--;
                this.updateTimer();
            } else {
                this.stopTimer();
                this.showTimerCompleteAnimation();
            }
        }, 1000);
    }
    
    stopTimer() {
        this.isTimerRunning = false;
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    
    updateTimer() {
        const minutes = Math.floor(this.remainingTime / 60);
        const seconds = this.remainingTime % 60;
        const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        document.getElementById('progressTimer').textContent = timeString;
    }
    
    animateIngredient(element, action) {
        if (action === 'enter') {
            element.style.background = 'linear-gradient(135deg, #fff3e0 0%, #ffecb3 100%)';
            element.style.borderLeftColor = '#f7931e';
            element.style.transform = 'translateX(8px) scale(1.02)';
        } else {
            element.style.background = '';
            element.style.borderLeftColor = '';
            element.style.transform = '';
        }
    }
    
    animateStep(element, action) {
        if (action === 'enter') {
            element.style.background = 'linear-gradient(135deg, #f8f6f3 0%, #f0ede8 100%)';
            element.style.borderLeftColor = '#8b4513';
        } else {
            element.style.background = '';
            element.style.borderLeftColor = '';
        }
    }
    
    animateStepCompletion(element) {
        element.style.animation = 'pulse 0.6s ease-in-out';
        setTimeout(() => {
            element.style.animation = '';
        }, 600);
    }
    
    showSuccessAnimation() {
        const progressContainer = document.getElementById('progressContainer');
        progressContainer.style.animation = 'slideDown 0.8s ease-out';
        
        setTimeout(() => {
            progressContainer.style.animation = '';
        }, 800);
    }
    
    showCompletionAnimation() {
        // Create confetti effect
        this.createConfetti();
        
        // Flash completion
        const progressFill = document.getElementById('progressFill');
        progressFill.style.animation = 'pulse 1s ease-in-out 3';
        
        setTimeout(() => {
            progressFill.style.animation = '';
        }, 3000);
    }
    
    showTimerCompleteAnimation() {
        const timer = document.getElementById('progressTimer');
        timer.style.color = '#4caf50';
        timer.style.fontWeight = 'bold';
        timer.style.animation = 'pulse 2s infinite';
        timer.textContent = 'Time\'s Up! ⏰';
    }
    
    createConfetti() {
        // Simple confetti animation
        const colors = ['#ff6b35', '#f7931e', '#8b4513', '#4caf50', '#2196f3'];
        
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.top = '-10px';
            confetti.style.width = '10px';
            confetti.style.height = '10px';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.borderRadius = '50%';
            confetti.style.pointerEvents = 'none';
            confetti.style.zIndex = '9999';
            confetti.style.animation = `fall ${Math.random() * 3 + 2}s linear`;
            
            document.body.appendChild(confetti);
            
            setTimeout(() => {
                confetti.remove();
            }, 5000);
        }
        
        // Add fall animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes fall {
                0% {
                    transform: translateY(-10px) rotate(0deg);
                    opacity: 1;
                }
                100% {
                    transform: translateY(100vh) rotate(360deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Initialize the recipe card when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new RecipeCard();
});

// Add some additional interactive features
document.addEventListener('DOMContentLoaded', () => {
    // Add smooth scrolling for internal links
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
    
    // Add keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName.toLowerCase() === 'input' || e.target.tagName.toLowerCase() === 'textarea') {
            return; // Don't interfere with form inputs
        }
        
        const recipeCard = window.recipeCardInstance;
        if (!recipeCard || !recipeCard.isCookingMode) return;
        
        switch(e.key) {
            case 'ArrowRight':
            case 'n':
            case 'N':
                e.preventDefault();
                document.getElementById('nextBtn').click();
                break;
            case 'ArrowLeft':
            case 'p':
            case 'P':
                e.preventDefault();
                document.getElementById('prevBtn').click();
                break;
            case 'r':
            case 'R':
                e.preventDefault();
                document.getElementById('resetBtn').click();
                break;
        }
    });
    
    // Store instance globally for keyboard navigation
    window.recipeCardInstance = new RecipeCard();
});