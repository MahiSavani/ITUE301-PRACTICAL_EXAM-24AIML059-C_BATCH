import Icon from './Icon'

function ParcelIllustration() {
  return (
    <div aria-label="Illustration of a SwiftParcel delivery" className="delivery-illustration" role="img">
      <div className="illustration-orbit orbit-one" />
      <div className="illustration-orbit orbit-two" />
      <div className="floating-label label-fast">
        <span className="floating-icon">
          <Icon name="clock" size={15} />
        </span>
        Thoughtful, timely delivery
      </div>
      <div className="illustration-route route-one" />
      <div className="illustration-pin pin-one">
        <Icon name="pin" size={19} />
      </div>
      <div className="illustration-pin pin-two">
        <Icon name="pin" size={19} />
      </div>
      <div className="illustration-parcel">
        <span className="parcel-flap" />
        <span className="parcel-tape" />
        <span className="parcel-stamp">SP</span>
      </div>
      <div className="illustration-spark spark-one">✦</div>
      <div className="illustration-spark spark-two">✦</div>
      <div className="floating-label label-safe">
        <span className="floating-icon">
          <Icon name="shield" size={16} />
        </span>
        Care at every step
      </div>
    </div>
  )
}

export default ParcelIllustration
