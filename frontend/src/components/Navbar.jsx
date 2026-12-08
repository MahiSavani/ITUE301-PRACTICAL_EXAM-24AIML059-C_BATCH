import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { getRoleHomePath } from '../context/rolePaths'
import Icon from './Icon'

function Brand() {
  return (
    <Link className="brand" to="/" aria-label="SwiftParcel home">
      <span className="brand-mark">
        <Icon name="box" size={21} />
      </span>
      <span>
        Swift<span className="brand-accent">Parcel</span>
      </span>
    </Link>
  )
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { customer, isAuthenticated } = useAuth()

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Brand />
        <button
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          className="mobile-menu-button"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          <Icon name={menuOpen ? 'close' : 'menu'} />
        </button>
        <nav className={`public-nav${menuOpen ? ' is-open' : ''}`}>
          <div className="public-nav-links">
            <NavLink end onClick={closeMenu} to="/">
              Home
            </NavLink>
            <a href="/#services" onClick={closeMenu}>
              Services
            </a>
            <NavLink onClick={closeMenu} to="/track">
              Track parcel
            </NavLink>
            <NavLink onClick={closeMenu} to="/agent/login">
              Agent portal
            </NavLink>
          </div>
          <div className="public-nav-actions">
            {isAuthenticated ? (
              <Link
                className="button button-primary button-small"
                onClick={closeMenu}
                to={getRoleHomePath(customer?.role)}
              >
                Open workspace
                <Icon name="arrow" size={16} />
              </Link>
            ) : (
              <>
                <Link className="button button-quiet" onClick={closeMenu} to="/login">
                  Log in
                </Link>
                <Link className="button button-primary button-small" onClick={closeMenu} to="/register">
                  Get started
                  <Icon name="arrow" size={16} />
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}

export { Brand }
export default Navbar
