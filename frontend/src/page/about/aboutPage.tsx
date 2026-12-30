
import "../../styles/Pages.css";

function About() {
  return (
    <div className="page-container">

      <section className="about-hero">
        <span className="eyebrow">OUR STORY</span>

        <h1>
          Redefining the Art
          <br />
          of Dressing.
        </h1>

        <p>
          At FitKraft, we believe that great style starts
          with individuality. We bring personalized
          tailoring into the digital age.
        </p>
      </section>

      <section className="about-story">

        <div className="story-image">
          <img
            src="https://images.unsplash.com/photo-1592878904946-b3cd8ae243d0?w=1000"
            alt="Premium tailored clothing"
          />
        </div>

        <div className="story-content">
          <span className="eyebrow">WHO WE ARE</span>

          <h2>Made for You. Designed by You.</h2>

          <p>
            FitKraft is a custom clothing platform
            designed to make personalized fashion
            accessible to everyone.
          </p>

          <p>
            From selecting your preferred design
            to providing your measurements, we make
            the process simple and convenient.
          </p>
        </div>

      </section>

      <section className="mission-section">
        <span className="eyebrow">WHAT DRIVES US</span>

        <h2>Our Mission & Vision</h2>

        <div className="mission-grid">

          <div>
            <h3>Our Mission</h3>
            <p>
              To provide high-quality customized
              clothing that reflects every customer's
              personality and style.
            </p>
          </div>

          <div>
            <h3>Our Vision</h3>
            <p>
              To become a trusted destination for
              personalized fashion and modern
              tailoring in Nepal.
            </p>
          </div>

        </div>
      </section>

      <section className="why-section">
        <span className="eyebrow">
          THE FITKRAFT DIFFERENCE
        </span>

        <h2>Why Choose Us?</h2>

        <div className="features-grid">

          <div className="feature">
            <h3>01. Personalized Designs</h3>
            <p>Choose styles that match your personality.</p>
          </div>

          <div className="feature">
            <h3>02. Perfect Measurements</h3>
            <p>Garments designed around your measurements.</p>
          </div>

          <div className="feature">
            <h3>03. Quality Materials</h3>
            <p>We focus on comfort, quality and durability.</p>
          </div>

          <div className="feature">
            <h3>04. Easy Ordering</h3>
            <p>Customize and order your outfit online.</p>
          </div>

        </div>
      </section>

    </div>
  );
}

export default About;
