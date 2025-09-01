// Teacher Grading System PWA
class GradingSystem {
    constructor() {
        this.students = JSON.parse(localStorage.getItem('students')) || [];
        this.currentStudentId = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderStudents();
        this.updateStats();
        this.checkOnlineStatus();
        this.setupPWAInstall();
    }

    bindEvents() {
        // Student form submission
        document.getElementById('studentForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addStudent();
        });

        // Grade form submission
        document.getElementById('gradeForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveGrade();
        });

        // Search functionality
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.searchStudents(e.target.value);
        });

        // Sort functionality
        document.getElementById('sortSelect').addEventListener('change', (e) => {
            this.sortStudents(e.target.value);
        });

        // Modal controls
        document.querySelector('.close').addEventListener('click', () => {
            this.closeModal();
        });

        document.getElementById('cancelGrade').addEventListener('click', () => {
            this.closeModal();
        });

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('gradeModal');
            if (e.target === modal) {
                this.closeModal();
            }
        });

        // Online/offline status
        window.addEventListener('online', () => this.updateOnlineStatus(true));
        window.addEventListener('offline', () => this.updateOnlineStatus(false));
    }

    addStudent() {
        const name = document.getElementById('studentName').value.trim();
        const id = document.getElementById('studentId').value.trim();

        if (!name || !id) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        // Check if student ID already exists
        if (this.students.find(student => student.id === id)) {
            this.showNotification('Student ID already exists', 'error');
            return;
        }

        const student = {
            id,
            name,
            grades: [],
            createdAt: new Date().toISOString()
        };

        this.students.push(student);
        this.saveToStorage();
        this.renderStudents();
        this.updateStats();

        // Clear form
        document.getElementById('studentForm').reset();
        this.showNotification('Student added successfully!', 'success');
    }

    deleteStudent(studentId) {
        if (confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
            this.students = this.students.filter(student => student.id !== studentId);
            this.saveToStorage();
            this.renderStudents();
            this.updateStats();
            this.showNotification('Student deleted successfully', 'success');
        }
    }

    openGradeModal(studentId) {
        this.currentStudentId = studentId;
        const student = this.students.find(s => s.id === studentId);
        
        document.querySelector('#gradeModal h3').textContent = `Update Grade - ${student.name}`;
        document.getElementById('gradeModal').style.display = 'block';
        document.getElementById('assignmentName').focus();
    }

    closeModal() {
        document.getElementById('gradeModal').style.display = 'none';
        document.getElementById('gradeForm').reset();
        this.currentStudentId = null;
    }

    saveGrade() {
        const assignmentName = document.getElementById('assignmentName').value.trim();
        const gradeValue = parseFloat(document.getElementById('gradeValue').value);
        const notes = document.getElementById('gradeNotes').value.trim();

        if (!assignmentName || isNaN(gradeValue)) {
            this.showNotification('Please fill in required fields', 'error');
            return;
        }

        if (gradeValue < 0 || gradeValue > 100) {
            this.showNotification('Grade must be between 0 and 100', 'error');
            return;
        }

        const student = this.students.find(s => s.id === this.currentStudentId);
        if (!student) return;

        const grade = {
            assignment: assignmentName,
            value: gradeValue,
            notes,
            date: new Date().toISOString()
        };

        student.grades.push(grade);
        this.saveToStorage();
        this.renderStudents();
        this.updateStats();
        this.closeModal();
        this.showNotification('Grade saved successfully!', 'success');
    }

    renderStudents() {
        const container = document.getElementById('studentsList');
        
        if (this.students.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>No students added yet</h3>
                    <p>Add your first student using the form above</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.students.map(student => {
            const averageGrade = this.calculateAverageGrade(student.grades);
            const gradeClass = this.getGradeClass(averageGrade);
            
            return `
                <div class="student-item">
                    <div class="student-header">
                        <div class="student-info">
                            <h3>${this.escapeHtml(student.name)}</h3>
                            <p>ID: ${this.escapeHtml(student.id)} | Grades: ${student.grades.length}</p>
                        </div>
                        <div class="student-actions">
                            <button class="btn btn-primary btn-small" onclick="gradingSystem.openGradeModal('${student.id}')">
                                Add Grade
                            </button>
                            <button class="btn btn-danger btn-small" onclick="gradingSystem.deleteStudent('${student.id}')">
                                Delete
                            </button>
                        </div>
                    </div>
                    ${student.grades.length > 0 ? `
                        <div class="grades-list">
                            <strong>Recent Grades:</strong>
                            ${student.grades.slice(-3).reverse().map(grade => `
                                <div class="grade-item">
                                    <span class="grade-name">${this.escapeHtml(grade.assignment)}</span>
                                    <span class="grade-value ${this.getGradeClass(grade.value)}">${grade.value}%</span>
                                </div>
                            `).join('')}
                            ${student.grades.length > 3 ? `<p style="text-align: center; margin-top: 10px; color: #666; font-size: 12px;">... and ${student.grades.length - 3} more</p>` : ''}
                            <div style="text-align: center; margin-top: 15px; padding-top: 10px; border-top: 1px solid #dee2e6;">
                                <strong>Average: <span class="grade-value ${gradeClass}">${averageGrade}%</span></strong>
                            </div>
                        </div>
                    ` : '<p style="color: #666; font-style: italic; margin-top: 10px;">No grades yet</p>'}
                </div>
            `;
        }).join('');
    }

    searchStudents(query) {
        const filtered = this.students.filter(student => 
            student.name.toLowerCase().includes(query.toLowerCase()) ||
            student.id.toLowerCase().includes(query.toLowerCase())
        );
        
        this.renderFilteredStudents(filtered);
    }

    sortStudents(criteria) {
        let sorted = [...this.students];
        
        switch (criteria) {
            case 'name':
                sorted.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'id':
                sorted.sort((a, b) => a.id.localeCompare(b.id));
                break;
            case 'grade':
                sorted.sort((a, b) => {
                    const avgA = this.calculateAverageGrade(a.grades);
                    const avgB = this.calculateAverageGrade(b.grades);
                    return avgB - avgA; // Descending order
                });
                break;
        }
        
        this.students = sorted;
        this.renderStudents();
    }

    renderFilteredStudents(students) {
        const container = document.getElementById('studentsList');
        
        if (students.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>No students found</h3>
                    <p>Try adjusting your search terms</p>
                </div>
            `;
            return;
        }

        // Temporarily replace students array for rendering
        const originalStudents = this.students;
        this.students = students;
        this.renderStudents();
        this.students = originalStudents;
    }

    calculateAverageGrade(grades) {
        if (grades.length === 0) return 0;
        const sum = grades.reduce((total, grade) => total + grade.value, 0);
        return Math.round(sum / grades.length);
    }

    getGradeClass(grade) {
        if (grade >= 90) return 'grade-a';
        if (grade >= 80) return 'grade-b';
        if (grade >= 70) return 'grade-c';
        if (grade >= 60) return 'grade-d';
        return 'grade-f';
    }

    updateStats() {
        const totalStudents = this.students.length;
        document.getElementById('totalStudents').textContent = totalStudents;

        if (totalStudents === 0) {
            document.getElementById('averageGrade').textContent = '-';
            document.getElementById('highestGrade').textContent = '-';
            document.getElementById('lowestGrade').textContent = '-';
            return;
        }

        const allGrades = this.students.flatMap(student => student.grades.map(g => g.value));
        
        if (allGrades.length === 0) {
            document.getElementById('averageGrade').textContent = '-';
            document.getElementById('highestGrade').textContent = '-';
            document.getElementById('lowestGrade').textContent = '-';
            return;
        }

        const average = Math.round(allGrades.reduce((sum, grade) => sum + grade, 0) / allGrades.length);
        const highest = Math.max(...allGrades);
        const lowest = Math.min(...allGrades);

        document.getElementById('averageGrade').textContent = `${average}%`;
        document.getElementById('highestGrade').textContent = `${highest}%`;
        document.getElementById('lowestGrade').textContent = `${lowest}%`;
    }

    saveToStorage() {
        try {
            localStorage.setItem('students', JSON.stringify(this.students));
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            this.showNotification('Error saving data. Storage might be full.', 'error');
        }
    }

    checkOnlineStatus() {
        this.updateOnlineStatus(navigator.onLine);
    }

    updateOnlineStatus(isOnline) {
        const indicator = document.getElementById('offlineIndicator');
        if (isOnline) {
            indicator.style.display = 'none';
        } else {
            indicator.style.display = 'block';
        }
    }

    setupPWAInstall() {
        let deferredPrompt;
        const installBtn = document.getElementById('installBtn');

        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            installBtn.style.display = 'block';
        });

        installBtn.addEventListener('click', async () => {
            if (!deferredPrompt) return;
            
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            
            if (outcome === 'accepted') {
                this.showNotification('App installed successfully!', 'success');
            }
            
            deferredPrompt = null;
            installBtn.style.display = 'none';
        });

        window.addEventListener('appinstalled', () => {
            this.showNotification('App installed successfully!', 'success');
            installBtn.style.display = 'none';
        });
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Add styles
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '600',
            zIndex: '1002',
            maxWidth: '300px',
            wordWrap: 'break-word',
            animation: 'slideInRight 0.3s ease',
            backgroundColor: type === 'success' ? '#28a745' : 
                           type === 'error' ? '#dc3545' : '#17a2b8'
        });

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Export data functionality
    exportData() {
        const data = {
            students: this.students,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `grading-system-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        this.showNotification('Data exported successfully!', 'success');
    }

    // Import data functionality
    importData(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (data.students && Array.isArray(data.students)) {
                    if (confirm('This will replace all current data. Are you sure?')) {
                        this.students = data.students;
                        this.saveToStorage();
                        this.renderStudents();
                        this.updateStats();
                        this.showNotification('Data imported successfully!', 'success');
                    }
                } else {
                    this.showNotification('Invalid file format', 'error');
                }
            } catch (error) {
                this.showNotification('Error reading file', 'error');
            }
        };
        reader.readAsText(file);
    }
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize the grading system
const gradingSystem = new GradingSystem();
