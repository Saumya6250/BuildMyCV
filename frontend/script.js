const API_URL = 'http://localhost:5000/api';
let currentResumeId = null;

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('resumeForm').addEventListener('submit', saveResume);
});

function addEducation() {
    const container = document.getElementById('educationContainer');
    const newItem = document.createElement('div');
    newItem.className = 'item-container education-item';
    newItem.innerHTML = `
        <div class="form-row">
            <div class="form-group"><label>College/University Name</label><input type="text" class="college-name" placeholder="Delhi University"></div>
            <div class="form-group"><label>Degree</label><input type="text" class="degree" placeholder="B.Tech"></div>
        </div>
        <div class="form-row">
            <div class="form-group"><label>Branch</label><input type="text" class="branch" placeholder="Computer Science"></div>
            <div class="form-group"><label>CGPA / Percentage</label><input type="number" class="cgpa" step="0.01" placeholder="8.5"></div>
        </div>
        <div class="form-row">
            <div class="form-group"><label>Start Year</label><input type="number" class="start-year" placeholder="2019"></div>
            <div class="form-group"><label>End Year</label><input type="number" class="end-year" placeholder="2023"></div>
        </div>
        <button type="button" class="btn-remove" onclick="removeEducation(this)">Remove</button>
    `;
    container.appendChild(newItem);
}
function removeEducation(btn) { btn.closest('.education-item').remove(); }

function addSkill() {
    const container = document.getElementById('skillsContainer');
    const newItem = document.createElement('div');
    newItem.className = 'item-container skill-item';
    newItem.innerHTML = `<div class="form-row"><div class="form-group"><label>Skill Name</label><input type="text" class="skill-name" placeholder="JavaScript"></div><div class="form-group"><label>Type</label><select class="skill-type"><option value="technical">Technical</option><option value="soft">Soft Skill</option></select></div></div><button type="button" class="btn-remove" onclick="removeSkill(this)">Remove</button>`;
    container.appendChild(newItem);
}
function removeSkill(btn) { btn.closest('.skill-item').remove(); }

function addExperience() {
    const container = document.getElementById('experienceContainer');
    const newItem = document.createElement('div');
    newItem.className = 'item-container experience-item';
    newItem.innerHTML = `<div class="form-row"><div class="form-group"><label>Company Name</label><input type="text" class="company-name" placeholder="ABC Company"></div><div class="form-group"><label>Role</label><input type="text" class="role" placeholder="Junior Developer"></div></div><div class="form-row"><div class="form-group"><label>Start Date</label><input type="date" class="start-date"></div><div class="form-group"><label>End Date</label><input type="date" class="end-date"></div></div><div class="form-group"><label>Description / Responsibilities</label><textarea class="description" rows="3" placeholder="Describe your responsibilities..."></textarea></div><button type="button" class="btn-remove" onclick="removeExperience(this)">Remove</button>`;
    container.appendChild(newItem);
}
function removeExperience(btn) { btn.closest('.experience-item').remove(); }

function addProject() {
    const container = document.getElementById('projectsContainer');
    const newItem = document.createElement('div');
    newItem.className = 'item-container project-item';
    newItem.innerHTML = `<div class="form-group"><label>Project Title</label><input type="text" class="project-title" placeholder="Todo App"></div><div class="form-group"><label>Description</label><textarea class="project-description" rows="3" placeholder="What is the project about?"></textarea></div><div class="form-group"><label>Technologies Used</label><input type="text" class="technologies" placeholder="React, Node.js, MySQL"></div><div class="form-row"><div class="form-group"><label>GitHub Link</label><input type="url" class="github-link" placeholder="https://github.com/username/project"></div><div class="form-group"><label>Live Link</label><input type="url" class="live-link" placeholder="https://project.com"></div></div><button type="button" class="btn-remove" onclick="removeProject(this)">Remove</button>`;
    container.appendChild(newItem);
}
function removeProject(btn) { btn.closest('.project-item').remove(); }

