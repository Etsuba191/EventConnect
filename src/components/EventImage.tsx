import { useState } from 'react'

type EventImageProps = {
  src?: string
  alt: string
  className?: string
}

function EventImage({ src, alt, className = '' }: EventImageProps) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div className={`event-image-fallback ${className}`.trim()} role="img" aria-label={`${alt} image unavailable`}>
        Image unavailable
      </div>
    )
  }

  return <img className={className} src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />
}

export default EventImage
