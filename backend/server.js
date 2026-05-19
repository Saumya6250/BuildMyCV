/* 

API ROUTES:
- POST /api/resumes - Create resume
- GET /api/resumes/:id - Get resume with all data
- PUT /api/resumes/:id - Update resume
- POST /api/resumes/:id/upload - Upload photo

*/

// ========== IMPORTS ==========
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const multer = require('multer'); //uploading files/photos
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// ========== CREATE EXPRESS APP ==========
const app = express();

// ========== MIDDLEWARE ==========

app.use(cors());


app.use(express.json());

// Parse form data
app.use(express.urlencoded({ extended: true }));

const uploadsDir = path.join(__dirname, 'uploads');

// Serve uploaded files (photos)
// When frontend requests: /uploads/photo_123.jpg
// Backend serves from: backend/uploads/photo_123.jpg
app.use('/uploads', express.static(uploadsDir));

// ========== FILE UPLOAD SETUP ==========
// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Save uploads in backend/uploads folder
        if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir, { recursive: true });
        }
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        // Create unique filename
        // Format: resume_[timestamp]_[original-name]
        const uniqueName = `resume_${Date.now()}_${file.originalname}`;
        cb(null, uniqueName);
    }
});

// Accept only image files
const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only JPG and PNG files are allowed'), false);
    }
};

const upload = multer({ storage, fileFilter });

// ========== DATABASE CONNECTION ==========
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'resume_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// ========================================
// API ROUTES
// ========================================

// ===== POST /api/resumes =====
// PURPOSE: Save complete resume to database
// RECEIVES: FormData with all resume data + photo
// RETURNS: { resume_id, message }
app.post('/api/resumes', upload.single('photo'), async (req, res) => {
    const connection = await pool.getConnection();
    
    try {
        // Extract personal information from request
        const { full_name, email, phone, location, about_me } = req.body;
        
        // Get photo path if uploaded
        const photo_path = req.file ? req.file.filename : null;

        // Validate required fields
        if (!full_name || !email) {
            return res.status(400).json({ error: 'Name and email are required' });
        }

        // INSERT into resumes table
        const [result] = await connection.query(
            'INSERT INTO resumes (full_name, email, phone, location, about_me, photo_path) VALUES (?, ?, ?, ?, ?, ?)',
            [full_name, email, phone, location, about_me, photo_path]
        );

        const resume_id = result.insertId;

        // ===== SAVE EDUCATION =====
        const education = JSON.parse(req.body.education || '[]');
        for (const edu of education) {
            if (edu.college_name) {
                await connection.query(
                    'INSERT INTO education (resume_id, college_name, degree, branch, cgpa, start_year, end_year) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [resume_id, edu.college_name, edu.degree, edu.branch, edu.cgpa, edu.start_year, edu.end_year]
                );
            }
        }

        // ===== SAVE SKILLS =====
        const skills = JSON.parse(req.body.skills || '[]');
        for (const skill of skills) {
            if (skill.skill_name) {
                await connection.query(
                    'INSERT INTO skills (resume_id, skill_name, skill_type) VALUES (?, ?, ?)',
                    [resume_id, skill.skill_name, skill.skill_type]
                );
            }
        }

        // ===== SAVE EXPERIENCE =====
        const experience = JSON.parse(req.body.experience || '[]');
        for (const exp of experience) {
            if (exp.company_name) {
                await connection.query(
                    'INSERT INTO experience (resume_id, company_name, role, start_date, end_date, description) VALUES (?, ?, ?, ?, ?, ?)',
                    [resume_id, exp.company_name, exp.role, exp.start_date, exp.end_date, exp.description]
                );
            }
        }

        // ===== SAVE PROJECTS =====
        const projects = JSON.parse(req.body.projects || '[]');
        for (const proj of projects) {
            if (proj.project_title) {
                await connection.query(
                    'INSERT INTO projects (resume_id, project_title, description, technologies, github_link, live_link) VALUES (?, ?, ?, ?, ?, ?)',
                    [resume_id, proj.project_title, proj.description, proj.technologies, proj.github_link, proj.live_link]
                );
            }
        }

        // ===== SAVE CERTIFICATIONS =====
        const certifications = JSON.parse(req.body.certifications || '[]');
        for (const cert of certifications) {
            if (cert.certificate_name) {
                await connection.query(
                    'INSERT INTO certifications (resume_id, certificate_name, organization, completion_date) VALUES (?, ?, ?, ?)',
                    [resume_id, cert.certificate_name, cert.organization, cert.completion_date]
                );
            }
        }

        // ===== SAVE ACHIEVEMENTS =====
        const achievements = JSON.parse(req.body.achievements || '[]');
        for (const ach of achievements) {
            if (ach.achievement_text) {
                await connection.query(
                    'INSERT INTO achievements (resume_id, achievement_text, achievement_type) VALUES (?, ?, ?)',
                    [resume_id, ach.achievement_text, ach.achievement_type]
                );
            }
        }

        connection.release();
        
        res.status(201).json({
            resume_id,
            message: 'Resume saved successfully',
            photo_path
        });

    } catch (error) {
        connection.release();
        console.error('Error saving resume:', error);
        res.status(500).json({ error: 'Failed to save resume' });
    }
});

