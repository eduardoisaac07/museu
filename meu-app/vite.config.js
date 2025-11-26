import { defineConfig } from 'vite'
import fs from 'fs'
import path from 'path'

export default defineConfig({
  server: {
    host: true, 
    https: {
      // CORREÇÃO: O nome aqui deve ser IGUAL ao do arquivo na sua pasta
      key: fs.readFileSync(path.resolve(__dirname, '192.168.2.137+1-key.pem')), //192.168.25.181 meu ip
      cert: fs.readFileSync(path.resolve(__dirname, '192.168.2.137+1.pem'))
    }
  }
})