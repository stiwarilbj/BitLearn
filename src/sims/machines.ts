import { dice } from './goal.ts'

// The machines that the live terminal can start with, in the format of src/run/shell.ts:
// "path=text" for files, "path/" for folders, and lines with @ for owners, large files and programs.
const text = (rows: string[]) => rows.join('\\n')

// A web server's log around nine in the morning: time, address, page, status and milliseconds
export type Hit = [time: string, from: string, page: string, status: number, ms: number]
export function traffic(count = 160, seed = 7): Hit[] {
  const roll = dice(seed)
  const pick = <T>(list: T[]) => list[Math.floor(roll() * list.length)]
  const people = ['10.0.0.4', '10.0.0.9', '10.0.0.12', '10.0.0.23', '10.0.0.31', '10.0.0.42']
  const places = ['/', '/', '/shoes', '/shoes', '/shoes/12', '/hats', '/cart', '/checkout', '/checkout']
  return Array.from({ length: count }, (_, i) => {
    const second = Math.floor((i * 600) / count),
      minute = 50 + Math.floor(second / 60)
    const page = pick(places),
      broken = page === '/checkout' && minute >= 54
    const status = broken ? 500 : roll() < 0.05 ? 404 : 200
    return [
      `08:${minute}:${String(second % 60).padStart(2, '0')}`,
      // One visitor keeps trying again.
      broken && roll() < 0.55 ? '10.0.0.77' : pick(people),
      status === 404 ? '/old-sale' : page,
      status,
      Math.round(broken ? 2900 + roll() * 200 : 20 + roll() * 90),
    ]
  })
}
// What the shop itself wrote down for every failed payment
const failures = () =>
  traffic()
    .filter((h) => h[3] === 500)
    .map((h) => h[0] + ' ERROR bank: no address in shop.conf')
export const logText = (hits: Hit[]) => hits.map((h) => h.join(' ')).join('\\n')

// One night on the same shop. A single address walks through the catalog, page after page.
export function night(count = 90, seed = 3): Hit[] {
  const roll = dice(seed)
  let shoe = 0
  return Array.from({ length: count }, (_, i) => {
    const robot = roll() < 0.6,
      second = Math.floor((i * 300) / count)
    return [
      `02:0${Math.floor(second / 60)}:${String(second % 60).padStart(2, '0')}`,
      robot ? '10.0.9.80' : '10.0.0.' + (3 + Math.floor(roll() * 24)),
      robot ? '/shoes/' + ++shoe : ['/', '/shoes', '/cart', '/hats'][Math.floor(roll() * 4)],
      200,
      Math.round(20 + roll() * 60),
    ]
  })
}

export const machines = {
  // A first look around
  home: `@system
notes.txt=milk\\neggs\\ncall Ben
photos/cat.jpg=(a picture of a cat)
photos/sea.jpg=(a picture of the sea)
music/jazz.mp3=(a song)
.secret-diary=Nobody types ls -a. Hello!
/var/log/system.log=08:00 started\\n08:12 Ann logged in`,
  // A downloads folder after a busy month
  mess: `@system
downloads/IMG_1.jpg=(sea)
downloads/IMG_2.jpg=(sun)
downloads/IMG_3.jpg=(ship)
downloads/bill-may.pdf=(42 dollars)
downloads/bill-june.pdf=(38 dollars)
downloads/setup.tmp=(half a download)
downloads/old.tmp=(half a download)`,
  // Somebody else's project
  project: `@system
shop/README.md=# Shoe shop\\nStart it with: node src/server.js
shop/src/server.js=${text(['const port = 8080', 'const cart = require("./cart")', '// TODO: check the total', 'listen(port)'])}
shop/src/cart.js=${text(['const TAX = 0.19', 'function total(items) {', '  // TODO: round to cents', '  return sum(items) * (1 + TAX)', '}'])}
shop/src/price.js=${text(['const TAX = 0.19', 'const discount = 0.1'])}
shop/tests/cart.test.js=${text(['test("total", () => {', '  expect(total([10])).toBe(11.9)', '})'])}
shop/logs/yesterday.log=${text(['09:14 INFO started', '11:02 ERROR no such shoe: 77', '11:03 INFO ok', '17:40 ERROR no such shoe: 77'])}
shop/docs/tax.txt=The tax is 0.19 since 2007.
@file shop/logs/june.log 640M 40`,
  // A page that nobody can see: one folder on the way is locked
  site: `@system
/var/www/shop/index.html=<h1>Shoes</h1>
/var/www/shop/images/logo.svg=<svg></svg>
/var/www/shop/config/secret.env=PASSWORD=tulip
@own ann:team 755 /var/www/shop/index.html /var/www/shop/images/logo.svg /var/www/shop/config/secret.env
@own ann:team 755 /var/www/shop /var/www/shop/images /var/www/shop/config
$ chmod 644 /var/www/shop/index.html /var/www/shop/images/logo.svg /var/www/shop/config/secret.env
$ chmod 700 /var/www/shop/images`,
  // A server without a free byte
  disk: `@system
@disk 40G 21G
@file /var/log/shop/app.log 11.2G 0 ann:ann 644
@file /var/log/shop/app.log.1 3.1G 9 ann:ann 644
@file /var/log/shop/app.log.2 2.6G 16 ann:ann 644
@file /var/lib/orders.db 1.9G 0 ann:ann 644
@file /tmp/export-may.csv 420M 200 ann:ann 644
@own ann:ann 755 /var/log/shop
@proc 812 ann 12.5 8.1 shop --port 8080
@proc 640 root 0.4 2.2 orders-db
@hold 812 /var/log/shop/app.log
@hold 640 /var/lib/orders.db
notes.txt=orders.db holds every order. Never delete it!`,
  // Own tools in a folder that the shell doesn't look into
  tools: `@system
bin/hello=#!/bin/bash\\necho "Hello from your own tool"
bin/weather=#!/bin/bash\\necho "Sunny, 21 degrees"
.bashrc=# Runs whenever a terminal opens\\nalias ll='ls -l'
$ chmod +x bin/hello bin/weather`,
  // The port is taken, and one program doesn't listen
  port: `@system
@proc 231 root 0.1 0.4 sshd
@proc 733! ann 98.6 4.0 convert video.mov
@proc 812 ann 0.3 6.2 node old-shop.js
@proc 904 ann 1.2 3.1 python mail.py
@port 22 231
@port 8080 812
@page localhost:8080/ 200 The shop as it was last week`,
  // Ten minutes of a shop, before and after things went wrong
  shop: `@system
@disk 40G 21G
@proc 812 ann 9.4 6.2 shop --port 8080
@port 8080 812
@page localhost:8080/checkout 500 Something went wrong
@wake shop localhost:8080/checkout 200 Paid. Thank you! if grep -q ^bank_address=https ~/shop.conf
logs/access.log=${logText(traffic())}
logs/app.log=${text(['08:50:02 INFO 14 orders in the last minute', '08:52:31 WARN slow answer from the bank: 840 ms', '08:53:40 INFO new version 42 is starting', '08:53:58 INFO read shop.conf', ...failures()])}
logs/deploy.log=${text(['Tue 14:02 version 41 by Ben', 'Thu 08:53 version 42 by Cleo'])}
shop.conf=port=8080\\nbank_address=\\ntax=0.19
backup/shop.conf=port=8080\\nbank_address=https://bank.example/pay\\ntax=0.19`,
  empty: '@system',
}
export type Machine = keyof typeof machines
