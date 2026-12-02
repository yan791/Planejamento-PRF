import { useEffect, useRef, useState } from 'react'

// Botão de duas etapas: o primeiro clique arma, o segundo (em até 3 s) confirma.
export default function BotaoConfirmar({ rotulo = 'Excluir', confirmar = 'Confirmar', onConfirmar, className = 'ghost', ...resto }) {
  const [armado, setArmado] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <button
      type="button"
      className={`${className}${armado ? ' danger' : ''}`}
      onClick={() => {
        if (!armado) {
          setArmado(true)
          timer.current = setTimeout(() => setArmado(false), 3000)
          return
        }
        clearTimeout(timer.current)
        setArmado(false)
        onConfirmar()
      }}
      {...resto}
    >
      {armado ? confirmar : rotulo}
    </button>
  )
}
