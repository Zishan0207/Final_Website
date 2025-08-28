const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const bcrypt = require("bcrypt");

const app = express();
const PORT = 3000;

// Increase payload size limit
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use(cors({ 
    origin: '*',
    methods: ['GET', 'POST', 'DELETE', 'PUT'],
    allowedHeaders: ['Content-Type']
})); 

app.use(express.static(path.join(__dirname)));

mongoose.connect("mongodb://127.0.0.1:27017/BloggingWebsite")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error("MongoDB Connection Error:", err));

const userSchema = new mongoose.Schema({
    username: String,
    email: { type: String, unique: true }, 
    password: String,
    profession: String,
    birthdate: String,
    gender: String
});
const User = mongoose.model("User", userSchema);

// Blog Schema
const blogSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    content: {
        type: String,
        required: true
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    authorName: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true,
        enum: ['Technology', 'Science', 'Education', 'Arts', 'Other']
    },
    tags: [{
        type: String,
        trim: true
    }],
    coverImage: {
        type: String,  // URL to the image
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
    likes: {
        type: Number,
        default: 0
    },
    comments: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        text: String,
        createdAt: {
            type: Date,
            default: Date.now
        }
    }]
});

const Blog = mongoose.model("Blog", blogSchema);

app.post("/SignUp", async (req, res) => {
    try {
        const { username, email, password, profession, birthdate, gender } = req.body;

        console.log("Received data:", { username, email, profession, birthdate, gender }); 

        if (!username || !email || !password) {
            return res.status(400).json({ message: "Username, email, and password are required!" });
        }

        // Validate password length
        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters long!" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Email already exists!" });
        }

        // Hash the password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        
        // Create a new user with hashed password
        const newUser = new User({ 
            username, 
            email, 
            password: hashedPassword, 
            profession, 
            birthdate, 
            gender 
        });
        
        console.log("Attempting to save user:", { ...newUser.toObject(), password: '[HASHED]' });
        
        await newUser.save();

        console.log("User saved successfully:", { ...newUser.toObject(), password: '[HASHED]' }); 
        res.json({ message: "Signup successful!" });
    } catch (error) {
        console.error("Error saving user:", error); 
        if (error.code === 11000) { 
            res.status(400).json({ message: "Email already exists!" });
        } else {
            res.status(500).json({ message: error.message || "Internal Server Error" });
        }
    }
});

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        
        console.log("Login attempt for email:", email);
        
        if (!email || !password) {
            console.log("Missing email or password");
            return res.status(400).json({ message: "Email and password are required!" });
        }

        // Find the user by email
        const user = await User.findOne({ email });
        console.log("User found:", user ? "Yes" : "No");
        
        // If user doesn't exist
        if (!user) {
            console.log("User not found");
            return res.status(401).json({ message: "Invalid email or password!" });
        }

        // Compare the provided password with the hashed password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        console.log("Password valid:", isPasswordValid);
        
        if (!isPasswordValid) {
            console.log("Invalid password");
            return res.status(401).json({ message: "Invalid email or password!" });
        }

        // User authenticated successfully
        console.log("Login successful for user:", user.email);
        res.status(200).json({ 
            success: true,
            message: "Login successful!",
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                profession: user.profession
            }
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: error.message || "Internal Server Error" });
    }
});

// Create a new blog post
app.post("/api/blogs", async (req, res) => {
    try {
        console.log("Received blog post request");
        const { title, content, category, tags, coverImage, userId, authorName } = req.body;

        // Log the received data (excluding large image data)
        console.log("Received blog data:", {
            title,
            category,
            userId,
            authorName,
            hasImage: !!coverImage
        });

        // Validate required fields
        if (!title || !content || !category || !userId || !authorName) {
            console.log("Missing required fields");
            return res.status(400).json({ 
                success: false,
                message: "Title, content, category, and author information are required!" 
            });
        }

        // Create new blog post
        const newBlog = new Blog({
            title,
            content,
            author: userId,
            authorName,
            category,
            tags: tags || [],
            coverImage: coverImage || null,
        });

        await newBlog.save();
        console.log("Blog saved successfully:", { id: newBlog._id, title });

        res.status(201).json({
            success: true,
            message: "Blog posted successfully!",
            blog: newBlog
        });

    } catch (error) {
        console.error("Error creating blog:", error);
        res.status(500).json({ 
            success: false,
            message: error.message || "Error creating blog post" 
        });
    }
});