// ===== GET /api/resumes/:id =====
// PURPOSE: Fetch complete resume data for PDF generation
// RETURNS: Object with all resume sections
app.get('/api/resumes/:id', async (req, res) => {
    const connection = await pool.getConnection();
    
    try {
        const { id } = req.params;

        // GET personal information
        const [resumes] = await connection.query('SELECT * FROM resumes WHERE id = ?', [id]);
        if (resumes.length === 0) {
            connection.release();
            return res.status(404).json({ error: 'Resume not found' });
        }

        const resume = resumes[0];

        // GET education
        const [education] = await connection.query('SELECT * FROM education WHERE resume_id = ?', [id]);

        // GET skills
        const [skills] = await connection.query('SELECT * FROM skills WHERE resume_id = ?', [id]);

        // GET experience
        const [experience] = await connection.query('SELECT * FROM experience WHERE resume_id = ?', [id]);

        // GET projects
        const [projects] = await connection.query('SELECT * FROM projects WHERE resume_id = ?', [id]);

        // GET certifications
        const [certifications] = await connection.query('SELECT * FROM certifications WHERE resume_id = ?', [id]);

        // GET achievements
        const [achievements] = await connection.query('SELECT * FROM achievements WHERE resume_id = ?', [id]);

        connection.release();

        // Combine all data
        res.json({
            personal: {
                full_name: resume.full_name,
                email: resume.email,
                phone: resume.phone,
                location: resume.location
            },
            about: resume.about_me,
            photo: resume.photo_path ? `http://localhost:5000/uploads/${resume.photo_path}` : null,
            education,
            skills,
            experience,
            projects,
            certifications,
            achievements
        });

    } catch (error) {
        connection.release();
        console.error('Error fetching resume:', error);
        res.status(500).json({ error: 'Failed to fetch resume' });
    }
});

// ===== PUT /api/resumes/:id =====
// PURPOSE: Update existing resume
app.put('/api/resumes/:id', upload.single('photo'), async (req, res) => {
    const connection = await pool.getConnection();
    
    try {
        const { id } = req.params;
        const { full_name, email, phone, location, about_me } = req.body;

        // If new photo uploaded, update photo_path
        let updateQuery = 'UPDATE resumes SET full_name=?, email=?, phone=?, location=?, about_me=?';
        let values = [full_name, email, phone, location, about_me];

        if (req.file) {
            updateQuery += ', photo_path=?';
            values.push(req.file.filename);
        }

        updateQuery += ' WHERE id=?';
        values.push(id);

        await connection.query(updateQuery, values);

        // Delete old data and save new (or you could update)
        // For simplicity, we're replacing education/skills/etc completely
        await connection.query('DELETE FROM education WHERE resume_id=?', [id]);
        await connection.query('DELETE FROM skills WHERE resume_id=?', [id]);
        await connection.query('DELETE FROM experience WHERE resume_id=?', [id]);
        await connection.query('DELETE FROM projects WHERE resume_id=?', [id]);
        await connection.query('DELETE FROM certifications WHERE resume_id=?', [id]);
        await connection.query('DELETE FROM achievements WHERE resume_id=?', [id]);

        // Then save new data (same as POST route)
        // ... (similar to POST /api/resumes code)

        connection.release();
        res.json({ success: true, message: 'Resume updated successfully' });

    } catch (error) {
        connection.release();
        console.error('Error updating resume:', error);
        res.status(500).json({ error: 'Failed to update resume' });
    }
});

// ===== DELETE /api/resumes/:id =====
// PURPOSE: Delete resume and all related data
app.delete('/api/resumes/:id', async (req, res) => {
    const connection = await pool.getConnection();
    
    try {
        const { id } = req.params;

        // Delete all related records (cascade)
        await connection.query('DELETE FROM education WHERE resume_id=?', [id]);
        await connection.query('DELETE FROM skills WHERE resume_id=?', [id]);
        await connection.query('DELETE FROM experience WHERE resume_id=?', [id]);
        await connection.query('DELETE FROM projects WHERE resume_id=?', [id]);
        await connection.query('DELETE FROM certifications WHERE resume_id=?', [id]);
        await connection.query('DELETE FROM achievements WHERE resume_id=?', [id]);

        // Get photo path before deleting
        const [resumes] = await connection.query('SELECT photo_path FROM resumes WHERE id=?', [id]);
        const photoPath = resumes[0]?.photo_path ? path.join(uploadsDir, resumes[0].photo_path) : null;
        if (photoPath && fs.existsSync(photoPath)) {
            fs.unlinkSync(photoPath); // Delete photo file
        }

        // Delete resume
        await connection.query('DELETE FROM resumes WHERE id=?', [id]);

        connection.release();
        res.json({ success: true, message: 'Resume deleted successfully' });

    } catch (error) {
        connection.release();
        console.error('Error deleting resume:', error);
        res.status(500).json({ error: 'Failed to delete resume' });
    }
});

// ===== GET /api/health =====
// PURPOSE: Check if server is running
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Resume Builder API is running' });
});

// ========================================
// START SERVER
// ========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Resume Builder Server running at http://localhost:${PORT}`);
    console.log(` API base URL: http://localhost:${PORT}/api`);
    console.log(` Test it: http://localhost:${PORT}/api/health`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\nShutting down gracefully...');
    await pool.end();
    process.exit(0);
});
