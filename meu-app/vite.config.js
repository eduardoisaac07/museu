import { defineConfig } from 'vite'
import fs from 'fs'
import path from 'path'
import os from 'os'

// IP desejado via env ou default anterior
const requestedIp = process.env.DEV_HOST_IP || '192.168.25.181'

// Coleta IPv4 locais (não loopback)
function getLocalIPv4() {
  const nets = os.networkInterfaces()
  const list = []
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) list.push(net.address)
    }
  }
  return list
}

const localIPs = getLocalIPv4()
const hasRequested = localIPs.includes(requestedIp)

// Escolhe IP para tentar carregar certificado (se existir)
let certIp = hasRequested ? requestedIp : localIPs[0]
if (!certIp) {
  console.warn('[vite.config] Nenhum IPv4 não-interno encontrado; usando host:true')
}

// Procura qualquer par key/cert correspondente ao IP escolhido; se não houver, tenta pelo requestedIp
function findHttpsConfig(ip) {
  if (!ip) return undefined
  const keyPath = path.resolve(__dirname, `${ip}-key.pem`)
  const certPath = path.resolve(__dirname, `${ip}.pem`)
  if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
    return { key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath) }
  }
  return undefined
}

let httpsConfig = findHttpsConfig(certIp) || (certIp !== requestedIp ? findHttpsConfig(requestedIp) : undefined)
if (!httpsConfig) {
  console.warn(`[vite.config] Certificados não encontrados para ${certIp || requestedIp}. Servindo sem HTTPS.`)
}

// host:true faz bind em todas interfaces; evita EADDRNOTAVAIL ao colocar IP inexistente
export default defineConfig({
  server: {
    host: hasRequested ? requestedIp : true,
    https: httpsConfig
  }
})