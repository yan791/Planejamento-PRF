import { useRef, useState } from 'react'
import { aplicarBackup, exportarBackup, falhaAoGravar, lerBackup } from '../lib/armazem.js'

export default function Backup({ estado }) {
  const arquivo = useRef(null)
  const [msg, setMsg] = useState(null)
  const erroGravar = falhaAoGravar()

  async function importar(e) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    try {
      const novo = lerBackup(await f.text())
      const ok = window.confirm(
        `Substituir os registros deste navegador pelo backup?\n\nBackup: ${novo.sessoes.length} sessões e ${novo.aulas.length} aulas.\nAgora: ${estado.sessoes.length} sessões e ${estado.aulas.length} aulas.`,
      )
      if (!ok) return
      aplicarBackup(novo)
      const n = novo.sessoes.length
      setMsg({ ok: true, texto: `Backup importado: ${n} ${n === 1 ? 'sessão' : 'sessões'}.` })
    } catch (err) {
      setMsg({ ok: false, texto: err instanceof SyntaxError ? 'O arquivo não é um JSON válido.' : err.message })
    }
  }

  return (
    <footer className="backup">
      <p className="note">
        {erroGravar
          ? 'Não foi possível salvar neste navegador (armazenamento cheio ou bloqueado). Exporte um backup agora.'
          : 'Os registros ficam salvos neste navegador e continuam aqui ao fechar e abrir de novo. Faça um backup de vez em quando, ou para levar os dados para outro navegador.'}
      </p>
      <div className="backup-botoes">
        <button type="button" className="ghost" onClick={exportarBackup}>
          Exportar backup
        </button>
        <button type="button" className="ghost" onClick={() => arquivo.current?.click()}>
          Importar backup
        </button>
        <input ref={arquivo} type="file" accept="application/json,.json" hidden onChange={importar} />
      </div>
      {msg && <p className={`status-line${msg.ok ? ' ok' : ' err'}`}>{msg.texto}</p>}
    </footer>
  )
}