// Get all blogs
app.get("/api/blogs", async (req, res) => {
    try {
        const blogs = await Blog.find()
            .sort({ createdAt: -1 })  // Sort by newest first
            .limit(10);  // Limit to 10 posts per page

        res.json({
            success: true,
            blogs
        });
    } catch (error) {
        console.error("Error fetching blogs:", error);
        res.status(500).json({ 
            success: false,
            message: error.message || "Error fetching blogs" 
        });
    }
});

// Get a single blog by ID
app.get("/api/blogs/:blogId", async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.blogId);
        
        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        res.json({
            success: true,
            blog
        });
    } catch (error) {
        console.error("Error fetching blog:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Error fetching blog"
        });
    }
});

// Get all blogs for a specific user
app.get("/api/blogs/user/:userId", async (req, res) => {
    try {
        const blogs = await Blog.find({ author: req.params.userId })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            blogs
        });
    } catch (error) {
        console.error("Error fetching user blogs:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Error fetching user blogs"
        });
    }
});

// Update a blog
app.put("/api/blogs/:blogId", async (req, res) => {
    try {
        const { blogId } = req.params;
        const { title, content, category, userId, coverImage } = req.body;

        // Find the blog
        const blog = await Blog.findById(blogId);
        
        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        // Check if the user is the author
        if (blog.author.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to edit this blog"
            });
        }

        // Update the blog
        const updatedBlog = await Blog.findByIdAndUpdate(
            blogId,
            {
                title,
                content,
                category,
                coverImage: coverImage || blog.coverImage,
                updatedAt: Date.now()
            },
            { new: true }
        );

        res.json({
            success: true,
            message: "Blog updated successfully",
            blog: updatedBlog
        });

    } catch (error) {
        console.error("Error updating blog:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Error updating blog"
        });
    }
});

// Delete a blog
app.delete("/api/blogs/:blogId", async (req, res) => {
    try {
        const { blogId } = req.params;
        const { userId } = req.body;

        // Find the blog
        const blog = await Blog.findById(blogId);
        
        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        // Check if the user is the author of the blog
        if (blog.author.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this blog"
            });
        }

        // Delete the blog
        await Blog.findByIdAndDelete(blogId);

        res.json({
            success: true,
            message: "Blog deleted successfully"
        });
    } catch (error) {
        console.error("Error deleting blog:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Error deleting blog"
        });
    }
});

// Get latest blogs
app.get('/api/blogs/latest', async (req, res) => {
    try {
        const blogs = await Blog.find()
            .sort({ createdAt: -1 })
            .limit(8)
            .populate('author', 'username')
            .select('title category content coverImage createdAt author');

        res.json({
            success: true,
            blogs: blogs
        });
    } catch (error) {
        console.error('Error fetching latest blogs:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch latest blogs'
        });
    }
});

// Serve HTML files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'HomePage.html'));
});

app.get('/HomePage.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'HomePage.html'));
});

app.get('/SignUp.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'SignUp.html'));
});

app.get('/SignIn.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'SignIn.html'));
});

app.get('/CreateBlog.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'CreateBlog.html'));
});

app.get('/MyBlogs.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'MyBlogs.html'));
});

app.get('/EditBlog.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'EditBlog.html'));
});

app.get('/HomePage_dashBoard.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'HomePage_dashBoard.html'));
});

app.get('/ViewBlog.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'ViewBlog.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: err.message
    });
});

app.use((req, res) => {
    res.status(404).send("Page not found!");
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});