document.addEventListener("DOMContentLoaded", async () => {
    // Get user data and blog ID
    const userData = localStorage.getItem("user");
    const blogId = localStorage.getItem("editBlogId");
    
    if (!userData || !blogId) {
        window.location.href = "SignIn.html";
        return;
    }

    try {
        const user = JSON.parse(userData);
        
        // Set username
        document.getElementById("username-display").textContent = user.username;

        // Fetch blog data
        const response = await fetch(`http://localhost:3000/api/blogs/${blogId}`);
        const data = await response.json();

        if (data.success && data.blog) {
            // Populate form with blog data
            document.getElementById("title").value = data.blog.title;
            document.getElementById("category").value = data.blog.category;
            document.getElementById("content").value = data.blog.content;

            // Show existing image if any
            if (data.blog.coverImage) {
                const imagePreview = document.getElementById("imagePreview");
                imagePreview.style.display = "block";
                imagePreview.innerHTML = `<img src="data:image/jpeg;base64,${data.blog.coverImage}" alt="Blog cover">`;
            }
        } else {
            throw new Error("Failed to fetch blog data");
        }

        // Add event listener for image preview
        const coverImageInput = document.getElementById('coverImage');
        const imagePreview = document.getElementById('imagePreview');
        const removeImageBtn = document.getElementById('removeImage');
        let currentImage = null;

        coverImageInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    currentImage = file;
                    imagePreview.innerHTML = `
                        <img src="${e.target.result}" alt="Preview">
                        <button type="button" class="remove-image" id="removeImage">
                            <i class="fas fa-times"></i>
                        </button>
                    `;
                    imagePreview.style.display = 'block';
                    removeImageBtn.style.display = 'block';
                };
                reader.readAsDataURL(file);
            }
        });

        // Add event listener for image removal
        imagePreview.addEventListener('click', function(e) {
            if (e.target.closest('.remove-image')) {
                coverImageInput.value = '';
                imagePreview.innerHTML = '';
                imagePreview.style.display = 'none';
                currentImage = null;
            }
        });

        // Handle form submission
        const editForm = document.getElementById("editBlogForm");
        editForm?.addEventListener("submit", async function(e) {
            e.preventDefault();
            
            const submitButton = this.querySelector('button[type="submit"]');
            if (submitButton) {
                submitButton.disabled = true;
            }
            
            try {
                const formData = new FormData();
                formData.append('title', document.getElementById("title").value);
                formData.append('category', document.getElementById("category").value);
                formData.append('content', document.getElementById("content").value);
                
                // Only append image if a new one is selected
                if (currentImage) {
                    formData.append('coverImage', currentImage);
                }

                console.log("Sending update request for blog:", blogId);
                const response = await fetch(`http://localhost:3000/api/blogs/${blogId}`, {
                    method: "PUT",
                    body: formData,
                    credentials: 'include'
                });

                console.log("Server response status:", response.status);
                const data = await response.json();
                console.log("Server response data:", data);

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to update blog');
                }

                if (data.success) {
                    alert("Blog updated successfully!");
                    window.location.href = "MyBlogs.html";
                } else {
                    throw new Error(data.message || "Failed to update blog");
                }
            } catch (error) {
                console.error("Error updating blog:", error);
                alert("Error updating blog: " + error.message);
            } finally {
                if (submitButton) {
                    submitButton.disabled = false;
                }
            }
        });

    } catch (error) {
        console.error("Error:", error);
        alert("Error loading blog data: " + error.message);
        window.location.href = "MyBlogs.html";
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