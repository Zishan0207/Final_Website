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

    // Image Carousel with Arrow Key Navigation
    const carouselImages = [
        "assets/image1.jpg",
        "assets/image2.jpg",
        "assets/image3.jpg",
        "assets/image4.jpg"
    ];

    let currentImageIndex = 0;
    const carouselElement = document.querySelector(".carousel-image");

    function updateCarousel() {
        carouselElement.src = carouselImages[currentImageIndex];
    }

    // Auto Change Images every 3 seconds
    setInterval(() => {
        currentImageIndex = (currentImageIndex + 1) % carouselImages.length;
        updateCarousel();
    }, 3000);

    // Keyboard Navigation (Left & Right Arrow Keys)
    document.addEventListener("keydown", function (event) {
        if (event.key === "ArrowRight") {
            currentImageIndex = (currentImageIndex + 1) % carouselImages.length;
        } else if (event.key === "ArrowLeft") {
            currentImageIndex = (currentImageIndex - 1 + carouselImages.length) % carouselImages.length;
        }
        updateCarousel();
    });

    // Initial load
    updateCarousel();

    // Fetch and display latest blogs
    try {
        console.log('Fetching latest blogs...');
        const response = await fetch('http://localhost:3000/api/blogs');

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Received blog data:', data);

        if (data.success && data.blogs && data.blogs.length > 0) {
            const latestBlogsContainer = document.getElementById('latestBlogs');
            const viewMoreButton = document.querySelector(".view-more");

            let batchIndex = 0;        // start position
            const batchSize = 3;       // show 3 at a time
            const blogs = data.blogs;  // store blogs from server

            // Function to load a batch of blogs
            function loadBlogs() {
                for (let i = 0; i < batchSize && batchIndex < blogs.length; i++, batchIndex++) {
                    const blogCard = createBlogCard(blogs[batchIndex]);
                    latestBlogsContainer.appendChild(blogCard);
                }
                // Hide button if all blogs are shown
                if (batchIndex >= blogs.length) {
                    viewMoreButton.style.display = "none";
                }
            }

            // Load first batch immediately
            loadBlogs();

            // console.log(data)
            viewMoreButton.addEventListener("click", loadBlogs);
            } else if (data.blogs && data.blogs.length === 0) {
                const latestBlogsContainer = document.getElementById('latestBlogs');
                latestBlogsContainer.innerHTML = '<p class="no-blogs-message">No blogs available yet. Be the first to create one!</p>';
            } else {
                throw new Error('Invalid data format received from server');
            }
        } catch (error) {
            console.error('Error loading latest blogs:', error);
            const latestBlogsContainer = document.getElementById('latestBlogs');
            latestBlogsContainer.innerHTML = `
            <p class="error-message">
                Failed to load latest blogs. Please try again later.<br>
                <small>Error: ${error.message}</small>
            </p>
        `;
        }
    });

function createBlogCard(blog) {
    const card = document.createElement('div');
    card.className = 'blog-card';

    try {
        const date = new Date(blog.createdAt);
        const formattedDate = date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        // Create preview text (first 150 characters)
        const previewText = blog.content.length > 50
            ? blog.content.substring(0, 50) + '...'
            : blog.content;

        // Handle missing cover image
        const coverImageHtml = blog.coverImage
            ? `<img width="54" height="44" src="data:image/jpeg;base64,${blog.coverImage}" alt="${blog.title}" onerror="this.src='assets/default-blog-image.jpg'">`
            : `<img width="54" height="44" src="assets/default-blog-image.jpg" alt="Default blog image">`;

        card.innerHTML = `
            ${coverImageHtml}
            <div class="blog-content" style="display: flex; flex-direction: column; gap: 5px;">
                <h3 class="blog-title">${blog.title}</h3>
                <div class="blog-category">${blog.category}</div>
                <p class="blog-preview" style="height: 6vh; overflow-wrap: break-word;">${previewText}</p>
                <div class="blog-meta">
                    <div class="blog-author">
                        <img src="https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png" 
                             alt="${blog.author?.username || 'Anonymous'}" 
                             class="author-avatar"
                             onerror="this.src='assets/default-profile.png'">
                        <span>${blog.author?.username || 'Anonymous'}</span>
                    </div>
                    <span class="blog-date">${formattedDate}</span>
                </div>
                <div style="margin: 1rem; font-size: 0.8rem; color: #666; text-align: center;">
                    Click to read full blog
                </div>
            </div>
        `;

        // Add click event to view full blog
        card.addEventListener('click', () => {
            // Check if user is logged in (check for user data in localStorage)
            const userData = localStorage.getItem('user');

            if (userData) {
                // User is logged in, redirect to view blog
                window.location.href = `ViewBlog.html?id=${blog._id}`;
            } else {
                // User is not logged in, redirect to signup page
                window.location.href = 'SignUp.html';
            }
        });

        return card;
    } catch (error) {
        console.error('Error creating blog card:', error);
        card.innerHTML = `
            <div class="blog-content">
                <h3 class="blog-title">Error displaying blog</h3>
                <p class="blog-preview">There was an error displaying this blog post.</p>
            </div>
        `;
        return card;
    }
}
