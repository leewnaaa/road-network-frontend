// Создание локального центра сертификации (CA) и сертификата для HTTPS dev-сервера.
// Запуск: npm run cert  ->  cert/ca.crt, cert/ca.key, cert/cert.crt, cert/cert.key
//
// В сертификат попадают localhost, 127.0.0.1 и все IPv4-адреса ноутбука в локальной сети,
// поэтому телефон может открыть https://<IP ноутбука>:3000.
// Приватные ключи (*.key) лежат в cert/ и не попадают в git (.gitignore).
// Если IP ноутбука сменился (другая Wi-Fi сеть) — запустите скрипт ещё раз.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createCA, createCert } from 'mkcert'

const OUT_DIR = path.resolve('cert')
const VALIDITY_DAYS = 365

const lanAddresses = Object.values(os.networkInterfaces())
  .flat()
  .filter((net) => net && net.family === 'IPv4' && !net.internal)
  .map((net) => net.address)

const domains = [...new Set(['localhost', '127.0.0.1', ...lanAddresses])]

fs.mkdirSync(OUT_DIR, { recursive: true })

// 1. Authority — подписывает наш сертификат. Его ca.crt устанавливается на телефон как доверенный.
const ca = await createCA({
  organization: 'DORSET dev CA', // только латиница: кириллица ломает формат сертификата (ERR_SSL_SERVER_CERT_BAD_FORMAT)
  countryCode: 'RU',
  state: 'Moscow',
  locality: 'Moscow',
  validity: VALIDITY_DAYS,
})

// 2. Сертификат сервера для перечисленных адресов, подписанный нашим CA
const cert = await createCert({
  ca: { key: ca.key, cert: ca.cert },
  domains,
  validity: VALIDITY_DAYS,
})

fs.writeFileSync(path.join(OUT_DIR, 'ca.key'), ca.key)
fs.writeFileSync(path.join(OUT_DIR, 'ca.crt'), ca.cert)
fs.writeFileSync(path.join(OUT_DIR, 'cert.key'), cert.key)
fs.writeFileSync(path.join(OUT_DIR, 'cert.crt'), `${cert.cert}\n${ca.cert}`) // цепочка: сертификат + CA

console.log('Сертификаты созданы в папке cert/ для адресов:')
for (const domain of domains) console.log(`  https://${domain}:3000`)
console.log('\nЧтобы браузер доверял сертификату, установите cert/ca.crt как доверенный корневой центр')
console.log('(Windows: двойной клик -> Установить -> «Доверенные корневые центры сертификации»;')
console.log(' Android: Настройки -> Безопасность -> Шифрование и учётные данные -> Установить сертификат -> Сертификат ЦС).')
