document.addEventListener("DOMContentLoaded", async function () {
    // Dark Mode Toggle
    const darkModeToggle = document.getElementById("darkModeToggle");
    if (localStorage.getItem("darkMode") === "enabled") {
        document.body.classList.add("dark-mode");
        darkModeToggle.innerText = "☀️ Light Mode";
    }

    darkModeToggle.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");

        if (document.body.classList.contains("dark-mode")) {
            localStorage.setItem("darkMode", "enabled");
            darkModeToggle.innerText = "☀️ Light Mode";
        } else {
            localStorage.setItem("darkMode", "disabled");
            darkModeToggle.innerText = "🌙 Dark Mode";
        }
    });

    // Get blog ID from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const blogId = urlParams.get('id');

    if (!blogId) {
        showError('Blog ID not found in URL');
        return;
    }

    // Load the blog
    await loadBlog(blogId);
});

async function loadBlog(blogId) {
    const blogContent = document.getElementById('blogContent');
    
    try {
        console.log('Fetching blog with ID:', blogId);
        const response = await fetch(`http://localhost:3000/api/blogs/${blogId}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Received blog data:', data);

        if (data.success && data.blog) {
            displayBlog(data.blog);
        } else {
            throw new Error('Blog not found');
        }
    } catch (error) {
        console.error('Error loading blog:', error);
        showError(`Failed to load blog. ${error.message}`);
    }
}

function displayBlog(blog) {
    const blogContent = document.getElementById('blogContent');
    
    // Format date
    const date = new Date(blog.createdAt);
    const formattedDate = date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    // Handle cover image
    const coverImageHtml = blog.coverImage 
        ? `<img src="data:image/jpeg;base64,${blog.coverImage}" alt="${blog.title}" class="blog-image" onerror="this.style.display='none'">`
        : '';

    blogContent.innerHTML = `
        <div class="blog-header">
            <h1 class="blog-title">${blog.title}</h1>
            <div class="blog-meta">
                <div class="blog-author">
                    <img src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png" 
                         alt="${blog.authorName || 'Anonymous'}" 
                         class="author-avatar"
                         onerror="this.src='assets/default-profile.png'">
                    <span>${blog.authorName || 'Anonymous'}</span>
                </div>
                <div class="blog-category">${blog.category}</div>
            </div>
            <div style="color: #888; font-size: 0.9rem;">${formattedDate}</div>
        </div>
        
        ${coverImageHtml}
        
        <div class="blog-content">
            ${blog.content.replace(/\n/g, '<br>')}
        </div>
    `;
}

function showError(message) {
    const blogContent = document.getElementById('blogContent');
    blogContent.innerHTML = `
        <div class="error">
            <h3>Error</h3>
            <p>${message}</p>
            <button onclick="history.back()" style="background: #00458a; color: white; border: none; padding: 0.5rem 1rem; border-radius: 5px; cursor: pointer; margin-top: 1rem;">
                Go Back
            </button>
        </div>
    `;
}
