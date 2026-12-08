import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'
import ParcelIllustration from '../components/ParcelIllustration'

const services = [
  {
    icon: 'box',
    title: 'Book with ease',
    description: 'Arrange a pickup in a few simple steps and keep every detail in one place.',
  },
  {
    icon: 'pin',
    title: 'Know where it is',
    description: 'A clear tracking experience helps you stay close to every delivery milestone.',
  },
  {
    icon: 'spark',
    title: 'Delivery that fits',
    description: 'Choose a service that works for your parcel, your plans, and your recipient.',
  },
]

const benefits = [
  {
    icon: 'shield',
    title: 'Care you can count on',
    description: 'Your parcels deserve careful handling from the first mile to the last.',
  },
  {
    icon: 'clock',
    title: 'Clarity at every step',
    description: 'Simple booking and status updates make sending feel less complicated.',
  },
  {
    icon: 'user',
    title: 'Made for real people',
    description: 'A friendly, straightforward experience for senders and recipients alike.',
  },
]

function HomePage() {
  const [trackingId, setTrackingId] = useState('')
  const navigate = useNavigate()

  const handleTrack = (event) => {
    event.preventDefault()
    const value = trackingId.trim()
    if (value) {
      navigate(`/track?trackingId=${encodeURIComponent(value)}`)
    }
  }

  return (
    <main>
      <section className="hero-section">
        <div className="hero-content">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            A better way to send
          </div>
          <h1>
            Every delivery,
            <br />
            <span>closer to home.</span>
          </h1>
          <p className="hero-description">
            From the first pickup to the final doorstep, SwiftParcel makes sending
            thoughtful, clear, and easy.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/register">
              Send a parcel
              <Icon name="arrow" size={17} />
            </Link>
            <Link className="button button-outline" to="/track">
              Track a delivery
            </Link>
          </div>
          <form className="hero-track-form" onSubmit={handleTrack}>
            <span className="hero-track-icon">
              <Icon name="search" size={20} />
            </span>
            <label className="sr-only" htmlFor="hero-tracking-id">
              Enter your tracking ID
            </label>
            <input
              id="hero-tracking-id"
              onChange={(event) => setTrackingId(event.target.value)}
              placeholder="Have a tracking ID?"
              value={trackingId}
            />
            <button className="track-submit" type="submit">
              Track <Icon name="arrow" size={16} />
            </button>
          </form>
          <p className="track-caption">Tracking status will be available when the tracking API is connected.</p>
        </div>
        <div className="hero-art">
          <ParcelIllustration />
          <div className="hero-art-caption">
            <span className="caption-line" />
            Thoughtfully delivered
          </div>
        </div>
        <div className="hero-bottom-note">
          <span className="note-line" />
          Your next delivery starts here
        </div>
      </section>

      <section className="section services-section" id="services">
        <div className="section-heading">
          <div>
            <div className="eyebrow">A smooth journey</div>
            <h2>All the essentials, <span>made simple.</span></h2>
          </div>
          <p>Everything you need for sending and receiving, thoughtfully brought together.</p>
        </div>
        <div className="service-grid">
          {services.map((service, index) => (
            <article className="service-card" key={service.title}>
              <div className="service-card-top">
                <span className="service-icon">
                  <Icon name={service.icon} size={22} />
                </span>
                <span className="service-number">0{index + 1}</span>
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <Link aria-label={`Learn about ${service.title}`} className="text-link" to="/register">
                Get started <Icon name="arrow" size={16} />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="why-section">
        <div className="why-intro">
          <div className="eyebrow eyebrow-light">The SwiftParcel difference</div>
          <h2>Good journeys are built on <span>good details.</span></h2>
          <p>
            We believe courier service should feel dependable, understandable, and
            personal. That is the experience we are building, one parcel at a time.
          </p>
          <Link className="button button-light" to="/register">
            Join SwiftParcel <Icon name="arrow" size={17} />
          </Link>
        </div>
        <div className="benefit-list">
          {benefits.map((benefit, index) => (
            <article className="benefit-row" key={benefit.title}>
              <span className="benefit-index">0{index + 1}</span>
              <span className="benefit-icon">
                <Icon name={benefit.icon} size={21} />
              </span>
              <div>
                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="closing-cta">
        <div>
          <div className="eyebrow">Ready when you are</div>
          <h2>Make room for a smoother delivery.</h2>
        </div>
        <Link className="button button-primary" to="/register">
          Create your account <Icon name="arrow" size={17} />
        </Link>
      </section>
    </main>
  )
}

export default HomePage
