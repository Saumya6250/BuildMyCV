-- ========================================
-- RESUME BUILDER - MYSQL DATABASE SCHEMA
-- ========================================
-- This file creates all tables for storing resume data
-- Each section (education, skills, experience, etc.) 
-- has its own table linked to the main resume

-- Run this ONCE in MySQL Workbench
-- ========================================

-- Create main database
CREATE DATABASE IF NOT EXISTS resume_db;
USE resume_db;

-- ========================================
-- MAIN RESUME TABLE
-- ========================================
-- Stores basic personal information
CREATE TABLE IF NOT EXISTS resumes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    
    -- Personal Information
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20),
    location VARCHAR(255),
    
    -- About section
    about_me TEXT,
    
    -- Photo path
    -- Example: "uploads/resume_1_photo.jpg"
    photo_path VARCHAR(255),
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ========================================
-- EDUCATION TABLE
-- ========================================
-- Stores multiple education entries
-- One resume can have multiple education records
CREATE TABLE IF NOT EXISTS education (
    id INT PRIMARY KEY AUTO_INCREMENT,
    resume_id INT NOT NULL,
    
    college_name VARCHAR(255),
    degree VARCHAR(255),
    branch VARCHAR(255),
    cgpa DECIMAL(5,2),
    start_year INT,
    end_year INT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key: links to resumes table
    FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
);

-- ========================================
-- SKILLS TABLE
-- ========================================
-- Stores multiple skills
-- Type: 'technical' or 'soft'
CREATE TABLE IF NOT EXISTS skills (
    id INT PRIMARY KEY AUTO_INCREMENT,
    resume_id INT NOT NULL,
    
    skill_name VARCHAR(255),
    -- technical = JavaScript, React, etc.
    -- soft = Communication, Leadership, etc.
    skill_type ENUM('technical', 'soft'),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
);

-- ========================================
-- EXPERIENCE TABLE
-- ========================================
-- Stores work experience / internship
-- One resume can have multiple experiences
CREATE TABLE IF NOT EXISTS experience (
    id INT PRIMARY KEY AUTO_INCREMENT,
    resume_id INT NOT NULL,
    
    company_name VARCHAR(255),
    role VARCHAR(255),
    start_date DATE,
    end_date DATE,
    description TEXT,  -- Job responsibilities
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
);

-- ========================================
-- PROJECTS TABLE
-- ========================================
-- Stores project information
-- One resume can have multiple projects
CREATE TABLE IF NOT EXISTS projects (
    id INT PRIMARY KEY AUTO_INCREMENT,
    resume_id INT NOT NULL,
    
    project_title VARCHAR(255),
    description TEXT,
    -- comma-separated: "React, Node.js, MySQL"
    technologies VARCHAR(255),
    github_link VARCHAR(255),
    live_link VARCHAR(255),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
);

-- ========================================
-- CERTIFICATIONS TABLE
-- ========================================
-- Stores certificates/courses
CREATE TABLE IF NOT EXISTS certifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    resume_id INT NOT NULL,
    
    certificate_name VARCHAR(255),
    organization VARCHAR(255),
    completion_date DATE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
);

-- ========================================
-- ACHIEVEMENTS TABLE
-- ========================================
-- Stores achievements/awards
-- Type: "Hackathon", "GATE", "Research Paper", etc.
CREATE TABLE IF NOT EXISTS achievements (
    id INT PRIMARY KEY AUTO_INCREMENT,
    resume_id INT NOT NULL,
    
    achievement_text TEXT,
    achievement_type VARCHAR(255),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
);

-- ========================================
-- SAMPLE QUERY TO VERIFY
-- ========================================
-- SHOW TABLES;
-- DESCRIBE resumes;
-- DESCRIBE education;
-- ... and so on for other tables
