import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import "./Destinations.css";
import cloudFrame from "../assets/cloudframe2.png";
import { destinations, type Destination } from "../data/destinationData";

const renderCard = ({ id, name, image }: Destination, isPriority: boolean = false) => (
  <Link to={`/destination/${id}`} key={id} className="destination-item-link">
    <div className="destination-item">
      <div className="destination-frame-wrapper">
        <div className="destination-image-clip">
          <img
            src={image}
            alt={name}
            className="destination-img"
            loading={isPriority ? "eager" : "lazy"}
            {...({ fetchpriority: isPriority ? "high" : "auto" } as any)}
            decoding="async"
          />
        </div>
        <img
          src={cloudFrame}
          className="dest-frame-aura"
          alt=""
          aria-hidden="true"
          loading="lazy"
        />
      </div>
      <h3 className="destination-name">{name}</h3>
    </div>
  </Link>
);

const Destinations: React.FC = () => {
  const row1 = destinations.slice(0, 4);
  const row2 = destinations.slice(4, 8);
  const row3 = destinations.slice(8, 12);
  // const row4 = destinations.slice(12, 15);

  return (
    <section id="destinations" className="destinations">
      <div className="destinations-container">
        <h2 className="destinations-title">Best Places To Visit</h2>

        <div className="destinations-grid four-cols">
          {row1.map(dest => renderCard(dest, true))}
        </div>

        <div className="destinations-grid four-cols">
          {row2.map(dest => renderCard(dest, false))}
        </div>

        <div className="destinations-grid four-cols">
          {row3.map(dest => renderCard(dest, false))}
        </div>

        {/* <div className="destinations-grid four-cols">
          {row4.map(renderCard)}
        </div> */}

        <div style={{ textAlign: 'center', marginTop: '60px' }}>
          <Link to="/destinations" className="btn-explore-all">
            View All Destinations <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Destinations;
