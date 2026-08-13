import React from 'react';
import './Gallery.css';

const Gallery: React.FC = () => {
  return (
    <section id="gallery" className="gallery">
      <div className="gallery-container">
        <h2 className="gallery-title">Gallery</h2>
        <div className="gallery-grid">
          {/* Gallery images will be added here */}
        </div>
      </div>
    </section>
  );
};

export default Gallery;

