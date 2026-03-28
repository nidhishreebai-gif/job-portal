const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

// middleware
app.use(cors());
app.use(express.json());

// Import Models
const User = require("./models/User");
const Job = require("./models/Job");
const Application = require("./models/Application");
const Internship = require("./models/Internship");

// Connect MongoDB
mongoose.connect("mongodb+srv://nidhishreebai_db_user:Gzllgk1FNwpMwKmV@cluster0.dijwlom.mongodb.net/?appName=Cluster0")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

const JWT_SECRET = "your-secret-key-change-in-production";

// ==================== AUTH APIS ====================

// REGISTER API
app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password, skills } = req.body;

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      skills: skills && skills.length > 0 ? skills.split(",").map(s => s.trim()) : []
    });

    await newUser.save();

    res.json({ 
      message: "Registered successfully",
      userId: newUser._id
    });

  } catch (err) {
    console.log("ERROR:", err);
    res.status(500).json({ message: "Error registering user" });
  }
});

// LOGIN API
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid password" });
    }

    // Create JWT token
    const token = jwt.sign({ userId: user._id, email: user.email }, JWT_SECRET, { expiresIn: "24h" });

    res.json({ 
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        skills: user.skills
      }
    });

  } catch (err) {
    res.status(500).json({ message: "Error logging in" });
  }
});

// Middleware to verify JWT
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  
  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
};

// ==================== JOB APIS ====================

// GET ALL JOBS
app.get("/api/jobs", async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: "Error fetching jobs" });
  }
});

// GET SINGLE JOB
app.get("/api/jobs/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: "Error fetching job" });
  }
});

// POST NEW JOB (ADMIN)
app.post("/api/jobs", verifyToken, async (req, res) => {
  try {
    const { title, company, description, skills_required, salary, location } = req.body;

    const newJob = new Job({
      title,
      company,
      description,
      skills_required: skills_required ? skills_required.split(",").map(s => s.trim()) : [],
      salary,
      location
    });

    await newJob.save();

    res.json({ 
      message: "Job posted successfully",
      job: newJob
    });

  } catch (err) {
    res.status(500).json({ message: "Error posting job" });
  }
});

// DELETE JOB (ADMIN)
app.delete("/api/jobs/:id", verifyToken, async (req, res) => {
  try {
    await Job.findByIdAndDelete(req.params.id);
    res.json({ message: "Job deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting job" });
  }
});

// ==================== APPLICATION APIS ====================

// APPLY FOR JOB
app.post("/api/apply", verifyToken, async (req, res) => {
  try {
    const { job_id } = req.body;
    const user_id = req.userId;

    // Check if already applied
    const existingApplication = await Application.findOne({ user_id, job_id });
    if (existingApplication) {
      return res.status(400).json({ message: "You already applied for this job" });
    }

    const newApplication = new Application({
      user_id,
      job_id,
      status: "pending"
    });

    await newApplication.save();

    res.json({ 
      message: "Application submitted successfully",
      application: newApplication
    });

  } catch (err) {
    res.status(500).json({ message: "Error applying for job" });
  }
});

// GET USER'S APPLICATIONS
app.get("/api/applications", verifyToken, async (req, res) => {
  try {
    const applications = await Application.find({ user_id: req.userId })
      .populate("job_id")
      .sort({ appliedAt: -1 });

    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: "Error fetching applications" });
  }
});

// ==================== USER APIS ====================

// GET USER PROFILE
app.get("/api/profile", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Error fetching profile" });
  }
});

// ==================== INTERNSHIP APIS ====================

// GET ALL INTERNSHIPS
app.get("/api/internships", async (req, res) => {
  try {
    const internships = await Internship.find().sort({ createdAt: -1 });
    res.json(internships);
  } catch (err) {
    res.status(500).json({ message: "Error fetching internships" });
  }
});

// GET SINGLE INTERNSHIP
app.get("/api/internships/:id", async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ message: "Internship not found" });
    }
    res.json(internship);
  } catch (err) {
    res.status(500).json({ message: "Error fetching internship" });
  }
});