function addCertification() {
    const container = document.getElementById('certificationsContainer');
    const newItem = document.createElement('div');
    newItem.className = 'item-container certification-item';
    newItem.innerHTML = `<div class="form-row"><div class="form-group"><label>Certificate / Course Name</label><input type="text" class="certificate-name" placeholder="AWS Certified Developer"></div><div class="form-group"><label>Organization / Platform</label><input type="text" class="organization" placeholder="Amazon"></div></div><div class="form-group"><label>Completion Date</label><input type="date" class="completion-date"></div><button type="button" class="btn-remove" onclick="removeCertification(this)">Remove</button>`;
    container.appendChild(newItem);
}
function removeCertification(btn) { btn.closest('.certification-item').remove(); }

function addAchievement() {
    const container = document.getElementById('achievementsContainer');
    const newItem = document.createElement('div');
    newItem.className = 'item-container achievement-item';
    newItem.innerHTML = `<div class="form-group"><label>Achievement Description</label><textarea class="achievement-text" rows="2" placeholder="GATE Qualified, Hackathon Winner..."></textarea></div><div class="form-group"><label>Type / Category</label><input type="text" class="achievement-type" placeholder="Hackathon, GATE, etc."></div><button type="button" class="btn-remove" onclick="removeAchievement(this)">Remove</button>`;
    container.appendChild(newItem);
}
function removeAchievement(btn) { btn.closest('.achievement-item').remove(); }

async function saveResume(e) {
    e.preventDefault();
    try {
        const formData = new FormData();
        formData.append('full_name', document.querySelector('input[name="full_name"]').value);
        formData.append('email', document.querySelector('input[name="email"]').value);
        formData.append('phone', document.querySelector('input[name="phone"]').value);
        formData.append('location', document.querySelector('input[name="location"]').value);
        formData.append('about_me', document.querySelector('textarea[name="about_me"]').value);

        const photoInput = document.querySelector('input[name="photo"]');
        if (photoInput.files.length > 0) {
            formData.append('photo', photoInput.files[0]);
        }

        const education = [];
        document.querySelectorAll('.education-item').forEach(item => {
            education.push({
                college_name: item.querySelector('.college-name').value,
                degree: item.querySelector('.degree').value,
                branch: item.querySelector('.branch').value,
                cgpa: item.querySelector('.cgpa').value,
                start_year: item.querySelector('.start-year').value,
                end_year: item.querySelector('.end-year').value
            });
        });
        formData.append('education', JSON.stringify(education));

        const skills = [];
        document.querySelectorAll('.skill-item').forEach(item => {
            skills.push({
                skill_name: item.querySelector('.skill-name').value,
                skill_type: item.querySelector('.skill-type').value
            });
        });
        formData.append('skills', JSON.stringify(skills));

        const experience = [];
        document.querySelectorAll('.experience-item').forEach(item => {
            experience.push({
                company_name: item.querySelector('.company-name').value,
                role: item.querySelector('.role').value,
                start_date: item.querySelector('.start-date').value,
                end_date: item.querySelector('.end-date').value,
                description: item.querySelector('.description').value
            });
        });
        formData.append('experience', JSON.stringify(experience));

        const projects = [];
        document.querySelectorAll('.project-item').forEach(item => {
            projects.push({
                project_title: item.querySelector('.project-title').value,
                description: item.querySelector('.project-description').value,
                technologies: item.querySelector('.technologies').value,
                github_link: item.querySelector('.github-link').value,
                live_link: item.querySelector('.live-link').value
            });
        });
        formData.append('projects', JSON.stringify(projects));

        const certifications = [];
        document.querySelectorAll('.certification-item').forEach(item => {
            certifications.push({
                certificate_name: item.querySelector('.certificate-name').value,
                organization: item.querySelector('.organization').value,
                completion_date: item.querySelector('.completion-date').value
            });
        });
        formData.append('certifications', JSON.stringify(certifications));

        const achievements = [];
        document.querySelectorAll('.achievement-item').forEach(item => {
            achievements.push({
                achievement_text: item.querySelector('.achievement-text').value,
                achievement_type: item.querySelector('.achievement-type').value
            });
        });
        formData.append('achievements', JSON.stringify(achievements));

        const response = await fetch(`${API_URL}/resumes`, {
            method: 'POST',
            body: formData
        });

        const result = await response.json();
        currentResumeId = result.resume_id;
        showNotification('Resume saved! ✓', 'success');
    } catch (error) {
        showNotification('Error: ' + error.message, 'error');
    }
}

