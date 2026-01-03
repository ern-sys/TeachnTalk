import React from 'react';
import { FaUser, FaUsers, FaChalkboardTeacher } from 'react-icons/fa';
import './ConferenceTypeSelector.css';

const ConferenceTypeSelector = ({ onSelectType }) => {
  const conferenceTypes = [
    {
      id: 'one-on-one',
      title: '1-on-1 Tutor',
      description: 'Personalized one-to-one tutoring session',
      icon: FaUser,
      color: '#667eea'
    },
    {
      id: 'group-class',
      title: 'Group Class',
      description: 'Class with up to 12 students',
      icon: FaUsers,
      color: '#4caf50'
    },
    {
      id: 'academy-pack',
      title: 'Academy Pack',
      description: 'Multiple teachers collaboration',
      icon: FaChalkboardTeacher,
      color: '#f59e0b',
      subOptions: [
        { id: 'academy-3-5', label: '3-5 Teachers' },
        { id: 'academy-6-12', label: '6-12 Teachers' }
      ]
    }
  ];

  const [selectedType, setSelectedType] = React.useState(null);
  const [selectedSubOption, setSelectedSubOption] = React.useState(null);

  const handleTypeSelect = (type) => {
    setSelectedType(type);
    if (!type.subOptions) {
      // If no sub-options, select immediately
      onSelectType(type.id);
    } else {
      // If has sub-options, wait for sub-option selection
      setSelectedSubOption(null);
    }
  };

  const handleSubOptionSelect = (subOptionId) => {
    setSelectedSubOption(subOptionId);
    // Auto-continue when sub-option is selected
    onSelectType(selectedType.id, subOptionId);
  };

  return (
    <div className="conference-type-selector">
      <div className="selector-background">
        <div className="background-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
      </div>
      
      <div className="selector-container">
        <div className="selector-header">
          <h1>Choose Conference Type</h1>
          <p>Select the type of session you want to start</p>
        </div>

        <div className="conference-types-grid">
          {conferenceTypes.map((type) => {
            const IconComponent = type.icon;
            const isSelected = selectedType?.id === type.id;
            
            return (
              <div key={type.id}>
                <div
                  className={`conference-type-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleTypeSelect(type)}
                  style={{ borderColor: isSelected ? type.color : '#e0e0e0' }}
                >
                  <div className="type-icon" style={{ backgroundColor: `${type.color}15`, color: type.color }}>
                    <IconComponent />
                  </div>
                  <h3>{type.title}</h3>
                  <p>{type.description}</p>
                </div>

                {isSelected && type.subOptions && (
                  <div className="sub-options-container">
                    {type.subOptions.map((subOption) => (
                      <button
                        key={subOption.id}
                        className={`sub-option-button ${selectedSubOption === subOption.id ? 'active' : ''}`}
                        onClick={() => handleSubOptionSelect(subOption.id)}
                        style={{
                          backgroundColor: selectedSubOption === subOption.id ? type.color : '#f5f5f5',
                          color: selectedSubOption === subOption.id ? '#ffffff' : '#333'
                        }}
                      >
                        {subOption.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {selectedType && !selectedType.subOptions && (
          <div className="selector-footer">
            <button
              className="continue-button"
              onClick={() => onSelectType(selectedType.id)}
            >
              Continue
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConferenceTypeSelector;

