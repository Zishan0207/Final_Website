function seterror(id, error) {
    var element = document.getElementById(id);
    element.parentElement.getElementsByClassName('formerror')[0].innerHTML = error;
}

function clearError(id) {
    document.getElementById(id).parentElement.getElementsByClassName('formerror')[0].innerHTML = "";
}

async function validateLoginForm() {
    var returnval = true;
    var errors = document.getElementsByClassName('formerror');

    for (let item of errors) {
        item.innerHTML = "";
    }

    var email = document.forms['LoginForm']["email"].value;
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        seterror("email", "*Enter a valid email address");
        returnval = false;
    }

    var password = document.forms['LoginForm']["password"].value;
    if (password.length < 6) {
        seterror("password", "*Password must be at least 6 characters long");
        returnval = false;
    }

    if (returnval) {
        await signIn(email, password);
    }

    return false; // Prevent form from submitting normally
}

async function signIn(email, password) {
    try {
        // First, remove any existing error messages
        const existingMessages = document.querySelectorAll('.error-message');
        existingMessages.forEach(msg => msg.remove());

        console.log("Attempting to login with email:", email);

        const response = await fetch('http://localhost:3000/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        console.log("Response status:", response.status);

        const data = await response.json();
        console.log("Response data:", data);

        if (!response.ok) {
            throw new Error(data.message || 'Invalid email or password!');
        }

        // Save user data to localStorage
        localStorage.setItem('user', JSON.stringify({
            _id: data.user.id,  // Store as _id to match what we need
            username: data.user.username,
            email: data.user.email,
            profession: data.user.profession
        }));
        console.log("User data saved to localStorage");

        // Open dashboard in a new tab
        console.log("Opening dashboard in new tab...");
        const newTab = window.open("HomePage_dashBoard.html", "_blank");

        window.location.href = "HomePage.html"; // Redirect current tab to home page
        // if (newTab) {
        // window.location.href = "HomePage.html"; // Redirect current tab to home page
        // } else {
        //     console.log("Popup blocked, falling back to regular redirect");
        //     window.location.href = "HomePage_dashBoard.html";
        // }

    } catch (error) {
        console.error('Login error:', error);

        // Remove any existing error messages again (just to be safe)
        const existingMessages = document.querySelectorAll('.error-message');
        existingMessages.forEach(msg => msg.remove());

        // Create and style error message
        const messageContainer = document.createElement('div');
        messageContainer.className = 'error-message';
        messageContainer.textContent = error.message || 'Invalid email or password!';
        messageContainer.style.cssText = `
            color: red;
            text-align: center;
            margin-bottom: 15px;
            font-size: 16px;
            width: 100%;
        `;

        const formContainer = document.querySelector('.form-container');
        const heading = formContainer.querySelector('h2');

        // Insert error message before the heading
        formContainer.insertBefore(messageContainer, heading);
    }
}

document.getElementById('email').oninput = function () {
    var emailInput = document.getElementById('email').value;
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(emailInput)) {
        seterror("email", "*Enter a valid email address");
    } else {
        seterror("email", "");
    }
};

document.getElementById('password').oninput = function () {
    var passwordInput = document.getElementById('password').value;
    var passwordWarning = document.querySelector('.password span[style="color: red;"]');

    if (passwordInput.length === 0) {
        // Hide warning when no input
        passwordWarning.style.display = 'none';
    } else if (passwordInput.length < 6) {
        // Show warning when input length is between 1 and 5
        passwordWarning.style.display = 'block';
        seterror("password", "");
    } else {
        // Hide warning when input length is 6 or more
        passwordWarning.style.display = 'none';
        seterror("password", "");
    }
};

// Add event listener for the form
document.addEventListener('DOMContentLoaded', () => {
    // Hide password warning initially
    const passwordWarning = document.querySelector('.password span[style="color: red;"]');
    if (passwordWarning) {
        passwordWarning.style.display = 'none';
    }

    const form = document.querySelector('form[name="LoginForm"]');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await validateLoginForm();
        });
    }
});