document.addEventListener("DOMContentLoaded", function () {
    const imageUpload = document.getElementById("imageUpload");
    const previewImage = document.getElementById("previewImage");
    const blogForm = document.getElementById("blogForm");
    const blogTitle = document.getElementById("blogTitle");
    const blogContent = document.getElementById("blogContent");

    // Load saved data from localStorage (if available)
    if (localStorage.getItem("previewImage")) {
        previewImage.src = localStorage.getItem("previewImage");
        previewImage.style.display = "block";
    }
    if (localStorage.getItem("blogTitle")) {
        blogTitle.value = localStorage.getItem("blogTitle");
    }
    if (localStorage.getItem("blogContent")) {
        blogContent.value = localStorage.getItem("blogContent");
    }

    // Event listener for image upload
    imageUpload.addEventListener("change", function () {
        const file = imageUpload.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function (e) {
                previewImage.src = e.target.result;
                previewImage.style.display = "block";
                // Save to localStorage
                localStorage.setItem("previewImage", e.target.result);
            };
            reader.readAsDataURL(file);
        }
    });

    // Save text input in localStorage to persist data
    blogTitle.addEventListener("input", function () {
        localStorage.setItem("blogTitle", blogTitle.value);
    });

    blogContent.addEventListener("input", function () {
        localStorage.setItem("blogContent", blogContent.value);
    });

    // Check if user is logged in
    const userData = localStorage.getItem('user');
    if (!userData) {
        window.location.href = 'SignIn.html';
        return;
    }

    const user = JSON.parse(userData);

    // Handle form submission
    blogForm.addEventListener("submit", async function (event) {
        event.preventDefault(); // Prevent page refresh

        // Get values
        const title = blogTitle.value.trim();
        const content = blogContent.value.trim();
        const imageData = previewImage.style.display !== "none" ? previewImage.src : null;

        if (title && content) {
            try {
                // Create blog data object
                const blogData = {
                    title: title,
                    content: content,
                    coverImage: imageData,
                    userId: user.id,
                    authorName: user.username,
                    category: 'Other' // Default category
                };

                // Send to server
                const response = await fetch('http://localhost:3000/api/blogs', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(blogData)
                });

                const data = await response.json();
                
                if (response.ok) {
                    alert("Blog submitted successfully!");
                    
                    // Clear localStorage
                    localStorage.removeItem("previewImage");
                    localStorage.removeItem("blogTitle");
                    localStorage.removeItem("blogContent");

                    // Redirect to dashboard
                    window.location.href = "HomePage_dashBoard.html";
                } else {
                    throw new Error(data.message || "Failed to save blog");
                }
            } catch (error) {
                console.error("Error saving blog:", error);
                alert("Error saving blog: " + error.message);
            }
        } else {
            alert("Please fill in all fields before submitting.");
        }
    });
});

// Helper function to convert image to base64
function convertToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
}

function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        // Hide the message after 5 seconds
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 5000);
    }
}

function showSuccess(message) {
    const successDiv = document.getElementById('successMessage');
    if (successDiv) {
        successDiv.textContent = message;
        successDiv.style.display = 'block';
    }
}