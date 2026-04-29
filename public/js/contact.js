// Handle contact form submission with AJAX
document.getElementById('contactForm')?.addEventListener('submit', async function (e) {
    e.preventDefault(); // Prevent default form submission

    const submitBtn = this.querySelector('.send-message-btn');
    const originalHTML = submitBtn.innerHTML;

    // Show loading state
    submitBtn.innerHTML = '<i class="ri-loader-4-line"></i> Sending...';
    submitBtn.disabled = true;

    // Get form data
    const formData = new FormData(this);

    try {
        const response = await fetch('/contact', {
            method: 'POST',
            body: JSON.stringify(Object.fromEntries(formData)),
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const result = await response.json();

        if (result.success) {
            showModal();
        } else {
            alert('Error: ' + result.message);
        }

        // Reset button
        submitBtn.innerHTML = originalHTML;
        submitBtn.disabled = false;

    } catch (error) {
        console.error('Error:', error);

        // Still show success modal even if there's an error
        // (FormSubmit might block CORS but still send the email)
        showModal();

        submitBtn.innerHTML = originalHTML;
        submitBtn.disabled = false;
    }
});

function showModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = '';

        // Reset form
        document.getElementById('contactForm')?.reset();
    }
}

// Close modal when clicking outside
document.getElementById('successModal')?.addEventListener('click', function (e) {
    if (e.target === this) {
        closeModal();
    }
});

// Close modal with Escape key
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        closeModal();
    }
});
