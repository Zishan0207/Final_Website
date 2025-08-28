document.addEventListener("DOMContentLoaded", () => {
    // Get the user data from localStorage
    const userData = localStorage.getItem("user");
    
    if (!userData) {
        window.location.href = "SignIn.html";
        return;
    }

    try {
        const user = JSON.parse(userData);
        
        // Set username in both places
        document.getElementById("username-display").textContent = user.username;
        document.getElementById("sidebar-username").textContent = user.username;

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

        // Fetch and display user's blogs
        fetchUserBlogs(user._id);

    } catch (error) {
        console.error("Error parsing user data:", error);
        localStorage.removeItem("user");
        window.location.href = "SignIn.html";
    }
});

async function fetchUserBlogs(userId) {
    try {
        console.log("Fetching blogs for user:", userId);
        const response = await fetch(`http://localhost:3000/api/blogs/user/${userId}`);
        const data = await response.json();
        console.log("Received data:", data);

        if (data.success) {
            displayBlogs(data.blogs);
        } else {
            console.error("Error fetching blogs:", data.message);
            document.getElementById("blogsContainer").innerHTML = `
                <div class="no-blogs">
                    <p>No blogs found. Start writing your first blog!</p>
                    <a href="HomePage_dashBoard.html" class="create-blog-btn">Create Blog</a>
                </div>
            `;
        }
    } catch (error) {
        console.error("Error fetching blogs:", error);
        document.getElementById("blogsContainer").innerHTML = `
            <div class="error-message">
                <p>Error loading blogs. Please try again later.</p>
            </div>
        `;
    }
}

function displayBlogs(blogs) {
    const blogsContainer = document.getElementById("blogsContainer");
    console.log("Displaying blogs:", blogs);
    
    if (!blogs || blogs.length === 0) {
        blogsContainer.innerHTML = `
            <div class="no-blogs">
                <p>No blogs found. Start writing your first blog!</p>
                <a href="HomePage_dashBoard.html" class="create-blog-btn">Create Blog</a>
            </div>
        `;
        return;
    }

    blogsContainer.innerHTML = blogs.map(blog => `
        <div class="blog-card" data-blog-id="${blog._id}">
            ${blog.coverImage ? 
                `<img src="data:image/jpeg;base64,${blog.coverImage}" 
                     alt="${blog.title}" 
                     class="blog-image"
                     onerror="this.style.display='none'">`
                : ''}
            <div class="blog-content">
                <h3 class="blog-title">${blog.title}</h3>
                <span class="blog-category">${blog.category}</span>
                <p class="blog-excerpt">${blog.content.substring(0, 150)}...</p>
                <div class="blog-meta">
                    <span>${new Date(blog.createdAt).toLocaleDateString()}</span>
                </div>
                <div class="blog-actions">
                    <button class="edit-btn" onclick="editBlog('${blog._id}')">Edit</button>
                    <button class="delete-btn" onclick="deleteBlog('${blog._id}')">Delete</button>
                </div>
            </div>
        </div>
    `).join('');
}

// Make these functions global so they can be called from onclick
window.deleteBlog = async function(blogId) {
    if (!confirm("Are you sure you want to delete this blog?")) {
        return;
    }

    try {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user || !user._id) {
            throw new Error('User not authenticated');
        }

        const response = await fetch(`http://localhost:3000/api/blogs/${blogId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userId: user._id
            })
        });

        if (!response.ok) {
            throw new Error('Failed to delete blog');
        }

        const data = await response.json();

        if (data.success) {
            // Remove the blog card from the DOM
            const blogCard = document.querySelector(`[data-blog-id="${blogId}"]`);
            if (blogCard) {
                blogCard.remove();
            }
            // Check if there are no more blogs
            const blogsContainer = document.getElementById("blogsContainer");
            if (!blogsContainer.children.length) {
                blogsContainer.innerHTML = `
                    <div class="no-blogs">
                        <p>No blogs found. Start writing your first blog!</p>
                        <a href="HomePage_dashBoard.html" class="create-blog-btn">Create Blog</a>
                    </div>
                `;
            }
        } else {
            throw new Error(data.message || 'Failed to delete blog');
        }
    } catch (error) {
        console.error("Error deleting blog:", error);
        alert("Error deleting blog: " + error.message);
    }
}

window.editBlog = function(blogId) {
    // Store the blog ID in localStorage for the edit page
    localStorage.setItem('editBlogId', blogId);
    window.location.href = `EditBlog.html?id=${blogId}`;
} 