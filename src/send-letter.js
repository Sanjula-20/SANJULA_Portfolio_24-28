export async function sendWeb3FormsLetter(letter, accessKey, signal, fetcher = fetch) {
  const response = await fetcher('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: accessKey,
      subject: 'A portfolio letter from ' + letter.name,
      name: letter.name,
      email: letter.email,
      phone: letter.phone,
      message: letter.message,
    }),
    signal,
  })
  const result = await response.json()
  return response.ok && result.success === true
}
