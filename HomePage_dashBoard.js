document.addEventListener("DOMContentLoaded", () => {
    // Prevent going back to home page using browser navigation
    history.pushState(null, null, location.href);
    window.onpopstate = function(event) {
        history.pushState(null, null, location.href);
        alert("Please use the logout button to return to the home page.");
    };

    // Get the user data from localStorage
    const userData = localStorage.getItem("user");
    
    if (!userData) {
        console.log("No user data found, redirecting to login");
        window.location.href = "SignIn.html";
        return;
    }

    try {
        const user = JSON.parse(userData);
        console.log("User data loaded:", user);
        
        // Set username in both places
        const usernameDisplay = document.getElementById("username-display");
        const sidebarUsername = document.getElementById("sidebar-username");
        
        if (usernameDisplay && sidebarUsername) {
            usernameDisplay.textContent = user.username;
            sidebarUsername.textContent = user.username;
        }

        // Profile and Sidebar functionality
        const profileContainer = document.getElementById("profileContainer");
        const sidebar = document.getElementById("sidebar");
        const overlay = document.getElementById("overlay");
        const logoutBtn = document.getElementById("logoutBtn");

        // Toggle sidebar when clicking profile
        profileContainer?.addEventListener("click", () => {
            sidebar.classList.add("active");
            overlay.classList.add("active");
        });

        // Close sidebar when clicking overlay
        overlay?.addEventListener("click", () => {
            sidebar.classList.remove("active");
            overlay.classList.remove("active");
        });

        // Handle logout
        logoutBtn?.addEventListener("click", (e) => {
            e.preventDefault();
            localStorage.removeItem("user");
            window.location.href = "HomePage.html";
        });

        // Close sidebar when clicking outside
        document.addEventListener("click", (e) => {
            if (!sidebar.contains(e.target) && !profileContainer.contains(e.target)) {
                sidebar.classList.remove("active");
                overlay.classList.remove("active");
            }
        });

        // Blog form functionality
        const blogForm = document.getElementById("blogForm");
        const imageInput = document.getElementById("coverImage");
        const imagePreview = document.getElementById("imagePreview");

        // Handle image preview
        imageInput?.addEventListener("change", function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    imagePreview.style.display = "block";
                    imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
                };
                reader.readAsDataURL(file);
            }
        });

        // Handle form submission
        blogForm?.addEventListener("submit", async function(e) {
            e.preventDefault();
            
            // Disable submit button to prevent double submission
            const submitButton = this.querySelector('button[type="submit"]');
            if (submitButton) {
                submitButton.disabled = true;
            }
            
            try {
                const formData = new FormData(this);
                const title = formData.get("title")?.trim();
                const category = formData.get("category")?.trim();
                const content = formData.get("content")?.trim();

                // Validate required fields
                if (!title || !category || !content) {
                    alert("Please fill in all required fields (title, category, and content)");
                    return;
                }

                // Log user data for debugging
                console.log("Current user data:", user);

                const blogData = {
                    title: title,
                    content: content,
                    category: category,
                    userId: user._id,
                    authorName: user.username
                };

                // Handle image if present
                const imageFile = formData.get("coverImage");
                if (imageFile && imageFile.size > 0) {
                    try {
                        const base64Image = await convertToBase64(imageFile);
                        // Remove the data URL prefix to get just the base64 string
                        const base64String = base64Image.split(',')[1];
                        blogData.coverImage = base64String;
                    } catch (error) {
                        console.error("Error converting image:", error);
                        // Don't add coverImage if there's an error
                        blogData.coverImage = null;
                    }
                } else {
                    blogData.coverImage = null;
                }

                console.log("Sending blog data to server:", {
                    ...blogData,
                    coverImage: blogData.coverImage ? 'base64_image_data' : null
                });
                
                const response = await fetch("http://localhost:3000/api/blogs", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(blogData)
                });

                const data = await response.json();
                console.log("Server response:", data);

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to post blog');
                }
                
                if (data.success) {
                    alert("Blog posted successfully!");
                    blogForm.reset();
                    if (imagePreview) {
                        imagePreview.style.display = "none";
                        imagePreview.innerHTML = "";
                    }
                } else {
                    throw new Error(data.message || "Failed to post blog");
                }
            } catch (error) {
                console.error("Error posting blog:", error);
                alert("Error posting blog: " + error.message);
            } finally {
                // Re-enable submit button
                if (submitButton) {
                    submitButton.disabled = false;
                }
            }
        });

    } catch (error) {
        console.error("Error parsing user data:", error);
        localStorage.removeItem("user");
        window.location.href = "SignIn.html";
    }
});

// Helper function to convert image to base64
function convertToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}