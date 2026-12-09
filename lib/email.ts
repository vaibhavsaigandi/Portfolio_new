// The address is stored scrambled and only put together after a visitor clicks,
// so it never appears in the page's HTML for address-collecting bots to read.
const scrambled = 'bW9jLmxpYW1nQGlkbmFnaWFzdmFoYmlhdg=='

export const email = () => atob(scrambled).split('').reverse().join('')
