
import "../../styles/Pages.css";

function Contact() {
  return (
    <div className="page-container">

      {/* Contact Hero */}
      <section className="contact-hero">
        <span className="eyebrow">GET IN TOUCH</span>

        <h1>Let's Talk About Your Style.</h1>

        <p>
          Have questions about your designs, measurements
          or orders? We're here to help.
          Feel free to contact us anytime.
        </p>
      </section>

      {/* Contact Information */}
      <section className="contact-container">

        <div className="contact-info">

          <span className="eyebrow">
            CONTACT INFORMATION
          </span>

          <h2>We'd Love to Hear From You.</h2>

          <p>
            Have a question or need assistance?
            Our team will be happy to help you.
          </p>

          {/* Email */}
          <div className="contact-detail">
            <h3>Email Address</h3>
            <p>
              <a href="mailto:fitkraft@gmail.com">
                fitkraft@gmail.com
              </a>
            </p>
          </div>

          {/* Phone */}
          <div className="contact-detail">
            <h3>Contact Number</h3>
            <p>
              <a href="tel:+977-9815672590">
                +977-9815672590
              </a>
            </p>
          </div>

          {/* Location */}
          <div className="contact-detail">
            <h3>Location</h3>
            <p>Nepal</p>
          </div>

          {/* Working Hours */}
          <div className="contact-detail">
            <h3>Working Hours</h3>
            <p>Sunday – Friday</p>
          </div>

        </div>

      </section>

    </div>
  );
}

export default Contact;