// POST NEW INTERNSHIP (ADMIN)
app.post("/api/internships", verifyToken, async (req, res) => {
  try {
    const { title, company, description, skills_required, duration, stipend, location, type } = req.body;

    const newInternship = new Internship({
      title,
      company,
      description,
      skills_required: skills_required ? skills_required.split(",").map(s => s.trim()) : [],
      duration,
      stipend,
      location,
      type
    });

    await newInternship.save();

    res.json({ 
      message: "Internship posted successfully",
      internship: newInternship
    });

  } catch (err) {
    res.status(500).json({ message: "Error posting internship" });
  }
});

// DELETE INTERNSHIP (ADMIN)
app.delete("/api/internships/:id", verifyToken, async (req, res) => {
  try {
    await Internship.findByIdAndDelete(req.params.id);
    res.json({ message: "Internship deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting internship" });
  }
});

// ==================== SEED JOBS ====================

// SEED SAMPLE JOBS
app.post("/api/seed-jobs", async (req, res) => {
  try {
    const existingJobs = await Job.countDocuments();
    
    if (existingJobs > 0) {
      return res.json({ message: "Jobs already exist in database" });
    }

    const sampleJobs = [
      {
        title: "Senior React Developer",
        company: "TechCorp Solutions",
        description: "We are looking for an experienced React developer to build modern, scalable web applications. You'll work with cutting-edge technologies and a talented team.",
        skills_required: ["React", "JavaScript", "Node.js", "MongoDB"],
        salary: "$120,000 - $150,000",
        location: "San Francisco, CA"
      },
      {
        title: "Full Stack Developer",
        company: "Digital Innovations Inc",
        description: "Join our dynamic team as a full-stack developer. Experience with both frontend and backend development is essential. Work on diverse projects that impact millions.",
        skills_required: ["JavaScript", "React", "Python", "PostgreSQL", "AWS"],
        salary: "$100,000 - $130,000",
        location: "New York, NY"
      },
      {
        title: "Python Backend Developer",
        company: "CloudSync Systems",
        description: "Build robust backend systems using Python. Experience with microservices, APIs, and cloud infrastructure required. Great opportunity for growth.",
        skills_required: ["Python", "Django", "PostgreSQL", "Docker", "AWS"],
        salary: "$110,000 - $140,000",
        location: "Remote"
      },
      {
        title: "Frontend Engineer - Vue.js",
        company: "Creative Web Studio",
        description: "Create beautiful, responsive user interfaces using Vue.js. Work on projects from concept to deployment. We value clean code and creative solutions.",
        skills_required: ["Vue.js", "JavaScript", "CSS", "HTML5"],
        salary: "$90,000 - $120,000",
        location: "Austin, TX"
      },
      {
        title: "DevOps Engineer",
        company: "Infrastructure Pro",
        description: "Manage and optimize cloud infrastructure. Experience with CI/CD pipelines, containerization, and Kubernetes required. Lead our infrastructure modernization.",
        skills_required: ["Docker", "Kubernetes", "AWS", "Jenkins", "Linux"],
        salary: "$130,000 - $160,000",
        location: "Seattle, WA"
      },
      {
        title: "Data Scientist",
        company: "Analytics Insights Ltd",
        description: "Analyze complex datasets and build machine learning models. Use Python and advanced analytics tools to derive actionable insights.",
        skills_required: ["Python", "Machine Learning", "SQL", "TensorFlow", "Pandas"],
        salary: "$115,000 - $150,000",
        location: "Boston, MA"
      },
      {
        title: "Mobile App Developer",
        company: "MobileFirst Technologies",
        description: "Develop native iOS and Android applications. Work on user-centric mobile experiences that delight millions of users worldwide.",
        skills_required: ["React Native", "JavaScript", "iOS", "Android"],
        salary: "$100,000 - $135,000",
        location: "Los Angeles, CA"
      },
      {
        title: "UX/UI Designer",
        company: "Design Ventures",
        description: "Create intuitive and beautiful user experiences. Use your design skills to solve real-world problems and improve user satisfaction.",
        skills_required: ["Figma", "UI Design", "UX Research", "Prototyping"],
        salary: "$95,000 - $125,000",
        location: "Miami, FL"
      },
      {
        title: "QA Automation Engineer",
        company: "Quality Assurance Plus",
        description: "Build automated testing frameworks and ensure software quality. Work with modern testing tools and methodologies.",
        skills_required: ["Selenium", "JavaScript", "Python", "TestNG", "CI/CD"],
        salary: "$85,000 - $110,000",
        location: "Chicago, IL"
      },
      {
        title: "TypeScript Full Stack Developer",
        company: "Modern Tech Solutions",
        description: "Build scalable applications using TypeScript across the full stack. Work with React, Node.js, and modern development practices.",
        skills_required: ["TypeScript", "React", "Node.js", "MongoDB", "GraphQL"],
        salary: "$125,000 - $160,000",
        location: "Denver, CO"
      }
    ];

    const createdJobs = await Job.insertMany(sampleJobs);

    res.json({ 
      message: "Sample jobs seeded successfully",
      count: createdJobs.length,
      jobs: createdJobs
    });

  } catch (err) {
    res.status(500).json({ message: "Error seeding jobs", error: err.message });
  }
});

