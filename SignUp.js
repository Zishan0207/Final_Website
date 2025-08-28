// document.addEventListener("DOMContentLoaded", () => {
//     const signupForm = document.querySelector("form[name='SignupForm']");

//     signupForm.addEventListener("submit", async (event) => {
//         event.preventDefault(); // Prevent the default form submission

//         // Get form data
//         const formData = {
//             username: document.getElementById("username").value,
//             email: document.getElementById("email").value,
//             password: document.getElementById("password").value,
//             confirmPassword: document.getElementById("confirm-password").value,
//             profession: document.getElementById("profession").value,
//             birthdate: document.getElementById("birthdate").value,
//             gender: document.querySelector("input[name='gender']:checked").value
//         };

//         // Validate password length
//         if (formData.password.length < 6) {
//             alert("Password must be at least 6 characters long!");
//             return;
//         }

//         // Validate passwords match
//         if (formData.password !== formData.confirmPassword) {
//             alert("Passwords do not match!");
//             return;
//         }

//         try {
//             // Send a POST request to the backend
//             const response = await fetch("http://localhost:3000/SignUp", {
//                 method: "POST",
//                 headers: {
//                     "Content-Type": "application/json",
//                 },
//                 body: JSON.stringify({
//                     username: formData.username,
//                     email: formData.email,
//                     password: formData.password,
//                     profession: formData.profession,
//                     birthdate: formData.birthdate,
//                     gender: formData.gender
//                 }),
//             });

//             console.log("Response status:", response.status); // Log response status

//             const data = await response.json();
//             console.log("Response data:", data); // Log response data

//             if (!response.ok) {
//                 throw new Error(data.message || "Signup failed. Please try again.");
//             }

//             alert(data.message); // "Signup successful!"
//             window.location.href = "HomePage.html"; // Redirect to home page after successful signup
//         } catch (error) {
//             console.error("Error during signup:", error); // Log the full error
//             alert(error.message); // Display the error message
//         }
//     });
// });


document.addEventListener("DOMContentLoaded", () => {
    const signupForm = document.querySelector("form[name='SignupForm']");

    signupForm.addEventListener("submit", async (event) => {
        event.preventDefault(); // Prevent the default form submission

        // Get form data
        const formData = {
            username: document.getElementById("username").value,
            email: document.getElementById("email").value,
            password: document.getElementById("password").value,
            confirmPassword: document.getElementById("confirm-password").value,
            profession: document.getElementById("profession").value,
            birthdate: document.getElementById("birthdate").value,
            gender: document.querySelector("input[name='gender']:checked").value
        };

        // Remove any existing password requirement message
        const existingMessage = document.querySelector('.password-requirement');
        if (existingMessage) {
            existingMessage.remove();
        }

        // Validate password length
        if (formData.password.length < 6) {
            const passwordField = document.getElementById("password");
            const message = document.createElement('p');
            message.className = 'password-requirement';
            // message.textContent = 'Password must be at least 6 characters long';
            // passwordField.parentNode.insertBefore(message, passwordField.nextSibling);
            alert('Password must be at least 6 characters long')
            return;
        }

        // Validate passwords match
        if (formData.password !== formData.confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        try {
            // Send a POST request to the backend
            const response = await fetch("http://localhost:3000/SignUp", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    username: formData.username,
                    email: formData.email,
                    password: formData.password,
                    profession: formData.profession,
                    birthdate: formData.birthdate,
                    gender: formData.gender
                }),
            });

            console.log("Response status:", response.status); // Log response status

            const data = await response.json();
            console.log("Response data:", data); // Log response data

            if (!response.ok) {
                throw new Error(data.message || "Signup failed. Please try again.");
            }

            alert(data.message); // "Signup successful!"
            window.location.href = "HomePage.html"; // Redirect to home page after successful signup
        } catch (error) {
            console.error("Error during signup:", error); // Log the full error
            alert(error.message); // Display the error message
        }
    });
});