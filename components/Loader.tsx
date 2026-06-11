'use client'
import { useEffect, useRef } from 'react'

export default function Loader({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const t = setTimeout(() => {
      const el = ref.current
      if (el) {
        el.classList.add('loader-hidden')
        setTimeout(onDone, 650)
      }
    }, 2800)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <div id="loader" ref={ref} aria-label="Carregando">
      <div className="loader-eye-wrap">
        <svg viewBox="30 76 352 258" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path
            d="M205.741 88.6719C274.581 88.6747 334.972 124.832 368.943 179.184C378.817 194.983 378.974 214.978 369.41 230.909L368.947 231.665C335.506 285.182 276.453 321.065 208.935 322.169L208.921 322.17H208.908L207.372 322.19H207.302L205.743 322.195H205.72C136.879 322.192 76.4876 286.035 42.5168 231.683C32.4857 215.633 32.4835 195.251 42.5131 179.2C76.2177 125.262 135.94 89.2367 204.121 88.677H204.158L205.718 88.6719H205.741Z"
            stroke="#FA3738"
            strokeWidth="3.5"
            fill="none"
          />
        </svg>
      </div>
      <div className="loader-bar-track" aria-hidden="true">
        <div className="loader-bar-fill" />
      </div>
    </div>
  )
}
