'use client'
import { useEffect, useRef } from 'react'

export default function PasswordGate({ onUnlock }: { onUnlock: () => void }) {
  const gateRef     = useRef<HTMLDivElement>(null)
  const inputRef    = useRef<HTMLInputElement>(null)
  const textRef     = useRef<HTMLSpanElement>(null)
  const boxRef      = useRef<HTMLDivElement>(null)
  const barFillRef  = useRef<HTMLDivElement>(null)
  const eyeRef      = useRef<HTMLDivElement>(null)
  const displayRef  = useRef<HTMLDivElement>(null)
  const errorRef    = useRef<HTMLDivElement>(null)
  const clipRectRef = useRef<SVGRectElement>(null)

  useEffect(() => {
    const gate  = gateRef.current as HTMLDivElement
    const input = inputRef.current as HTMLInputElement
    if (!gate || !input) return

    let glitching = false

    function focus() { input.focus() }

    function updateDisplay(val: string) {
      if (textRef.current) textRef.current.textContent = val.replace(/./g, '*')
    }

    function reset() {
      input.value = ''
      updateDisplay('')
      focus()
    }

    function easeOut(t: number) {
      return t === 1 ? 1 : 1 - Math.pow(2, -10 * t)
    }

    function unlock() {
      if (displayRef.current)  displayRef.current.style.display = 'none'
      if (barFillRef.current)  barFillRef.current.style.display = 'block'
      if (eyeRef.current)      eyeRef.current.classList.add('active')

      let start: number | null = null
      const duration = 2600

      function animate(ts: number) {
        if (!start) start = ts
        const progress = Math.min((ts - start) / duration, 1)
        const eased    = easeOut(progress)

        if (barFillRef.current)  barFillRef.current.style.width = (eased * 100) + '%'
        if (clipRectRef.current) {
          const newH = eased * 258
          clipRectRef.current.setAttribute('y', String(334 - newH))
          clipRectRef.current.setAttribute('height', String(newH))
        }

        if (progress < 1) {
          requestAnimationFrame(animate)
        } else {
          setTimeout(() => {
            gate.classList.add('gate-fade-out')
            setTimeout(onUnlock, 650)
          }, 200)
        }
      }

      requestAnimationFrame(animate)
    }

    function wrongPin() {
      glitching = true
      gate.classList.add('glitch')
      boxRef.current?.classList.add('shake')
      errorRef.current?.classList.add('active')
      setTimeout(() => {
        gate.classList.remove('glitch')
        boxRef.current?.classList.remove('shake')
        errorRef.current?.classList.remove('active')
        reset()
        glitching = false
      }, 750)
    }

    function handleInput() {
      if (glitching) { input.value = ''; return }
      const val = input.value.slice(0, 4)
      input.value = val
      updateDisplay(val)
      if (val.length === 4) {
        if (val.toLowerCase() === 'novo') unlock()
        else wrongPin()
      }
    }

    function handleKeydown(e: KeyboardEvent) {
      if (e.key === 'Enter') e.preventDefault()
    }

    gate.addEventListener('click', focus)
    input.addEventListener('input', handleInput)
    input.addEventListener('keydown', handleKeydown)
    focus()

    return () => {
      gate.removeEventListener('click', focus)
      input.removeEventListener('input', handleInput)
      input.removeEventListener('keydown', handleKeydown)
    }
  }, [onUnlock])

  return (
    <div id="gate" ref={gateRef} aria-label="Digite a senha para acessar">

      <div id="gate-eye" ref={eyeRef} aria-hidden="true">
        <svg viewBox="30 76 352 258" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <clipPath id="eyeLoadClip" clipPathUnits="userSpaceOnUse">
              <rect ref={clipRectRef} x="30" y="334" width="352" height="0" />
            </clipPath>
          </defs>
          <path
            d="M205.741 88.6719C274.581 88.6747 334.972 124.832 368.943 179.184C378.817 194.983 378.974 214.978 369.41 230.909L368.947 231.665C335.506 285.182 276.453 321.065 208.935 322.169L208.921 322.17H208.908L207.372 322.19H207.302L205.743 322.195H205.72C136.879 322.192 76.4876 286.035 42.5168 231.683C32.4857 215.633 32.4835 195.251 42.5131 179.2C76.2177 125.262 135.94 89.2367 204.121 88.677H204.158L205.718 88.6719H205.741Z"
            fill="#FA3738"
            clipPath="url(#eyeLoadClip)"
          />
          <path
            d="M205.741 88.6719C274.581 88.6747 334.972 124.832 368.943 179.184C378.817 194.983 378.974 214.978 369.41 230.909L368.947 231.665C335.506 285.182 276.453 321.065 208.935 322.169L208.921 322.17H208.908L207.372 322.19H207.302L205.743 322.195H205.72C136.879 322.192 76.4876 286.035 42.5168 231.683C32.4857 215.633 32.4835 195.251 42.5131 179.2C76.2177 125.262 135.94 89.2367 204.121 88.677H204.158L205.718 88.6719H205.741Z"
            stroke="#FA3738"
            strokeWidth="3.5"
            fill="none"
          />
        </svg>
      </div>

      <div id="gate-box" ref={boxRef} aria-hidden="true">
        <div id="gate-display" ref={displayRef}>
          <span id="gate-text" ref={textRef} />
          <span id="gate-cursor" />
        </div>
        <div id="gate-bar-fill" ref={barFillRef} />
      </div>

      <div id="gate-error-msg" ref={errorRef} aria-hidden="true">// ACESSO NEGADO</div>

      <input
        ref={inputRef}
        id="gate-input"
        type="password"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        maxLength={4}
        aria-label="Senha de acesso"
        inputMode="text"
      />
    </div>
  )
}