// ==================== HEALTH CHECK ====================

// Test route
app.get("/", (req, res) => {
  res.send("✅ Backend Running");
});

// Auto-seed jobs and internships on startup if collections are empty
app.listen(5000, async () => {
  setTimeout(async () => {
    try {
      const jobCount = await Job.countDocuments();
      const internshipCount = await Internship.countDocuments();

      if (jobCount === 0) {
        console.log("📋 Seeding sample jobs...");
        const sampleJobs = [
          // Tech Roles
          {
            title: "Senior React Developer",
            company: "TechCorp Solutions",
            description: "We are looking for an experienced React developer to build modern, scalable web applications. You'll work with cutting-edge technologies and a talented team.",
            skills_required: ["React", "JavaScript", "Node.js", "MongoDB"],
            salary: "$120,000 - $150,000",
            location: "San Francisco, CA"
          },
          {
            title: "Full Stack Developer",
            company: "Digital Innovations Inc",
            description: "Join our dynamic team as a full-stack developer. Experience with both frontend and backend development is essential. Work on diverse projects that impact millions.",
            skills_required: ["JavaScript", "React", "Python", "PostgreSQL", "AWS"],
            salary: "$100,000 - $130,000",
            location: "New York, NY"
          },
          {
            title: "Python Backend Developer",
            company: "CloudSync Systems",
            description: "Build robust backend systems using Python. Experience with microservices, APIs, and cloud infrastructure required. Great opportunity for growth.",
            skills_required: ["Python", "Django", "PostgreSQL", "Docker", "AWS"],
            salary: "$110,000 - $140,000",
            location: "Remote"
          },
          {
            title: "Frontend Engineer - Vue.js",
            company: "Creative Web Studio",
            description: "Create beautiful, responsive user interfaces using Vue.js. Work on projects from concept to deployment. We value clean code and creative solutions.",
            skills_required: ["Vue.js", "JavaScript", "CSS", "HTML5"],
            salary: "$90,000 - $120,000",
            location: "Austin, TX"
          },
          {
            title: "DevOps Engineer",
            company: "Infrastructure Pro",
            description: "Manage and optimize cloud infrastructure. Experience with CI/CD pipelines, containerization, and Kubernetes required. Lead our infrastructure modernization.",
            skills_required: ["Docker", "Kubernetes", "AWS", "Jenkins", "Linux"],
            salary: "$130,000 - $160,000",
            location: "Seattle, WA"
          },
          {
            title: "Data Scientist",
            company: "Analytics Insights Ltd",
            description: "Analyze complex datasets and build machine learning models. Use Python and advanced analytics tools to derive actionable insights.",
            skills_required: ["Python", "Machine Learning", "SQL", "TensorFlow", "Pandas"],
            salary: "$115,000 - $150,000",
            location: "Boston, MA"
          },
          {
            title: "Mobile App Developer",
            company: "MobileFirst Technologies",
            description: "Develop native iOS and Android applications. Work on user-centric mobile experiences that delight millions of users worldwide.",
            skills_required: ["React Native", "JavaScript", "iOS", "Android"],
            salary: "$100,000 - $135,000",
            location: "Los Angeles, CA"
          },
          {
            title: "UX/UI Designer",
            company: "Design Ventures",
            description: "Create intuitive and beautiful user experiences. Use your design skills to solve real-world problems and improve user satisfaction.",
            skills_required: ["Figma", "UI Design", "UX Research", "Prototyping"],
            salary: "$95,000 - $125,000",
            location: "Miami, FL"
          },
          {
            title: "QA Automation Engineer",
            company: "Quality Assurance Plus",
            description: "Build automated testing frameworks and ensure software quality. Work with modern testing tools and methodologies.",
            skills_required: ["Selenium", "JavaScript", "Python", "TestNG", "CI/CD"],
            salary: "$85,000 - $110,000",
            location: "Chicago, IL"
          },
          {
            title: "TypeScript Full Stack Developer",
            company: "Modern Tech Solutions",
            description: "Build scalable applications using TypeScript across the full stack. Work with React, Node.js, and modern development practices.",
            skills_required: ["TypeScript", "React", "Node.js", "MongoDB", "GraphQL"],
            salary: "$125,000 - $160,000",
            location: "Denver, CO"
          },
          {
            title: "Java Software Engineer",
            company: "Enterprise Systems Corp",
            description: "Build enterprise-grade Java applications. Work with Spring Boot, microservices, and cloud platforms.",
            skills_required: ["Java", "Spring Boot", "MySQL", "AWS", "Kubernetes"],
            salary: "$110,000 - $145,000",
            location: "Chicago, IL"
          },
          {
            title: "iOS Developer",
            company: "AppWorks Studio",
            description: "Develop innovative iOS applications with Swift. Create user-friendly interfaces and robust back-end systems.",
            skills_required: ["Swift", "iOS", "Objective-C", "REST APIs"],
            salary: "$105,000 - $140,000",
            location: "Palo Alto, CA"
          }
        ];
        await Job.insertMany(sampleJobs);
        console.log("✅ Sample jobs seeded successfully");
      }

      if (internshipCount === 0) {
        console.log("📚 Seeding sample internships...");
        const sampleInternships = [
          // Tech & Development
          {
            title: "Frontend Development Internship",
            company: "TechStartup Inc",
            description: "Learn modern frontend development with React. Work on real projects and get mentored by experienced developers.",
            skills_required: ["React", "JavaScript", "HTML", "CSS"],
            duration: "3 months",
            stipend: "₹15,000/month",
            location: "Bangalore, India",
            type: "onsite"
          },
          {
            title: "Full Stack Development Internship",
            company: "CodeMasters",
            description: "Gain hands-on experience in full-stack development using MERN stack. Build real-world applications.",
            skills_required: ["React", "Node.js", "MongoDB", "JavaScript"],
            duration: "4 months",
            stipend: "₹20,000/month",
            location: "Remote",
            type: "remote"
          },
          {
            title: "Python Backend Internship",
            company: "CloudTech Solutions",
            description: "Work on backend systems using Python and Django. Learn about APIs, databases, and deployment.",
            skills_required: ["Python", "Django", "PostgreSQL"],
            duration: "3 months",
            stipend: "₹18,000/month",
            location: "Hyderabad, India",
            type: "hybrid"
          },
          {
            title: "WordPress Developer Internship",
            company: "Fx31Labs Private Limited",
            description: "Develop WordPress themes and plugins. Learn website optimization and SEO best practices.",
            skills_required: ["WordPress", "PHP", "JavaScript", "HTML/CSS"],
            duration: "2 months",
            stipend: "₹8,000/month",
            location: "Ahmedabad, India",
            type: "onsite"
          },
          {
            title: "Android Development Internship",
            company: "AppDev Studios",
            description: "Develop native Android apps using Kotlin. Learn Android best practices and architecture.",
            skills_required: ["Kotlin", "Android", "Java", "Android Studio"],
            duration: "4 months",
            stipend: "₹18,000/month",
            location: "Remote",
            type: "remote"
          },
          {
            title: "iOS Development Internship",
            company: "iMobile Solutions",
            description: "Create iOS applications using Swift. Learn app store deployment and mobile UX.",
            skills_required: ["Swift", "iOS", "Xcode", "CoreData"],
            duration: "3 months",
            stipend: "₹16,000/month",
            location: "Delhi, India",
            type: "hybrid"
          },
          {
            title: "DevOps Engineering Internship",
            company: "InfraCloud",
            description: "Learn cloud deployment, CI/CD pipelines, and infrastructure management with AWS.",
            skills_required: ["Docker", "Kubernetes", "AWS", "Linux"],
            duration: "4 months",
            stipend: "₹19,000/month",
            location: "Pune, India",
            type: "hybrid"
          },
          {
            title: "Data Science Internship",
            company: "AI Innovations",
            description: "Explore machine learning and data analytics. Work on real datasets and build predictive models.",
            skills_required: ["Python", "Pandas", "Scikit-learn", "SQL"],
            duration: "4 months",
            stipend: "₹22,000/month",
            location: "Delhi, India",
            type: "hybrid"
          },
          {
            title: "AI/ML Engineering Internship",
            company: "DeepTech Labs",
            description: "Work on cutting-edge AI and machine learning projects. Learn TensorFlow and PyTorch.",
            skills_required: ["Python", "TensorFlow", "Machine Learning", "PyTorch"],
            duration: "4 months",
            stipend: "₹25,000/month",
            location: "Remote",
            type: "remote"
          },
          {
            title: "Web Security Internship",
            company: "SecureNet",
            description: "Learn cybersecurity and web security best practices. Perform security audits and penetration testing.",
            skills_required: ["Security", "Networking", "Linux", "Web Technologies"],
            duration: "3 months",
            stipend: "₹16,000/month",
            location: "Bangalore, India",
            type: "hybrid"
          },
          {
            title: "Database Administration Internship",
            company: "DataCore Systems",
            description: "Manage and optimize databases. Learn SQL, MongoDB, and database design principles.",
            skills_required: ["SQL", "MongoDB", "Database Design", "Optimization"],
            duration: "3 months",
            stipend: "₹14,000/month",
            location: "Gurgaon, India",
            type: "onsite"
          },
          {
            title: "QA Testing Internship",
            company: "QualityFirst",
            description: "Test web and mobile applications. Learn automation testing with Selenium and Jest.",
            skills_required: ["Testing", "Selenium", "JavaScript", "Test Automation"],
            duration: "3 months",
            stipend: "₹13,000/month",
            location: "Chennai, India",
            type: "onsite"
          },
          // Design
          {
            title: "Graphic Designer Internship",
            company: "Pixelonicmedia LLP",
            description: "Design engaging visual content for digital and print media. Learn industry-standard tools like Adobe Creative Suite.",
            skills_required: ["Adobe XD", "Photoshop", "Illustrator", "UI Design"],
            duration: "3 months",
            stipend: "₹12,000/month",
            location: "Bangalore, India",
            type: "onsite"
          },
          {
            title: "UI/UX Design Internship",
            company: "DesignHub",
            description: "Create user interfaces and conduct user experience research. Work with modern design tools.",
            skills_required: ["Figma", "Adobe XD", "UI Design", "Prototyping"],
            duration: "3 months",
            stipend: "₹12,000/month",
            location: "Remote",
            type: "remote"
          },
          {
            title: "Motion Graphics Designer Internship",
            company: "Kplor",
            description: "Create engaging motion graphics and animations. Learn After Effects and animation principles.",
            skills_required: ["After Effects", "Animation", "Design", "Motion Graphics"],
            duration: "3 months",
            stipend: "₹30,000/month",
            location: "Remote",
            type: "remote"
          },
          {
            title: "Graphic Designer - Branding",
            company: "Smarkupp Studios",
            description: "Design logos, banners, and digital assets. Develop your creative and technical skills.",
            skills_required: ["Figma", "Design", "Branding", "Typography"],
            duration: "3 months",
            stipend: "₹10,000/month",
            location: "Noida, India",
            type: "onsite"
          },
          // Marketing & Business
          {
            title: "Digital Marketing Internship",
            company: "No Nirvana Digital",
            description: "Learn digital marketing strategies including SEO, SEM, and social media marketing.",
            skills_required: ["Marketing", "SEO", "Google Analytics", "Social Media"],
            duration: "3 months",
            stipend: "₹10,000/month",
            location: "Remote",
            type: "remote"
          },
          {
            title: "Growth Marketing Internship",
            company: "Innoknowvex",
            description: "Work on growth strategies and user acquisition. Learn marketing analytics and conversion optimization.",
            skills_required: ["Marketing", "Analytics", "Growth Hacking", "Data"],
            duration: "3 months",
            stipend: "₹10,000/month",
            location: "Remote",
            type: "remote"
          },
          {
            title: "Business Development Internship",
            company: "Urban Company",
            description: "Develop business strategies and partnerships. Learn market research and client acquisition.",
            skills_required: ["Sales", "Market Research", "Communication", "Analysis"],
            duration: "3 months",
            stipend: "₹25,000/month",
            location: "Bangalore, India",
            type: "hybrid"
          },
          {
            title: "Business Development & Lead Generation",
            company: "Internet IQ Consulting",
            description: "Generate leads and build business relationships. Learn sales techniques and CRM tools.",
            skills_required: ["Sales", "Lead Generation", "CRM", "Communication"],
            duration: "3 months",
            stipend: "₹6,000/month",
            location: "Noida, India",
            type: "hybrid"
          },
          {
            title: "Marketing Representative Internship",
            company: "Innoknowvex",
            description: "Represent company in marketing campaigns. Learn brand promotion and customer engagement.",
            skills_required: ["Marketing", "Communication", "Branding", "Social Media"],
            duration: "3 months",
            stipend: "₹5,000/month",
            location: "Bangalore, India",
            type: "onsite"
          },
          {
            title: "Go-To-Market (GTM) Intern",
            company: "Revspot",
            description: "Develop and execute go-to-market strategies. Learn product positioning and market entry.",
            skills_required: ["Business Strategy", "Market Analysis", "Product", "Sales"],
            duration: "3 months",
            stipend: "₹8,000/month",
            location: "Bangalore, India",
            type: "onsite"
          },
          {
            title: "International Business Development Internship",
            company: "InnResearch Market Solution",
            description: "Work on international business development for USA & EU markets.",
            skills_required: ["Business Development", "Sales", "Communication", "Research"],
            duration: "4 months",
            stipend: "₹12,000/month",
            location: "Remote",
            type: "remote"
          },
          {
            title: "Inside Sales Executive Intern",
            company: "Internz Learn",
            description: "Support sales team with lead management and customer engagement. Learn B2B sales fundamentals.",
            skills_required: ["Sales", "CRM", "Communication", "Negotiation"],
            duration: "3 months",
            stipend: "₹17,000/month",
            location: "Bangalore, India",
            type: "onsite"
          },
          // Finance & Operations
          {
            title: "Financial Analysis Internship",
            company: "FinData Analytics",
            description: "Analyze financial data and prepare reports. Learn Excel and financial modeling.",
            skills_required: ["Excel", "Financial Analysis", "Accounting", "Data Analysis"],
            duration: "3 months",
            stipend: "₹9,000/month",
            location: "Mumbai, India",
            type: "hybrid"
          },
          {
            title: "MIS Executive Internship",
            company: "HappiMynd",
            description: "Manage information systems and data analysis. Learn data visualization and reporting.",
            skills_required: ["Data Analysis", "Excel", "SQL", "Reporting"],
            duration: "3 months",
            stipend: "₹9,000/month",
            location: "Remote",
            type: "remote"
          },
          {
            title: "Business Operations Internship",
            company: "Craving for Gaming",
            description: "Support business operations and process improvement. Learn operational efficiency.",
            skills_required: ["Operations", "Process Management", "Excel", "Communication"],
            duration: "3 months",
            stipend: "₹8,000/month",
            location: "Delhi, India",
            type: "hybrid"
          },
          {
            title: "Equity Research Internship",
            company: "Oberoi Expeditions",
            description: "Analyze companies and markets for investment research. Learn financial modeling and analysis.",
            skills_required: ["Financial Analysis", "Research", "Excel", "Investment"],
            duration: "3 months",
            stipend: "₹10,000/month",
            location: "Remote",
            type: "remote"
          },
          // Content & Community
          {
            title: "Content Writer Internship",
            company: "Content Studio",
            description: "Write engaging content for blogs, social media, and websites. Learn content strategy and SEO writing.",
            skills_required: ["Writing", "Content Strategy", "SEO", "Research"],
            duration: "2 months",
            stipend: "₹5,000/month",
            location: "Remote",
            type: "remote"
          },
          {
            title: "Community Manager (Campus) Internship",
            company: "Saran",
            description: "Manage online communities and engage with members. Learn community building strategies.",
            skills_required: ["Community Management", "Social Media", "Communication", "Engagement"],
            duration: "3 months",
            stipend: "₹7,000/month",
            location: "Pan India",
            type: "remote"
          },
          {
            title: "Social Media Manager Internship",
            company: "SocialMix",
            description: "Create and manage social media content. Learn social media strategy and analytics.",
            skills_required: ["Social Media", "Content Creation", "Analytics", "Design"],
            duration: "3 months",
            stipend: "₹8,000/month",
            location: "Remote",
            type: "remote"
          },
          // HR & Operations
          {
            title: "HR Internship",
            company: "TalentHub Solutions",
            description: "Assist with recruitment, onboarding, and HR processes. Learn HR management basics.",
            skills_required: ["HR", "Recruitment", "Communication", "Data Management"],
            duration: "3 months",
            stipend: "₹7,000/month",
            location: "Gurgaon, India",
            type: "onsite"
          },
          {
            title: "Recruitment & Talent Acquisition Internship",
            company: "CareerPath",
            description: "Support recruitment process and candidate engagement. Learn recruitment strategies.",
            skills_required: ["Recruitment", "Communication", "Research", "Sourcing"],
            duration: "3 months",
            stipend: "₹6,000/month",
            location: "Bangalore, India",
            type: "onsite"
          },
          // Additional Specialized Roles
          {
            title: "Product Management Internship",
            company: "ProductLabs",
            description: "Learn product development lifecycle and strategy. Work on user research and feature planning.",
            skills_required: ["Product Management", "Data Analysis", "User Research", "Communication"],
            duration: "4 months",
            stipend: "₹18,000/month",
            location: "Bangalore, India",
            type: "hybrid"
          },
          {
            title: "Market Research Internship",
            company: "InsightAnalytics",
            description: "Conduct market research and analysis. Learn consumer behavior and competitive analysis.",
            skills_required: ["Research", "Data Analysis", "Excel", "Business"],
            duration: "3 months",
            stipend: "₹9,000/month",
            location: "Mumbai, India",
            type: "onsite"
          },
          {
            title: "Business Analytics Internship",
            company: "DataSmart",
            description: "Analyze business data and create insights. Learn BI tools and dashboarding.",
            skills_required: ["Analytics", "Excel", "SQL", "Visualization"],
            duration: "3 months",
            stipend: "₹12,000/month",
            location: "Bangalore, India",
            type: "remote"
          }
        ];
        await Internship.insertMany(sampleInternships);
        console.log("✅ Sample internships seeded successfully");
      }
    } catch (err) {
      console.log("⚠️ Could not seed data:", err.message);
    }
  }, 1000);
  
  console.log(`🚀 Server running on port 5000`);
});