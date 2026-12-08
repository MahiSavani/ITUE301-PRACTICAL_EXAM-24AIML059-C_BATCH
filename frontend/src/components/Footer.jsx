import { Link } from 'react-router-dom'
import { Brand } from './Navbar'

const CURRENT_YEAR = new Date().getFullYear()

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Brand />
          <p>Thoughtful delivery for everything that moves you.</p>
        </div>
        <div className="footer-links">
          <span className="footer-heading">Explore</span>
          <Link to="/#services">Our services</Link>
          <Link to="/track">Track a parcel</Link>
        </div>
        <div className="footer-links">
          <span className="footer-heading">Your account</span>
          <Link to="/login">Customer log in</Link>
          <Link to="/register">Create an account</Link>
          <Link to="/agent/login">Agent / admin sign in</Link>
        </div>
        <div className="footer-contact">
          <span className="footer-heading">Here to help</span>
          <p>Have a question? Our support team is ready to help you move forward.</p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {CURRENT_YEAR} SwiftParcel</span>
        <span>Made for smooth journeys, from pickup to doorstep.</span>
      </div>
    </footer>
  )
}

export default Footer