async function downloadPDF() {

    if (!currentResumeId) {
        showNotification('Save resume first!', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/resumes/${currentResumeId}`);
        const data = await response.json();
        const photoUrl = data.photo || data.personal?.photo;

        let html = `
        <html>
        <head>
            <title>Resume</title>
            <style>
                body{
                    font-family: Arial;
                    padding:40px;
                    color:black;
                }
                h1{
                    margin-bottom:5px;
                }
                h2{
                    margin-top:25px;
                    border-bottom:1px solid black;
                }
                p{
                    margin:5px 0;
                }
            </style>
        </head>
        
        <body>

${photoUrl ? `
    <div style="text-align:center; margin-bottom:20px;">
        <img 
            src="${photoUrl}"
            width="120"
            height="120"
            style="
                border-radius:50%;
                object-fit:cover;
                border:2px solid black;
            "
        >
    </div>
` : ''}

<h1>${data.personal.full_name}</h1>

<p>
    ${data.personal.email} |
    ${data.personal.phone} |
    ${data.personal.location}
</p>

<hr>
        `;

        if (data.about) {
            html += `
                <h2>ABOUT</h2>
                <p>${data.about}</p>
            `;
        }

        if (data.education.length > 0) {
            html += `<h2>EDUCATION</h2>`;

            data.education.forEach(edu => {
                html += `
                    <p><b>${edu.college_name}</b></p>
                    <p>${edu.degree} in ${edu.branch}</p>
                    <p>${edu.start_year} - ${edu.end_year}</p>
                `;
            });
        }

        if (data.skills.length > 0) {
            html += `<h2>SKILLS</h2>`;

            data.skills.forEach(skill => {
                html += `<p>${skill.skill_name}</p>`;
            });
        }

        if (data.projects.length > 0) {
            html += `<h2>PROJECTS</h2>`;

            data.projects.forEach(proj => {
                html += `
                    <p><b>${proj.project_title}</b></p>
                    <p>${proj.description}</p>
                    <p>Tech: ${proj.technologies}</p>
                `;
            });
        }

        if (data.experience.length > 0) {
            html += `<h2>EXPERIENCE</h2>`;

            data.experience.forEach(exp => {
                html += `
                    <p><b>${exp.company_name}</b> - ${exp.role}</p>
                    <p>${exp.start_date} to ${exp.end_date}</p>
                    <p>${exp.description}</p>
                `;
            });
        }

        if (data.certifications.length > 0) {
            html += `<h2>CERTIFICATIONS</h2>`;

            data.certifications.forEach(cert => {
                html += `
                    <p>${cert.certificate_name} - ${cert.organization}</p>
                `;
            });
        }

        if (data.achievements.length > 0) {
            html += `<h2>ACHIEVEMENTS</h2>`;

            data.achievements.forEach(ach => {
                html += `<p>• ${ach.achievement_text}</p>`;
            });
        }

        html += `
        </body>
        </html>
        `;

        const win = window.open('', '', 'width=900,height=700');

        win.document.write(html);
        win.document.close();

        win.onload = function () {
            const images = Array.from(win.document.images);
            if (images.length === 0) {
                win.print();
                return;
            }

            Promise.all(images.map(img => {
                if (img.complete) {
                    return Promise.resolve();
                }

                return new Promise(resolve => {
                    img.onload = resolve;
                    img.onerror = resolve;
                });
            })).then(() => win.print());
        };

    } catch (error) {
        showNotification('Error: ' + error.message, 'error');
    }
}

function previewPDF() {
    downloadPDF();
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');

    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${type === 'success' ? '#2ecc71' : type === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        border-radius: 8px;
        z-index: 1000;
        font-weight: 600;
    `;

    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => notification.remove(), 3000);
}
