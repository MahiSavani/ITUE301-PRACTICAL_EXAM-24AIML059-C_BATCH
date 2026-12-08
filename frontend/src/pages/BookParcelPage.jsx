import { useState } from 'react'
import Icon from '../components/Icon'
import Notice from '../components/Notice'
import { useAuth } from '../context/useAuth'
import { createBooking } from '../services/parcelService'
import { getApiErrorMessage } from '../services/api'
import { Link } from 'react-router-dom'

function BookParcelPage() {
  const { customer } = useAuth()
  const [form, setForm] = useState({
    senderName: customer?.name || '',
    receiverName: '',
    receiverPhone: '',
    pickupAddress: '',
    deliveryAddress: '',
    weightKg: '',
    parcelType: 'standard',
  })
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [booking, setBooking] = useState(null)

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setBooking(null)
    setMessage('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    setBooking(null)
    setLoading(true)

    try {
      const result = await createBooking({
        ...form,
        weightKg: Number(form.weightKg),
      })
      setBooking(result.parcel)
    } catch (error) {
      setMessage(getApiErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-stack page-narrow">
      <section className="page-heading">
        <div>
          <span className="eyebrow">New delivery</span>
          <h1>Book a parcel</h1>
          <p>Share the parcel details to prepare your booking.</p>
        </div>
        <span className="heading-icon">
          <Icon name="box" size={23} />
        </span>
      </section>

      {message && <Notice tone="error">{message}</Notice>}
      {booking && (
        <Notice title="Your parcel is booked" tone="success">
          <p>
            Booking confirmed. Your tracking ID is{' '}
            <strong>{booking.trackingId}</strong>.
          </p>
          <Link
            className="text-link booking-track-link"
            to={`/track?trackingId=${encodeURIComponent(booking.trackingId)}`}
          >
            Track this parcel <Icon name="arrow" size={16} />
          </Link>
        </Notice>
      )}

      <form className="panel booking-form" onSubmit={handleSubmit}>
        <section className="form-section">
          <div className="form-section-heading">
            <span className="form-step">01</span>
            <div>
              <h2>People</h2>
              <p>Who is sending and receiving this parcel?</p>
            </div>
          </div>
          <div className="form-grid">
            <label className="form-field">
              <span>Sender name</span>
              <input
                autoComplete="name"
                maxLength={100}
                minLength={2}
                name="senderName"
                onChange={updateField}
                required
                value={form.senderName}
              />
            </label>
            <label className="form-field">
              <span>Receiver name</span>
              <input
                maxLength={100}
                minLength={2}
                name="receiverName"
                onChange={updateField}
                required
                value={form.receiverName}
              />
            </label>
            <label className="form-field">
              <span>Receiver phone</span>
              <input
                autoComplete="tel"
                maxLength={20}
                minLength={7}
                name="receiverPhone"
                onChange={updateField}
                required
                type="tel"
                value={form.receiverPhone}
              />
            </label>
          </div>
        </section>

        <section className="form-section">
          <div className="form-section-heading">
            <span className="form-step">02</span>
            <div>
              <h2>Addresses</h2>
              <p>Where should the parcel be picked up and delivered?</p>
            </div>
          </div>
          <div className="form-grid">
            <label className="form-field form-field-wide">
              <span>Pickup address</span>
              <textarea
                autoComplete="street-address"
                name="pickupAddress"
                maxLength={500}
                onChange={updateField}
                required
                rows="3"
                value={form.pickupAddress}
              />
            </label>
            <label className="form-field form-field-wide">
              <span>Delivery address</span>
              <textarea
                name="deliveryAddress"
                maxLength={500}
                onChange={updateField}
                required
                rows="3"
                value={form.deliveryAddress}
              />
            </label>
          </div>
        </section>

        <section className="form-section">
          <div className="form-section-heading">
            <span className="form-step">03</span>
            <div>
              <h2>Parcel details</h2>
              <p>Tell us what you’re sending.</p>
            </div>
          </div>
          <div className="form-grid">
            <label className="form-field">
              <span>Weight (kg)</span>
              <input
                max="30"
                min="0.1"
                name="weightKg"
                onChange={updateField}
                required
                step="0.1"
                type="number"
                value={form.weightKg}
              />
            </label>
            <label className="form-field">
              <span>Parcel type</span>
              <select name="parcelType" onChange={updateField} value={form.parcelType}>
                <option value="standard">Standard</option>
                <option value="express">Express</option>
              </select>
            </label>
          </div>
        </section>

        <div className="form-actions">
          <button className="button button-primary" disabled={loading} type="submit">
            {loading ? 'Booking parcel…' : 'Confirm booking'}
            {!loading && <Icon name="arrow" size={17} />}
          </button>
        </div>
      </form>
    </div>
  )
}

export default BookParcelPage
