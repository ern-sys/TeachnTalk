import React from 'react';
import './StudentProfile.css';

const StudentProfile = () => {
  return (
    <div className="student-profile">
      <h3 className="profile-title">Student Profile</h3>
      <div className="profile-content">
        <div className="profile-item">
          <span className="profile-label">Type:</span>
          <span className="profile-value">Regular Student</span>
        </div>
        <div className="profile-item">
          <span className="profile-label">Previewed this lesson:</span>
          <span className="profile-value">YES</span>
        </div>
        <div className="profile-item">
          <span className="profile-label">Lessons with you:</span>
          <span className="profile-value">0</span>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;


